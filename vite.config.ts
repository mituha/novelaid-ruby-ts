import { defineConfig } from 'vite'
import { resolve } from 'path'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), dts({
    tsconfigPath: './tsconfig.app.json',
    include: ['src'],
    insertTypesEntry: true,
    bundleTypes: true
  })],
  build: {
    lib: {
      // エントリーポイント（index.ts）を指定
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'novelaid-ruby',
      fileName: 'index',    //未設定の場合、novelaid-ruby.js 等のファイル名になる
    },
    rollupOptions: {
      external: ['react', 'react-dom',
        'react/jsx-runtime',
        'react/jsx-dev-runtime'],
      output: [
        {
          format: 'es',
          entryFileNames: 'index.js',
          preserveModules: false,
        },
        {
          format: 'umd',
          name: 'novelaid-ruby',
          entryFileNames: 'index.umd.cjs',
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react/jsx-runtime': 'jsxRuntime',
            'react/jsx-dev-runtime': 'jsxDevRuntime',
          }
        }
      ]
    },
    minify: true
  }
})