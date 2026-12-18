// @ts-check
// Moves the cask to the version every user is offered.
//
//   node scripts/update-cask.mjs check                           prints the update as step outputs
//   node scripts/update-cask.mjs write <version> <arm> <intel>   writes it, with the dmgs' SHA-256
//
// A release on GitHub is not enough. The app asks the download service first, where a signed list,
// sources.json, can offer a version to some people only, pause it or block it. While it does, the
// cask waits. Without such a list, the service and GitHub must name the same latest release. The
// list's signature is not checked here: it only says when, and the files come from GitHub.

import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const DOWNLOADS = 'https://yuyu-code-download.anzhiyu.com'
const RELEASES = 'https://api.github.com/repos/yuyu-works/yuyu-code/releases'
const CASK = new URL('../Casks/yuyu-code.rb', import.meta.url)

const VERSION = /^\d+\.\d+\.\d+$/
const SHA256 = /^[0-9a-f]{64}$/

/**
 * @typedef {{ stable: { version: string | null, rolloutPercent: number, paused: boolean },
 *   blockedVersions: string[] }} Rollout
 * @typedef {{ update: string } | { wait: string } | { withdrawn: string }} Decision
 */

/** @param {string} a @param {string} b */
export function compare(a, b) {
  const [left, right] = [a, b].map((version) => version.split('.').map(Number))
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2]
}

/** The rollout in the body of sources.json, null when it has none. @param {string} body */
export function readRollout(body) {
  const { payload } = JSON.parse(body)
  const { channels } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  if (channels === undefined) return null
  const { stable, blockedVersions } = channels
  if (
    !(stable.version === null || VERSION.test(stable.version)) ||
    !Number.isInteger(stable.rolloutPercent) ||
    typeof stable.paused !== 'boolean' ||
    !Array.isArray(blockedVersions)
  ) {
    throw new Error('sources.json has a rollout this script cannot read')
  }
  return /** @type {Rollout} */ (channels)
}

/**
 * @param {{ cask: string, rollout: Rollout | null, downloads: string, github: string }} versions
 *   `downloads` and `github` are the latest release each of them names.
 * @returns {Decision}
 */
export function decide({ cask, rollout, downloads, github }) {
  if (rollout?.blockedVersions.includes(cask)) return { withdrawn: `${cask} is blocked` }
  let offered = downloads
  if (rollout) {
    const { version, rolloutPercent, paused } = rollout.stable
    if (!version) return { wait: 'the rollout offers no stable version' }
    if (paused) return { wait: `${version} is paused` }
    if (rollout.blockedVersions.includes(version)) return { wait: `${version} is blocked` }
    if (rolloutPercent !== 100) return { wait: `${version} is offered to ${rolloutPercent}%` }
    offered = version
  } else if (downloads !== github) {
    return { wait: `the download service has ${downloads} and GitHub has ${github}` }
  }
  const order = compare(offered, cask)
  if (order < 0) return { withdrawn: `the cask has ${cask}, and everyone is offered ${offered}` }
  return order === 0 ? { wait: `${cask} is up to date` } : { update: offered }
}

/**
 * The cask with another version and checksums.
 * @param {string} text @param {{ version: string, arm: string, intel: string }} release
 */
export function writeCask(text, { version, arm, intel }) {
  if (!VERSION.test(version)) throw new Error(`${version} is not a version X.Y.Z`)
  for (const sum of [arm, intel]) {
    if (!SHA256.test(sum)) throw new Error(`${sum} is not a SHA-256`)
  }
  /** @type {[RegExp, string][]} */
  const changes = [
    [/^( {2}version )"[^"]*"$/gm, version],
    [/^( {2}sha256 arm: +)"[^"]*"(?=,$)/gm, arm],
    [/^( +intel: )"[^"]*"$/gm, intel],
  ]
  return changes.reduce((cask, [line, value]) => {
    if (cask.match(line)?.length !== 1) throw new Error(`the cask has no single line like ${line}`)
    return cask.replace(line, `$1"${value}"`)
  }, text)
}

/** @param {string} text */
export function caskVersion(text) {
  const version = /^ {2}version "(.*)"$/m.exec(text)?.[1]
  if (!version || !VERSION.test(version)) throw new Error('the cask has no version X.Y.Z')
  return version
}

/** @param {string} url @param {RequestInit} [options] */
const get = (url, options) => fetch(url, { signal: AbortSignal.timeout(30_000), ...options })

/** A release from GitHub's API. @param {string} path */
async function release(path) {
  const token = process.env.GITHUB_TOKEN
  const response = await get(`${RELEASES}/${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`)
  return response.json()
}

async function rolloutNow() {
  const response = await get(`${DOWNLOADS}/sources.json`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`sources.json answered ${response.status}`)
  return readRollout(await response.text())
}

async function downloadsLatest() {
  const response = await get(`${DOWNLOADS}/latest`, { redirect: 'manual' })
  const version = /\/tag\/v(\d+\.\d+\.\d+)$/.exec(response.headers.get('location') ?? '')?.[1]
  if (!version) throw new Error(`${DOWNLOADS}/latest leads to no release`)
  return version
}

/** The SHA-256 of both dmgs of a release, as GitHub took them. @param {string} version */
async function checksums(version) {
  const { draft, prerelease, assets } = await release(`tags/v${version}`)
  if (draft || prerelease) throw new Error(`v${version} is not a full release`)
  const [arm, intel] = ['arm64', 'x64'].map((arch) => {
    const name = `Yuyu-Code-${version}-${arch}.dmg`
    const asset = assets.find((/** @type {{ name: string }} */ item) => item.name === name)
    const sum = asset?.digest?.replace(/^sha256:/, '')
    if (!sum || !SHA256.test(sum)) throw new Error(`v${version} has no ${name} with a SHA-256`)
    return sum
  })
  return { version, arm, intel }
}

async function check() {
  const [rollout, downloads, latest] = await Promise.all([
    rolloutNow(),
    downloadsLatest(),
    release('latest'),
  ])
  const decision = decide({
    cask: caskVersion(readFileSync(CASK, 'utf8')),
    rollout,
    downloads,
    github: latest.tag_name.replace(/^v/, ''),
  })
  if ('withdrawn' in decision) {
    throw new Error(`${decision.withdrawn}. Put the cask back to an earlier version by hand.`)
  }
  if ('wait' in decision) {
    console.error(`No update: ${decision.wait}`)
    return
  }
  console.error(`Update to ${decision.update}`)
  for (const [name, value] of Object.entries(await checksums(decision.update))) {
    console.log(`${name}=${value}`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [command, version, arm, intel] = process.argv.slice(2)
  if (command === 'check') await check()
  else if (command === 'write') {
    writeFileSync(CASK, writeCask(readFileSync(CASK, 'utf8'), { version, arm, intel }))
  } else {
    console.error('usage: update-cask.mjs check | write <version> <arm> <intel>')
    process.exitCode = 2
  }
}
