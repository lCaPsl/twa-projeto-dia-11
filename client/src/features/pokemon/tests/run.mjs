// Runs the Pokémon unit tests, then the integration tests. No live network.
import { runRegistered } from './support/harness.mjs'
import './unit/parse-key.test.mjs'
import './unit/list-page.test.mjs'
import './integration/list-pokemon.test.mjs'
import './integration/get-pokemon.test.mjs'
import './integration/contract.test.mjs'
import './integration/local-pokemon.test.mjs'
import './integration/m1-criteria.test.mjs'
import './integration/m2-criteria.test.mjs'
import './integration/http.test.mjs'

const passed = await runRegistered()
if (process.exitCode) console.error('\nSome tests failed')
else console.log(`\n${passed} tests passed`)
