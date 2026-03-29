
export type TransformationType = 'parse_float' | 'parse_int' | 'to_uppercase' | 'none';

export interface TransformationStrategy {
    transform(value: any): any;
}

class FloatTransformer implements TransformationStrategy {
    transform(value: any) {
        return value !== null ? (parseFloat(String(value)) || 0.0) : null;
    }
}

class IntTransformer implements TransformationStrategy {
    transform(value: any) {
        return value !== null ? (parseInt(String(value), 10) || 0) : null;
    }
}

class UpperCaseTransformer implements TransformationStrategy {
    transform(value: any) {
        return value !== null ? String(value).toUpperCase() : null;
    }
}

class NoopTransformer implements TransformationStrategy {
    transform(value: any) { return value; }
}

export class TransformerRegistry {
    private static strategies: Map<string, TransformationStrategy> = new Map([
        ['parse_float', new FloatTransformer()],
        ['parse_int', new IntTransformer()],
        ['to_uppercase', new UpperCaseTransformer()],
        ['none', new NoopTransformer()]
    ]);

    static resolve(type?: string): TransformationStrategy {
        return this.strategies.get(type || 'none') || this.strategies.get('none')!;
    }
}
