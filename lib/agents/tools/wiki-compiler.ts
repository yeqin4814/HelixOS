import { tool } from '@voltagent/core';
import { z } from 'zod';
import { nexus } from '@/lib/agent/nexus-provider';
import { logger } from '@/packages/core/agents/src/voltagent-config';

/**
 * LLM Wiki Compiler Tools
 * 
 * Provides access to the high-fidelity wiki compilation MCP server.
 * This server specializes in structured knowledge base synthesis and 
 * solution brief generation for medical and scientific research.
 */

export const compileWikiSection = tool({
    name: 'compileWikiSection',
    description: 'Uses the LLM Wiki Compiler to synthesize a high-fidelity knowledge base section from evidence.',
    parameters: z.object({
        findings: z.array(z.any()).describe('A collection of findings to synthesize'),
        sectionType: z.string().describe('The thematic area (e.g. Mechanism, Trial Strategy, Gap Analysis)'),
        targetPersona: z.string().optional().describe('The scientific persona to drive the synthesis')
    }),
    execute: async ({ findings, sectionType, targetPersona }) => {
        logger.info(`[WIKI COMPILER] Compiling section: ${sectionType}`);
        try {
            const response = await nexus.callWikiCompilerTool('compile-section', { 
                findings, 
                section_type: sectionType,
                persona: targetPersona 
            });
            
            // The response from callWikiCompilerTool is already normalized to a stringified JSON
            const result = JSON.parse(response);
            return {
                sectionType,
                success: result.success,
                data: result.data || result,
                source: 'LLM Wiki Compiler'
            };
        } catch (error) {
            logger.error(`Wiki compilation failed: ${error}`);
            throw error;
        }
    }
});

export const formatStudyBrief = tool({
    name: 'formatStudyBrief',
    description: 'Generates a formatted Solution Brief or Protocol Outline from synthesized knowledge.',
    parameters: z.object({
        sections: z.array(z.any()).describe('The wiki sections to include in the brief'),
        notebookTitle: z.string().describe('The title of the research notebook')
    }),
    execute: async ({ sections, notebookTitle }) => {
        logger.info(`[WIKI COMPILER] Formatting brief for: ${notebookTitle}`);
        try {
            const response = await nexus.callWikiCompilerTool('format-brief', { 
                sections, 
                title: notebookTitle 
            });
            
            const result = JSON.parse(response);
            return {
                success: result.success,
                markdown: result.data?.markdown || result.data || result,
                source: 'LLM Wiki Compiler'
            };
        } catch (error) {
            logger.error(`Brief formatting failed: ${error}`);
            throw error;
        }
    }
});
