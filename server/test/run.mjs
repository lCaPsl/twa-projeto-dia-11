import { tests } from './harness.mjs'
import './schema.test.mjs'
import './contract.test.mjs'
import './types.test.mjs'
import './moves.test.mjs'
import './files.test.mjs'
import { closeHttp } from './http.test.mjs'

let passed = 0
for (const { name, fn } of tests) {
  try {
    await fn()
    passed += 1
    console.log('ok -', name)
  } catch (err) {
    console.error('FAIL -', name)
    console.error(err)
    process.exitCode = 1
  }
}

await closeHttp()
if (process.exitCode) console.error('\nSome tests failed')
else console.log(`\n${passed} tests passed`)
