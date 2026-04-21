import { evaluateAccessRequestAction } from "@/lib/actions/access-actions";
import { AccessRequest } from "@/packages/core/agents/src/access-agent";

async function run() {
    const req: AccessRequest = {
        userId: '123',
        assetId: '3',
        assetName: 'Consumer Script Volume',
        requesterName: 'Jane Doe',
        planOfUse: 'I need this dataset to complete the Q3 analysis for the Oncology division report.',
        userRole: 'Business'
    };
    try {
        const res = await evaluateAccessRequestAction(req);
        console.log(res);
    } catch(e) {
        console.error(e);
    }
}
run();
