import { type MagnitudeConfig } from 'magnitude-test';

// Learn more about configuring Magnitude:
// https://docs.magnitude.run/customizing/configuration

export default {
    url: process.env.MAGNITUDE_TEST_URL ?? 'http://localhost:5173',
    llm: {
        provider: 'openai-generic',
        options: {
            model: 'qwen3.6-35b-blackwell',
            baseUrl: 'https://ollama.clinivisa.com/v1',
            apiKey: process.env.CLINIVISA_OLLAMA_API_KEY ?? 'DUMMY',
            temperature: 0,
        },
    },
    browser: process.env.MAGNITUDE_CDP_URL
        ? {
              cdp: process.env.MAGNITUDE_CDP_URL,
          }
        : undefined,
} satisfies MagnitudeConfig;
