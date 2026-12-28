import { chromium } from 'playwright';
import { readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const paths=['index.html',...(await readdir('.')).filter(p=>/^episode-\d+\.html$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]))];
const args=process.argv.slice(2);
if(args.length>1 || (args.length===1&&!/^--pages=.+$|^--catalog-only$/.test(args[0])))throw Error('Usage: node scripts/check-series-layout.mjs [--pages=index.html,episode-02.html|--catalog-only]');
const catalogOnly=args[0]==='--catalog-only';
const requested=args[0]?.startsWith('--pages=')?args[0].slice(8).split(','):null;
if(requested&&(new Set(requested).size!==requested.length||requested.some(p=>!paths.includes(p))))throw Error('Unknown or duplicate episode selection');
const selected=catalogOnly?[]:requested?paths.filter(p=>requested.includes(p)):paths;
const browser=await chromium.launch();
try{
 const page=await browser.newPage();
 await page.route(/^https?:\/\//,r=>r.abort());
 for(const width of [1280,960,390]){
  await page.setViewportSize({width,height:900});
  for(const path of selected){
   const i=paths.indexOf(path);
   await page.goto(pathToFileURL(resolve(path)).href);
   const result=await page.evaluate(()=>{
    const h=document.querySelector('body > header.episode-header');
    const nav=document.querySelector('body > nav.series-nav');
    const main=document.querySelector('body > main.episode-layout');
    const intro=main?.querySelector(':scope > .episode-intro');
    const sidebar=main?.querySelector(':scope > .episode-sidebar');
    const content=main?.querySelector(':scope > .episode-content');
    const toolbar=content?.querySelector(':scope > nav.toc');
    const first=content?.querySelector(':scope > article');
    const slots=['h2.episode-question-title','p.episode-overview','div.episode-story','div.episode-conditions'];
    const introOrder=!!intro&&intro.children.length===slots.length&&slots.every((selector,k)=>intro.children[k].matches(selector)&&intro.children[k].textContent.trim());
    const rect=e=>e?.getBoundingClientRect();
    const align=!!intro&&!!content&&Math.abs(rect(intro).left-rect(content).left)<1&&Math.abs(rect(intro).width-rect(content).width)<1;
    const desktop=innerWidth>=960;
    const placement=!!sidebar&&!!intro&&!!content&&(desktop?Math.abs(rect(sidebar).top-rect(intro).top)<1&&rect(sidebar).right<=rect(intro).left:rect(intro).bottom<=rect(sidebar).top&&rect(sidebar).bottom<=rect(content).top);
    return {introOrder,align,placement,bodyOrder:!!main&&main.children.length===3&&main.children[0]===intro&&main.children[1]===sidebar&&main.children[2]===content&&content?.firstElementChild===toolbar&&toolbar?.nextElementSibling===first&&!!first,
     introFits:!!intro&&intro.scrollWidth<=intro.clientWidth+1,
     controls:!!toolbar&&!!toolbar.querySelector('#openAll')&&!!toolbar.querySelector('#closeAll')&&!!toolbar.querySelector('a[href="#sources"]'),
     header:!!h&&h.querySelectorAll('h1').length===1&&!h.querySelector('a,nav'),
     order:!!h&&!!nav&&!!main&&h.nextElementSibling===nav&&nav.nextElementSibling===main,
     count:document.querySelectorAll('nav[aria-label="シリーズ"]').length,
     links:nav?[...nav.querySelectorAll('a')].map(a=>a.getAttribute('href')):[],
     navHeight:nav?.getBoundingClientRect().height,
     sidebar:!!main?.querySelector('.episode-sidebar'),
     right:nav?.getBoundingClientRect().right,
     headerWidth:h?.querySelector('.wrap').scrollWidth,
     headerClient:h?.querySelector('.wrap').clientWidth,
     navWidth:nav?.scrollWidth,navClient:nav?.clientWidth};
   });
   const expected=[paths[i-1],'series.html',paths[i+1]].filter(Boolean);
   if(!result.introOrder||!result.align||!result.placement||!result.bodyOrder||!result.introFits||!result.controls||!result.header||!result.order||result.count!==1||!result.sidebar||result.right>width+1||result.navHeight>80||result.headerWidth>result.headerClient+1||result.navWidth>result.navClient+1||JSON.stringify(result.links)!==JSON.stringify(expected))throw Error(path+' '+width+'px '+JSON.stringify(result));
  }
  if(!requested){
   await page.goto(pathToFileURL(resolve('series.html')).href);
  const links=await page.locator('.series-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
  if(JSON.stringify(links)!==JSON.stringify(paths)||await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw Error('Catalog '+width);
  await page.locator('.series-list a').first().click();
  await page.waitForURL(pathToFileURL(resolve(paths[0])).href);
  await page.locator('.series-index-link').click();
  await page.waitForURL(pathToFileURL(resolve('series.html')).href);
  }
  console.log('PASS series navigation and episode structure '+width+'px: '+selected.length+' episodes'+(requested?'':' and catalog'));
 }
 for(const path of catalogOnly?[]:requested?selected:[paths[0]]){
  await page.goto(pathToFileURL(resolve(path)).href);
  await page.emulateMedia({media:'print'});
  if(await page.locator('.series-nav').isVisible())throw Error('Series nav visible in print: '+path);
 }
 if(!catalogOnly)console.log('PASS print navigation hidden');
}finally{await browser.close();}
