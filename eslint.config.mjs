export default [
  {
    ignores: ['node_modules/', 'dist/', '.expo/', 'build/', '**/*.config.*', '*.md', 'tokens.json'],
  },
  {
    files: ['**/*.{ts,tsx,js,jsx,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parser: await import('@typescript-eslint/parser').then(m => m.default),
      parserOptions: {
        project: ['./tsconfig.base.json', './packages/*/tsconfig.json', './apps/*/tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      '@typescript-eslint': await import('@typescript-eslint/eslint-plugin').then(m => m.default),
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-misused-promises': 'warn',
      'no-restricted-syntax': [
        'error',
        {
          selector: "Literal[regex=/#[0-9a-fA-F]{3,8}/]",
          message: 'Use design tokens instead of hardcoded hex colors'
        },
        {
          selector: "Literal[regex=/\\d+px/]",
          message: 'Use design tokens instead of hardcoded pixel values'
        }
      ],
    },
  },
];