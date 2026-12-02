import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadInputs } from './inspect-inputs.mjs'

test('读取设备来件，保持收件顺序和原始载荷', async () => {
  const { site, events } = await loadInputs()
  assert.deepEqual(Object.keys(site), ["racks", "sensors", "policy", "teams", "intake"])
  assert.deepEqual(events.map(event => event.receivedAt), [12, 18, 23, 25, 26, 29, 35, 39, 44, 46, 50, 58, 67, 77, 83])
  assert.deepEqual(events.filter(event => event.type === "series").map(event => event.payload), [{"samples": [[7, 31], [12, 38]]}, {"binding": "a9", "samples": [[12, 39], [18, 46]]}, {"samples": [[18, 45], [23, 47]]}, {"binding": "a9", "samples": [[23, 48], [29, 45]]}, {"samples": [[45, 45], [50, 46], [56, 46]]}, {"binding": "a9", "samples": [[65, 29], [72, 28], [76, 28]]}])
})

test('换工作目录仍可查看配套资料', async () => {
  const entry = fileURLToPath(new URL('./inspect-inputs.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [entry], { cwd: tmpdir(), encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).frames, 15)
})

test('坏的设备来件报告具体文件和序号', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'device-input-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  await writeFile(join(directory, 'site.json'), '{}')
  await writeFile(join(directory, 'telemetry.json'), '{"events":[{"type":"no-device"}]}')
  await assert.rejects(loadInputs(directory), /telemetry\.json.*第 1 条/u)
})
