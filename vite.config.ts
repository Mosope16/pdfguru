import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'fs'
import { resolve } from 'path'

function copyAssets() {
  return {
    name: 'copy-assets',
    writeBundle() {
      const srcDir = resolve(__dirname, 'public/assets')
      const destDir = resolve(__dirname, 'dist/assets')

      function copyRecursive(src: string, dest: string) {
        mkdirSync(dest, { recursive: true })
        const entries = readdirSync(src)
        for (const entry of entries) {
          const srcPath = resolve(src, entry)
          const destPath = resolve(dest, entry)
          const stat = statSync(srcPath)
          if (stat.isDirectory()) {
            copyRecursive(srcPath, destPath)
          } else {
            copyFileSync(srcPath, destPath)
          }
        }
      }

      copyRecursive(srcDir, destDir)
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), copyAssets()],
})
