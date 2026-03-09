import { dispatchSemanticAction } from "../lib/actions/semantic-actions";

async function testHCP() {
    console.log("--- HCP BEHAVIOR HUB VERIFICATION ---");
    try {
        console.log("[TEST] Clustering HCP behaviors from database...");
        const result = await dispatchSemanticAction('ClusterHCPBehavior', {});

        console.log("Status:", result.status);
        console.log("Number of Clusters:", result.clusters);

        if (result.data && Array.isArray(result.data)) {
            result.data.forEach((cluster: any) => {
                console.log(`Cluster: ${cluster.clusterName} | Count: ${cluster.hcpCount} | Avg Sentiment: ${cluster.averageSentiment}`);
            });
        }

        if (result.status === 'Success' && result.clusters > 0) {
            console.log("\n✅ HCP BEHAVIOR HUB VERIFIED: Predictive Clustering Successful.");
        } else {
            console.log("\n❌ HCP BEHAVIOR HUB VERIFICATION FAILED: No clusters found.");
        }
    } catch (error) {
        console.error("\n❌ ERROR DURING HCP VERIFICATION:", error);
    }
}

testHCP();
