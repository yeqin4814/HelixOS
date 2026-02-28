import snowflake from 'snowflake-sdk';

export const snowflakeAdapter = {
    connect: async (creds: any) => {
        const connection = snowflake.createConnection(creds);
        return new Promise((resolve, reject) => {
            connection.connect((err, conn) => err ? reject(err) : resolve(conn));
        });
    },

    testConnection: async (creds: any) => {
        try {
            const connection = snowflake.createConnection(creds);
            return new Promise((resolve) => {
                connection.connect((err) => {
                    if (err) resolve({ success: false, message: err.message });
                    else {
                        connection.destroy((err) => { if (err) console.error(err); });
                        resolve({ success: true, message: "Connected successfully to Snowflake" });
                    }
                });
            });
        } catch (e) {
            return { success: false, message: e instanceof Error ? e.message : "Snowflake connection failed" };
        }
    }
};
