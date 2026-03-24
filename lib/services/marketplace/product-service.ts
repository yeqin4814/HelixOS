import { DataProduct } from "@/lib/types/marketplace";
import { Domain } from "@/lib/domain/marketplace/domain";
import { MOCK_PRODUCTS } from "@/lib/data/mock-marketplace-data";

export async function fetchMarketplaceProducts(): Promise<DataProduct[]> {
  try {
    const response = await fetch('/api/marketplace/metadata?path=dataProducts');
    if (!response.ok) {
      console.warn(`Marketplace product API unavailable (${response.status}), falling back to mock data.`);
      return MOCK_PRODUCTS;
    }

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
        accessStatus: "None",
        lastUpdated: item.updatedAt || item.changeDescription?.updatedAt || undefined,
      };
    });
  } catch (error) {
    console.warn('Silent fallback for marketplace products due to error:', error);
    return MOCK_PRODUCTS;
  }
}
