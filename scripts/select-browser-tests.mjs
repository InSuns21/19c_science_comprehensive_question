import { execFileSync } from 'node:child_process';
import { appendFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const isEpisode = path => /^(?:index|episode-\d+)\.html$/.test(path);
const staticOnly = path =>
  /^(?:AGENTS|DESIGN|PLAN|README)\.md$/.test(path) ||
  /^(?:plan|plan_progress|plan_done|docs)\/.+\.md$/.test(path) ||
  path === 'plan/tasks.json' ||
  path === 'scripts/check-physics.mjs' ||
  path === 'scripts/check-plans.mjs';

// Unknown/shared paths deliberately fall back to the complete browser suite.
// A removed episode must also take the full path so stale expectations fail.
export function selectBrowserTests(changed, inventory) {
  const pages = new Set();
  let catalog = false;
  for (const path of changed) {
    if (staticOnly(path)) continue;
    if (path === 'series.html') { catalog = true; continue; }
    const spec = path.match(/^scripts\/episode-specs\/((?:index|episode-\d+))\.json$/);
    const page = spec ? spec[1]+'.html' : path;
    if (!isEpisode(page) || !inventory.includes(page)) return { mode: 'full', pages: [], catalog: true };
    pages.add(page);
  }
  return pages.size || catalog
    ? { mode: 'selected', pages: inventory.filter(page => pages.has(page)), catalog }
    : { mode: 'none', pages: [], catalog: false };
}

export function getChangedPaths(event, base, git = execFileSync) {
  if (!['pull_request', 'push'].includes(event) || !/^[0-9a-f]{40,64}$/.test(base ?? '') || /^0+$/.test(base))
    return null;
  try {
    // PR checkout is GitHub's synthetic merge commit. Compare with its base,
    // not the previous PR commit, to cover the entire proposed change.
    const raw = git('git', ['diff', '--name-only', '-z', '--no-renames', base, 'HEAD', '--'], { encoding: 'utf8' });
    return raw.split('\0').filter(Boolean);
  } catch (error) {
    console.warn('Cannot determine changed paths; running full browser suite:', error.message);
    return null;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const inventory = readdirSync('.').filter(isEpisode).sort();
  const changed = getChangedPaths(process.env.GITHUB_EVENT_NAME, process.env.CI_BASE_SHA);
  const result = changed === null ? { mode: 'full', pages: [], catalog: true } : selectBrowserTests(changed, inventory);
  console.log('Changed paths:', changed === null ? '(full run)' : JSON.stringify(changed));
  console.log('Browser scope:', JSON.stringify(result));
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, 'mode='+result.mode+'\npages='+result.pages.join(',')+'\ncatalog='+result.catalog+'\n');
}
