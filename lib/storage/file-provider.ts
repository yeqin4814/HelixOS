import fs from 'fs/promises';
import path from 'path';

export interface IFileProvider {
    saveFile(protocolId: string, filename: string, content: Buffer): Promise<string>;
    getFile(filePath: string): Promise<Buffer>;
    deleteFile(filePath: string): Promise<void>;
}

export class LocalFileProvider implements IFileProvider {
    private baseDir: string;

    constructor() {
        this.baseDir = path.join(process.cwd(), 'storage', 'protocols');
    }

    async saveFile(protocolId: string, filename: string, content: Buffer): Promise<string> {
        const protocolDir = path.join(this.baseDir, protocolId);
        await fs.mkdir(protocolDir, { recursive: true });
        
        const filePath = path.join(protocolDir, filename);
        await fs.writeFile(filePath, content);
        
        return path.relative(process.cwd(), filePath);
    }

    async getFile(filePath: string): Promise<Buffer> {
        const absolutePath = path.join(process.cwd(), filePath);
        return await fs.readFile(absolutePath);
    }

    async deleteFile(filePath: string): Promise<void> {
        const absolutePath = path.join(process.cwd(), filePath);
        await fs.unlink(absolutePath);
    }
}

export const fileProvider = new LocalFileProvider();
