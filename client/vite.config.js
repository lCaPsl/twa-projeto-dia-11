import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

// https://vite.dev/config/
// cacheDir outside the repo avoids Windows Controlled Folder Access /
// sync-filter ENOENT/EPERM under node_modules/.vite* in Documents.
export default defineConfig({
  plugins: [vue()],
  cacheDir: join(tmpdir(), 'twa-projeto-dia-11-vite'),
})
