import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectBrowserTests, getChangedPaths } from './select-browser-tests.mjs';

const inventory = ['episode-02.html', 'episode-08.html', 'index.html'];
const pick = (...paths) => selectBrowserTests(paths, inventory);
const full = { mode: 'full', pages: [], catalog: true };
const none = { mode: 'none', pages: [], catalog: false };
test('plan registration, claim, completion, notes and static calculations do not start Chromium', () => {
  assert.deepEqual(pick('plan/tasks.json','plan/REV-08.md','plan_progress/REV-08.md','plan_done/REV-08.md','docs/audits/REV-08.md','README.md','AGENTS.md','scripts/check-physics.mjs','scripts/check-plans.mjs'), none);
  assert.deepEqual(pick(), none);
});
test('only changed episodes, deduplicated, are selected even with static changes', () => {
  assert.deepEqual(pick('episode-08.html','plan_done/REV-08.md','scripts/check-physics.mjs'), { mode: 'selected', pages: ['episode-08.html'], catalog: false });
  assert.deepEqual(pick('index.html','episode-02.html','index.html'), { mode: 'selected', pages: ['episode-02.html','index.html'], catalog: false });
});
test('episode-specific expectations and generated catalog do not trigger full regression', () => {
  assert.deepEqual(pick('scripts/episode-specs/episode-08.json','episode-08.html'), { mode: 'selected', pages: ['episode-08.html'], catalog: false });
  assert.deepEqual(pick('series.html'), { mode: 'selected', pages: [], catalog: true });
  assert.deepEqual(pick('series.html','episode-08.html','scripts/episode-specs/episode-08.json'), { mode: 'selected', pages: ['episode-08.html'], catalog: true });
  assert.deepEqual(selectBrowserTests(['episode-19.html','scripts/episode-specs/episode-19.json','episode-08.html','series.html'], [...inventory,'episode-19.html']), { mode: 'selected', pages: ['episode-08.html','episode-19.html'], catalog: true });
  assert.deepEqual(pick('scripts/episode-specs/episode-99.json'), full);
});
test('shared, unknown, deleted or renamed episode paths force full regression', () => {
  for (const path of ['style.css','scripts/check-mathjax.mjs','scripts/audit-screenshots.mjs','scripts/sync-series.mjs','scripts/check-series-layout.mjs','.github/workflows/mathjax.yml','scripts/select-browser-tests.mjs','docs/asset.svg','episode-99.html','new.js']) {
    assert.deepEqual(pick('episode-08.html',path), full, path);
  }
});
test('git comparison covers the entire PR or push, safely falls back when unavailable', () => {
  const sha = 'a'.repeat(40);
  const fakeGit = (command,args,opts) => {
    assert.equal(command,'git');
    assert.deepEqual(args,['diff','--name-only','-z','--no-renames',sha,'HEAD','--']);
    assert.equal(opts.encoding,'utf8');
    return 'episode-08.html\0plan_done/REV-08.md\0';
  };
  for (const event of ['pull_request','push'])
    assert.deepEqual(getChangedPaths(event,sha,fakeGit),['episode-08.html','plan_done/REV-08.md']);
  for (const event of ['schedule','workflow_dispatch'])
    assert.equal(getChangedPaths(event,sha,fakeGit),null);
  assert.equal(getChangedPaths('push','0'.repeat(40),fakeGit),null);
  assert.equal(getChangedPaths('push',undefined,fakeGit),null);
  assert.equal(getChangedPaths('push',sha,()=>{throw Error('base unavailable')}),null);
});
