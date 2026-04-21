/**
 * JARVIS API Route — CDO Voice Agent endpoint
 *
 * POST /api/agents/jarvis - Process a CDO directive through JARVIS
 * GET  /api/agents/jarvis - Get daily briefing
 *
 * Returns structured UI cards (not text) that the Modal Theater renders.
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAuthenticated, validateJson } from '@/lib/api/route-security'
import { processJarvisDirective, generateDailyBriefing } from '@/lib/agents/jarvis/orchestrator'
import { provider } from '@/lib/agents/voltagent-config'

const directiveSchema = z.object({
    message: z.string().min(1, 'Message is required'),
    context: z.object({
        currentView: z.string().optional(),
        recentCards: z.array(z.string()).optional(),
    }).optional(),
})

/**
 * GET /api/agents/jarvis
 * Returns the LLM-generated daily briefing for the CDO
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
    const authResult = await requireAuthenticated(request)
    if ("response" in authResult) return authResult.response

    try {
        const briefing = await generateDailyBriefing()

        return NextResponse.json({
            success: true,
            data: briefing,
            timestamp: new Date().toISOString(),
            source: provider,
        })
    } catch (error) {
        console.error('[JARVIS API] Briefing generation failed:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to generate briefing' },
            { status: 500 }
        )
    }
}

/**
 * POST /api/agents/jarvis
 * Process a CDO directive (voice or text) through JARVIS
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
    const authResult = await requireAuthenticated(request)
    if ("response" in authResult) return authResult.response

    try {
        const body = await request.json()
        const validation = validateJson(directiveSchema, body)
        if ("response" in validation) return validation.response

        const { message, context } = validation.data
        const response = await processJarvisDirective(message, context)

        return NextResponse.json({
            success: true,
            data: response,
            timestamp: new Date().toISOString(),
            source: provider,
        })
    } catch (error) {
        console.error('[JARVIS API] Directive processing failed:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to process directive' },
            { status: 500 }
        )
    }
}
