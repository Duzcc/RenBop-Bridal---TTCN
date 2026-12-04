import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'dev-dist']),
  // script Node (CommonJS) ở thư mục gốc, không chạy trên trình duyệt
  { files: ['fix_modals.js'], languageOptions: { globals: globals.node, sourceType: 'commonjs' } },
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    plugins: { react },
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      // đánh dấu biến dùng trong JSX (vd. <motion.div>) là "đã dùng", tránh báo nhầm no-unused-vars
      'react/jsx-uses-vars': 'error',
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      // file Context xuất cả Provider lẫn hook: chỉ ảnh hưởng Fast Refresh khi dev, hạ xuống cảnh báo
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
])
