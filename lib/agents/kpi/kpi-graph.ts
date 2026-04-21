import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import { calculatorAgent, forecasterAgent, alerterAgent } from "./sub-agents";

/**
 * KPI Center Graph State
 */
export const KPIStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'query' | 'forecast' | 'alert' | 'unknown'>(),
    results: Annotation<any>(),
    finalResponse: Annotation<{
        intent: string;
        results: any;
        brief: string;
    } | null>(),
});

export type KPIState = typeof KPIStateAnnotation.State;

/**
 * Node 1: Router
 */
async function routerNode(state: KPIState) {
    logger.info(`[KPI-GRAPH] Routing KPI query: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `KPI Request: "${state.query}". Classify intent: query (metrics lookup), forecast (prediction), alert (threshold monitoring), or unknown.`,
        taskName: 'kpi-routing',
        output: 'object',
        schema: z.object({
            intent: z.enum(['query', 'forecast', 'alert', 'unknown'])
        })
    });

    return {
        intent: (result as any).object.intent
    };
}

/**
 * Node 2: Executor
 */
async function executorNode(state: KPIState) {
    logger.info(`[KPI-GRAPH] Executing for intent: ${state.intent}`);
    let results: any = {};
    
    try {
        if (state.intent === 'query') {
            const res = await (calculatorAgent as any).generateText(state.query);
            results = { calculator: res.state };
        } else if (state.intent === 'forecast') {
            const res = await (forecasterAgent as any).generateText(state.query);
            results = { forecaster: res.state };
        } else if (state.intent === 'alert') {
            const res = await (alerterAgent as any).generateText(state.query);
            results = { alerter: res.state };
        }
    } catch (e) {
        results = { error: `Analytics failed: ${e}` };
    }
    
    return { results };
}

/**
 * Node 3: Synthesizer
 */
async function synthesizerNode(state: KPIState) {
    logger.info(`[KPI-GRAPH] Synthesizing KPI summary...`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Analytical Query: ${state.query}\nResults: ${JSON.stringify(state.results)}\n\nProvide an executive analytical summary.`,
        taskName: 'kpi-synthesis'
    });

    return {
        finalResponse: {
            intent: state.intent,
            results: state.results,
            brief: (result as any).text
        }
    };
}

/**
 * KPI Center LangGraph Definition
 */
const workflow = new StateGraph(KPIStateAnnotation)
    .addNode("router", routerNode)
    .addNode("executor", executorNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "executor")
    .addEdge("executor", "synthesizer")
    .addEdge("synthesizer", END);

export const kpiGraph = workflow.compile();
