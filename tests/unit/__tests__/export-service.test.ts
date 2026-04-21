import { describe, it, expect, beforeEach, vi } from 'vitest'
import { 
  generateMarkdownSummary, 
  generatePlaintextSummary,
  formatCitationAPA,
  formatCitationHarvard
} from '@/lib/services/export-service'
import { CochraneResult, EvidenceSummary } from '@/types/research'

describe('ExportService', () => {
  let mockCochraneResult: CochraneResult

  beforeEach(() => {
    mockCochraneResult = {
      cochID: 'CD001234',
      title: 'Effects of exercise on cardiac function',
      authors: ['Smith, J.', 'Johnson, M.', 'Williams, K.'],
      publicationYear: 2023,
      doi: '10.1002/14651858.CD001234.pub4',
      abstract: 'This systematic review examines the effects of regular exercise on cardiac function in adults.',
      studyType: 'Systematic Review',
      outcomes: ['Ejection fraction', 'Exercise tolerance', 'Mortality'],
      url: 'https://www.cochranelibrary.com/CD001234',
      evidenceSummary: {
        gradeRating: 'Moderate',
        mainFindings: [
          'Exercise improves ejection fraction by 5-10%',
          'Aerobic exercise superior to resistance training',
          'Benefits appear after 8-12 weeks of training'
        ],
        numStudies: 42,
        numParticipants: 3500,
        riskOfBias: 'Low',
        conclusion: 'Regular aerobic exercise is beneficial for cardiac function in heart failure patients.',
        limitations: [
          'High heterogeneity between studies',
          'Limited long-term follow-up data',
          'Publication bias possible'
        ]
      }
    }
  })

  describe('generateMarkdownSummary', () => {
    it('should generate markdown with all evidence fields', () => {
      const markdown = generateMarkdownSummary(mockCochraneResult)
      
      expect(markdown).toContain('# Effects of exercise on cardiac function')
      expect(markdown).toContain('## Authors')
      expect(markdown).toContain('Smith, J., Johnson, M., Williams, K.')
      expect(markdown).toContain('## Publication Year')
      expect(markdown).toContain('2023')
      expect(markdown).toContain('## Evidence Quality')
      expect(markdown).toContain('Moderate')
    })

    it('should include main findings as bullet points', () => {
      const markdown = generateMarkdownSummary(mockCochraneResult)
      
      expect(markdown).toContain('## Main Findings')
      expect(markdown).toContain('- Exercise improves ejection fraction by 5-10%')
      expect(markdown).toContain('- Aerobic exercise superior to resistance training')
      expect(markdown).toContain('- Benefits appear after 8-12 weeks of training')
    })

    it('should include study statistics', () => {
      const markdown = generateMarkdownSummary(mockCochraneResult)
      
      expect(markdown).toContain('## Studies & Participants')
      expect(markdown).toContain('- **Number of Studies**: 42')
      expect(markdown).toContain('- **Number of Participants**: 3500')
    })

    it('should include conclusion and limitations', () => {
      const markdown = generateMarkdownSummary(mockCochraneResult)
      
      expect(markdown).toContain('## Conclusion')
      expect(markdown).toContain('Regular aerobic exercise is beneficial for cardiac function')
      expect(markdown).toContain('## Limitations')
      expect(markdown).toContain('- High heterogeneity between studies')
      expect(markdown).toContain('- Limited long-term follow-up data')
    })

    it('should include source link and footer', () => {
      const markdown = generateMarkdownSummary(mockCochraneResult)
      
      expect(markdown).toContain('[View on Cochrane Library]')
      expect(markdown).toContain('https://www.cochranelibrary.com/CD001234')
      expect(markdown).toContain('Exported from Helix Research Notebook')
    })

    it('should handle missing evidence summary gracefully', () => {
      const resultWithoutSummary = { ...mockCochraneResult, evidenceSummary: undefined }
      const markdown = generateMarkdownSummary(resultWithoutSummary)
      
      expect(markdown).toContain('# Effects of exercise on cardiac function')
      expect(markdown).toContain('Not assessed')
      expect(markdown).toContain('Not available')
    })

    it('should format with APA citation style', () => {
      const markdownAPA = generateMarkdownSummary(mockCochraneResult, 'APA')
      
      // APA format should include author initials and year
      expect(markdownAPA).toContain('2023')
    })

    it('should format with Harvard citation style', () => {
      const markdownHarvard = generateMarkdownSummary(mockCochraneResult, 'Harvard')
      
      // Harvard should be similar but with different structure
      expect(markdownHarvard).toContain('2023')
    })
  })

  describe('generatePlaintextSummary', () => {
    it('should generate plaintext without markdown formatting', () => {
      const plaintext = generatePlaintextSummary(mockCochraneResult)
      
      expect(plaintext).not.toContain('#')
      expect(plaintext).not.toContain('**')
      // Plaintext may use bullets for readability, but not markdown link format
      expect(plaintext).toContain('Effects of exercise on cardiac function')
      expect(plaintext).not.toContain('[')
      expect(plaintext).not.toContain(']')
    })

    it('should include all key sections in plaintext', () => {
      const plaintext = generatePlaintextSummary(mockCochraneResult)
      
      expect(plaintext).toContain('AUTHORS')
      expect(plaintext).toContain('Smith, J., Johnson, M., Williams, K.')
      expect(plaintext).toContain('PUBLICATION YEAR')
      expect(plaintext).toContain('2023')
      expect(plaintext).toContain('EVIDENCE QUALITY')
      expect(plaintext).toContain('Moderate')
      expect(plaintext).toContain('MAIN FINDINGS')
      expect(plaintext).toContain('CONCLUSION')
    })

    it('should have readable line breaks and sections', () => {
      const plaintext = generatePlaintextSummary(mockCochraneResult)
      
      // Should have multiple newlines for readability
      const newlineCount = (plaintext.match(/\n/g) || []).length
      expect(newlineCount).toBeGreaterThan(5)
    })

    it('should include study count and participant count', () => {
      const plaintext = generatePlaintextSummary(mockCochraneResult)
      
      expect(plaintext).toContain('42')
      expect(plaintext).toContain('3500')
    })
  })

  describe('Citation Formatting', () => {
    it('should format APA citation correctly', () => {
      const apaCitation = formatCitationAPA(mockCochraneResult)
      
      // APA format: Authors (Year). Title. Source.
      expect(apaCitation).toContain('Smith, J., Johnson, M., & Williams, K.')
      expect(apaCitation).toContain('(2023)')
      expect(apaCitation).toContain('Effects of exercise on cardiac function')
    })

    it('should format Harvard citation correctly', () => {
      const harvardCitation = formatCitationHarvard(mockCochraneResult)
      
      // Harvard format: Authors, Year. Title. Source
      expect(harvardCitation).toContain('Smith, J., Johnson, M., Williams, K.')
      expect(harvardCitation).toContain('2023')
      expect(harvardCitation).toContain('Effects of exercise on cardiac function')
    })

    it('should handle single author correctly', () => {
      const singleAuthorResult = {
        ...mockCochraneResult,
        authors: ['Smith, J.']
      }
      
      const apaCitation = formatCitationAPA(singleAuthorResult)
      expect(apaCitation).toContain('Smith, J.')
    })

    it('should handle two authors correctly in APA', () => {
      const twoAuthorResult = {
        ...mockCochraneResult,
        authors: ['Smith, J.', 'Johnson, M.']
      }
      
      const apaCitation = formatCitationAPA(twoAuthorResult)
      expect(apaCitation).toContain('Smith, J., & Johnson, M.')
    })

    it('should handle multiple authors in APA (3 authors shows all)', () => {
      const apaCitation = formatCitationAPA(mockCochraneResult)
      // With 3 authors, APA shows all with ampersand
      expect(apaCitation).toContain('Smith, J., Johnson, M., & Williams, K.')
    })

    it('should use et al for 4+ authors in APA', () => {
      const fourAuthorResult = {
        ...mockCochraneResult,
        authors: ['Smith, J.', 'Johnson, M.', 'Williams, K.', 'Brown, D.']
      }
      const apaCitation = formatCitationAPA(fourAuthorResult)
      expect(apaCitation).toContain('et al.')
    })

    it('should include DOI when available', () => {
      const apaCitation = formatCitationAPA(mockCochraneResult)
      const harvardCitation = formatCitationHarvard(mockCochraneResult)
      
      expect(apaCitation).toContain('10.1002')
      expect(harvardCitation).toContain('10.1002')
    })

    it('should omit DOI when not available', () => {
      const noDOIResult = { ...mockCochraneResult, doi: undefined }
      const apaCitation = formatCitationAPA(noDOIResult)
      
      expect(apaCitation).not.toContain('https://doi.org/undefined')
    })
  })

  describe('Edge Cases', () => {
    it('should handle results with no evidence summary', () => {
      const resultNoSummary: CochraneResult = {
        ...mockCochraneResult,
        evidenceSummary: undefined
      }
      
      const markdown = generateMarkdownSummary(resultNoSummary)
      const plaintext = generatePlaintextSummary(resultNoSummary)
      
      expect(markdown).toBeTruthy()
      expect(plaintext).toBeTruthy()
      expect(markdown).toContain('Not assessed')
    })

    it('should handle results with empty findings array', () => {
      const resultEmptyFindings: CochraneResult = {
        ...mockCochraneResult,
        evidenceSummary: {
          ...mockCochraneResult.evidenceSummary!,
          mainFindings: []
        }
      }
      
      const markdown = generateMarkdownSummary(resultEmptyFindings)
      expect(markdown).toContain('## Main Findings')
    })

    it('should handle very long findings', () => {
      const longFinding = 'A'.repeat(500)
      const resultLongFinding: CochraneResult = {
        ...mockCochraneResult,
        evidenceSummary: {
          ...mockCochraneResult.evidenceSummary!,
          mainFindings: [longFinding]
        }
      }
      
      const markdown = generateMarkdownSummary(resultLongFinding)
      expect(markdown).toContain(longFinding)
    })

    it('should handle special characters in title', () => {
      const specialResult: CochraneResult = {
        ...mockCochraneResult,
        title: 'Effects of β-blockers & ACE inhibitors on cardiac function (meta-analysis)'
      }
      
      const markdown = generateMarkdownSummary(specialResult)
      expect(markdown).toContain('β-blockers')
      expect(markdown).toContain('ACE inhibitors')
    })

    it('should handle undefined participants count', () => {
      const resultNoParticipants: CochraneResult = {
        ...mockCochraneResult,
        evidenceSummary: {
          ...mockCochraneResult.evidenceSummary!,
          numParticipants: undefined
        }
      }
      
      const markdown = generateMarkdownSummary(resultNoParticipants)
      expect(markdown).toContain('Not specified')
    })
  })

  describe('Format Consistency', () => {
    it('should produce consistent markdown structure', () => {
      const markdown = generateMarkdownSummary(mockCochraneResult)
      
      // Check for proper heading hierarchy
      const h1Count = (markdown.match(/^# /gm) || []).length
      const h2Count = (markdown.match(/^## /gm) || []).length
      
      expect(h1Count).toBe(1) // Only one title
      expect(h2Count).toBeGreaterThan(0)
    })

    it('should maintain consistent plaintext sections', () => {
      const plaintext = generatePlaintextSummary(mockCochraneResult)
      
      // Check for section headers in plaintext
      expect(plaintext).toContain('TITLE')
      expect(plaintext).toContain('AUTHORS')
      expect(plaintext).toContain('PUBLICATION YEAR')
    })

    it('markdown and plaintext should have same core content', () => {
      const markdown = generateMarkdownSummary(mockCochraneResult)
      const plaintext = generatePlaintextSummary(mockCochraneResult)
      
      // Both should contain the same main data
      expect(markdown).toContain('Effects of exercise on cardiac function')
      expect(plaintext).toContain('Effects of exercise on cardiac function')
      expect(markdown).toContain('42')
      expect(plaintext).toContain('42')
    })
  })
})
