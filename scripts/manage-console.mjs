#!/usr/bin/env node
// Sysadmin console: left actions, right description, Enter opens a submenu.

import readline from 'node:readline'
import { actionHandlers } from './manage-environment.mjs'

const ESC = '\x1b'
const ansi = {
  reset: `${ESC}[0m`,
  bold: `${ESC}[1m`,
  dim: `${ESC}[2m`,
  reverse: `${ESC}[7m`,
  accent: `${ESC}[38;5;125m`,
  muted: `${ESC}[38;5;245m`,
  panel: `${ESC}[38;5;252m`,
  border: `${ESC}[38;5;95m`,
}

const menuCatalog = {
  root: {
    title: 'TWA  ·  local stack console',
    items: [
      ['stack', 'Stack', 'Deploy or stop the full local environment: MongoDB, Express API, and Vue frontend.'],
      ['database', 'Database', 'Start, stop, health-check, and seed the MongoDB instance on 127.0.0.1:27017.'],
      ['api', 'API', 'Start or stop the Express server. Development uses watch mode. Production serves /api and client/dist.'],
      ['frontend', 'Frontend', 'Start Vite on :5173, build production assets, or stop the Vite process.'],
      ['tests', 'Tests', 'Run client and server automated checks. These do not need MongoDB.'],
      ['stack.stop_servers', 'Stop local servers', 'Stop API :3000 and Vite :5173 (closes their log consoles). Shortcut: s. MongoDB stays up.'],
      ['status', 'Status', 'Probe database, API /api/health, Vite :5173, and the production origin :3000.'],
      ['quit', 'Quit', 'Leave this menu. Servers keep running until you press s, x, or Stop.'],
    ],
  },
  stack: {
    title: 'Stack',
    items: [
      ['stack.deploy_development', 'Deploy development', 'Start MongoDB if needed (service, Docker, PATH, or portable Community Server), install packages, seed Pokémon, start Express watch on :3000, start Vite on :5173 with /api proxy.'],
      ['stack.deploy_development_skip_seed', 'Deploy development (no seed)', 'Same as development deploy, but does not run npm run seed.'],
      ['stack.deploy_production', 'Deploy production', 'Start MongoDB, seed, build Vue, then NODE_ENV=production Express serves client/dist and /api on :3000.'],
      ['stack.stop_servers', 'Stop local servers', 'Close TWA-api and TWA-frontend log consoles and free :3000 / :5173. Shortcut: s.'],
      ['stack.stop', 'Stop all', 'Stop local servers and MongoDB. Shortcut: x.'],
      ['stack.status', 'Health', 'One-shot health of database, API, and frontend.'],
      ['back', 'Back', 'Return to the main menu.'],
    ],
  },
  database: {
    title: 'Database',
    items: [
      ['database.start', 'Start instance', 'Bring MongoDB up on 127.0.0.1:27017. Tries Windows service, Docker (twa-mongodb), mongod on PATH, then a portable Community Server in LocalAppData.'],
      ['database.stop', 'Stop instance', 'Stop the Docker container, Windows MongoDB service, or tracked mongod process.'],
      ['database.seed', 'Seed Pokémon', 'npm run seed in server/. Upserts at least 10 documents by name. Safe to run twice.'],
      ['database.health', 'Health check', 'TCP probe of 127.0.0.1:27017.'],
      ['back', 'Back', 'Return to the main menu.'],
    ],
  },
  api: {
    title: 'API',
    items: [
      ['api.start_development', 'Start development', 'Ensure MongoDB, then npm run dev in server/ (watch). Health: http://127.0.0.1:3000/api/health.'],
      ['api.start_production', 'Start production', 'Ensure MongoDB, then NODE_ENV=production npm start. Serves /api and, if built, client/dist.'],
      ['api.stop', 'Stop', 'Stop the tracked Express process started from this console.'],
      ['api.health', 'Health check', 'GET http://127.0.0.1:3000/api/health.'],
      ['back', 'Back', 'Return to the main menu.'],
    ],
  },
  frontend: {
    title: 'Frontend',
    items: [
      ['frontend.start_development', 'Start Vite', 'npm run manage in client/. Vue on http://127.0.0.1:5173, proxy /api to the API.'],
      ['frontend.build', 'Build assets', 'vite build into client/dist for production Express.'],
      ['frontend.stop', 'Stop Vite', 'Stop the tracked Vite process started from this console.'],
      ['frontend.health', 'Health check', 'GET http://127.0.0.1:5173.'],
      ['back', 'Back', 'Return to the main menu.'],
    ],
  },
  tests: {
    title: 'Tests',
    items: [
      ['tests.client', 'Client', 'npm run test:pokemon-api in client/.'],
      ['tests.server', 'Server', 'npm test in server/.'],
      ['tests.both', 'Client and server', 'Client suite, then server suite.'],
      ['back', 'Back', 'Return to the main menu.'],
    ],
  },
}

const submenuIds = new Set(['stack', 'database', 'api', 'frontend', 'tests'])

let usingAlternateScreen = false

function setCursorHidden(isHidden) {
  process.stdout.write(isHidden ? `${ESC}[?25l` : `${ESC}[?25h`)
}

function enterAlternateScreen() {
  if (usingAlternateScreen) return
  // ?7l turns off autowrap. A line that fills the terminal width otherwise
  // wraps, so the next arrow-key paint writes onto the wrong rows.
  process.stdout.write(`${ESC}[?1049h${ESC}[?25l${ESC}[?7l${ESC}[H${ESC}[2J`)
  usingAlternateScreen = true
}

function leaveAlternateScreen() {
  if (!usingAlternateScreen) return
  process.stdout.write(`${ESC}[?7h${ESC}[?25h${ESC}[?1049l`)
  usingAlternateScreen = false
}

function paintLines(lines) {
  const chunks = [`${ESC}[?2026h`]
  for (let row = 0; row < lines.length; row += 1) {
    chunks.push(`${ESC}[${row + 1};1H${lines[row]}${ESC}[K`)
  }
  chunks.push(`${ESC}[${lines.length + 1};1H${ESC}[J${ESC}[?2026l`)
  process.stdout.write(chunks.join(''))
}

function readTerminalSize() {
  const physicalColumns = Number(process.stdout.columns) || 80
  const physicalRows = Number(process.stdout.rows) || 24
  const columnCount = Math.max(40, Math.min(physicalColumns - 1, 139))
  const rowCount = Math.max(12, Math.min(physicalRows, 40))
  return { columnCount, rowCount }
}

function wrapText(text, width) {
  const words = text.split(/\s+/)
  const lines = []
  let currentLine = ''
  for (const word of words) {
    const trial = currentLine ? `${currentLine} ${word}` : word
    if (trial.length <= width) currentLine = trial
    else {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    }
  }
  if (currentLine) lines.push(currentLine)
  return lines.length ? lines : ['']
}

function clipPad(text, width) {
  const clipped = text.length > width ? text.slice(0, width) : text
  return clipped.padEnd(width)
}

function renderMenuFrame(menuId, selectedIndex) {
  const { columnCount, rowCount } = readTerminalSize()
  const leftWidth = Math.min(36, Math.max(16, Math.floor((columnCount - 3) * 0.42)))
  const rightWidth = columnCount - leftWidth - 3
  const bodyRowCount = Math.max(4, rowCount - 6)
  const menu = menuCatalog[menuId]
  const items = menu.items
  const [itemId, , description] = items[selectedIndex]
  const hasSubmenu = submenuIds.has(itemId)
  const horizontalRule = '-'.repeat(columnCount - 2)
  const leftRule = '-'.repeat(leftWidth)
  const rightRule = '-'.repeat(rightWidth)
  const lines = []
  lines.push(`${ansi.border}+${horizontalRule}+${ansi.reset}`)
  lines.push(
    `${ansi.border}|${ansi.reset}${ansi.bold}${ansi.accent}${clipPad(` ${menu.title}`, columnCount - 2)}${ansi.reset}${ansi.border}|${ansi.reset}`,
  )
  lines.push(`${ansi.border}+${leftRule}+${rightRule}+${ansi.reset}`)
  const textWidth = Math.max(8, rightWidth - 2)
  const descriptionLines = wrapText(description, textWidth)
  const hint = hasSubmenu
    ? 'Enter opens this submenu. The right panel always shows the highlighted item.'
    : 'Enter runs this action. Esc or Back returns to the parent menu.'
  descriptionLines.push('')
  descriptionLines.push(...wrapText(hint, textWidth))
  for (let row = 0; row < bodyRowCount; row += 1) {
    let leftCell
    if (row < items.length) {
      const [id, label] = items[row]
      const marker = submenuIds.has(id) ? '>' : ' '
      const text = clipPad(` ${label} ${marker}`, leftWidth)
      leftCell = row === selectedIndex ? `${ansi.reverse}${ansi.bold}${text}${ansi.reset}` : `${ansi.panel}${text}${ansi.reset}`
    } else leftCell = ' '.repeat(leftWidth)
    const rightCell =
      row < descriptionLines.length ? clipPad(` ${descriptionLines[row]}`, rightWidth) : ' '.repeat(rightWidth)
    lines.push(
      `${ansi.border}|${ansi.reset}${leftCell}${ansi.border}|${ansi.reset}${ansi.muted}${rightCell}${ansi.reset}${ansi.border}|${ansi.reset}`,
    )
  }
  lines.push(`${ansi.border}+${horizontalRule}+${ansi.reset}`)
  const help = clipPad(' s stop servers   x stop all   Enter run   Esc back   q quit', columnCount - 2)
  lines.push(`${ansi.border}|${ansi.reset}${ansi.dim}${help}${ansi.reset}${ansi.border}|${ansi.reset}`)
  lines.push(`${ansi.border}+${horizontalRule}+${ansi.reset}`)
  paintLines(lines)
}

function readKeypress() {
  return new Promise((resolve) => {
    const onKey = (_str, key) => {
      if (!key) return
      process.stdin.off('keypress', onKey)
      if (key.ctrl && key.name === 'c') return resolve('quit')
      if (key.name === 'up' || key.name === 'k') return resolve('up')
      if (key.name === 'down' || key.name === 'j') return resolve('down')
      if (key.name === 'left' || key.name === 'escape' || key.name === 'backspace' || key.name === 'h') {
        return resolve('back')
      }
      if (key.name === 'return' || key.name === 'right' || key.name === 'l') return resolve('enter')
      if (key.name === 's') return resolve('stop-servers')
      if (key.name === 'x') return resolve('stop-all')
      if (key.name === 'q') return resolve('quit')
      resolve('')
    }
    process.stdin.on('keypress', onKey)
  })
}

async function waitForReturnToMenu(title, body) {
  process.stdout.write(
    `\n${ansi.bold}${ansi.accent}${title}${ansi.reset}\n\n${body}\n\n${ansi.dim}Press any key to return to the menu.${ansi.reset}\n`,
  )
  if (process.stdin.isTTY) process.stdin.setRawMode(true)
  setCursorHidden(false)
  await readKeypress()
}

async function runMenuSession() {
  readline.emitKeypressEvents(process.stdin)
  if (!process.stdin.isTTY) {
    console.error('No TTY. Use: node scripts/manage-console.mjs --run stack.deploy_development')
    return 2
  }
  process.stdin.setRawMode(true)
  enterAlternateScreen()
  const menuStack = ['root']
  let selectedIndex = 0
  const paintMenu = () => {
    const menuId = menuStack[menuStack.length - 1]
    const items = menuCatalog[menuId].items
    selectedIndex = Math.max(0, Math.min(selectedIndex, items.length - 1))
    renderMenuFrame(menuId, selectedIndex)
  }
  const onResize = () => paintMenu()
  process.stdout.on('resize', onResize)
  const runAction = async (actionId, title) => {
    leaveAlternateScreen()
    if (process.stdin.isTTY) process.stdin.setRawMode(false)
    setCursorHidden(false)
    try {
      const result = await actionHandlers[actionId]()
      await waitForReturnToMenu(title, result)
    } catch (err) {
      await waitForReturnToMenu(title, err instanceof Error ? err.message : String(err))
    }
    enterAlternateScreen()
    if (process.stdin.isTTY) process.stdin.setRawMode(true)
  }
  try {
    paintMenu()
    while (true) {
      const menuId = menuStack[menuStack.length - 1]
      const items = menuCatalog[menuId].items
      const key = await readKeypress()
      if (key === '') continue
      if (key === 'quit') return 0
      if (key === 'stop-servers') await runAction('stack.stop_servers', 'Stop local servers')
      else if (key === 'stop-all') await runAction('stack.stop', 'Stop all')
      else if (key === 'up') selectedIndex = (selectedIndex - 1 + items.length) % items.length
      else if (key === 'down') selectedIndex = (selectedIndex + 1) % items.length
      else if (key === 'back') {
        if (menuStack.length > 1) {
          menuStack.pop()
          selectedIndex = 0
        } else return 0
      } else if (key === 'enter') {
        const itemId = items[selectedIndex][0]
        if (itemId === 'back') {
          menuStack.pop()
          selectedIndex = 0
        } else if (itemId === 'quit') return 0
        else if (submenuIds.has(itemId)) {
          menuStack.push(itemId)
          selectedIndex = 0
        } else if (actionHandlers[itemId]) {
          await runAction(itemId, items[selectedIndex][1])
        }
      }
      paintMenu()
    }
  } finally {
    process.stdout.off('resize', onResize)
    if (process.stdin.isTTY) process.stdin.setRawMode(false)
    leaveAlternateScreen()
  }
}

async function runNamedAction(target) {
  const aliases = {
    dev: 'stack.deploy_development',
    development: 'stack.deploy_development',
    'development.start': 'stack.deploy_development',
    'development.skip_seed': 'stack.deploy_development_skip_seed',
    prod: 'stack.deploy_production',
    production: 'stack.deploy_production',
    'production.serve': 'stack.deploy_production',
  }
  const actionId = aliases[target] || target
  if (!actionHandlers[actionId]) {
    console.error(`Unknown action ${target}. Try stack.deploy_development.`)
    return 2
  }
  try {
    console.log(await actionHandlers[actionId]())
    return 0
  } catch (err) {
    console.error(err instanceof Error ? err.message : err)
    return 1
  }
}

const argv = process.argv.slice(2)
if (argv[0] === '-h' || argv[0] === '--help') {
  console.log('node scripts/manage-console.mjs')
  console.log('node scripts/manage-console.mjs --run stack.deploy_development')
  process.exit(0)
}
if (argv[0] === '--run' && argv[1]) process.exit(await runNamedAction(argv[1]))
if (argv[0] && !argv[0].startsWith('-')) process.exit(await runNamedAction(argv[0]))
process.exit(await runMenuSession())
