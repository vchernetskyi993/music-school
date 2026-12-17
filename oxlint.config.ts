import { oxlint } from 'oxc-config-mantine';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [oxlint],
  ignorePatterns: ['**/*.{mjs,cjs,js,d.ts,d.mts}'],
  rules: {
    complexity: 'error',
    'max-depth': 'error',
    'max-nested-callbacks': 'error',
  },
});
