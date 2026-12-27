// Optional diagnostic for restricted environments where CI is the only real browser.
// Activate only on a deliberate audit run with AUDIT_EPISODE and optional AUDIT_SECTIONS.
// Images contain public textbook content; do not use for authenticated or private pages.
export async function captureAuditScreenshots(page,context,name){
  if(name!=='episode-07.html')return; // temporary branch-only diagnostic
  const emitJpeg=(tag,buf)=>{
    const base64=buf.toString('base64');
    for(let i=0;i<base64.length;i+=6000)console.log('AUDIT_JPEG '+tag+' '+(i/6000)+' '+base64.slice(i,i+6000));
  };
  const sections=(process.env.AUDIT_SECTIONS??'A,B,C,G,J').split(',').filter(id=>/^[A-Z]$/.test(id));
  for(const width of [1280,390]){
    await page.setViewportSize({width,height:900});
    const images=[];
    for(const locator of await page.locator('article figure:has(svg)').all()){
      images.push((await locator.screenshot({type:'jpeg',quality:70,scale:'css'})).toString('base64'));
    }
    const sheet=await context.newPage();
    try{
      const data=await sheet.evaluate(async({images,width})=>{
        const cols=width===390?3:2,cellW=width===390?350:620,cellH=width===390?220:390;
        const canvas=document.createElement('canvas');canvas.width=cols*cellW;canvas.height=Math.ceil(images.length/cols)*cellH;
        const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
        for(let i=0;i<images.length;i++){
          const img=new Image();img.src='data:image/jpeg;base64,'+images[i];await img.decode();
          const x=(i%cols)*cellW,y=Math.floor(i/cols)*cellH;
          const scale=Math.min((cellW-8)/img.width,(cellH-22)/img.height);
          ctx.drawImage(img,x+(cellW-img.width*scale)/2,y+18,img.width*scale,img.height*scale);
          ctx.fillStyle='black';ctx.font='13px sans-serif';ctx.fillText('Figure '+(i+1),x+6,y+13);
        }
        return canvas.toDataURL('image/jpeg',0.76).split(',')[1];
      },{images,width});
      emitJpeg('diagrams-'+width,Buffer.from(data,'base64'));
    }finally{await sheet.close();}
    for(const id of sections){
      for(const cls of ['problem','solution']){
        const loc=page.locator('#'+id+' .'+cls);
        if(await loc.count()===1)emitJpeg(id+'-'+cls+'-'+width,await loc.screenshot({type:'jpeg',quality:70,scale:'css'}));
      }
    }
  }
  await page.setViewportSize({width:1280,height:900});
}
