// @ts-check
// Harness ESLint config for Angular (flat config, angular-eslint + typescript-eslint + prettier).
// Merge into an existing config rather than replacing it; keep project rules that do not contradict AGENTS.md.
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angularEslint from 'angular-eslint';
import prettierConfig from 'eslint-config-prettier';

// harness: the framework-free folders (same as PURE_DIRS in tools/check-conventions.mjs), or [] if there are none.
const PURE_GLOBS = ['src/fpv-core/**/*.ts'];

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '.angular/**',
      // where CI checks the harness template out
      '.harness/**',
      'playwright-report/**',
      'test-results/**',
      'public/workers/**',
      'public/wasm/**',
      // the harness's copied tools (.harness.json "copied") are the template's to lint; the project's own tools are linted here
      'tools/*.mjs',
      '!tools/install-mcp-service.mjs',
      '!tools/install-mcp-service.test.mjs',
      '!tools/plain-controls.test.mjs',
      // project: build output of the framework-free FPV core package (npm run core:build)
      'src/fpv-core/dist/**',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...angularEslint.configs.tsRecommended,
  {
    files: ['public/sw.js'],
    languageOptions: {
      globals: {
        self: 'readonly',
        caches: 'readonly',
        fetch: 'readonly',
        console: 'readonly',
      },
    },
  },
  {
    files: ['tools/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', URL: 'readonly', console: 'readonly' } },
  },
  {
    files: ['**/*.ts'],
    rules: {
      // OnPush and standalone are the defaults in Angular v22: do not require them explicitly (AGENTS.md).
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/no-input-rename': 'error',
      '@angular-eslint/prefer-inject': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  ...(PURE_GLOBS.length
    ? [
        {
          // The framework-free layer stays plain TypeScript, so it is testable without Angular.
          files: PURE_GLOBS,
          rules: {
            'no-restricted-imports': [
              'error',
              {
                patterns: [
                  { group: ['@angular/*'], message: 'This layer must stay framework-free.' },
                  {
                    group: ['**/app/**', '**/workers/**'],
                    message: 'The core must not import app code.',
                  },
                ],
              },
            ],
          },
        },
      ]
    : []),
  {
    files: ['**/*.html'],
    extends: [
      ...angularEslint.configs.templateRecommended,
      ...angularEslint.configs.templateAccessibility,
    ],
    rules: {},
  },
  prettierConfig,
);
