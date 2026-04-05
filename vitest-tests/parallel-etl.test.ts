import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TransformationEngine, IdService } from '../lib/etl/declarative-engine';
import { db } from '../lib/db';
import { DatasetPartitioner } from '../lib/etl/partitioner';

describe('Parallel Vectorized ETL', () => {
    let idService: IdService;
    let engine: TransformationEngine;

    beforeEach(async () => {
        idService = new IdService();
        engine = new TransformationEngine(idService);
        
        // Setup mock tables
        await db.execute('DROP TABLE IF EXISTS source_big');
        await db.execute('CREATE TABLE source_big (id INTEGER PRIMARY KEY, val TEXT)');
        await db.execute('DROP TABLE IF EXISTS target_big');
        await db.execute('CREATE TABLE target_big (id INTEGER PRIMARY KEY, value TEXT)');
        await db.execute('DELETE FROM omop_id_mapping');

        // Seed large dataset
        const inserts = [];
        for (let i = 1; i <= 100; i++) {
            inserts.push({ sql: 'INSERT INTO source_big (id, val) VALUES (?, ?)', args: [i, `val_${i}`] });
        }
        await db.batch(inserts);
    });

    it('should partition and execute in parallel', async () => {
        const manifest: any = {
            manifest_id: 'parallel-test',
            stages: {
                transformation: {
                    steps: [
                        {
                            source_table: 'source_big',
                            target_table: 'target_big',
                            target_id_column: 'id',
                            pk_mapping_source: 'id',
                            mappings: {
                                value: 'val'
                            }
                        }
                    ]
                }
            },
            options: {
                performance_mode: 'vectorized',
                parallelism: 4,
                batch_size: 25 // 4 chunks of 25 rows
            }
        };

        const partitionSpy = vi.spyOn(DatasetPartitioner, 'partitionTable');
        
        const result = await engine.execute(manifest, { performance_mode: 'vectorized' });

        expect(result.status).toBe('Success');
        expect(partitionSpy).toHaveBeenCalled();
        
        // Verify total records
        const countRes = await db.query('SELECT COUNT(*) as count FROM target_big') as any[];
        expect(Number(countRes[0].count)).toBe(100);

        // Verify ID mapping
        const mapRes = await db.query("SELECT COUNT(*) as count FROM omop_id_mapping WHERE target_table = 'target_big'") as any[];
        expect(Number(mapRes[0].count)).toBe(100);
    });

    it('should respect concurrency limits', async () => {
        // This is harder to test timing-wise in SQLite, but we can verify the chunks are created
        const partitions = await DatasetPartitioner.partitionTable('source_big', 'id', 10);
        expect(partitions.length).toBe(10);
    });
});
