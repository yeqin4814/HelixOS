import { DataProduct } from "@helix/core-domain";
import { Domain } from "@/lib/domain/marketplace/domain";
import { MOCK_PRODUCTS } from "@/lib/data/mock-marketplace-data";

interface ProductItem {
  id: string;
  name: string;
  displayName?: string;
  description?: string;
  domain?: string;
  domains?: { name: string }[];
  assets?: unknown[];
  updatedAt?: string;
  changeDescription?: { updatedAt?: string };
}

let hasLoggedMarketplaceFallback = false;

function logMarketplaceFallbackOnce(message: string, details?: unknown) {
  if (hasLoggedMarketplaceFallback) return;
  hasLoggedMarketplaceFallback = true;
  if (details !== undefined) {
    console.warn(message, details);
    return;
  }
  console.warn(message);
}

export async function fetchMarketplaceProducts(): Promise<DataProduct[]> {
  try {
    const response = await fetch('/api/marketplace/metadata?path=dataProducts');
    if (!response.ok) {
      logMarketplaceFallbackOnce(`Marketplace product API unavailable (${response.status}), falling back to mock data.`);
      return MOCK_PRODUCTS;
    }

    const data = await response.json();
    const items = (data.data || []) as ProductItem[];

    return items.map((item): DataProduct => {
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
    logMarketplaceFallbackOnce('Marketplace products fallback due to fetch error.', error);
    return MOCK_PRODUCTS;
  }
}
