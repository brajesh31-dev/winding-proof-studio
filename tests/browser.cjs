const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/winding-proof-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const proof=async(winding,crossings,x,y,inNonzero,inEvenodd)=>{
    await text("winding",winding);await text("crossings",crossings);
    for(const [rule,inside] of [["nonzero",inNonzero],["evenodd",inEvenodd]]){
      await text(rule+"-status",inside?"Inside":"Outside");
      const geometry=await l(rule+"-path").evaluate((e,p)=>({
        d:e.getAttribute("d"),rule:getComputedStyle(e).fillRule,
        fill:e.isPointInFill(new DOMPoint(p.x,p.y)),
        width:e.getBBox().width,height:e.getBBox().height
      }),{x,y});
      assert.equal(geometry.rule,rule);assert.equal(geometry.fill,inside);
      assert.ok(geometry.d.startsWith("M ")&&geometry.width>0&&geometry.height>0);
      assert.equal(await l(rule+"-dot").getAttribute("cx"),String(x));
      assert.equal(await l(rule+"-dot").getAttribute("cy"),String(y));
      assert.ok(await l(rule+"-dot").isVisible());
    }
  };
  await text("applied","nested / same");await proof(2,2,5,5,true,false);
  assert.equal(await l("nonzero-path").getAttribute("d"),
    "M 0 0 L 12 0 L 12 12 L 0 12 Z M 4 4 L 8 4 L 8 8 L 4 8 Z");
  await l("reverse").focus();await page.keyboard.press("Space");
  await text("draft-status","Draft not yet applied");
  await proof(2,2,5,5,true,false);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await proof(0,2,5,5,false,false);
  await l("x").focus();await page.keyboard.press("Home");await l("apply").click();
  await proof(0,4,-1,5,false,false);
  await l("undo").click();await proof(0,2,5,5,false,false);
  await l("reset").click();await proof(2,2,5,5,true,false);
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=triple"]').click();
  await proof(3,3,5,5,true,true);
  await l("plate").selectOption("separated");await l("apply").click();
  await proof(0,0,5,5,false,false);
  await l("x").focus();await page.keyboard.press("End");
  await l("y").focus();await page.keyboard.press("End");await l("apply").click();
  await proof(0,0,13,13,false,false);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted winding proof journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
