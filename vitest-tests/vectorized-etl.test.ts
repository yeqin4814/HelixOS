import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TransformationEngine, IdService } from '../lib/etl/declarative-engine';
import { db } from '../lib/db';
import { ETLManifest } from '../lib/etl/manifest-schema';

describe('Vectorized ETL Engine', () => {
    let idService: IdService;
    let engine: TransformationEngine;

    beforeEach(async () => {
        idService = new IdService();
        engine = new TransformationEngine(idService);
        
        // Clean up mappings
        await db.execute('DELETE FROM omop_id_mapping');
    });

    it('should generate valid SQL for vectorized mapping', async () => {
        const manifest: any = {
            manifest_id: 'test-manifest',
            stages: {
                transformation: {
                    steps: [
                        {
                            target_table: 'person',
                            target_id_column: 'id',
                            pk_mapping_source: 'src_id',
                            mappings: {
                                gender_concept_id: 'gender_src',
                                birth_datetime: 'dob'
                            }
                        }
                    ]
                }
            }
        };

        const step = manifest.stages.transformation.steps[0];
        const sql = (engine as any).generateVectorizedSql(step, 'person_staged', ['id', 'gender_concept_id'], ['1', 's.gender_src']);
        
        expect(sql).toContain('INSERT INTO person');
        expect(sql).toContain('SELECT');
        expect(sql).toContain('FROM person_staged s');
    });

    it('should call executeParallelVectorized for large datasets', async () => {
        const manifest: any = {
            manifest_id: 'test-manifest',
            stages: {
                transformation: {
                    steps: []
                }
            }
        };
        
        const spy = vi.spyOn(engine as any, 'executeParallelVectorized').mockResolvedValue({ status: 'Success' });
        
        await engine.execute(manifest, { performance_mode: 'vectorized' });
        
        expect(spy).toHaveBeenCalled();
    });
});
