import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { caskVersion, compare, decide, readRollout, writeCask } from './update-cask.mjs'

const CASK = readFileSync(new URL('../Casks/yuyu-code.rb', import.meta.url), 'utf8')
const none = { cask: '0.2.0', rollout: null, downloads: '0.2.0', github: '0.2.0' }

/** @param {object} stable @param {string[]} [blockedVersions] */
const rollout = (stable, blockedVersions = []) => ({
  stable: { version: '0.2.1', rolloutPercent: 100, paused: false, ...stable },
  blockedVersions,
})

test('compares versions by number', () => {
  assert.ok(compare('0.10.0', '0.9.9') > 0)
  assert.ok(compare('1.0.0', '0.99.0') > 0)
  assert.equal(compare('0.2.0', '0.2.0'), 0)
})

test('without a rollout, follows the release both places name', () => {
  assert.ok('wait' in decide(none))
  assert.deepEqual(decide({ ...none, downloads: '0.2.1', github: '0.2.1' }), { update: '0.2.1' })
  assert.ok('wait' in decide({ ...none, github: '0.2.1' }))
  assert.ok('wait' in decide({ ...none, downloads: '0.2.1' }))
})

test('waits for a rollout to reach everyone', () => {
  const at = (/** @type {object} */ stable, /** @type {string[]} */ blocked) =>
    decide({ ...none, rollout: rollout(stable, blocked), github: '0.2.1' })
  assert.deepEqual(at({}, []), { update: '0.2.1' })
  for (const stable of [
    { rolloutPercent: 99 },
    { rolloutPercent: 0 },
    { paused: true },
    { version: null },
    { version: '0.2.0' },
  ]) {
    assert.ok('wait' in at(stable, []), JSON.stringify(stable))
  }
  assert.ok('wait' in at({}, ['0.2.1']))
})

test('reports a version that was taken back', () => {
  assert.ok('withdrawn' in decide({ ...none, cask: '0.2.1' }))
  assert.ok('withdrawn' in decide({ ...none, rollout: rollout({}, ['0.2.0']) }))
  assert.ok('withdrawn' in decide({ ...none, cask: '0.2.2', rollout: rollout({}) }))
})

test('reads the rollout from the signed list', () => {
  const body = (/** @type {object} */ list) =>
    JSON.stringify({
      payload: Buffer.from(JSON.stringify(list)).toString('base64url'),
      signature: '',
    })
  assert.equal(readRollout(body({ serial: 1 })), null)
  assert.deepEqual(readRollout(body({ channels: rollout({}) })), rollout({}))
  assert.throws(() => readRollout(body({ channels: rollout({ rolloutPercent: '100' }) })))
  assert.throws(() => readRollout(body({ channels: {} })))
  assert.throws(() => readRollout('<html>'))
})

test('writes the version and both checksums, and nothing else', () => {
  const [arm, intel] = ['a'.repeat(64), 'b'.repeat(64)]
  const next = writeCask(CASK, { version: '9.8.7', arm, intel })
  assert.equal(caskVersion(next), '9.8.7')
  const changed = next.split('\n').filter((line, index) => line !== CASK.split('\n')[index])
  assert.deepEqual(changed, [
    '  version "9.8.7"',
    `  sha256 arm:   "${arm}",`,
    `         intel: "${intel}"`,
  ])
  assert.throws(() => writeCask(CASK, { version: '9.8.7-beta.1', arm, intel }))
  assert.throws(() => writeCask(CASK, { version: '9.8.7', arm: 'no', intel }))
  assert.throws(() => writeCask('', { version: '9.8.7', arm, intel }))
})
