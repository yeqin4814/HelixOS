import { IDatabase } from "./types";
/**
 * Database Factory & Entry Point
 * Decoupled into modular implementations (SRP) and abstraction interfaces (DIP).
 */
export declare function createDatabase(): IDatabase;
export declare const db: IDatabase;
export * from "./types";
//# sourceMappingURL=factory.d.ts.map