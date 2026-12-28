import { validateRequiredEnv } from './env.validation';

describe('validateRequiredEnv', () => {
  const validEnv = {
    DB_URI: 'mongodb://localhost:27017/coupe',
    JWT_SECRET: 'super-secret',
    JWT_TIME: '7d',
    CLIENT_URL: 'http://localhost:5173',
    SERVER_URL: 'http://localhost:3000',
  };

  it('passes when all required environment variables are set', () => {
    expect(() => validateRequiredEnv(validEnv)).not.toThrow();
  });

  it('throws listing all missing or blank environment variables', () => {
    expect(() =>
      validateRequiredEnv({
        ...validEnv,
        JWT_SECRET: '   ',
        DB_URI: undefined,
      }),
    ).toThrow('Missing required environment variables: DB_URI, JWT_SECRET');
  });
});
