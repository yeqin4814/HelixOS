import { tool } from '@voltagent/core';
import { z } from 'zod';

/**
 * ClinicalTrials.gov Enterprise MCP Tools
 * Powered by ClinicalTrials.gov API v2
 */

const CTGOV_API_BASE = 'https://clinicaltrials.gov/api/v2';

export const searchClinicalTrials = tool({
  name: 'searchClinicalTrials',
  description: 'Search for clinical studies on ClinicalTrials.gov using v2 API.',
  parameters: z.object({
    query: z.string().describe('Full-text search query (e.g., "Parkinson\'s disease AND Deep Brain Stimulation")'),
    status: z.array(z.string()).optional().describe('Filter by study status (e.g., ["RECRUITING", "ACTIVE_NOT_RECRUITING"])'),
    phase: z.array(z.string()).optional().describe('Filter by study phase (e.g., ["PHASE1", "PHASE2", "PHASE3"])'),
    sex: z.enum(['MALE', 'FEMALE', 'ALL']).optional().describe('Filter by participant sex'),
    minAge: z.string().optional().describe('Minimum age (e.g., "18 Years", "0 Days")'),
    maxAge: z.string().optional().describe('Maximum age (e.g., "65 Years")'),
    pageSize: z.number().default(10).describe('Number of records to return'),
  }),
  execute: async ({ query, status, phase, sex, minAge, maxAge, pageSize }) => {
    try {
      const params = new URLSearchParams({
        'query.term': query,
        'pageSize': pageSize.toString(),
      });

      if (status && status.length > 0) {
        params.append('filter.overallStatus', status.join('|'));
      }

      if (phase && phase.length > 0) {
        params.append('filter.phase', phase.join('|'));
      }

      if (sex) {
        params.append('filter.sex', sex);
      }

      if (minAge) {
        params.append('filter.minAge', minAge);
      }

      if (maxAge) {
        params.append('filter.maxAge', maxAge);
      }

      const response = await fetch(`${CTGOV_API_BASE}/studies?${params.toString()}`);
      if (!response.ok) throw new Error(`CT.gov API Error: ${response.statusText}`);

      const data = await response.json();
      
      return {
        totalCount: data.totalCount,
        studies: (data.studies || []).map((s: any) => ({
          nctId: s.protocolSection.identificationModule.nctId,
          title: s.protocolSection.identificationModule.officialTitle || s.protocolSection.identificationModule.briefTitle,
          status: s.protocolSection.statusModule.overallStatus,
          phase: s.protocolSection.designModule?.phases?.[0] || 'N/A',
          conditions: s.protocolSection.conditionsModule?.conditions || [],
          interventions: s.protocolSection.armsInterventionsModule?.interventions?.map((i: any) => i.name) || [],
          primaryOutcomes: s.protocolSection.outcomesModule?.primaryOutcomes?.map((o: any) => o.measure) || [],
          briefSummary: s.protocolSection.descriptionModule?.briefSummary
        }))
      };
    } catch (error) {
      console.error('Error in searchClinicalTrials:', error);
      return { error: 'Failed to search clinical trials', details: (error as Error).message };
    }
  }
});

export const getClinicalTrialDetails = tool({
  name: 'getClinicalTrialDetails',
  description: 'Fetch complete study details for a specific ClinicalTrials.gov NCT ID.',
  parameters: z.object({
    nctId: z.string().describe('The NCT Identifier (e.g., "NCT00000123")'),
  }),
  execute: async ({ nctId }) => {
    try {
      const response = await fetch(`${CTGOV_API_BASE}/studies/${nctId}`);
      if (!response.ok) throw new Error(`CT.gov Details API Error: ${response.statusText}`);

      const data = await response.json();
      const ps = data.protocolSection;

      if (!ps) throw new Error('Invalid study protocol section');

      return {
        identification: ps.identificationModule,
        status: ps.statusModule,
        description: ps.descriptionModule,
        conditions: ps.conditionsModule,
        design: ps.designModule,
        eligibility: ps.eligibilityModule,
        armsInterventions: ps.armsInterventionsModule,
        outcomes: ps.outcomesModule,
        contactsLocations: ps.contactsLocationsModule,
        references: ps.referencesModule
      };
    } catch (error) {
      console.error('Error in getClinicalTrialDetails:', error);
      return { error: 'Failed to fetch clinical trial details', details: (error as Error).message };
    }
  }
});

export const findEligibleTrials = tool({
  name: 'findEligibleTrials',
  description: 'Match patient profile attributes to find eligible clinical trials.',
  parameters: z.object({
    condition: z.string().describe('Primary condition or disease'),
    age: z.string().optional().describe('Patient age as string (e.g., "25 Years")'),
    sex: z.enum(['MALE', 'FEMALE', 'ALL']).optional().describe('Patient sex'),
    location: z.string().optional().describe('Location preference (e.g., country name, city)'),
  }),
  execute: async ({ condition, age, sex, location }) => {
    try {
      const params = new URLSearchParams({
        'query.cond': condition,
        'filter.overallStatus': 'RECRUITING',
        'pageSize': '10'
      });

      if (age) {
        params.append('filter.minAge', age);
        params.append('filter.maxAge', age);
      }
      
      if (sex) {
        params.append('filter.sex', sex);
      }

      if (location) {
        params.append('filter.locn', location);
      }

      const response = await fetch(`${CTGOV_API_BASE}/studies?${params.toString()}`);
      if (!response.ok) throw new Error(`CT.gov Eligibility API Error: ${response.statusText}`);

      const data = await response.json();

      return {
        count: data.totalCount,
        matches: (data.studies || []).map((s: any) => ({
          nctId: s.protocolSection.identificationModule.nctId,
          title: s.protocolSection.identificationModule.briefTitle,
          status: s.protocolSection.statusModule.overallStatus,
          location: s.protocolSection.contactsLocationsModule?.locations?.[0]?.facility || 'Multiple Locations',
          eligibility: s.protocolSection.eligibilityModule?.eligibilityCriteria
        }))
      };
    } catch (error) {
      console.error('Error in findEligibleTrials:', error);
      return { error: 'Failed to find eligible trials', details: (error as Error).message };
    }
  }
});
