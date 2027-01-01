import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {existsSync, mkdirSync, readFileSync, readdirSync} from "node:fs";
import {chromium} from "playwright";

const output = ".ui-references/review";
mkdirSync(output,{recursive:true});
const url = "http://127.0.0.1:3218";
const server=spawn(process.execPath, ["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3218"],
  {stdio:["ignore","pipe","inherit"],windowsHide:true,env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});
const slugs = ["uniarchive","diuscadi","tas-hub","techbridge"];
const chunks=".next/static/chunks/";
const motionFiles = readdirSync(chunks).filter(name=>/\.(js|css)$/.test(name) &&
  /data-world|@keyframes packet/.test(readFileSync(chunks+name,"utf8")));
const errors=[];
const fast = {downlink:10,effectiveType:"4g",saveData:false};
const browserOptions=existsSync(chromium.executablePath()) ? {} : {channel:"chrome"};
let browser;
try {
  await Promise.race([new Promise(resolve=>server.stdout.on("data",chunk=>{
    if(chunk.toString().includes("Ready")) resolve();
  })),once(server,"exit").then(()=>{ throw Error("Server exited"); })]);
  browser=await chromium.launch({headless:true,...browserOptions});
  assert.ok(motionFiles.some(f=>f.endsWith(".js")), "Identify dynamic motion chunk");
  console.log("Motion assets",motionFiles);
  const html = await (await fetch(url)).text();
  assert.match(html,/data-mode="lite"/);
  assert.doesNotMatch(html,/<video|data-world=/);
  console.log(html.includes("GitHub is temporarily unavailable") ? "Curated fallback" : "Public GitHub response");
  assert.equal((await fetch(url+"/admin")).status,404);
  assert.equal((await fetch(url+"/admin/selection",{method:"POST"})).status,404);
  const staticPage = await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:680}});
  await staticPage.goto(url);
  assert.match(await staticPage.locator('a[href$="/tv-info/pull/28"]').innerText(), /Merged/);
  assert.equal(await staticPage.locator("section[data-scene] a").count(),5);
  assert.equal(await staticPage.locator('section[data-scene] a[href*="github.com"]').count(),1);
  assert.equal(await staticPage.locator('#techbridge a[href*="github.com"]').count(),1);
  assert.equal(await staticPage.locator(".world,video").count(),0);
  await staticPage.keyboard.press("Tab");
  assert.equal(await staticPage.evaluate(()=>document.activeElement.className),"skip");
  await staticPage.keyboard.press("Enter");
  await staticPage.waitForURL(url+"/#work");
  await staticPage.keyboard.press("Tab");
  assert.equal(await staticPage.evaluate(()=>document.activeElement.hash),"#uniarchive");
  await staticPage.keyboard.press("Enter");
  await staticPage.waitForURL(url+"/#uniarchive");
  await staticPage.close();

  async function open(mock={},width=390,height=844){
    const page=await browser.newPage({viewport:{width,height}, reducedMotion: mock.reduce?"reduce":"no-preference"});
    page.setDefaultTimeout(9000);
    const requests=[];
    page.on("request",r=>requests.push(r.url()));
    page.on("pageerror",e=>errors.push(e.message));
    page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});
    await page.addInitScript(({mock,fast})=>{
      Object.defineProperties(navigator,{
        hardwareConcurrency:{value:mock.cores??8},deviceMemory:{value:mock.memory??8},
        connection:{value:Object.assign(new EventTarget(),fast,mock.connection)},
      });
      window.shifts=0;
      new PerformanceObserver(entries=>{
        for(const e of entries.getEntries()) if(!e.hadRecentInput)window.shifts+=e.value;
      }).observe({type:"layout-shift",buffered:true});
    },{mock,fast});
    await page.goto(url);
    await page.locator(".effects button").first().waitFor({state:"attached"});
    return {page,requests};
  }
  const animationRequests = requests=>requests.filter(s=>motionFiles.some(name=>s.endsWith(name))||/\.(mp4|webm|mov)(\?|$)/.test(s));
  const jump = async(page,id)=>page.locator("#"+id).evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  async function layout(page) {
    const problems=await page.evaluate(()=>{
      const result=[];
      if(document.documentElement.scrollWidth>innerWidth)result.push("overflow");
      for(const item of document.querySelectorAll("h1,h2,h3,.index a,nav a,.copy a,button,.award,.mail,.visual")) {
        const b=item.getBoundingClientRect();
        if(!b.width)continue;
        if(b.left< -1||b.right>innerWidth+1||item.scrollWidth>item.clientWidth+2)result.push(item.outerHTML.slice(0,80));
        if(item.matches("button,nav a")&&b.height<44)result.push("short target");
      }
      if(document.querySelector("h1").clientHeight>parseFloat(getComputedStyle(document.querySelector("h1")).lineHeight)*2.1) result.push("headline wrap");
      return result;
    });
    assert.deepEqual(problems,[],String(page.viewportSize().width)+"px "+problems);
  }
  for(const mock of [{connection:{saveData:true}},{reduce:true},{connection:{effectiveType:"slow-2g"}},
    {connection:{effectiveType:"2g"}},{connection:{effectiveType:"3g"}},{connection:{downlink:1.49}},
    {cores:2},{memory:2}]) {
    const {page,requests}=await open(mock,320,680);
    await page.locator(".pill").waitFor();
    if(mock.connection?.saveData){
      await page.route("**/unavailable.webm", route=>route.abort());
      await page.locator("#techbridge").evaluate(el=>el.dataset.video="/unavailable.webm");
    }
    await layout(page);
    for(const slug of slugs)await jump(page,slug);
    await page.waitForLoadState("networkidle");
    assert.deepEqual(animationRequests(requests),[]);
    assert.equal(await page.locator(".world,video").count(),0);
    assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
    if(mock.reduce){
      const panel=page.locator("#techbridge .terminal");
      await panel.waitFor();
      assert.ok(await panel.evaluate(el=>{
        const b=el.getBoundingClientRect();
        return b.width>150 && b.height>80 && el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
      }),"Static interface visible in lite mode");
      await page.screenshot({path:output+"/lite.png"});
      for(const [width,height] of [[320,680],[320,640],[360,780],[390,844],[414,896]]){
        await page.setViewportSize({width,height});
        for(const caption of await page.locator(".demo figcaption").all()){
          const gap=await caption.evaluate(el=>{
            el.closest(".scene").scrollIntoView({block:"center",behavior:"instant"});
            return document.querySelector(".pill").getBoundingClientRect().top-el.getBoundingClientRect().bottom;
          });
          assert.ok(gap>=8, `Caption clearance at ${width}×${height} was ${gap}px`);
        }
      }
    }
    if(mock.connection?.saveData){
      await page.locator(".pill button").first().click();
      await page.locator(".world").waitFor();
      await page.waitForFunction(()=>document.querySelector("#techbridge video")?.error);
      assert.equal(requests.filter(r=>r.endsWith("/unavailable.webm")).length,1);
      assert.ok(await page.locator("#techbridge video").evaluate(el=>
        el.preload==="none" && el.muted && el.loop && el.playsInline && getComputedStyle(el).opacity==="0"));
      assert.ok(await page.locator("#techbridge .backdrop img").evaluate(el=>el.naturalWidth>0 && el.getAnimations().length===1));
      await jump(page,"diuscadi");
      await page.locator("video").waitFor({state:"detached"});
      await page.reload();
      await page.locator('[data-mode="full"]').waitFor({state:"attached"});
      await page.locator(".effects button").first().click();
      await page.locator(".pill").waitFor();
      await page.locator(".pill button").last().click();
      assert.equal(await page.locator(".pill").count(),0);
      await page.reload();
      await page.locator(".pill").waitFor();
      await page.getByText("Use automatic mode").click();
      assert.equal(await page.evaluate(()=>localStorage.getItem("portfolio.effects")),null);
    }
    await page.close();
    console.log("Lite passed",mock);
  }

  const {page,requests}=await open({},1440,900);
  await page.locator('[data-mode="full"]').waitFor({state:"attached"});
  for(const [width,height] of [[1440,900],[390,844],[320,640],[360,780],[414,896],[640,800],[768,1024],[1024,768],[1280,720],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>scrollTo(0,0));
    await page.evaluate(()=>document.fonts.ready);
    await layout(page);
    const size=width===1440?"desktop":width===390?"mobile":"";
    if(size)await page.screenshot({path:output+"/"+size+"-hero.png"});
    for(const slug of slugs){
      await jump(page,slug);
      await page.locator('[data-world="'+slug+'"] .sprite').first().waitFor();
      await page.waitForFunction(id=>document.getAnimations().some(a=>a.effect.target.closest(".scene")?.id===id),slug);
      assert.equal(await page.locator(".world").count(),1);
      assert.deepEqual(await page.evaluate(()=>[...new Set(document.getAnimations().map(a=>a.effect.target.closest(".scene")?.id))]),[slug]);
      await page.locator("#"+slug+" img").evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
      if(size) {
        const bytes=await page.locator(".world").evaluate(node=>new TextEncoder().encode(node.innerHTML).length);
        console.log(slug,"SVG bytes",bytes);
        await page.screenshot({path:output+"/"+size+"-"+slug+".png"});
      }
    }
    console.log("Layout and exclusive motion passed",width,height);
  }
  assert.ok(animationRequests(requests).length>0);
  assert.equal(await page.locator("video").count(),0);
  assert.ok(requests.every(s=>s.startsWith(url+"/")));
  console.log("Measured unexpected layout shift",await page.evaluate(()=>window.shifts));
  await page.evaluate(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"))});
  await page.locator(".world").waitFor({state:"detached"});
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))});
  await page.locator(".world").waitFor();
  await page.evaluate(()=>{navigator.connection.saveData=true;navigator.connection.dispatchEvent(new Event("change"))});
  await page.locator(".pill").waitFor();
  assert.equal(await page.locator(".world").count(),0);
  await page.evaluate(()=>{navigator.connection.saveData=false;navigator.connection.dispatchEvent(new Event("change"))});
  await page.locator(".world").waitFor();
  await page.locator(".pause").click();
  await page.locator(".pill").waitFor();
  await page.locator(".pill button").first().click();
  await page.locator(".world").waitFor();
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await page.locator(".world").waitFor({state:"detached"});
  assert.deepEqual(errors,[]);
  console.log("Passed SSR, visibility, mode switching, media fallback and browser error checks");
} finally {
  await browser?.close();
  server.kill();
}
