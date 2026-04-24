import { ModelMetadata } from "@/lib/services/model-registry-service";
export interface IModelRepository {
    getModels(): Promise<ModelMetadata[]>;
    getModelById(id: string): Promise<ModelMetadata | undefined>;
}
export declare class MockModelRepository implements IModelRepository {
    private models;
    getModels(): Promise<ModelMetadata[]>;
    getModelById(id: string): Promise<ModelMetadata | undefined>;
}
//# sourceMappingURL=model-repository.d.ts.map