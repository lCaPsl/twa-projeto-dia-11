#!/usr/bin/env node
/**
 * Ensure client node_modules (esp. vite) exist before npm run scripts.
 * Also clear broken local .vite / .vite-temp caches that Windows may lock.
 */
import { existsSync, rmSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'

const clientRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const vitePkg = join(clientRoot, 'node_modules', 'vite', 'package.json')
const vuePkg = join(clientRoot, 'node_modules', 'vue', 'package.json')
const pluginPkg = join(clientRoot, 'node_modules', '@vitejs', 'plugin-vue', 'package.json')
const viteBinWin = join(clientRoot, 'node_modules', '.bin', 'vite.cmd')
const viteBinUnix = join(clientRoot, 'node_modules', '.bin', 'vite')

function ready() {
  const hasVite =
    existsSync(vitePkg) && (existsSync(viteBinWin) || existsSync(viteBinUnix))
  return hasVite && existsSync(vuePkg) && existsSync(pluginPkg)
}

function clearLocalViteCaches() {
  for (const name of ['.vite', '.vite-temp']) {
    const dir = join(clientRoot, 'node_modules', name)
    if (!existsSync(dir)) continue
    try {
      rmSync(dir, { recursive: true, force: true })
    } catch {
      // Controlled Folder Access may block deletes; cacheDir is outside repo.
    }
  }
  const externalCache = join(tmpdir(), 'twa-projeto-dia-11-vite')
  try {
    mkdirSync(externalCache, { recursive: true })
  } catch {
    // ignore
  }
}

clearLocalViteCaches()

if (!ready()) {
  console.log('Missing client dependencies — running npm install…')
  const npmCli = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')
  const result = spawnSync(process.execPath, [npmCli, 'install'], {
    cwd: clientRoot,
    stdio: 'inherit',
    shell: false,
    env: process.env,
  })

  if (result.status !== 0) {
    console.error('npm install failed; cannot start without vite/vue.')
    process.exit(result.status ?? 1)
  }

  if (!ready()) {
    console.error(
      'Dependencies still incomplete after npm install (vite/vue/@vitejs/plugin-vue).',
    )
    process.exit(1)
  }
}

process.exit(0)
