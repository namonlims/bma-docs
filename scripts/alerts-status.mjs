#!/usr/bin/env node
// ตรวจว่าโค้ด bma.health main เปลี่ยนจุด Alert/Notification ไปกี่จุด นับจากโค้ดที่ทะเบียนใช้ (ที่มาโค้ด)
// ใช้โดย .github/workflows/alerts-status.yml (ปุ่ม "อัปเดตตอนนี้" ในหน้า web-alerts-notifications.html · ผู้ใช้ 30 พ.ย. 69 1ข)
//   node scripts/alerts-status.mjs --new <bma.health main> --old <bma.health ที่ที่มาโค้ด> --data web-alerts-notifications.js --out web-alerts-status.json
// ไม่แก้ทะเบียน — เขียนแค่ผลตรวจ (จุดที่เพิ่ม/เปลี่ยน · จุดที่หาย) ให้หน้าเว็บแสดง
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import vm from 'node:vm'

const args = process.argv.slice(2)
const opt = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : '' }
const NEW = opt('new'), OLD = opt('old'), DATA = opt('data'), OUT = opt('out')
const LIMIT = 400

const ctx = { window: {} }
vm.runInNewContext(readFileSync(DATA, 'utf8'), ctx)
const D = ctx.window.ALERTS_NOTIFICATIONS || {}

const git = (dir, ...a) => { try { return execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() } catch { return '' } }
const extractor = join(NEW, 'scripts/ba/extract-alert-sites.mjs')
function sites(root, tag) {
  const out = join(tmpdir(), `alert-sites-${tag}.json`)
  execFileSync('node', [extractor, '--root', root, '--out', out], { stdio: 'inherit', env: process.env })
  return JSON.parse(readFileSync(out, 'utf8'))
}
const text = (s) => s.texts.join(' ').replace(/\s+/g, ' ').trim().slice(0, 160)
const key = (s) => `${s.file}|${s.comp}|${text(s)}`
const index = (list) => { const m = new Map(); list.forEach((s) => { if (!m.has(key(s))) m.set(key(s), { file: s.file, comp: s.comp, text: text(s) }) }); return m }

const now = index(sites(NEW, 'new'))
const then = index(sites(OLD, 'old'))
const added = [...now.keys()].filter((k) => !then.has(k)).sort().map((k) => now.get(k))
const removed = [...then.keys()].filter((k) => !now.has(k)).sort().map((k) => then.get(k))

const status = {
  checkedAt: new Date().toISOString(),
  main: { sha: git(NEW, 'rev-parse', 'HEAD'), date: git(NEW, 'log', '-1', '--format=%cI') },
  register: { updated: D.updated || '', source: D.source || '', sha: git(OLD, 'rev-parse', 'HEAD') },
  sites: now.size,
  addedCount: added.length,
  removedCount: removed.length,
  added: added.slice(0, LIMIT),
  removed: removed.slice(0, LIMIT)
}
writeFileSync(OUT, JSON.stringify(status, null, 1) + '\n')
console.log(`จุดในโค้ด ${now.size} · เพิ่ม/เปลี่ยน ${added.length} · หาย ${removed.length} (เทียบ ${status.register.source} → ${status.main.sha.slice(0, 8)})`)
