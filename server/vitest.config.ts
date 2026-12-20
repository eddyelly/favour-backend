import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.DATABASE_URL ?? 'postgresql://favour:favour@localhost:5432/favour_school?schema=public',
      DIRECT_URL: process.env.DIRECT_URL ?? 'postgresql://favour:favour@localhost:5432/favour_school?schema=public',
      CLIENT_ORIGIN: 'http://localhost:5173',
    },
  },
});
