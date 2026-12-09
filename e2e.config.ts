import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

const ci = !['', '0', 'false'].includes(process.env.CI?.trim().toLowerCase() ?? '');

export default {
  targets: [{
    engine: web(),
    app: {
      url: 'http://localhost:3000',
      command: ci
        ? { executable: 'npm', args: ['run', 'start'] }
        : { executable: 'npm', args: ['run', 'dev'], reuseExisting: true },
    },
  }],
} satisfies E2EConfig;
