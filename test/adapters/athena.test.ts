import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { athenaAdapter } from '../../lib/adapters/athena';

vi.mock('axios', () => {
    const mockClient = {
        get: vi.fn(),
        isAxiosError: vi.fn((e) => e?.isAxiosError === true)
    };
    return {
        default: {
            create: vi.fn(() => mockClient),
            isAxiosError: mockClient.isAxiosError
        }
    };
});

const mockedAxios = axios.create() as any; // because of mock, this returns mockClient

describe('AthenaAdapter', () => {
    const creds = { baseUrl: 'http://localhost:3010' };

    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('should test connection successfully', async () => {
        mockedAxios.get.mockResolvedValueOnce({
            status: 200,
            data: { projectVersion: '1.15.5' }
        });

        const result = await athenaAdapter.testConnection(creds);
        expect(result.success).toBe(true);
        expect(result.version).toBe('1.15.5');
    });

    it('should handle connection failure', async () => {
        mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

        const result = await athenaAdapter.testConnection(creds);
        expect(result.success).toBe(false);
        expect(result.message).toContain('Network error');
    });

    it('should search for concepts', async () => {
        mockedAxios.get.mockResolvedValueOnce({
            data: {
                content: [
                    { id: 123, name: 'Aspirin', code: 'A1', vocabulary: 'RxNorm' }
                ]
            }
        });

        const results = await athenaAdapter.search(creds, 'Aspirin');
        expect(results).toHaveLength(1);
        expect(results[0].name).toBe('Aspirin');
        expect(results[0]?.metadata?.vocabulary).toBe('RxNorm');
    });

    it('should get concept details', async () => {
        mockedAxios.get.mockResolvedValueOnce({
            data: { id: 123, name: 'Aspirin' }
        });

        const detail = await athenaAdapter.getConceptDetails(creds, '123');
        expect(detail).toBeDefined();
        expect(detail!.name).toBe('Aspirin');
    });
});
