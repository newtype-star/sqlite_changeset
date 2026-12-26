// Each target consumes the very same u32-framed binary corpus. One native
// executable per target, one line per result. Base64 is output transport only.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, constants, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { branches, chain, fixtures, replacements } from './scenarios.mjs'
import { fixedErrors } from './robustness.mjs'
import { random, sameBytes } from './sqlite.mjs'

const cwd = join(import.meta.dirname, 'runner')

function cases(frames, seed) {
  const commands = []
  const records = []
  function add(ops, bytes, patch = false) {
    const codes = ops.map(op => op + (patch ? 16 : 0))
    records.push(Buffer.concat([Buffer.of(codes.length, ...codes), bytes]))
    for (const code of codes) commands.push(Buffer.concat([Buffer.of(code), bytes]))
  }
  for (const bytes of fixtures()) {
    add([0, 1, 2], bytes, bytes[0] === 0x50)
  }
  for (const [hex] of fixedErrors) {
    add([1, 2], Buffer.from(hex, 'hex'))
  }
  for (let i = 0; i < 15; i++) {
    const { pairs } = chain(i, random(seed, i))
    for (const fmt of ['t', 'p']) add([3], frames(pairs.map(p => p[fmt])), fmt === 'p')
  }
  for (const { log, edit } of replacements()) {
    for (const fmt of ['t', 'p']) {
      const packets = log.map(p => p[fmt])
      add([3], frames(packets.slice(0, 3)), fmt === 'p')
      const branch = Buffer.concat(packets.slice(0, 2))
      add([4, 5, 6], frames([branch, edit[fmt]]), fmt === 'p')
    }
  }
  for (let i = 0; i < 11; i++) {
    const { local, remote } = branches(i, random(seed, i))
    for (const fmt of ['t', 'p']) {
      const input = frames([local[fmt], remote[fmt]])
      add([4, 5, 6], input, fmt === 'p')
    }
  }
  return { commands, corpus: frames(records) }
}

export function cross(api, frames, seed, native) {
  const { commands, corpus } = cases(frames, seed)
  const expected = commands.map(c => api.lib.replay(c))
  const targets = native ? ['wasm', 'wasm-gc', 'native'] : ['wasm', 'wasm-gc']
  const build = join(cwd, '_build')
  mkdirSync(build, { recursive: true })
  const dir = mkdtempSync(join(build, 'cross-'))
  const input = join(dir, 'inputs.bin')
  const embedded = join(dir, 'embed.mbt')
  const generated = join(cwd, 'replay', 'corpus.mbt')
  let owner = false
  try {
    writeFileSync(input, corpus)
    execFileSync('moon', ['tool', 'embed', '--binary', '--input', input,
      '--output', embedded, '--name', 'corpus'], { cwd, stdio: 'inherit' })
    appendFileSync(embedded, '\n///|\nfn init {\n  inputs.push(corpus)\n}\n')
    copyFileSync(embedded, generated, constants.COPYFILE_EXCL)
    owner = true
    for (const target of targets) {
      const stdout = execFileSync('moon',
        ['run', 'replay', '--target', target, '--release', '--frozen', '--deny-warn'],
        { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] })
      const lines = stdout.trim().split(/\r?\n/)
      assert.equal(lines.length, commands.length, target + ' result count')
      lines.forEach((line, i) => {
        const actual = Buffer.from(line, 'base64')
        assert.equal(line, actual.toString('base64'), target + ' non-canonical output')
        sameBytes(actual, expected[i], target + ' frame ' + i + ' opcode ' + commands[i][0])
      })
    }
  } finally {
    if (owner) rmSync(generated)
    rmSync(dir, { recursive: true, force: true })
  }
  const output = frames(expected)
  return {
    seed, targets: ['js', ...targets], cases: commands.length,
    perOperation: Object.fromEntries(['codec', 'compatible', 'strict', 'group', 'abort', 'preferLocal', 'preferRemote']
      .map((name, op) => [name, commands.filter(c => (c[0] & 15) === op).length])),
    inputBytes: corpus.length, resultBytes: output.length,
    resultSha256: createHash('sha256').update(output).digest('hex')
  }
}
