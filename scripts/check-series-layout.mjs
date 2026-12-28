import { chromium } from 'playwright';
import { readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const paths=['index.html',...(await readdir('.')).filter(p=>/^episode-\d+\.html$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]))];
const browser=await chromium.launch();
try{
 const page=await browser.newPage();
 await page.route(/^https?:\/\//,r=>r.abort());
 for(const width of [1280,960,390]){
  await page.setViewportSize({width,height:900});
  for(const [i,path] of paths.entries()){
   await page.goto(pathToFileURL(resolve(path)).href);
   const result=await page.evaluate(()=>{
    const h=document.querySelector('body > header.episode-header');
    const nav=document.querySelector('body > nav.series-nav');
    const main=document.querySelector('body > main.episode-layout');
    return {header:!!h&&h.querySelectorAll('h1').length===1&&!h.querySelector('a,nav'),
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
   if(!result.header||!result.order||result.count!==1||!result.sidebar||result.right>width+1||result.navHeight>80||result.headerWidth>result.headerClient+1||result.navWidth>result.navClient+1||JSON.stringify(result.links)!==JSON.stringify(expected))throw Error(path+' '+width+'px '+JSON.stringify(result));
  }
  await page.goto(pathToFileURL(resolve('series.html')).href);
  const links=await page.locator('.series-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
  if(JSON.stringify(links)!==JSON.stringify(paths)||await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw Error('Catalog '+width);
  await page.locator('.series-list a').first().click();
  await page.waitForURL(pathToFileURL(resolve(paths[0])).href);
  await page.locator('.series-index-link').click();
  await page.waitForURL(pathToFileURL(resolve('series.html')).href);
  console.log('PASS series navigation '+width+'px: '+paths.length+' episodes and catalog');
 }
 await page.goto(pathToFileURL(resolve(paths[0])).href);
 await page.emulateMedia({media:'print'});
 if(await page.locator('.series-nav').isVisible())throw Error('Series nav visible in print');
 console.log('PASS print navigation hidden');
}finally{await browser.close();}
