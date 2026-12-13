// Local stack control: MongoDB instance, Express API, Vue frontend.

import { spawn, spawnSync } from 'node:child_process'
import { closeSync, createWriteStream, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createConnection } from 'node:net'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { finished } from 'node:stream/promises'

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
export const clientRoot = join(repoRoot, 'client')
export const serverRoot = join(repoRoot, 'server')

const MONGODB_HOST = '127.0.0.1'
const MONGODB_PORT = 27017
const API_ORIGIN = 'http://127.0.0.1:3000'
const FRONTEND_DEV_ORIGIN = 'http://127.0.0.1:5173'
const MONGODB_PROBE_MS = 1500
const READY_WAIT_MS = 45000
const cadernoNpm = {
  seed: ['run', 'seed'],
  dev: ['run', 'dev'],
  manage: ['run', 'manage'],
  build: ['run', 'build'],
}
const DOCKER_CONTAINER_NAME = 'twa-mongodb'
const MONGODB_PORTABLE_VERSION = '8.0.12'
const MONGODB_PORTABLE_URL = `https://fastdl.mongodb.org/windows/mongodb-windows-x86_64-${MONGODB_PORTABLE_VERSION}.zip`

function isWindows() {
  return process.platform === 'win32'
}

function system32Path(...segments) {
  return join(process.env.SystemRoot || 'C:\\Windows', 'System32', ...segments)
}

function runtimeHome() {
  const base = process.env.LOCALAPPDATA || process.env.XDG_CACHE_HOME || join(homedir(), '.cache')
  return join(base, 'twa-projeto-dia-11')
}

function mongodbHome() {
  return join(runtimeHome(), 'mongodb')
}

function mongodbDataPath() {
  return join(mongodbHome(), 'data')
}

function mongodbLogPath() {
  return join(mongodbHome(), 'mongod.log')
}

function npmCliPath() {
  const candidate = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')
  if (!existsSync(candidate)) {
    throw new Error(`npm-cli.js was not found next to Node.js (${candidate}).`)
  }
  return candidate
}

function readRuntimeState() {
  try {
    return JSON.parse(readFileSync(runtimeStatePath(), 'utf8'))
  } catch {
    return { processes: {} }
  }
}

function runtimeStatePath() {
  return join(runtimeHome(), 'runtime.json')
}

function writeRuntimeState(state) {
  mkdirSync(runtimeHome(), { recursive: true })
  writeFileSync(runtimeStatePath(), JSON.stringify(state, null, 2))
}

function rememberProcess(role, pid, extra = {}) {
  const state = readRuntimeState()
  if (!state.processes) state.processes = {}
  state.processes[role] = { pid, startedAt: new Date().toISOString(), ...extra }
  writeRuntimeState(state)
}

function rememberedPid(role) {
  return readRuntimeState().processes?.[role]?.pid ?? null
}

function forgetProcess(role) {
  const state = readRuntimeState()
  if (state.processes) delete state.processes[role]
  writeRuntimeState(state)
}

function quotePowerShell(value) {
  return `'${String(value).replace(/'/g, "''")}'`
}

function isElevatedWindowsProcess() {
  if (!isWindows()) return true
  const result = spawnSync(system32Path('whoami.exe'), ['/groups'], {
    encoding: 'utf8',
    shell: false,
    windowsHide: true,
  })
  return /High Mandatory Level/i.test(result.stdout || '')
}

function looksLikeAccessDenied(text) {
  return /EACCES|EPERM|access is denied|requires elevation|running as administrator|errno:\s*5\b/i.test(String(text || ''))
}

function runProcess(command, args, options = {}) {
  const stdio = options.stdio
  const hideWindow = stdio === 'inherit' ? false : options.windowsHide !== false
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    shell: false,
    ...options,
    windowsHide: hideWindow,
  })
  if (result.error && result.status == null) result.status = 1
  return result
}

function runElevatedNode(workingDirectory, nodeArgs) {
  const argumentList = nodeArgs.map(quotePowerShell).join(',')
  const script = [
    `$p = Start-Process -FilePath ${quotePowerShell(process.execPath)} -WorkingDirectory ${quotePowerShell(workingDirectory)} -ArgumentList @(${argumentList}) -Verb RunAs -Wait -PassThru`,
    'if ($null -eq $p) { exit 1223 }',
    'exit $p.ExitCode',
  ].join('; ')
  return runProcess(powershellExecutable(), ['-NoProfile', '-Command', script], { windowsHide: false })
}

function runElevatedPowerShell(command) {
  const script = [
    `$p = Start-Process -FilePath ${quotePowerShell(powershellExecutable())} -Verb RunAs -Wait -PassThru -ArgumentList @('-NoProfile','-Command',${quotePowerShell(command)})`,
    'if ($null -eq $p) { exit 1223 }',
    'exit $p.ExitCode',
  ].join('; ')
  return runProcess(powershellExecutable(), ['-NoProfile', '-Command', script], { windowsHide: false })
}

function resolveOnPath(executableName) {
  const locator = isWindows() ? system32Path('where.exe') : 'which'
  const result = runProcess(locator, [executableName])
  if (result.status !== 0 || !result.stdout) return null
  const first = result.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && existsSync(line) && !line.toLowerCase().startsWith('info:'))
  return first || null
}

function isPortOpen(host, port) {
  return new Promise((resolve) => {
    const socket = createConnection({ host, port })
    const timer = setTimeout(() => {
      socket.destroy()
      resolve(false)
    }, MONGODB_PROBE_MS)
    socket.on('connect', () => {
      clearTimeout(timer)
      socket.end()
      resolve(true)
    })
    socket.on('error', () => {
      clearTimeout(timer)
      resolve(false)
    })
  })
}

export function isMongoDbListening() {
  return isPortOpen(MONGODB_HOST, MONGODB_PORT)
}

async function isHttpOk(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000) })
    return response.ok
  } catch {
    return false
  }
}

export function isApiHealthy() {
  return isHttpOk(`${API_ORIGIN}/api/health`)
}

export function isFrontendDevHealthy() {
  return isHttpOk(FRONTEND_DEV_ORIGIN)
}

async function waitUntil(check, label, timeoutMs = READY_WAIT_MS) {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    if (await check()) return true
    await new Promise((resolve) => setTimeout(resolve, 400))
  }
  throw new Error(`Timed out waiting for ${label}.`)
}

function ensureLogFile(role) {
  const dir = join(runtimeHome(), 'logs')
  mkdirSync(dir, { recursive: true })
  return join(dir, `${role}.log`)
}

function spawnLoggedProcess(command, args, { cwd, env = process.env, role }) {
  const logPath = ensureLogFile(role)
  const fd = openSync(logPath, 'a')
  const child = spawn(command, args, {
    cwd,
    env,
    detached: true,
    stdio: ['ignore', fd, fd],
    windowsHide: true,
    shell: false,
  })
  closeSync(fd)
  child.unref()
  rememberProcess(role, child.pid, { command: [command, ...args].join(' '), logPath })
  return { pid: child.pid, logPath }
}

function spawnVisibleWindowsProcess(role, cwd, executable, args, env = process.env) {
  mkdirSync(runtimeHome(), { recursive: true })
  const launcher = join(runtimeHome(), `launch-${role}.cmd`)
  const url = role === 'api' ? `${API_ORIGIN}/api/health` : FRONTEND_DEV_ORIGIN
  const quotedArgs = args.map((part) => `"${String(part).replace(/"/g, '""')}"`).join(' ')
  const lines = [
    '@echo off',
    'setlocal',
    `title TWA-${role}`,
    `cd /d "${cwd}"`,
    env.NODE_ENV ? `set "NODE_ENV=${env.NODE_ENV}"` : '',
    `echo TWA ${role}`,
    `echo ${url}`,
    'echo.',
    'echo Ctrl+C stops this process.',
    'echo Manage TUI: s = stop servers,  x = stop all.',
    'echo.',
    `"${executable}" ${quotedArgs}`,
    'echo.',
    'echo Process exited with %ERRORLEVEL%.',
    'pause',
  ].filter(Boolean)
  writeFileSync(launcher, `${lines.join('\r\n')}\r\n`, 'utf8')
  const started = runProcess(
    powershellExecutable(),
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      [
        `$p = Start-Process -FilePath ${quotePowerShell(system32Path('cmd.exe'))} -WorkingDirectory ${quotePowerShell(cwd)} -ArgumentList @('/c', ${quotePowerShell(launcher)}) -PassThru -WindowStyle Normal`,
        'if ($null -eq $p) { throw "Start-Process failed" }',
        'Write-Output $p.Id',
      ].join('; '),
    ],
    { windowsHide: false },
  )
  const pid = Number(String(started.stdout || '').trim().split(/\r?\n/).pop())
  rememberProcess(role, Number.isInteger(pid) && pid > 0 ? pid : null, {
    command: [executable, ...args].join(' '),
    launcher,
    visible: true,
    title: `TWA-${role}`,
  })
  if (started.status) {
    throw new Error(`Could not open the TWA-${role} log console.\n${started.stderr || started.stdout || ''}`.trim())
  }
  return { pid, launcher }
}

function spawnServiceProcess(role, cwd, executable, args, env = process.env) {
  if (isWindows()) return spawnVisibleWindowsProcess(role, cwd, executable, args, env)
  return spawnLoggedProcess(executable, args, { cwd, env, role })
}

function pidListeningOnPort(port) {
  if (!isWindows()) return null
  const result = runProcess(powershellExecutable(), [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    `Get-NetTCPConnection -LocalPort ${Number(port)} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -First 1`,
  ])
  const pid = Number(String(result.stdout || '').trim().split(/\r?\n/).pop())
  return Number.isInteger(pid) && pid > 0 ? pid : null
}

function rememberPidOnPort(role, port) {
  const pid = pidListeningOnPort(port)
  if (pid) rememberProcess(role, pid, { port, title: `TWA-${role}` })
  return pid
}

function stopProcessOnPort(port) {
  const pid = pidListeningOnPort(port)
  if (!pid) return `Nothing listening on :${port}.`
  runProcess(system32Path('taskkill.exe'), ['/PID', String(pid), '/T', '/F'])
  return `Stopped pid ${pid} on :${port}.`
}

function stopVisibleConsole(role) {
  if (!isWindows()) return null
  runProcess(system32Path('taskkill.exe'), ['/FI', `WINDOWTITLE eq TWA-${role}*`, '/T', '/F'])
  return `Closed TWA-${role} console.`
}

function npmChildEnv(env, extra = {}) {
  return {
    ...env,
    npm_config_progress: 'false',
    npm_config_audit: 'false',
    npm_config_fund: 'false',
    npm_config_update_notifier: 'false',
    npm_config_loglevel: 'error',
    FORCE_COLOR: '0',
    NO_COLOR: '1',
    ...extra,
  }
}

function isNpmInstallArgs(npmArgs) {
  return npmArgs[0] === 'install' || npmArgs[0] === 'i' || npmArgs[0] === 'ci'
}

function npmPackagesReady(workingDirectory) {
  if (workingDirectory === serverRoot) return existsSync(join(serverRoot, 'node_modules', 'express'))
  if (workingDirectory === clientRoot) {
    return existsSync(join(clientRoot, 'node_modules', 'vue')) && existsSync(join(clientRoot, 'node_modules', 'vite'))
  }
  return existsSync(join(workingDirectory, 'node_modules'))
}

function writeCapturedOutput(result) {
  try {
    if (result.stdout) process.stdout.write(result.stdout)
    if (result.stderr) process.stderr.write(result.stderr)
  } catch {
    // Parent TTY can be unusable after the TUI; npm output is already in result.
  }
}

function runNpmCommand(workingDirectory, npmArgs, { background = false, env = process.env, role = null } = {}) {
  if (!background && isNpmInstallArgs(npmArgs) && npmPackagesReady(workingDirectory)) {
    return 0
  }
  const installArgs = isNpmInstallArgs(npmArgs)
    ? [...npmArgs, '--no-audit', '--no-fund', '--no-package-lock']
    : npmArgs
  const args = [npmCliPath(), ...installArgs]
  const childEnv = npmChildEnv(env, isNpmInstallArgs(npmArgs) ? { npm_config_package_lock: 'false' } : {})
  if (background) {
    spawnLoggedProcess(process.execPath, args, {
      cwd: workingDirectory,
      env: childEnv,
      role: role || 'app',
    })
    return 0
  }
  const spawnOptions = {
    cwd: workingDirectory,
    env: childEnv,
    stdio: isNpmInstallArgs(npmArgs) ? 'ignore' : ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 32 * 1024 * 1024,
  }
  let result = runProcess(process.execPath, args, spawnOptions)
  writeCapturedOutput(result)
  if (isNpmInstallArgs(npmArgs) && npmPackagesReady(workingDirectory)) return 0
  const combined = `${result.stdout || ''}\n${result.stderr || ''}\n${result.error || ''}`
  if (result.status && looksLikeAccessDenied(combined) && isWindows() && !isElevatedWindowsProcess()) {
    process.stdout.write('npm needs elevation. Windows will prompt for administrator (UAC)…\n')
    result = runElevatedNode(workingDirectory, args)
    writeCapturedOutput(result)
  }
  return result.status ?? 1
}

function throwIfNpmFailed(exitCode, message) {
  if (exitCode) throw new Error(`${message} (exit ${exitCode})`)
}

function ensureRepoWritesAllowed() {
  if (!isWindows()) return 'Repo writes are allowed.'
  const probe = join(runtimeHome(), 'cfa-ok.txt')
  mkdirSync(runtimeHome(), { recursive: true })
  writeFileSync(probe, 'ok')
  const repoProbe = join(repoRoot, '.manage-write-probe')
  try {
    writeFileSync(repoProbe, 'ok')
    rmSync(repoProbe, { force: true })
    return 'Repo writes are allowed.'
  } catch (err) {
    process.stdout.write(
      `Controlled Folder Access blocked node.exe from writing in Documents. Windows will prompt for administrator (UAC) to allow ${process.execPath}…\n`,
    )
    const command = `Add-MpPreference -ControlledFolderAccessAllowedApplications ${quotePowerShell(process.execPath)}`
    const elevated = runElevatedPowerShell(command)
    if (elevated.status === 1223) {
      throw new Error(
        'UAC was cancelled. Allow node.exe: Windows Security → Virus & threat protection → Ransomware protection → Allow an app through Controlled folder access.',
      )
    }
    try {
      writeFileSync(repoProbe, 'ok')
      rmSync(repoProbe, { force: true })
      return `Allowed ${process.execPath} through Controlled Folder Access.`
    } catch {
      throw new Error(
        [
          'Controlled Folder Access is still blocking node.exe (this shows up as EBADF on write).',
          `Allow this app: ${process.execPath}`,
          'Windows Security → Virus & threat protection → Manage ransomware protection → Allow an app.',
          err instanceof Error ? err.message : String(err),
        ].join('\n'),
      )
    }
  }
}

function ensureServerEnvFile() {
  const examplePath = join(serverRoot, '.env.example')
  const envPath = join(serverRoot, '.env')
  if (!existsSync(envPath)) {
    writeFileSync(envPath, readFileSync(examplePath, 'utf8'))
    return `Wrote ${envPath} from .env.example.`
  }
  return 'server/.env is present.'
}

function installWorkspaceDependencies() {
  throwIfNpmFailed(runNpmCommand(serverRoot, ['install']), 'npm install failed in server/')
  throwIfNpmFailed(runNpmCommand(clientRoot, ['install']), 'npm install failed in client/')
}

function powershellExecutable() {
  return join(system32Path('WindowsPowerShell', 'v1.0'), 'powershell.exe')
}

function listWindowsMongoServices() {
  if (!isWindows()) return []
  const result = runProcess(powershellExecutable(), [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    "Get-Service -Name '*mongo*' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name",
  ])
  if (result.status !== 0 || !result.stdout) return []
  return result.stdout
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter(Boolean)
}

function startWindowsMongoService() {
  const names = listWindowsMongoServices()
  for (const name of names) {
    const command = `Start-Service -Name '${name.replace(/'/g, "''")}'`
    let started = runProcess(powershellExecutable(), ['-NoProfile', '-NonInteractive', '-Command', command])
    if (started.status !== 0 && looksLikeAccessDenied(`${started.stdout}\n${started.stderr}`) && !isElevatedWindowsProcess()) {
      process.stdout.write(`Starting service ${name} requires administrator. Windows will prompt for UAC…\n`)
      started = runElevatedPowerShell(command)
    }
    if (started.status === 0) return `Started Windows service ${name}.`
  }
  return null
}

function stopWindowsMongoService() {
  const names = listWindowsMongoServices()
  const notes = []
  for (const name of names) {
    const stopped = runProcess(powershellExecutable(), [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      `Stop-Service -Name '${name.replace(/'/g, "''")}' -Force`,
    ])
    if (stopped.status === 0) notes.push(`Stopped Windows service ${name}.`)
  }
  return notes
}

function startDockerMongo() {
  const docker = resolveOnPath(isWindows() ? 'docker.exe' : 'docker')
  if (!docker) return null
  const version = runProcess(docker, ['version'])
  if (version.status !== 0) return null
  const running = runProcess(docker, ['ps', '-q', '-f', `name=^${DOCKER_CONTAINER_NAME}$`])
  if (running.stdout?.trim()) return `Docker container ${DOCKER_CONTAINER_NAME} already running.`
  const existing = runProcess(docker, ['ps', '-aq', '-f', `name=^${DOCKER_CONTAINER_NAME}$`])
  if (existing.stdout?.trim()) {
    const started = runProcess(docker, ['start', DOCKER_CONTAINER_NAME])
    if (started.status === 0) return `Started Docker container ${DOCKER_CONTAINER_NAME}.`
  }
  const created = runProcess(docker, [
    'run',
    '-d',
    '--name',
    DOCKER_CONTAINER_NAME,
    '-p',
    `${MONGODB_PORT}:27017`,
    'mongo:8',
  ])
  if (created.status === 0) return `Created Docker container ${DOCKER_CONTAINER_NAME} (mongo:8).`
  return null
}

function stopDockerMongo() {
  const docker = resolveOnPath(isWindows() ? 'docker.exe' : 'docker')
  if (!docker) return null
  const existing = runProcess(docker, ['ps', '-aq', '-f', `name=^${DOCKER_CONTAINER_NAME}$`])
  if (!existing.stdout?.trim()) return null
  runProcess(docker, ['stop', DOCKER_CONTAINER_NAME])
  return `Stopped Docker container ${DOCKER_CONTAINER_NAME}.`
}

function findFileNamed(root, fileName) {
  if (!existsSync(root)) return null
  const stack = [root]
  while (stack.length) {
    const current = stack.pop()
    let entries
    try {
      entries = readdirSync(current, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      const full = join(current, entry.name)
      if (entry.isFile() && entry.name.toLowerCase() === fileName.toLowerCase()) return full
      if (entry.isDirectory()) stack.push(full)
    }
  }
  return null
}

function findInstalledMongod() {
  const fromPath = resolveOnPath(isWindows() ? 'mongod.exe' : 'mongod')
  if (fromPath) return fromPath
  if (isWindows()) {
    const programFiles = [process.env['ProgramFiles'], process.env['ProgramFiles(x86)']].filter(Boolean)
    for (const root of programFiles) {
      const found = findFileNamed(join(root, 'MongoDB', 'Server'), 'mongod.exe')
      if (found) return found
    }
  }
  const portableName = isWindows() ? 'mongod.exe' : 'mongod'
  return findFileNamed(join(mongodbHome(), 'server'), portableName)
}

function tarExecutable() {
  return isWindows() ? system32Path('tar.exe') : 'tar'
}

function printDownloadProgress(received, total) {
  if (!total) return
  const percent = Math.min(100, Math.floor((received / total) * 100))
  const receivedMb = (received / 1024 / 1024).toFixed(1)
  const totalMb = (total / 1024 / 1024).toFixed(1)
  process.stdout.write(`\rDownloading MongoDB Community ${MONGODB_PORTABLE_VERSION}: ${percent}% (${receivedMb}/${totalMb} MB)`)
}

async function downloadFile(url, destination) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Download failed (${response.status}) ${url}`)
  const total = Number(response.headers.get('content-length') || 0)
  if (existsSync(destination) && total && statSync(destination).size === total) return
  mkdirSync(dirname(destination), { recursive: true })
  const partial = `${destination}.partial`
  const file = createWriteStream(partial)
  const reader = response.body.getReader()
  let received = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    received += value.byteLength
    file.write(value)
    printDownloadProgress(received, total)
  }
  file.end()
  await finished(file)
  if (total) process.stdout.write('\n')
  rmSync(destination, { force: true })
  renameSync(partial, destination)
}

function extractMongodFromZip(zipPath, destinationRoot) {
  mkdirSync(destinationRoot, { recursive: true })
  const listed = runProcess(tarExecutable(), ['-tf', zipPath])
  if (listed.status !== 0) {
    throw new Error(listed.stderr?.trim() || 'Could not list the MongoDB zip.')
  }
  const members = listed.stdout
    .split(/\r?\n/)
    .map((line) => line.trim().replaceAll('\\', '/'))
    .filter((line) => /\/bin\/[^/]+$/i.test(line))
    .filter((line) => /mongod\.exe$/i.test(line) || /\.dll$/i.test(line))
  if (!members.length) throw new Error('MongoDB zip did not contain mongod.exe.')
  const extracted = runProcess(tarExecutable(), ['-xf', zipPath, '-C', destinationRoot, ...members])
  if (extracted.status !== 0) {
    throw new Error(extracted.stderr?.trim() || 'Could not extract mongod.exe from the MongoDB zip.')
  }
}

async function ensurePortableMongod() {
  const existing = findInstalledMongod()
  if (existing) return existing
  if (!isWindows()) {
    throw new Error('mongod is not on PATH. Install MongoDB Community or Docker, then retry.')
  }
  const cacheDir = join(runtimeHome(), 'cache')
  const zipPath = join(cacheDir, `mongodb-windows-x86_64-${MONGODB_PORTABLE_VERSION}.zip`)
  const serverRootDir = join(mongodbHome(), 'server')
  process.stdout.write(
    `No local MongoDB service, Docker, or mongod on PATH. Provisioning portable Community Server ${MONGODB_PORTABLE_VERSION} into ${mongodbHome()}…\n`,
  )
  await downloadFile(MONGODB_PORTABLE_URL, zipPath)
  process.stdout.write('Extracting mongod.exe (binaries only, skipping debug symbols)…\n')
  extractMongodFromZip(zipPath, serverRootDir)
  const mongod = findFileNamed(serverRootDir, 'mongod.exe')
  if (!mongod) throw new Error('Extracted MongoDB zip but mongod.exe was not found.')
  writeFileSync(join(mongodbHome(), 'version.txt'), MONGODB_PORTABLE_VERSION)
  return mongod
}

function tailText(filePath, maxChars = 2500) {
  if (!existsSync(filePath)) return ''
  const text = readFileSync(filePath, 'utf8')
  return text.slice(-maxChars).trim()
}

function startMongodAt(mongodPath) {
  mkdirSync(mongodbDataPath(), { recursive: true })
  const logPath = mongodbLogPath()
  const child = spawn(
    mongodPath,
    ['--dbpath', mongodbDataPath(), '--bind_ip', MONGODB_HOST, '--port', String(MONGODB_PORT), '--logpath', logPath, '--logappend'],
    {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
      shell: false,
    },
  )
  child.unref()
  rememberProcess('database', child.pid, { command: mongodPath, logPath })
  return { pid: child.pid, logPath, mongodPath }
}

async function startMongodProcess() {
  const mongodPath = await ensurePortableMongod()
  const started = startMongodAt(mongodPath)
  return `Started ${started.mongodPath} (pid ${started.pid}). Log: ${started.logPath}. Data: ${mongodbDataPath()}.`
}

export async function startDatabaseInstance() {
  const notes = []
  if (await isMongoDbListening()) {
    return `MongoDB already listening on ${MONGODB_HOST}:${MONGODB_PORT}.`
  }
  const fromService = isWindows() ? startWindowsMongoService() : null
  if (fromService) notes.push(fromService)
  if (!(await isMongoDbListening())) {
    const fromDocker = startDockerMongo()
    if (fromDocker) notes.push(fromDocker)
  }
  if (!(await isMongoDbListening())) {
    try {
      notes.push(await startMongodProcess())
    } catch (err) {
      notes.push(err instanceof Error ? err.message : String(err))
    }
  }
  try {
    await waitUntil(isMongoDbListening, `MongoDB on ${MONGODB_HOST}:${MONGODB_PORT}`, 60000)
    notes.push(`Database instance ready on ${MONGODB_HOST}:${MONGODB_PORT}.`)
    return notes.join('\n')
  } catch {
    const logTail = tailText(mongodbLogPath())
    throw new Error(
      [
        ...notes,
        `Could not start a MongoDB instance on ${MONGODB_HOST}:${MONGODB_PORT}.`,
        logTail ? `mongod.log:\n${logTail}` : 'No mongod.log was written.',
      ].join('\n'),
    )
  }
}

export async function stopDatabaseInstance() {
  const notes = []
  const dockerNote = stopDockerMongo()
  if (dockerNote) notes.push(dockerNote)
  if (isWindows()) notes.push(...stopWindowsMongoService())
  const pid = rememberedPid('database')
  if (pid) {
    stopTrackedProcess('database')
    notes.push(`Stopped tracked mongod pid ${pid}.`)
  }
  if (await isMongoDbListening()) {
    notes.push(
      'MongoDB is still listening. Stop it from Services, Docker Desktop, or Task Manager if it was started outside this console.',
    )
  } else {
    notes.push('MongoDB is not listening.')
  }
  return notes.filter(Boolean).join('\n')
}

function viteCliPath() {
  const candidate = join(clientRoot, 'node_modules', 'vite', 'bin', 'vite.js')
  if (!existsSync(candidate)) throw new Error('vite is not installed in client/node_modules.')
  return candidate
}

export function seedDatabase() {
  ensureRepoWritesAllowed()
  const result = runProcess(process.execPath, ['--env-file-if-exists=.env', 'src/seed.js'], {
    cwd: serverRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  writeCapturedOutput(result)
  if (result.status) throwIfNpmFailed(runNpmCommand(serverRoot, cadernoNpm.seed), 'npm run seed failed')
  return 'Seed finished (upsert by name, safe to run twice).'
}

export async function startApiServer({ mode = 'development' } = {}) {
  ensureRepoWritesAllowed()
  await startDatabaseInstance()
  ensureServerEnvFile()
  throwIfNpmFailed(runNpmCommand(serverRoot, ['install']), 'npm install failed in server/')
  stopVisibleConsole('api')
  stopProcessOnPort(3000)
  const args =
    mode === 'production'
      ? ['--env-file-if-exists=.env', 'src/server.js']
      : ['--env-file-if-exists=.env', '--watch', 'src/server.js']
  spawnServiceProcess(
    'api',
    serverRoot,
    process.execPath,
    args,
    mode === 'production' ? { ...process.env, NODE_ENV: 'production' } : process.env,
  )
  try {
    await waitUntil(isApiHealthy, `API ${API_ORIGIN}/api/health`)
    rememberPidOnPort('api', 3000)
  } catch {
    const logPath = readRuntimeState().processes?.api?.logPath
    return `API process started (${mode}). Health check not ready yet. Try ${API_ORIGIN}/api/health.${logPath ? ` Log: ${logPath}` : ''}`
  }
  return `API listening at ${API_ORIGIN}/api/health (${mode}).`
}

export async function startFrontendDevServer() {
  ensureRepoWritesAllowed()
  throwIfNpmFailed(runNpmCommand(clientRoot, ['install']), 'npm install failed in client/')
  stopVisibleConsole('frontend')
  stopProcessOnPort(5173)
  spawnServiceProcess('frontend', clientRoot, process.execPath, [viteCliPath(), '--configLoader', 'runner'])
  try {
    await waitUntil(isFrontendDevHealthy, `frontend ${FRONTEND_DEV_ORIGIN}`, 60000)
    rememberPidOnPort('frontend', 5173)
  } catch {
    const logPath = readRuntimeState().processes?.frontend?.logPath
    return `Frontend Vite process started. Health check not ready yet. Try ${FRONTEND_DEV_ORIGIN}.${logPath ? ` Log: ${logPath}` : ''}`
  }
  return `Frontend listening at ${FRONTEND_DEV_ORIGIN} (proxies /api to the API).`
}

export function buildFrontendAssets() {
  ensureRepoWritesAllowed()
  throwIfNpmFailed(runNpmCommand(clientRoot, ['install']), 'npm install failed in client/')
  const result = runProcess(process.execPath, [viteCliPath(), 'build', '--configLoader', 'runner'], {
    cwd: clientRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  writeCapturedOutput(result)
  throwIfNpmFailed(result.status, 'vite build failed')
  if (!existsSync(join(clientRoot, 'dist', 'index.html'))) {
    throw new Error('client/dist/index.html was not written.')
  }
  return 'Frontend production assets written to client/dist.'
}

function stopTrackedProcess(role) {
  const pid = rememberedPid(role)
  if (!pid) return `No tracked ${role} process.`
  if (isWindows()) {
    runProcess(system32Path('taskkill.exe'), ['/PID', String(pid), '/T', '/F'])
  } else {
    try {
      process.kill(pid, 'SIGTERM')
    } catch {
      // already gone
    }
  }
  forgetProcess(role)
  return `Stopped ${role} (pid ${pid}).`
}

export function stopApiServer() {
  return [stopVisibleConsole('api'), stopTrackedProcess('api'), stopProcessOnPort(3000)].filter(Boolean).join('\n')
}

export function stopFrontendDevServer() {
  return [stopVisibleConsole('frontend'), stopTrackedProcess('frontend'), stopProcessOnPort(5173)]
    .filter(Boolean)
    .join('\n')
}

export function stopLocalServers() {
  return [stopFrontendDevServer(), stopApiServer()].join('\n')
}

export async function stopFullStack() {
  return [stopLocalServers(), await stopDatabaseInstance()].join('\n')
}

export async function deployDevelopmentStack({ skipSeed = false } = {}) {
  const notes = [ensureRepoWritesAllowed(), await startDatabaseInstance(), ensureServerEnvFile()]
  installWorkspaceDependencies()
  notes.push('Installed server and client packages.')
  if (!skipSeed) {
    notes.push(seedDatabase())
  } else {
    notes.push('Database seed skipped.')
  }
  notes.push(await startApiServer({ mode: 'development' }))
  notes.push(await startFrontendDevServer())
  notes.push(
    `Stack: database ${MONGODB_HOST}:${MONGODB_PORT}, API ${API_ORIGIN}, frontend ${FRONTEND_DEV_ORIGIN}.`,
    'Logs: TWA-api and TWA-frontend consoles. Shortcuts: s stop servers, x stop all, Ctrl+C in a log window stops that process.',
  )
  return notes.join('\n')
}

export async function deployProductionStack() {
  const notes = [ensureRepoWritesAllowed(), await startDatabaseInstance(), ensureServerEnvFile()]
  installWorkspaceDependencies()
  notes.push('Installed server and client packages.')
  notes.push(seedDatabase())
  notes.push(buildFrontendAssets())
  notes.push(await startApiServer({ mode: 'production' }))
  notes.push(`Production stack: database ${MONGODB_HOST}:${MONGODB_PORT}, app and API on ${API_ORIGIN}.`)
  return notes.join('\n')
}

export async function readStackStatus() {
  const mongo = await isMongoDbListening()
  const api = await isApiHealthy()
  const frontend = await isFrontendDevHealthy()
  const productionPage = await isHttpOk(API_ORIGIN)
  const state = readRuntimeState()
  return [
    `Database  ${MONGODB_HOST}:${MONGODB_PORT}  ${mongo ? 'listening' : 'down'}`,
    `API       ${API_ORIGIN}/api/health  ${api ? 'ok' : 'down'}`,
    `Frontend  ${FRONTEND_DEV_ORIGIN}  ${frontend ? 'ok' : 'down'}`,
    `Production origin ${API_ORIGIN}  ${productionPage ? 'ok' : 'down'}`,
    `server/.env  ${existsSync(join(serverRoot, '.env')) ? 'yes' : 'no'}`,
    `Runtime home  ${runtimeHome()}`,
    `Tracked processes  ${JSON.stringify(state.processes || {})}`,
  ].join('\n')
}

export function runProjectTests(scope) {
  const lines = []
  if (scope === 'client' || scope === 'both') {
    const exitCode = runNpmCommand(clientRoot, ['run', 'test:pokemon-api'])
    lines.push(`client tests exit ${exitCode}`)
    if (exitCode) throw new Error(`${lines.join('\n')}\nClient tests failed.`)
  }
  if (scope === 'server' || scope === 'both') {
    const exitCode = runNpmCommand(serverRoot, ['test'])
    lines.push(`server tests exit ${exitCode}`)
    if (exitCode) throw new Error(`${lines.join('\n')}\nServer tests failed.`)
  }
  return lines.join('\n') || 'Nothing to run.'
}

export const actionHandlers = {
  'stack.deploy_development': () => deployDevelopmentStack({ skipSeed: false }),
  'stack.deploy_development_skip_seed': () => deployDevelopmentStack({ skipSeed: true }),
  'stack.deploy_production': deployProductionStack,
  'stack.stop': stopFullStack,
  'stack.stop_servers': stopLocalServers,
  'stack.status': readStackStatus,
  'database.start': startDatabaseInstance,
  'database.stop': stopDatabaseInstance,
  'database.seed': seedDatabase,
  'database.health': async () =>
    (await isMongoDbListening())
      ? `MongoDB listening on ${MONGODB_HOST}:${MONGODB_PORT}.`
      : `MongoDB not listening on ${MONGODB_HOST}:${MONGODB_PORT}.`,
  'api.start_development': () => startApiServer({ mode: 'development' }),
  'api.start_production': () => startApiServer({ mode: 'production' }),
  'api.stop': stopApiServer,
  'api.health': async () =>
    (await isApiHealthy()) ? `API ok at ${API_ORIGIN}/api/health.` : `API not responding at ${API_ORIGIN}/api/health.`,
  'frontend.start_development': startFrontendDevServer,
  'frontend.build': buildFrontendAssets,
  'frontend.stop': stopFrontendDevServer,
  'frontend.health': async () =>
    (await isFrontendDevHealthy()) ? `Frontend ok at ${FRONTEND_DEV_ORIGIN}.` : `Frontend not responding at ${FRONTEND_DEV_ORIGIN}.`,
  'tests.client': () => runProjectTests('client'),
  'tests.server': () => runProjectTests('server'),
  'tests.both': () => runProjectTests('both'),
  status: readStackStatus,
  'development.start': () => deployDevelopmentStack({ skipSeed: false }),
  'development.skip_seed': () => deployDevelopmentStack({ skipSeed: true }),
  'production.serve': deployProductionStack,
}
