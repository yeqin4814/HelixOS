import { DataProduct } from "../../types/marketplace";
import { Domain } from "@/lib/domain/marketplace/domain";

export async function fetchMarketplaceProducts(): Promise<DataProduct[]> {
  try {
    const response = await fetch('/api/marketplace/metadata?path=dataProducts');
    if (!response.ok) throw new Error('Failed to fetch Products from OpenMetadata Proxy');

    const data = await response.json();
    const items = data.data || [];

    return items.map((item: any): DataProduct => {
      const domainValue = item.domains?.[0]?.name || item.domain || "Other";
      return {
        id: item.id,
        title: item.displayName || item.name,
        domain: new Domain(domainValue).toString(),
        description: item.description || "",
        tier: "Gold", 
        useCases: ["Exploration", "Analysis"],
        sourceCount: item.assets?.length || 0,
        certified: true,
        accessStatus: "None"
      };
    });
  } catch (error) {
    console.error('Error fetching marketplace products:', error);
    return [];
  }
}
