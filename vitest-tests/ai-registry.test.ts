import { describe, it, expect, vi } from 'vitest';
import { fetchAIModels } from '../lib/services/marketplace-om';

// Mock the global fetch
global.fetch = vi.fn();

describe('AI Registry Service', () => {
  it('should fetch AI models and map them correctly', async () => {
    const models = await fetchAIModels();
    
    expect(models).toBeDefined();
    expect(Array.isArray(models)).toBe(true);
    
    if (models.length > 0) {
      const model = models[0];
      expect(model).toHaveProperty('id');
      expect(model).toHaveProperty('name');
      expect(model).toHaveProperty('version');
      expect(model).toHaveProperty('riskLevel');
    }
  });

  it('should include specific models from the seed data', async () => {
    const models = await fetchAIModels();
    const names = models.map(m => m.name);
    
    expect(names).toContain('AlphaFold 3');
    expect(names).toContain('Unlearn (TwinGen)');
  });

  it('should filter by risk level if provided', async () => {
    // @ts-ignore - testing upcoming filter feature
    const highRiskModels = await fetchAIModels({ riskLevel: 'High' });
    
    expect(highRiskModels.every(m => m.riskLevel === 'High')).toBe(true);
    expect(highRiskModels.some(m => m.name === 'Unlearn (TwinGen)')).toBe(true);
  });

  it('should filter by status if provided', async () => {
    // @ts-ignore - testing upcoming filter feature
    const productionModels = await fetchAIModels({ status: 'Production' });
    
    expect(productionModels.every(m => m.status === 'Production')).toBe(true);
  });
});
