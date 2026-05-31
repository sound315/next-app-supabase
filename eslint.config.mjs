import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';
import prettierConfig from 'eslint-config-prettier';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  { ignores: ['.next/**', 'node_modules/**', 'out/**'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  // Prettier와 충돌하는 ESLint 포매팅 규칙 비활성화 — 반드시 마지막에 위치
  prettierConfig,
];

export default eslintConfig;
