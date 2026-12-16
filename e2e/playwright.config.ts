import { defineConfig, devices } from '@playwright/test';

// Separate ports and database, so a running `npm run dev` and its data are left alone.
const API_PORT = '4100';
const WEB_PORT = '5180';
const CLAUDE_PORT = '4101';
const origin = `http://localhost:${WEB_PORT}`;

export default defineConfig({
  testDir: '.',
  outputDir: '../test-results',
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  // On GitHub, failures also show on the run's page, which needs no download of the log.
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: origin,
    trace: 'retain-on-failure',
    // Uses the installed browser. Set E2E_CHANNEL=msedge, or chromium after `playwright install`.
    channel: process.env.E2E_CHANNEL ?? 'chrome',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
  ],
  webServer: [
    {
      name: 'claude',
      command: 'node fake-claude.mjs',
      url: `http://127.0.0.1:${CLAUDE_PORT}`,
      env: { PORT: CLAUDE_PORT },
    },
    {
      name: 'api',
      command:
        'npx tsx scripts/prepare-test-db.ts --run && npx tsx scripts/seed.ts --demo && npx tsx src/server.ts',
      cwd: '../apps/api',
      url: `http://127.0.0.1:${API_PORT}/api/v1/health`,
      env: {
        NODE_ENV: 'test',
        LOG_LEVEL: 'warn',
        // The address each test sends counts as the client's, as it would behind a real proxy.
        TRUST_PROXY: '1',
        API_PORT,
        WEB_ORIGIN: origin,
        DATABASE_URL:
          process.env.E2E_DATABASE_URL ??
          'postgresql://wta:wta_local_only@127.0.0.1:5435/wta_e2e_test',
        SMTP_HOST: '127.0.0.1',
        SMTP_PORT: '1025',
        ANTHROPIC_API_KEY: 'test-only',
        ANTHROPIC_BASE_URL: `http://127.0.0.1:${CLAUDE_PORT}`,
        MAIL_FROM: 'Women in Tech Academy <no-reply@localhost>',
      },
    },
    {
      name: 'web',
      command: 'npx vite',
      cwd: '../apps/web',
      url: origin,
      env: {
        WEB_PORT,
        WEB_CACHE_DIR: 'node_modules/.vite-e2e',
        API_URL: `http://127.0.0.1:${API_PORT}`,
      },
    },
  ],
});
