import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchMarketplaceProducts } from './product-service'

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
          domains: [{ name: 'R&D' }]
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
  })
})
