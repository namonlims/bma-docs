// ฉบับบันทึกของหน้า "Claude รู้อะไรจากไหน" (agent-knowledge.html · ผู้ใช้ 1 ธ.ค. 69 เลือก ก = การ์ดที่ 2 ในเมนู Agent Flow)
// อ่าน bma.health (origin/main) + skill/hook/memory ในเครื่องนี้ → agent-knowledge.json
// เก็บแค่ชื่อ · หัวข้อ · คำอธิบายสั้น · จำนวน — ไม่เก็บเนื้อหา memory (หน้านี้อยู่บน Pages สาธารณะ)
// ใช้: node scripts/agent-knowledge-snapshot.mjs [path ของ bma.health · ค่าเริ่ม ~/Desktop/bma.health-main]
import { execSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const repo = process.argv[2] || path.join(os.homedir(), 'Desktop', 'bma.health-main');
const HOME = os.homedir();
const git = (c) => execSync(`git ${c}`, { cwd: repo, maxBuffer: 1e8 }).toString();
try { git('fetch -q origin main'); } catch (e) {}
const REF = 'origin/main';
const show = (p) => { try { return git(`show ${REF}:${p}`); } catch (e) { return ''; } };
const ls = (p) => git(`ls-tree --name-only ${REF} ${p}/`).split('\n').filter(Boolean).map((x) => x.slice(p.length + 1));
const clean = (s, n = 220) => { s = String(s || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '…').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const front = (t) => { const m = t.match(/^---\n([\s\S]*?)\n---/); return m ? m[1] : ''; };
const fval = (fm, k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return m ? m[1].replace(/^["']|["']$/g, '') : ''; };
const heads = (t, lv = '## ') => t.split('\n').filter((l) => l.startsWith(lv)).map((l) => clean(l.slice(lv.length), 90));

// ① rules
const rules = ls('.claude/rules').filter((f) => f.endsWith('.md')).map((f) => {
  const t = show(`.claude/rules/${f}`), fm = front(t);
  const paths = (fm.match(/^\s+-\s+"?([^"\n]+)"?$/gm) || []).map((l) => l.replace(/^\s+-\s+"?|"?$/g, ''));
  const title = (t.split('\n').find((l) => l.startsWith('# ')) || '').slice(2);
  return { name: f.replace(/\.md$/, ''), title: clean(title, 140), always: paths.length === 0, paths, heads: heads(t), kb: Math.round(Buffer.byteLength(t) / 1024) };
});
const claudeMd = heads(show('CLAUDE.md'));
// ③ agents
const agents = ls('.claude/agents').filter((f) => f.endsWith('.md')).map((f) => {
  const fm = front(show(`.claude/agents/${f}`));
  return { name: fval(fm, 'name') || f.replace(/\.md$/, ''), desc: clean(fval(fm, 'description'), 260), model: fval(fm, 'model'), tools: fval(fm, 'tools') };
});
// ④ skills
const skillOf = (txt) => clean(fval(front(txt), 'description'), 200);
const projSkills = ls('.claude/skills').map((d) => ({ name: d, desc: skillOf(show(`.claude/skills/${d}/SKILL.md`)) })).filter((s) => s.desc || s.name);
const userDir = path.join(HOME, '.claude', 'skills');
const userSkills = fs.existsSync(userDir) ? fs.readdirSync(userDir).filter((d) => !d.startsWith('_') && d !== 'synced' && fs.existsSync(path.join(userDir, d, 'SKILL.md')))
  .map((d) => ({ name: d, desc: skillOf(fs.readFileSync(path.join(userDir, d, 'SKILL.md'), 'utf8')) })) : [];
// ⑤ hooks
const HOOK_TH = {
  'token-lint.mjs': 'หลังแก้ไฟล์ · ตรวจสี/ขนาด/fallback ที่ไม่ใช้ token',
  'mock-lint.mjs': 'หลังแก้ src/data · HN ที่ชื่อไม่ตรงทะเบียนกลาง',
  'session-files.mjs': 'จดไฟล์ที่เซสชันนี้แก้ ให้ด่านก่อนจบตรวจเฉพาะงานของเรา',
  'bash-src-guard.mjs': 'เตือนเมื่อแก้ src ผ่าน Bash แทน Edit',
  'stop-check.mjs': 'ก่อนจบ · agent:check (ชิ้น DS · flow docs · Kiosk/Mobile · assets)',
  'session-fetch.sh': 'เริ่มเซสชัน · fetch origin บอกว่าตามหลัง main ไหม',
  'cloud-bootstrap.sh': 'เซสชัน cloud · โหลด memory + skill ส่วนตัว',
  'prompt-reminder.sh': 'ทุกคำสั่ง · เตือนเรื่อง responsive 4 ขนาด',
  'bma-request-log.mjs': 'ทุกคำสั่ง · บันทึกคำสั่งไว้ตรวจย้อนหลัง (npm run requests)',
  'cleanup-headless.sh': 'ก่อนจบ · ปิด headless Chrome ที่ค้าง',
};
const EV_TH = { SessionStart: 'เริ่มเซสชัน', UserPromptSubmit: 'ส่งคำสั่ง', PostToolUse: 'หลังใช้เครื่องมือ', Stop: 'ก่อนจบงาน' };
const hooksFrom = (json, scope) => { let s = {}; try { s = JSON.parse(json); } catch (e) {}
  return Object.entries(s.hooks || {}).flatMap(([ev, arr]) => arr.flatMap((h) => h.hooks.map((x) => {
    const file = (x.command.match(/([\w.-]+\.(?:mjs|sh|js))/) || [])[1] || 'คำสั่ง';
    return { event: ev, when: EV_TH[ev] || ev, matcher: h.matcher || '', file, what: HOOK_TH[file] || '', scope };
  }))); };
const userSettings = path.join(HOME, '.claude', 'settings.json');
const hooks = [...hooksFrom(show('.claude/settings.json'), 'โปรเจกต์'), ...hooksFrom(fs.existsSync(userSettings) ? fs.readFileSync(userSettings, 'utf8') : '{}', 'ส่วนตัว')];
// ⑥ memory (นับอย่างเดียว)
const memDir = path.join(HOME, '.claude', 'projects', '-Users-namonlim-Desktop-bma-health-main', 'memory');
const memIdx = fs.existsSync(path.join(memDir, 'MEMORY.md')) ? fs.readFileSync(path.join(memDir, 'MEMORY.md'), 'utf8') : '';
const memGroups = []; memIdx.split('\n').forEach((l) => { if (l.startsWith('## ')) memGroups.push({ name: l.slice(3).trim(), n: 0 }); else if (memGroups.length) memGroups[memGroups.length - 1].n += (l.match(/\]\(/g) || []).length; });
const memory = { files: fs.existsSync(memDir) ? fs.readdirSync(memDir).filter((f) => f.endsWith('.md') && f !== 'MEMORY.md').length : 0, groups: memGroups };
// Kae-brain
const kb = path.join(HOME, 'bma-health-second-brain', 'wiki', 'handoffs');
const handoffs = fs.existsSync(kb) ? fs.readdirSync(kb).filter((f) => f.endsWith('.md')).length : 0;
const sha = git(`rev-parse ${REF}`).trim(), date = git(`log -1 --format=%cI ${REF}`).trim();
const out = { v: 1, generated: new Date().toISOString(), commit: { sha, date }, claudeMd, rules, agents, projSkills, userSkills, hooks, memory, handoffs };
const dir = path.dirname(new URL(import.meta.url).pathname);
fs.writeFileSync(path.join(dir, '..', 'agent-knowledge.json'), JSON.stringify(out) + '\n');
console.log(`rules ${rules.length} (โหลดเสมอ ${rules.filter((r) => r.always).length}) · agents ${agents.length} · skills ${projSkills.length}+${userSkills.length} · hooks ${hooks.length} · memory ${memory.files} · handoffs ${handoffs} · ${sha.slice(0, 7)}`);
