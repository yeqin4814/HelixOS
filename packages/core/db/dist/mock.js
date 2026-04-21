const ERROR_MESSAGE = "Database not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN, or use local development mode.";
export class MockDB {
    async execute(sql, args = []) {
        throw new Error(ERROR_MESSAGE);
    }
    async query(sql, args = []) {
        throw new Error(ERROR_MESSAGE);
    }
    async batch(records) {
        throw new Error(ERROR_MESSAGE);
    }
}
//# sourceMappingURL=mock.js.map