import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchMarketplaceProducts } from './product-service'
import { MOCK_PRODUCTS } from '@/lib/data/mock-marketplace-data'

describe('Marketplace Product Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should fetch and transform data products', async () => {
    const mockOMData = {
      data: [
        { 
          id: '1', 
          name: 'test_product', 
          displayName: 'Test Product', 
          description: 'Desc',
          domains: [{ name: 'R&D' }],
          updatedAt: '2026-03-20T12:30:00Z'
        }
      ]
    }

    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockOMData)
    } as Response)

    const products = await fetchMarketplaceProducts()
    
    expect(products).toHaveLength(1)
    expect(products[0].title).toBe('Test Product')
    expect(products[0].domain).toBe('rd')
    expect(products[0].lastUpdated).toBe('2026-03-20T12:30:00Z')
  })

  it('falls back to curated marketplace products when the proxy request fails', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('401 Unauthorized'))

    const products = await fetchMarketplaceProducts()

    expect(products).toHaveLength(MOCK_PRODUCTS.length)
    expect(products[0].title).toBe(MOCK_PRODUCTS[0].title)
    expect(products.some((product) => product.title === 'Trial Design Cohort')).toBe(true)
    expect(products.some((product) => product.title === 'Omnichannel Marketing 360')).toBe(true)
  })
})
