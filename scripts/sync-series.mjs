// Generate static series navigation, without runtime JavaScript.
import { readFile, readdir, writeFile } from 'node:fs/promises';
const paths=['index.html',...(await readdir('.')).filter(p=>/^episode-\d+\.html$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]))];
function nav(i){const link=(j,cls,caption)=>paths[j]?`<a class="${cls}" href="${paths[j]}" aria-label="${caption}：第${j+1}話">${caption}</a>`:`<span class="${cls}" aria-hidden="true"></span>`;return `<nav class="series-nav wrap" aria-label="シリーズ">${link(i-1,"series-prev","‹ 前の話")}<a class="series-index-link" href="series.html">全話一覧</a>${link(i+1,"series-next","次の話 ›")}</nav>`}
function transform(h,i){return h.replace(/<nav class="chapter" aria-label="シリーズ">[\s\S]*?<\/nav>/g,"").replace(/<nav class="series-nav wrap" aria-label="シリーズ">[\s\S]*?<\/nav>/g,"").replace(/<header(?: class="episode-header")?><div class="wrap">(\s*<p class="eyebrow">[^<]+<\/p>\s*<h1>[^<]+<\/h1>\s*<p>[^<]+<\/p>)[\s\S]*?<\/div><\/header>/,`<header class="episode-header"><div class="wrap">$1</div></header>${nav(i)}`).replace(/href="style\.css(?:\?[^"]*)?"/,'href="style.css?v=series-2"')}
function catalog(items){return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>全話一覧 — 19世紀科学総合問題</title><link rel="stylesheet" href="style.css?v=series-2"></head>
<body><header class="episode-header"><div class="wrap"><p class="eyebrow">19世紀科学</p><h1>全話一覧</h1><p>科学の謎を、観測と計算で解き明かす。</p></div></header>
<main class="wrap series-catalog"><ol class="series-list">${items.map(([title,subtitle],i)=>`<li><a href="${paths[i]}"><span class="series-number">第${i+1}話</span><span class="series-title">${title}${i===0?' — 空気中に残された謎':''}<span class="series-subtitle">${subtitle}</span></span></a></li>`).join("\n")}</ol></main>
<footer class="wrap"><a href="https://github.com/InSuns21/19c_science_comprehensive_question">GitHub</a></footer></body></html>
`}
const html=await Promise.all(paths.map(p=>readFile(p,'utf8')));
const items=html.map((h,i)=>{
 const m=h.match(/<header(?: class="episode-header")?><div class="wrap">\s*<p class="eyebrow">19世紀科学 \/ 第(\d+)話<\/p>\s*<h1>([^<]+)<\/h1>\s*<p>([^<]+)<\/p>/);
 if(!m||Number(m[1])!==i+1)throw Error('Unexpected header: '+paths[i]);
 return [m[2],m[3]];
});
const outputs=paths.map((p,i)=>{
 const next=transform(html[i],i);
 if(!next.includes(nav(i)))throw Error('Header replacement failed: '+p);
 return [p,next];
});
outputs.push(['series.html',catalog(items)]);
let dirty=false;
for(const [path,content] of outputs){
 const existing=await readFile(path,'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;});
 if(content===existing)continue;
 dirty=true;
 if(process.argv.includes('--check'))console.error('Outdated series header: '+path);
 else await writeFile(path,content);
}
if(dirty&&process.argv.includes('--check'))process.exitCode=1;
else console.log('Series headers and catalog: '+paths.length+' episodes');
