import { describe, it, expect, vi, beforeEach, type Mocked } from 'vitest';
import { OmopService } from './omop-service';
import { IOmopRepository } from '@helix/core-domain';

describe('OmopService', () => {
    let service: OmopService;
    let mockRepo: Mocked<IOmopRepository>;

    beforeEach(() => {
        mockRepo = {
            listStagingTables: vi.fn(),
            getStagingSchemaDetails: vi.fn(),
            profileSourceTable: vi.fn(),
            provisionTargetSchema: vi.fn(),
            saveSchemaMapping: vi.fn(),
            getApprovedMappings: vi.fn(),
        } as any;

        service = new OmopService(mockRepo);
    });

    it('should list staging tables via repository', async () => {
        mockRepo.listStagingTables.mockResolvedValue(['upld_patients', 'upld_visits']);
        const tables = await service.listStagingTables();
        expect(tables).toEqual(['upld_patients', 'upld_visits']);
        expect(mockRepo.listStagingTables).toHaveBeenCalled();
    });

    it('should get schema details via repository', async () => {
        const mockDetails = { tableName: 'upld_patients', rowCount: 100, columns: ['id', 'name'], sampleData: [] };
        mockRepo.getStagingSchemaDetails.mockResolvedValue(mockDetails);
        
        const details = await service.getSchemaDetails('upld_patients');
        expect(details).toEqual(mockDetails);
        expect(mockRepo.getStagingSchemaDetails).toHaveBeenCalledWith('upld_patients');
    });

    it('should provision CDM via repository', async () => {
        mockRepo.provisionTargetSchema.mockResolvedValue({ success: true, tablesCreated: 5 });
        const result = await service.provisionCDM();
        expect(result.success).toBe(true);
        expect(mockRepo.provisionTargetSchema).toHaveBeenCalled();
    });
});
