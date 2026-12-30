#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';

const root = process.cwd();
let failures = 0;

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failures += 1;
}

function collectMarkdownFiles(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files;
}

// 1. Validate top-level skills/*/SKILL.md frontmatter
const skillsDir = join(root, 'skills');
const skillDirs = readdirSync(skillsDir, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();

for (const dirName of skillDirs) {
  const skillFile = join(skillsDir, dirName, 'SKILL.md');
  if (!existsSync(skillFile)) {
    fail(`Missing SKILL.md in skills/${dirName}`);
    continue;
  }
  const content = readFileSync(skillFile, 'utf8');
  const fmMatch = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fmMatch) {
    fail(`Missing YAML frontmatter in skills/${dirName}/SKILL.md`);
    continue;
  }
  const fm = fmMatch[1];
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const descMatch = fm.match(/^description:\s*(.+)$/m);
  const name = nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, '') : '';
  const desc = descMatch ? descMatch[1].trim().replace(/^["']|["']$/g, '') : '';

  if (name !== dirName) {
    fail(`Frontmatter name "${name}" does not match directory "skills/${dirName}"`);
  }
  if (!desc.startsWith('Use when')) {
    fail(`Frontmatter description in skills/${dirName}/SKILL.md must start with "Use when"`);
  }
}
console.log(`ok: ${skillDirs.length} skill frontmatter(s) checked`);

// 2. Validate relative Markdown links in README, CLAUDE.md, rules/, skills/
const mdFiles = [
  join(root, 'README.md'),
  join(root, 'CLAUDE.md'),
  ...collectMarkdownFiles(join(root, 'rules')),
  ...collectMarkdownFiles(skillsDir),
].filter((f) => existsSync(f));

let linkCount = 0;
for (const file of mdFiles) {
  const raw = readFileSync(file, 'utf8');
  // Strip fenced code blocks to avoid false positives on example snippets
  const content = raw.replace(/```[\s\S]*?```/g, '');
  for (const match of content.matchAll(/\]\(([^)#\s]+)(?:#[^)]+)?\)/g)) {
    const target = match[1];
    if (/^(https?:|mailto:|file:|#)/i.test(target)) continue;
    linkCount += 1;
    const resolved = resolve(dirname(file), target);
    if (!existsSync(resolved)) {
      fail(`Broken link in ${relative(root, file)} -> ${target}`);
    }
  }
}
console.log(`ok: ${linkCount} relative link(s) checked across ${mdFiles.length} file(s)`);

// 3. Optionally run installed write-notes-like-deepseek verification scripts
const home = homedir();
const noteScriptCandidates = [
  process.env.NOTES_SKILL_DIR && join(process.env.NOTES_SKILL_DIR, 'scripts'),
  join(root, '.agents/skills/write-notes-like-deepseek/scripts'),
  join(home, '.gemini/config/skills/write-notes-like-deepseek/scripts'),
  join(home, '.claude/skills/write-notes-like-deepseek/scripts'),
  join(home, '.codex/skills/write-notes-like-deepseek/scripts'),
].filter(Boolean);

const noteScriptsDir = noteScriptCandidates.find((d) =>
  existsSync(join(d, 'verify-agent-note-tree.ts')),
);

if (noteScriptsDir) {
  for (const script of [
    'verify-agent-note-tree.ts',
    'verify-agent-note-format.ts',
    'verify-archived-agent-notes.ts',
  ]) {
    try {
      execFileSync(process.execPath, [join(noteScriptsDir, script)], {
        cwd: root,
        stdio: 'inherit',
      });
    } catch {
      fail(`Note verification failed: ${script}`);
    }
  }
} else {
  console.log('skip: write-notes-like-deepseek scripts not found (set NOTES_SKILL_DIR to enable)');
}

if (failures > 0) {
  console.error(`\nTotal failures: ${failures}`);
  process.exit(1);
}
console.log('All repository checks passed.');
