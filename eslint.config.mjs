import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

/**
 * ESLint flat config for Next.js 16.
 * eslint-config-next v16 ships native flat-config arrays, so we spread them
 * directly instead of using FlatCompat (which fails on the new config shape).
 */
const eslintConfig = [
  {
    ignores: ['out/**', '.next/**', 'node_modules/**', 'next-env.d.ts'],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
];

export default eslintConfig;
