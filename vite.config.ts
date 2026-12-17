import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      'b2b13e4a-8b69-468f-828f-a78001e5bed3--5173.westus3.adcproxy.io',
    ],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
