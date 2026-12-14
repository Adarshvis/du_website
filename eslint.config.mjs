import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) })

export default [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'public/**',
      'proto*/**',
      'reference/**',
      'deploy-du/**',
      'src/payload-types.ts',
      'src/app/(payload)/admin/importMap.js',
    ],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      // Payload's dynamic shapes make `any` pervasive; keep it visible without failing the run.
      '@typescript-eslint/no-explicit-any': 'off',
      // Pages-router rule; in this App Router site the plain <a> links are intentional (full reload between templates).
      '@next/next/no-html-link-for-pages': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
]
