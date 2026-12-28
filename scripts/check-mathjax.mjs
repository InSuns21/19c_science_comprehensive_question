import { chromium } from 'playwright';
import { captureAuditScreenshots } from './audit-screenshots.mjs';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = process.cwd();
const mathjaxRoot = resolve(require.resolve('mathjax/package.json'), '../es5');
const cdn = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/';
const pages = ['index.html', 'episode-02.html', 'episode-03.html', 'episode-04.html', 'episode-05.html', 'episode-06.html', 'episode-07.html', 'episode-08.html','episode-09.html','episode-10.html','episode-11.html','episode-12.html','episode-13.html','episode-14.html','episode-15.html','episode-16.html','episode-17.html','episode-18.html'];
const specs = {'episode-18.html': {counts:Array(13).fill(4),figures:Array(13).fill(1)}, 'episode-17.html': {counts:Array(8).fill(4),figures:Array(8).fill(1)}, 'episode-16.html': {counts:Array(9).fill(4),figures:Array(9).fill(1)}, 'index.html': {counts:[4,4,5,5,4,3,4,4,4,5,5],figures:[1,1,3,2,2,2,1,1,3,1,1]}, 'episode-02.html': {counts:[7,5,6,6,6,6,7,5,5,6,6,6,7,7,7,7,5],figures:Array(17).fill(1)}, 'episode-03.html': {counts:[4,6,6,4,5,6,5,6,5,5,5,4,6,5,8,5],figures:Array(16).fill(1)}, 'episode-04.html': {counts:[6,4,6,6,6,5,7,6,6,6,4,6,5,6,6,7],figures:Array(16).fill(1)}, 'episode-05.html': {counts:[4,4,4,4,5,5,5,4,4,5,5],figures:[1,1,1,1,1,2,1,1,1,1,1]}, 'episode-06.html': {counts:[5,4,5,4,5,5,4,5,6,5,5],figures:Array(11).fill(1)}, 'episode-07.html': {counts:[5,5,5,5,5,4,5,4,5,5,5,5],figures:Array(12).fill(1)}, 'episode-08.html': {counts:[5,5,5,5,5,5,5,5,5,5,5],figures:Array(11).fill(1)}, 'episode-09.html': {counts:Array(9).fill(4),figures:Array(9).fill(1)}, 'episode-10.html': {counts:[4,4,4,4,4,4,4,5,4],figures:Array(9).fill(1)}, 'episode-11.html': {counts:[4,4,4,4,4,4,5,4,4,4],figures:Array(10).fill(1)}, 'episode-12.html': {counts:[4,4,4,5,5,5,5,5,5],figures:Array(9).fill(1)}, 'episode-13.html': {counts:Array(9).fill(5),figures:Array(9).fill(1)}, 'episode-15.html': {counts:[4,4,4,5,4,4,4,4,4,4],figures:Array(10).fill(1)}, 'episode-14.html': {counts:Array(10).fill(5),figures:Array(10).fill(1)}};
// Keep the default local/audit command exhaustive. Explicit CI shards partition
// the same page inventory by index, including any newly appended episodes.
const diskPages = (await readdir(root)).filter(name => /^(?:index|episode-\d+)\.html$/.test(name)).sort();
if (JSON.stringify([...pages].sort()) !== JSON.stringify(diskPages))
  throw new Error('MathJax inventory does not match episode files: '+diskPages.join(', '));
const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && !/^--shard=[12]\/2$|^--pages=.+$/.test(args[0])))
  throw new Error('Usage: node scripts/check-mathjax.mjs [--shard=1/2|--shard=2/2|--pages=index.html,episode-02.html]');
const requested = args[0]?.startsWith('--pages=') ? args[0].slice(8).split(',') : null;
if (requested && (new Set(requested).size !== requested.length || requested.some(name => !pages.includes(name))))
  throw new Error('Unknown or duplicate requested episode: '+requested.join(', '));
const selectedPages = requested ? pages.filter(name => requested.includes(name))
  : args.length ? pages.filter((_, i) => i % 2 === Number(args[0].charAt(8)) - 1) : pages;
if (!selectedPages.length || new Set(pages).size !== pages.length)
  throw new Error('Empty selection or duplicate page in MathJax inventory');
console.log('MathJax '+(args[0]??'full run')+': '+selectedPages.join(', '));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const server = createServer(async (req,res) => {
  try {
    const name = new URL(req.url,'http://localhost').pathname.slice(1);
    if (!pages.includes(name) && name !== 'style.css') {res.writeHead(404).end();return;}
    res.writeHead(200, {'Content-Type':types[extname(name)]});
    res.end(await readFile(resolve(root,name)));
  } catch (e) {res.writeHead(500).end(String(e));}
});
await new Promise((ok,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',ok);});
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;
const failures = [];
let total = 0;
try {
  browser = await chromium.launch({headless:true});
  const context = await browser.newContext({viewport:{width:1280,height:900}});
  // Use the identical published MathJax version; never depend on the live CDN during tests.
  await context.route('**/*', async route=>{
    const url=route.request().url();
    if (url.startsWith(cdn)) {
      const path=resolve(mathjaxRoot,decodeURIComponent(new URL(url).pathname.split('/es5/')[1]));
      if (!path.startsWith(mathjaxRoot+sep)) return route.abort();
      return route.fulfill({path,headers:{'access-control-allow-origin':'*'}});
    }
    if (url.startsWith(origin+'/')) return route.continue();
    return route.abort(); // Google Fonts and other external resources are not required for TeX validation.
  });
  const page=await context.newPage();
  // The actual DOM scanner, not just paired delimiters. Undefined commands may render red
  // rather than produce merror in the default MathJax bundle.
  const inspect=()=>[...MathJax.startup.document.math].map(item=>{
    const node=item.typesetRoot;
    const error=node?.querySelector('mjx-merror, merror, [data-mjx-error]');
    const unknown=[...(node?.querySelectorAll('mjx-assistive-mml mtext[mathcolor="red"]')??[])].find(el=>el.textContent.startsWith('\\'));
    return {id:node?.closest('article')?.id??'page',tex:item.math,
      error:error?.getAttribute('data-mjx-error')??error?.textContent??(unknown?'Undefined control sequence: '+unknown.textContent:null),
      rendered:!!node?.isConnected};
  });
  // Negative and positive regression fixtures prove the detector catches the reported error.
  await page.setContent('<p>\\[\\begin{aligned}x&=1\\\\\\boxed{x&=1}\\end{aligned}\\]</p><p>\\[\\nonexistentmacro{x}\\]</p><p>\\[\\boxed{x=1}\\]</p>');
  await page.addScriptTag({url:cdn+'tex-chtml.js'});
  await page.evaluate(()=>MathJax.startup.promise);
  const fixture=await page.evaluate(inspect);
  if(fixture.length!==3 || !fixture[0].error?.includes('Misplaced &') || !fixture[1].error || fixture[2].error)
    throw new Error('Detector regression fixture failed: '+JSON.stringify(fixture));
  console.log('PASS detector regression: invalid alignment, unknown macro, valid boxed formula');
  for (const name of selectedPages) {
    const html=await readFile(resolve(root,name),'utf8');
    if(name==='episode-03.html'){
      const f=html.match(/<article id="F">[\s\S]*?<\/article>/)?.[0]??'';
      const h=html.match(/<article id="H">[\s\S]*?<\/article>/)?.[0]??'';
      for(const [id,part,terms] of [['F',f,['万有引力の位置エネルギーから重力ポテンシャルへ','無限遠を基準','単位質量当たりの位置エネルギー','方向の成分','帯の質量']],['H',h,['力のモーメントと回転の運動','角加速度','慣性モーメント','単位は','線のねじれと振動']]]){
        const before=part.split('class="subquestion"')[0];
        if(!terms.every(term=>before.includes(term)))throw Error(id+': introductory scaffold missing before questions');
      }
    }
    if(/<span>THEME [A-Q] \/|<span>[A-Q] \/ 総合研究<\/span>|　オリジナル<\/div>|所要時間は未計測/.test(html)) throw Error(name+': redundant production/navigation annotation');
    if(!html.includes('参考文献')||!html.includes('教材用')) throw Error(name+': source or data provenance missing');
    if(name==='index.html'&&!html.includes('水素・塩素の混合気体は危険')) throw Error(name+': safety notice missing');
    const runtimeErrors=[];
    const onError=e=>runtimeErrors.push(e.message);
    page.on('pageerror',onError);
    try {
      await page.goto(origin+'/'+name,{waitUntil:'load',timeout:60000});
      const bodyFont=await page.locator('body').evaluate(el=>getComputedStyle(el).fontFamily);
      if(!/^"?Helvetica Neue"?,\s*Arial,\s*"?BIZ UDPGothic"?/i.test(bodyFont))throw Error(name+': incorrect Latin/Japanese font order '+bodyFont);
      await page.waitForFunction(()=>!!window.MathJax?.startup?.promise,{timeout:60000});
      await page.evaluate(()=>MathJax.startup.promise);
      if(['episode-02.html','episode-03.html','episode-04.html','episode-06.html','episode-07.html','episode-09.html','episode-10.html','episode-11.html','episode-12.html','episode-13.html','episode-14.html','episode-15.html','episode-16.html','episode-17.html','episode-18.html'].includes(name)){
        const outline=await page.evaluate(()=>[...document.querySelectorAll('article')].map(a=>({
          id:a.id,meta:a.querySelector('.meta')?.textContent,
          toc:document.querySelector('.question-toc a[href="#'+a.id+'"] .toc-meta')?.textContent,
          count:a.querySelectorAll('.subquestion').length,
          titles:[...a.querySelectorAll('details.solution h4.step')].map(e=>e.textContent.trim())
        })));
        for(const {id,meta,toc,count,titles} of outline){
          if(meta!==toc||!/(標準|難関|発展)$/.test(meta)||titles.length!==count||
             titles.some((title,i)=>!title.startsWith('('+(i+1)+') ')))
            throw Error(name+' outline mismatch at '+id);
        }
      }
      const expected=specs[name].counts;
      const verifyUi=await page.evaluate(()=>{
        const articles=[...document.querySelectorAll('article')];
        return {counts:articles.map(a=>a.querySelectorAll('.problem .subquestion').length),
          closed:articles.every(a=>!a.querySelector('details.solution').open),
          figures:articles.map(a=>a.querySelectorAll('.problem figure svg[role="img"][aria-label]').length),
          visibleFigures:[...document.querySelectorAll('.problem figure svg')].every(s=>s.getBoundingClientRect().width>0 && s.getBoundingClientRect().height>0),
          blocks:[...document.querySelectorAll('.subquestion')].every(q=>getComputedStyle(q).display==='grid' && q.querySelector('.qnum'))};
      });
      if(JSON.stringify(verifyUi.counts)!==JSON.stringify(expected)||!verifyUi.closed||!verifyUi.blocks||JSON.stringify(verifyUi.figures)!==JSON.stringify(specs[name].figures)||!verifyUi.visibleFigures)
        throw new Error('Question layout / initial closed state: '+JSON.stringify(verifyUi));
      const toc = page.locator('.question-toc a');
      const nav = page.locator('.episode-sidebar');
      const ids = await page.locator('article').evaluateAll(as=>as.map(a=>'#'+a.id));
      const links = await toc.evaluateAll(as=>as.map(a=>a.getAttribute('href')));
      if(JSON.stringify(ids)!==JSON.stringify(links)||await page.locator('.grid .tile').count())throw Error(name+': invalid question index');
      const desktop = await nav.evaluate(el=>({sticky:getComputedStyle(el).position==='sticky',left:el.getBoundingClientRect().right<=document.querySelector('.episode-content').getBoundingClientRect().left}));
      if(!desktop.sticky||!desktop.left)throw Error(name+': desktop sidebar not to the left');
      await toc.last().click();
      await page.waitForFunction(id=>location.hash===id&&Math.abs(document.querySelector(id).getBoundingClientRect().top)<=40,ids.at(-1));
      const stickyTop = await nav.evaluate(el=>el.getBoundingClientRect().top);
      if(stickyTop<0||stickyTop>32)throw Error(name+': sidebar did not stay visible');
      await page.evaluate(()=>{history.replaceState(null,'',location.pathname);window.scrollTo({top:0,behavior:'instant'});});
      console.log('PASS: '+name+' question index links and sticky desktop navigation');
      await page.getByRole('button',{name:'解答をすべて開く'}).click();
      if(!await page.locator('details.solution').evaluateAll(ds=>ds.every(d=>d.open)))throw new Error('Open all failed');
      await page.evaluate(()=>MathJax.typesetPromise());
      await page.getByRole('button',{name:'解答をすべて閉じる'}).click();
      if(!await page.locator('details.solution').evaluateAll(ds=>ds.every(d=>!d.open)))throw new Error('Close all failed');
      for(const width of [1024,960]){
        await page.setViewportSize({width,height:768});
        const layout = await nav.evaluate(el=>({sticky:getComputedStyle(el).position==='sticky',left:el.getBoundingClientRect().right<=document.querySelector('.episode-content').getBoundingClientRect().left,overflow:document.body.scrollWidth>window.innerWidth+1}));
        if(!layout.sticky||!layout.left||layout.overflow)throw Error(name+': compact desktop navigation at '+width+': '+JSON.stringify(layout));
      }
      console.log('PASS: '+name+' desktop sidebar at 1024px and 960px');
      await page.setViewportSize({width:390,height:844});
      if(!await page.locator('body').evaluate(b=>b.scrollWidth<=window.innerWidth+1))throw new Error('Mobile page overflow');
      if(!await nav.evaluate(el=>getComputedStyle(el).position==='static'&&el.getBoundingClientRect().bottom<=document.querySelector('.episode-content').getBoundingClientRect().top))throw Error(name+': narrow-screen navigation not in flow');
      await page.setViewportSize({width:1280,height:900});
      await page.getByRole('button',{name:'解答をすべて開く'}).click();
      console.log('PASS: '+name+': '+expected.reduce((a,b)=>a+b,0)+' subquestions, '+specs[name].figures.reduce((a,b)=>a+b,0)+' visible problem diagrams, closed initial answers, open/close controls, mobile width');
      const result=await page.evaluate(({html})=>{
        const doc=new DOMParser().parseFromString(html,'text/html');
        doc.querySelectorAll('script,noscript,style,textarea,pre,code').forEach(el=>el.remove());
        // Count the authored delimiter pairs per article, excluding JS configuration.
        const count=s=>[...s.matchAll(/(?<!\\)\\\([\s\S]*?(?<!\\)\\\)|(?<!\\)\\\[[\s\S]*?(?<!\\)\\\]/g)].length;
        const counts={page:0};
        for(const article of doc.querySelectorAll('article')){
          counts[article.id]=count(article.textContent);article.remove();
        }
        counts.page=count(doc.body.textContent);
        return counts;
      },{html});
      // MathJax only validates authored TeX. Check plain prose in revised episodes as well.
      {
        const bare=await page.evaluate(()=>{
          const bad=[];
          for(const a of document.querySelectorAll('article')){
            const clone=a.cloneNode(true);
            clone.querySelectorAll('mjx-container,svg,script,h2,h3,h4,.qnum').forEach(x=>x.remove());
            const txt=clone.textContent;
            for(const m of txt.matchAll(/[\u0370-\u03ff\u1f00-\u1fff\u2080-\u209f\u0302]|\b[a-z]\b/g)){
              bad.push(a.id+': '+txt.slice(Math.max(0,m.index-12),m.index+13));
            }
          }
          return bad;
        });
        if(bare.length)throw new Error('Bare math symbol outside MathJax: '+bare.join('; '));
        console.log('PASS: '+name+' prose math symbol coverage (Greek, subscripts, lowercase tokens)');
      }
      {
        const diagrams=await page.evaluate(()=>{
          const articles=[...document.querySelectorAll('article')];
          const figures=[...document.querySelectorAll('article figure svg')];
          const ids=[...document.querySelectorAll('[id]')].map(x=>x.id);
          const missing=[];
          const outside=[];
          const overlaps=[];
          const unoutlined=[];
          for(const svg of figures){
            const vb=svg.viewBox.baseVal;
            for(const el of svg.querySelectorAll('[marker-start],[marker-end]')){
              for(const attr of ['marker-start','marker-end']){
                const ref=el.getAttribute(attr)?.match(/^url\(#(.+)\)$/)?.[1];
                if(ref&&!svg.querySelector('#'+ref))missing.push(ref);
              }
            }
            const labels=[...svg.querySelectorAll('text')];
            for(let i=0;i<labels.length;i++){
              const t=labels[i]; const css=getComputedStyle(t);
              if(css.stroke==='none'||!css.paintOrder.startsWith('stroke'))unoutlined.push(t.textContent);
              const a=t.getBBox();
              for(let j=i+1;j<labels.length;j++){const b=labels[j].getBBox();const w=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x),h=Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);if(w>2&&h>3&&w*h>0.15*Math.min(a.width*a.height,b.width*b.height))overlaps.push(svg.getAttribute('aria-label')+': '+t.textContent+' / '+labels[j].textContent);}
            }
            for(const t of labels){
              const b=t.getBBox();
              if(b.x<vb.x-2||b.y<vb.y-2||b.x+b.width>vb.x+vb.width+2||b.y+b.height>vb.y+vb.height+2)outside.push(svg.closest('article').id+': '+t.textContent);
            }
          }
          return {problem:articles.map(a=>a.querySelectorAll('.problem figure svg').length),
            solution:articles.map(a=>a.querySelectorAll('.solution figure svg').length),
            visible:figures.every(svg=>svg.getBoundingClientRect().width>0&&svg.getBoundingClientRect().height>0),
            missing,outside,overlaps,unoutlined,duplicates:ids.filter((x,i)=>ids.indexOf(x)!==i)};
        });
        const solutionCount = diagrams.solution.reduce((a,b)=>a+b,0);
        const expectedSolutions = {
          'index.html':5, 'episode-02.html':18, 'episode-03.html':16, 'episode-04.html':16,
          'episode-05.html':11, 'episode-06.html':11, 'episode-07.html':12, 'episode-08.html':11, 'episode-09.html':9, 'episode-10.html':9, 'episode-11.html':10, 'episode-12.html':9, 'episode-13.html':9, 'episode-14.html':10, 'episode-15.html':10, 'episode-16.html':11, 'episode-17.html':8, 'episode-18.html':13
        };
        const invalidDistribution = name==='index.html'
          ? diagrams.solution.join(',')!=='0,1,0,0,0,2,0,1,0,1,0'
          : diagrams.solution.some(n=>n<1);
        if(diagrams.problem.some((n,i)=>n!==specs[name].figures[i])||solutionCount!==expectedSolutions[name]||invalidDistribution||!diagrams.visible||diagrams.missing.length||diagrams.duplicates.length||diagrams.outside.length||diagrams.overlaps.length||diagrams.unoutlined.length)
          throw new Error('Diagram regression: '+JSON.stringify(diagrams));

        // White halos are the last resort: diagnose long stroke segments passing through
        // the central part of a text bounding box, separately from text/text collisions.
        // Sample actual SVG geometry in the rendered coordinate system. This is an
        // intentionally approximate diagnostic (not a glyph or raster intersection test).
        const lineCandidates=await page.evaluate(()=>{
          const findings=[];
          for(const svg of document.querySelectorAll('article figure svg')){
            const strokes=[...svg.querySelectorAll('path,line,polyline,polygon,circle,ellipse,rect')].filter(el=>{
              const s=getComputedStyle(el);
              return !el.closest('defs,marker,clipPath,mask')&&!el.classList.contains('gridline')&&s.stroke!=='none'&&parseFloat(s.strokeWidth)>0&&typeof el.getTotalLength==='function';
            });
            for(const label of svg.querySelectorAll('text')){
              const box=label.getBBox(), matrix=label.getScreenCTM()?.inverse();
              if(!matrix||box.width<4||box.height<4)continue;
              const inner={left:box.x+Math.min(2,box.width*.1),right:box.x+box.width-Math.min(2,box.width*.1),top:box.y+box.height*.22,bottom:box.y+box.height*.78};
              for(const shape of strokes){
                const length=shape.getTotalLength(), transform=shape.getScreenCTM();
                if(!length||!transform)continue;
                const m=matrix.multiply(transform);
                let run=0,max=0,prev=null;
                const count=Math.max(1,Math.ceil(length/1.5));
                for(let i=0;i<=count;i++){
                  const pt=shape.getPointAtLength(length*i/count).matrixTransform(m);
                  if(pt.x>=inner.left&&pt.x<=inner.right&&pt.y>=inner.top&&pt.y<=inner.bottom){
                    run+=prev?Math.hypot(pt.x-prev.x,pt.y-prev.y):0;
                    max=Math.max(max,run);prev=pt;
                  }else{run=0;prev=null;}
                }
                if(max>=Math.min(8,box.height*.55))findings.push({figure:svg.getAttribute('aria-label').split('　')[0],label:label.textContent,xy:[label.getAttribute('x'),label.getAttribute('y')],shape:shape.tagName,geometry:(shape.getAttribute('d')||[shape.getAttribute('x'),shape.getAttribute('y'),shape.getAttribute('cx'),shape.getAttribute('cy')].join(',')).slice(0,100),cls:shape.getAttribute('class'),length:Math.round(max*10)/10});
              }
            }
          }
          return findings;
        });
        console.log('LINE-LABEL AUDIT '+name+' '+JSON.stringify(lineCandidates));
        if(name==='index.html'){
          const hint = page.locator('#J details.hint');
          if(await hint.evaluate(e=>e.open))throw Error('J derivation hint visible before request');
          await hint.locator('summary').click();
          if(!await hint.locator('mjx-container').first().isVisible())throw Error('J fallback unavailable');
        }
        if(name==='index.html'||name==='episode-04.html'||name==='episode-13.html'||name==='episode-14.html'||name==='episode-15.html'||name==='episode-16.html'||name==='episode-17.html'||name==='episode-18.html'){
          await page.setViewportSize({width:390,height:844});
          await page.evaluate(()=>document.fonts.ready);
          const overflow = await page.evaluate(()=>[...document.querySelectorAll('article mjx-container, article p, article figure')]
            .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+3)
            .map(e=>[e.closest('article').id,e.textContent.slice(0,60)]));
          if(overflow.length)throw Error(name+' overflow at 390px: '+JSON.stringify(overflow));
          console.log('PASS: '+name+' open-answer math at 390px');
        }
        if(name==='index.html'){
          const hint=page.locator('#J details.hint');
          await hint.locator('summary').click();
          console.log('PASS: index.html J fallback');
        }
        if(lineCandidates.length)throw new Error('Stroke-label crossing candidates: '+JSON.stringify(lineCandidates));
        await page.setViewportSize({width:390,height:844});
        const mobile=await page.locator('body').evaluate(b=>({page:b.scrollWidth<=window.innerWidth+1,scrollWidth:b.scrollWidth,overflow:[...b.querySelectorAll('article,section,details,p,figure,mjx-container')].filter(e=>e.getBoundingClientRect().right>window.innerWidth+1).slice(0,12).map(e=>({tag:e.tagName,id:e.closest('article')?.id,right:e.getBoundingClientRect().right,text:e.textContent.slice(0,60)})),figures:[...document.querySelectorAll('article figure svg')].every(svg=>{const r=svg.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=0&&r.right<=window.innerWidth+1;})}));
        if(!mobile.page||!mobile.figures)throw new Error('Open-answer diagram mobile overflow: '+JSON.stringify(mobile));
        await page.setViewportSize({width:1280,height:900});
        console.log('PASS: '+name+' problem and solution diagrams; label bounds, label collisions, white outline, marker references, unique IDs and open-answer mobile width');
      }
      await captureAuditScreenshots(page,context,name);
      if(['episode-02.html','episode-03.html','episode-04.html','episode-05.html','episode-06.html','episode-07.html','episode-08.html','episode-09.html','episode-10.html','episode-11.html','episode-12.html','episode-13.html','episode-14.html','episode-15.html','episode-16.html','episode-17.html','episode-18.html'].includes(name)){
        await page.setViewportSize({width:390,height:844});
        const clipped=await page.evaluate(()=>[...document.querySelectorAll('article mjx-container')].filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>({id:e.closest('article').id,width:e.clientWidth,scroll:e.scrollWidth,tex:e.querySelector('mjx-assistive-mml')?.textContent||e.textContent})));
        if(clipped.length)throw Error(name+' clipped mobile math: '+JSON.stringify(clipped));
        if(name==='episode-13.html'){
          const table=await page.locator('#I .problem table').evaluate(el=>{
            const p=el.closest('.problem').getBoundingClientRect(),r=el.getBoundingClientRect();
            const cells=[...el.querySelectorAll('th,td')].map(c=>({right:c.getBoundingClientRect().right,scroll:c.scrollWidth,width:c.clientWidth}));
            return {fits:r.left>=p.left-1&&r.right<=Math.min(innerWidth,p.right)+1,cells:cells.every(c=>c.right<=Math.min(innerWidth,p.right)+1&&c.scroll<=c.width+2)};
          });
          if(!table.fits||!table.cells)throw Error(name+' I validation table clipped on mobile: '+JSON.stringify(table));
          console.log('PASS: '+name+' I validation table completely visible at 390px');
        }
        console.log('PASS: '+name+' all individual MathJax containers fit 390px mobile width');
      }
      {
        // Print preview uses the actual Chromium print media layout. Open and closed
        // states are both tested because the stylesheet intends to print solutions.
        await page.setViewportSize({width:794,height:1123});
        const authoredSteps=await page.locator('details.solution h4.step').count();
        if(!authoredSteps||(name==='episode-05.html'&&authoredSteps!==49))throw Error(name+' unexpected authored print steps '+authoredSteps);
        for(const opened of [true,false]){
          await page.locator('details.solution').evaluateAll((ds,v)=>ds.forEach(d=>d.open=v),opened);
          await page.emulateMedia({media:'print'});
          const printable=await page.evaluate(()=>{
            const solutions=[...document.querySelectorAll('details.solution')];
            const allSteps=solutions.flatMap(d=>[...d.querySelectorAll('h4.step')]);
            return {sidebar:getComputedStyle(document.querySelector('.episode-sidebar')).display,
              steps:allSteps.length,
              hidden:allSteps.filter(e=>!e.checkVisibility({contentVisibilityAuto:true})||e.getBoundingClientRect().height===0).length,
              collapsed:solutions.filter(d=>{const steps=[...d.querySelectorAll('h4.step')];return steps.some(e=>e.getBoundingClientRect().bottom>d.getBoundingClientRect().bottom+1)}).length,
              overflow:document.body.scrollWidth>innerWidth+1};
          });
          if(printable.sidebar!=='none'||printable.steps!==authoredSteps||printable.hidden||printable.collapsed||printable.overflow)
            throw Error(name+' print layout '+JSON.stringify({opened,...printable}));
          if(['episode-02.html','episode-03.html','episode-04.html','episode-05.html','episode-06.html','episode-07.html','episode-08.html','episode-09.html','episode-10.html','episode-11.html','episode-12.html','episode-13.html','episode-14.html','episode-15.html','episode-16.html','episode-17.html','episode-18.html'].includes(name)){
            const pdf=await page.pdf({format:'A4',printBackground:true});
            if(pdf.length<10000||pdf.subarray(0,5).toString()!=='%PDF-')throw Error(name+' print output incomplete');
            console.log('PASS: '+name+' A4 print '+(opened?'open':'closed')+' answers, '+printable.steps+' visible steps, '+pdf.length+' PDF bytes');
          }else console.log('PASS: '+name+' print layout '+(opened?'open':'closed')+' answers, '+printable.steps+' visible steps');
          await page.emulateMedia({media:'screen'});
        }
        await page.locator('details.solution').evaluateAll(ds=>ds.forEach(d=>d.open=true));
        await page.setViewportSize({width:1280,height:900});
      }
      const items=await page.evaluate(inspect);
      const observed={page:0};
      for(const item of items){
        observed[item.id]=(observed[item.id]??0)+1;
        if(item.error||!item.rendered)failures.push(name+'#'+item.id+': '+(item.error??'not rendered')+'\n  '+item.tex);
      }
      for(const id of new Set([...Object.keys(result),...Object.keys(observed)])){
        if((result[id]??0)!==(observed[id]??0))failures.push(name+'#'+id+': authored '+(result[id]??0)+' vs typeset '+(observed[id]??0));
      }
      for(const e of runtimeErrors)failures.push(name+': pageerror '+e);
      if(!items.length)failures.push(name+': no MathJax items');
      total+=items.length;
      console.log(name+': '+items.length+' formulas; '+items.filter(i=>i.error||!i.rendered).length+' rendering errors');
    } finally {page.off('pageerror',onError);}
  }
  await context.close();
} finally {
  if(browser)await browser.close();
  await new Promise(ok=>server.close(ok));
}
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
else console.log('PASS: all '+total+' formulas on '+selectedPages.length+' pages rendered without TeX errors');
