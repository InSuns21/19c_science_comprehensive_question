import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function loadEpisodeSpecs(root = process.cwd()) {
  const pages = ['index.html', ...(await readdir(root)).filter(name => /^episode-\d+\.html$/.test(name)).sort((a,b) => Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]))];
  const dir = resolve(root, 'scripts/episode-specs');
  const names = pages.map(name => name.replace(/\.html$/, '.json'));
  const actual = (await readdir(dir)).filter(name => name.endsWith('.json')).sort();
  if (JSON.stringify([...names].sort()) !== JSON.stringify(actual))
    throw Error('Episode spec inventory mismatch: expected '+names.join(', ')+'; found '+actual.join(', '));
  // Verify index.html exists too; don't silently accept an incomplete checkout.
  await readFile(resolve(root,'index.html'));
  const specs = {};
  for (const [i,page] of pages.entries()) {
    const spec = JSON.parse(await readFile(resolve(dir,names[i]),'utf8'));
    const integer = n => Number.isInteger(n) && n >= 0;
    if (!spec || !Array.isArray(spec.counts) || !spec.counts.length || !spec.counts.every(n => integer(n) && n > 0)
      || !Array.isArray(spec.figures) || spec.figures.length !== spec.counts.length || !spec.figures.every(integer)
      || !integer(spec.solutionFigures) || typeof spec.outline !== 'boolean' || typeof spec.strictOpenMobile !== 'boolean'
      || (spec.expectedPrintSteps !== undefined && (!integer(spec.expectedPrintSteps) || spec.expectedPrintSteps === 0)))
      throw Error('Invalid episode spec: '+page);
    specs[page] = spec;
  }
  return {pages,specs};
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const {pages} = await loadEpisodeSpecs();
  console.log('PASS episode specification inventory: '+pages.length+' episodes');
}
