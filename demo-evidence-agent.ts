import { triggerEvidenceAgentAction } from "./lib/actions/evidence-actions";
import * as fs from 'fs';

async function demoLiveAgent() {
    const logFile = "demo-output.txt";
    const log = (msg: string) => {
        console.log(msg);
        fs.appendFileSync(logFile, msg + "\n");
    };

    if (fs.existsSync(logFile)) fs.unlinkSync(logFile);

    log("=== HELIX OS: EVIDENCE AGENT LIVE DEMO ===");
    log("Initiating Multi-Agent Orchestration...\n");

    const studyConcept = "GLP-1 vs SGLT2i Cardiovascular Risk study in T2D patients.";

    try {
        log("[STEP 1] Activating 'The Researcher' Agent...");
        log("Task: Transform concept into TTE framework & Analytics logic.");

        const researcherResult = await triggerEvidenceAgentAction('researcherAgent',
            `Study: ${studyConcept}. 
             Objectives: Evaluate MACE events. 
             Requirements: Provide R and Python scripts for double programming validation.`
        );

        log("\nResearcher Agent Response:");
        log("--------------------------------------------------");
        log(researcherResult.text);
        log("--------------------------------------------------");

        log("\n[STEP 2] Activating 'The Scenario Architect' Agent...");
        log("Task: Propose 5 protocol scenarios based on the framework.");

        const scenarioResult = await triggerEvidenceAgentAction('scenarioArchitectAgent',
            `Based on the Researcher's framework for '${studyConcept}', propose 5 distinct protocol scenarios.`
        );

        log("\nScenario Architect Response:");
        log("--------------------------------------------------");
        log(scenarioResult.text);
        log("--------------------------------------------------");

        log("\n✅ SUCCESS: Multi-agent orchestration complete.");
        log("The Evidence Center is now powered by live agentic logic.");

    } catch (error: any) {
        log(`\n❌ DEMO FAILED`);
        log(`Error: ${error.message}`);
        if (error.cause) log(`Cause: ${JSON.stringify(error.cause)}`);
    }
}

demoLiveAgent();
