const reactPlugin = require('eslint-plugin-react');
const reactHooksPlugin = require('eslint-plugin-react-hooks');
const prettierConfig = require('eslint-config-prettier');

// Constitution I / research R5: network access lives in one file only.
const NETWORK_MODULE = 'src/features/prices/http.ts';
const networkGlobals = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map((name) => ({
  name,
  message: `Network access is only allowed in ${NETWORK_MODULE}.`,
}));
const networkPackages = ['axios', 'ky', 'got', 'node-fetch', 'cross-fetch', 'superagent'].map(
  (name) => ({ name, message: `Network access is only allowed in ${NETWORK_MODULE}.` }),
);

module.exports = [
  prettierConfig,
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: require('@typescript-eslint/parser'),
      parserOptions: {
        ecmaFeatures: { jsx: true },
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': require('@typescript-eslint/eslint-plugin'),
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
    },
    settings: { react: { version: 'detect' } },
    rules: {
      'no-unused-vars': 'off',
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': 'warn',
      'no-restricted-globals': ['error', ...networkGlobals],
      'no-restricted-properties': [
        'error',
        { object: 'globalThis', property: 'fetch', message: `Use ${NETWORK_MODULE}.` },
        { object: 'window', property: 'fetch', message: `Use ${NETWORK_MODULE}.` },
      ],
      'no-restricted-imports': ['error', { paths: networkPackages }],
    },
  },
  {
    files: [NETWORK_MODULE],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    // DESIGN.md §9: colors and fonts come only from theme tokens.
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    ignores: ['src/shared/theme/**', '**/*.test.ts', '**/*.test.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]',
          message: 'Use a color token from src/shared/theme instead of a hex literal.',
        },
        {
          selector: "Property[key.name='fontFamily'] > Literal",
          message: 'Use fonts from src/shared/theme/tokens instead of a font name literal.',
        },
      ],
    },
  },
  {
    ignores: [
      'node_modules/',
      'android/',
      'ios/',
      '.expo/',
      'dist/',
      'build/',
      '.specify/',
      '.claude/',
    ],
  },
];
