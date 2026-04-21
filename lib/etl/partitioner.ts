import { db } from "../db/index";
import { logger } from "@/packages/core/agents/src/voltagent-config";

export interface PartitionRange {
    start: number;
    end: number;
    count: number;
}

/**
 * DatasetPartitioner: Logic for splitting large tables into logical chunks
 */
export class DatasetPartitioner {
    /**
     * Splits a table into roughly equal sized ranges based on a numeric ID column.
     * Robust against gaps and large ranges by using actual record density.
     */
    static async partitionTable(tableName: string, idColumn: string, chunkSize: number): Promise<PartitionRange[]> {
        logger.info(`[Partitioner] Calculating partitions for "${tableName}" (chunkSize: ${chunkSize})`);

        const rangeRes = await db.query(`SELECT MIN(${idColumn}) as minId, MAX(${idColumn}) as maxId, COUNT(*) as total FROM ${tableName}`) as any[];
        const minId = Number(rangeRes[0]?.minId) || 0;
        const maxId = Number(rangeRes[0]?.maxId) || 0;
        const total = Number(rangeRes[0]?.total) || 0;

        if (total === 0) return [];
        if (total <= chunkSize) {
            return [{ start: minId, end: maxId, count: total }];
        }

        const partitions: PartitionRange[] = [];
        
        // For tables with potentially large ID gaps, we use NTILE to determine meaningful boundaries
        // This is much faster than iterative counting for large datasets.
        const numPartitions = Math.ceil(total / chunkSize);
        
        // We use a CTE with NTILE to find the boundaries of each chunk
        const boundarySql = `
            WITH Ranked AS (
                SELECT ${idColumn}, NTILE(${numPartitions}) OVER (ORDER BY ${idColumn}) as tile
                FROM ${tableName}
            )
            SELECT tile, MIN(${idColumn}) as start, MAX(${idColumn}) as end, COUNT(*) as count
            FROM Ranked
            GROUP BY tile
            ORDER BY tile
        `;

        const boundaries = await db.query(boundarySql) as any[];

        for (const b of boundaries) {
            partitions.push({
                start: Number(b.start),
                end: Number(b.end),
                count: Number(b.count)
            });
        }

        logger.info(`[Partitioner] Generated ${partitions.length} partitions for "${tableName}"`);
        return partitions;
    }
}
