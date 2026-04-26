'use server'

import { SearchParams, ClinicalTrialResult, TrialFilters } from '@/types/research'
import { SearchResult } from '@/lib/actions/research/search-result'
import { handleApiError } from '@/lib/actions/research/error-handler'

/**
 * Extended SearchParams with advanced filters
 */
interface ExtendedSearchParams extends SearchParams {
  advancedFilters?: TrialFilters
}

interface ClinicalTrialApiStudy {
  protocolSection?: {
    identificationModule?: {
      nctId?: string;
      officialTitle?: string;
      briefTitle?: string;
    };
    statusModule?: {
      overallStatus?: string;
      phases?: string[];
      startDateStruct?: { date?: string };
      completionDateStruct?: { date?: string };
    };
    designModule?: {
      studyType?: string;
      enrollmentInfo?: { count?: number };
    };
    conditionsModule?: {
      conditions?: string[];
    };
    armsInterventionsModule?: {
      interventions?: Array<{ name?: string }>;
    };
    locationsModule?: {
      locations?: Array<{ city?: string; state?: string; country?: string }>;
    };
  };
}

/**
 * Searches ClinicalTrials.gov using the AACT (Aggregate Analysis of ClinicalTrials.gov) API.
 *
 * This function queries ClinicalTrials.gov with the provided SearchParams and returns
 * an array of ClinicalTrialResult objects with relevant trial data.
 *
 * @param params - Search parameters including terms, evidence level, population, etc.
 * @returns Promise<ClinicalTrialResult[]> - Array of clinical trial results (max 20)
 *
 * @example
 * const results = await searchClinicalTrials({
 *   searchTerms: ['diabetes management'],
 *   evidenceLevel: 'Phase 3',
 *   population: 'adults',
 *   timeHorizon: 'last 5 years',
 *   studyDesign: 'Interventional'
 * })
 */
export async function searchClinicalTrials(params: ExtendedSearchParams): Promise<SearchResult<ClinicalTrialResult>> {
  try {
    // Build query parameters
    const queryParams = buildClinicalTrialsQuery(params)

    // Fetch from ClinicalTrials.gov AACT API
    const url = new URL('https://clinicaltrials.gov/api/v2/studies')

    // Add query parameters
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value))
      }
    }

    const response = await fetch(url.toString())

    if (!response.ok) {
      const apiError = new Error(`ClinicalTrials.gov API error: ${response.statusText}`)
      const discoveryError = handleApiError(apiError, 'clinical-trials', 'search')
      return { data: [], errors: [discoveryError], partial: false }
    }

    const data = await response.json()
    const studies = (data.studies || []) as ClinicalTrialApiStudy[]

    // Limit to 20 results
    const limitedStudies = studies.slice(0, 20)

    // Parse studies into ClinicalTrialResult array
    const results: ClinicalTrialResult[] = []

    for (const study of limitedStudies) {
      try {
        const result = parseStudyToResult(study)
        if (result) {
          results.push(result)
        }
      } catch (error) {
        console.error('Error parsing study:', error)
        continue
      }
    }

    return { data: results, errors: [], partial: false }
  } catch (error) {
    const discoveryError = handleApiError(error, 'clinical-trials', 'search')
    return { data: [], errors: [discoveryError], partial: false }
  }
}

/**
 * Builds query parameters for ClinicalTrials.gov AACT API from SearchParams.
 */
function buildClinicalTrialsQuery(params: ExtendedSearchParams): Record<string, string | undefined> {
  const queryParams: Record<string, string | undefined> = {
    pageSize: '20',
    format: 'json'
  }

  // Add search terms - search condition/keyword fields
  if (params.searchTerms && params.searchTerms.length > 0) {
    // v2 API uses query.term instead of query
    queryParams['query.term'] = params.searchTerms.join(' ')
  }

  // Use advanced filters if provided
  if (params.advancedFilters) {
    const advFilters = params.advancedFilters

    // Phase filter from advanced filters
    if (advFilters.phases && advFilters.phases.length > 0) {
      const phaseMappings = advFilters.phases.map((p) => mapPhaseToQuery(p))
      if (phaseMappings.length > 0) {
        queryParams['filter.studyPhase'] = phaseMappings.join(',')
      }
    }

    // Status filter from advanced filters
    if (advFilters.statuses && advFilters.statuses.length > 0) {
      const statusMappings = advFilters.statuses.map((s) => mapStatusToQuery(s))
      if (statusMappings.length > 0) {
        queryParams['filter.overallStatus'] = statusMappings.join(',')
      }
    }

    // Study type filter from advanced filters
    if (advFilters.studyTypes && advFilters.studyTypes.length > 0) {
      const typeMappings = advFilters.studyTypes.map((t) => mapStudyTypeToQuery(t))
      if (typeMappings.length > 0) {
        queryParams['filter.studyType'] = typeMappings.join(',')
      }
    }

    // Age group from advanced filters
    if (advFilters.ageGroup && advFilters.ageGroup !== 'All') {
      const ageMapping = mapAgeGroupToQuery(advFilters.ageGroup)
      if (ageMapping) {
        queryParams['filter.ageGroup'] = ageMapping
      }
    }

    // Gender filter from advanced filters
    if (advFilters.gender && advFilters.gender !== 'All') {
      queryParams['filter.gender'] = mapGenderToQuery(advFilters.gender)
    }

    // Location filter from advanced filters
    if (advFilters.location) {
      queryParams['filter.location'] = advFilters.location
    }

    // Sponsor filter from advanced filters
    if (advFilters.sponsor) {
      queryParams['filter.sponsor'] = advFilters.sponsor
    }

    // Date range filter from advanced filters
    if (advFilters.dateRange) {
      if (advFilters.dateRange.start) {
        queryParams['filter.startDate.min'] = advFilters.dateRange.start.toISOString().split('T')[0]
      }
      if (advFilters.dateRange.end) {
        queryParams['filter.startDate.max'] = advFilters.dateRange.end.toISOString().split('T')[0]
      }
    }

    return queryParams
  }

  // Fallback to legacy filter logic
  // Filter by study phase based on evidenceLevel
  if (params.evidenceLevel && params.evidenceLevel !== 'any') {
    const phases = mapEvidenceLevelToPhases(params.evidenceLevel)
    if (phases.length > 0) {
      queryParams['filter.overallStatus'] = 'RECRUITING'
      // Phase filters would go here if API supports them
      queryParams['filter.studyPhase'] = phases.join(',')
    }
  }

  // Filter by age group from population
  if (params.population && params.population !== 'any') {
    const ageGroup = mapPopulationToAgeGroup(params.population)
    if (ageGroup) {
      queryParams['filter.ageGroup'] = ageGroup
    }
  }

  // Filter by study type/design
  if (params.studyDesign && params.studyDesign !== 'any') {
    const studyType = mapStudyDesignToType(params.studyDesign)
    if (studyType) {
      queryParams['filter.studyType'] = studyType
    }
  }

  return queryParams
}

/**
 * Maps TrialFilter phase to API query format
 */
function mapPhaseToQuery(phase: string): string {
  switch (phase) {
    case 'Phase 1':
      return 'PHASE1'
    case 'Phase 2':
      return 'PHASE2'
    case 'Phase 3':
      return 'PHASE3'
    case 'Phase 4':
      return 'PHASE4'
    case 'Not Applicable':
      return 'NOT_APPLICABLE'
    default:
      return phase
  }
}

/**
 * Maps TrialFilter status to API query format
 */
function mapStatusToQuery(status: string): string {
  switch (status) {
    case 'Recruiting':
      return 'RECRUITING'
    case 'Completed':
      return 'COMPLETED'
    case 'Withdrawn':
      return 'WITHDRAWN'
    case 'Not yet recruiting':
      return 'NOT_YET_RECRUITING'
    default:
      return status.toUpperCase()
  }
}

/**
 * Maps TrialFilter study type to API query format
 */
function mapStudyTypeToQuery(type: string): string {
  switch (type) {
    case 'Interventional':
      return 'INTERVENTIONAL'
    case 'Observational':
      return 'OBSERVATIONAL'
    case 'Expanded Access':
      return 'EXPANDED_ACCESS'
    default:
      return type.toUpperCase()
  }
}

/**
 * Maps TrialFilter age group to API query format
 */
function mapAgeGroupToQuery(ageGroup: string): string {
  switch (ageGroup) {
    case 'Adult':
      return 'ADULT'
    case 'Child':
      return 'CHILD'
    case 'Older Adult':
      return 'OLDER_ADULT'
    default:
      return ageGroup.toUpperCase()
  }
}

/**
 * Maps TrialFilter gender to API query format
 */
function mapGenderToQuery(gender: string): string {
  return gender.toUpperCase()
}

/**
 * Maps evidence level to ClinicalTrials.gov phase values.
 */
function mapEvidenceLevelToPhases(evidenceLevel: string): string[] {
  const level = evidenceLevel.toLowerCase()

  if (level.includes('phase 1')) return ['PHASE1']
  if (level.includes('phase 2')) return ['PHASE2']
  if (level.includes('phase 3')) return ['PHASE3']
  if (level.includes('phase 4')) return ['PHASE4']

  // Map meta-analysis/strong evidence to Phase 3/4
  if (level.includes('meta') || level.includes('strong')) {
    return ['PHASE3', 'PHASE4']
  }

  // Map exploratory to Phase 1/2
  if (level.includes('exploratory') || level.includes('phase 1') || level.includes('phase 2')) {
    return ['PHASE1', 'PHASE2']
  }

  return []
}

/**
 * Maps population description to ClinicalTrials.gov age group filter.
 */
function mapPopulationToAgeGroup(population: string): string | undefined {
  const pop = population.toLowerCase()

  if (pop.includes('adult')) return 'ADULT'
  if (pop.includes('child')) return 'CHILD'
  if (pop.includes('elderly') || pop.includes('older')) return 'OLDER_ADULT'
  if (pop.includes('infant')) return 'INFANT'

  return undefined
}

/**
 * Maps study design description to ClinicalTrials.gov study type filter.
 */
function mapStudyDesignToType(studyDesign: string): string | undefined {
  const design = studyDesign.toLowerCase()

  if (design.includes('interventional') || design.includes('rct') || design.includes('randomized')) {
    return 'INTERVENTIONAL'
  }
  if (design.includes('observational')) {
    return 'OBSERVATIONAL'
  }
  if (design.includes('expanded')) {
    return 'EXPANDED_ACCESS'
  }

  return undefined
}

/**
 * Parses a single ClinicalTrials.gov study JSON into a ClinicalTrialResult object.
 */
function parseStudyToResult(study: ClinicalTrialApiStudy): ClinicalTrialResult | null {
  try {
    const protocol = study.protocolSection
    if (!protocol) return null

    const identModule = protocol.identificationModule || {}
    const statusModule = protocol.statusModule || {}
    const designModule = protocol.designModule || {}
    const condModule = protocol.conditionsModule || {}
    const armsModule = protocol.armsInterventionsModule || {}
    const locModule = protocol.locationsModule || {}

    // Extract NCT ID
    const nctId = identModule.nctId || ''
    if (!nctId) return null

    // Extract title
    const title = identModule.officialTitle || identModule.briefTitle || ''

    // Extract status
    const status = statusModule.overallStatus || ''

    // Extract phase - use first phase or "Not Applicable"
    const phases = statusModule.phases || []
    const phase = phases.length > 0 ? phases[0] : 'Not Applicable'

    // Extract study type
    const studyType = designModule.studyType || 'Unknown'

    // Extract conditions
    const conditions = condModule.conditions || []

    // Extract interventions
    const interventions: string[] = []
    const intervList = armsModule.interventions || []
    for (const interv of intervList) {
      if (interv.name) {
        interventions.push(interv.name)
      }
    }

    // Extract dates
    const startDate = statusModule.startDateStruct?.date || ''
    const completionDate = statusModule.completionDateStruct?.date || undefined

    // Extract enrollment count
    const enrollmentCount = designModule.enrollmentInfo?.count || 0

    // Build URL
    const url = `https://clinicaltrials.gov/study/${nctId}`

    // Extract locations
    const locations: string[] = []
    const locList = locModule.locations || []
    for (const loc of locList) {
      const city = loc.city || ''
      const state = loc.state || ''
      const country = loc.country || ''

      // Format as "City, State, Country" or "City, Country"
      if (city && state && country) {
        locations.push(`${city}, ${state}, ${country}`)
      } else if (city && country) {
        locations.push(`${city}, ${country}`)
      } else if (city) {
        locations.push(city)
      }
    }

    return {
      nctId,
      title,
      status,
      phase,
      studyType,
      conditions,
      interventions,
      startDate,
      completionDate,
      enrollmentCount,
      url,
      locations
    }
  } catch (error) {
    console.error('Error in parseStudyToResult:', error)
    return null
  }
}
/**
 * Fetches specific clinical trial details by its NCT ID.
 */
export async function getClinicalTrialDetails(nctId: string): Promise<ClinicalTrialResult | null> {
  if (!nctId) return null
  
  const baseUrl = 'https://clinicaltrials.gov/api/v2/studies/'
  const url = `${baseUrl}${nctId}`
  
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`ClinicalTrials API error: ${response.statusText}`)
    }
    const data = await response.json()
    return parseStudyToResult(data)
  } catch (error) {
    console.error('Error fetching clinical trial details:', error)
    return null
  }
}
