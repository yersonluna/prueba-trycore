import expoConfig from 'eslint-config-expo/flat.js';
import prettierConfig from 'eslint-config-prettier/flat';

export default [
  ...expoConfig,
  prettierConfig,
  {
    ignores: ['dist/**', '.expo/**', 'node_modules/**', 'src/shared/api/schema.d.ts'],
  },
];
