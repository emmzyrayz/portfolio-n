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
  if(html.includes("GitHub is temporarily unavailable")){
    const selection=JSON.parse(readFileSync("src/data/repository-visibility.json","utf8"));
    for(const project of selection.fallback) assert.ok(html.includes('href="'+project.url+'"'));
    console.log("Saved public fallback verified",selection.fallback.length);
  }else console.log("Public GitHub response");
  assert.equal((await fetch(url+"/admin")).status,404);
  assert.equal((await fetch(url+"/admin/selection",{method:"POST"})).status,404);
  const staticPage = await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:680}});
  await staticPage.goto(url);
  assert.match(await staticPage.locator('a[href$="/tv-info/pull/28"]').innerText(), /Merged/);
  assert.equal(await staticPage.locator("section[data-scene] a").count(),5);
  assert.equal(await staticPage.locator('section[data-scene] a[href*="github.com"]').count(),1);
  assert.equal(await staticPage.locator('#techbridge a[href*="github.com"]').count(),1);
  assert.equal(await staticPage.locator(".timeline a[href*='/pull/'] small").count(),2);
  assert.equal(await staticPage.locator("#skills dt").count(),4);
  assert.match(await staticPage.locator("#education").innerText(),/DIUSCADI Merit Award/);
  const resume=staticPage.getByRole("link",{name:"Download Resume (PDF)"});
  assert.equal(await resume.getAttribute("href"),"/resume.pdf");
  const [download]=await Promise.all([staticPage.waitForEvent("download"),resume.click()]);
  assert.deepEqual(readFileSync(await download.path()),readFileSync("public/resume.pdf"));
  await staticPage.reload();
  assert.equal(await staticPage.locator(".scene .highlights li").count(),8);
  assert.equal(await staticPage.locator(".scene .number img").count(),4);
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
    const page=await browser.newPage({viewport:{width,height},hasTouch:!!mock.touch,reducedMotion: mock.reduce?"reduce":"no-preference"});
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
      for(const item of document.querySelectorAll("h1,h2,h3,.index a,nav a,.copy a,button,.award,.mail,.visual,.stack,.timeline a,.credentials dd")) {
        const b=item.getBoundingClientRect();
        if(!b.width)continue;
        if(b.left< -1||b.right>innerWidth+1||item.scrollWidth>item.clientWidth+2)result.push([item.closest("section")?.id,item.outerHTML.slice(0,80),item.scrollWidth,item.clientWidth]);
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
    assert.equal(await page.locator("[data-reveal],[data-tilt]").count(),0);
    assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
    if(mock.reduce || mock.connection?.saveData){
      const panel=page.locator("#techbridge .terminal");
      await panel.waitFor();
      assert.ok(await panel.evaluate(el=>{
        const b=el.getBoundingClientRect();
        return b.width>150 && b.height>80 && el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
      }),"Static interface visible in lite mode");
      if(mock.reduce)await page.screenshot({path:output+"/lite.png"});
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
      await jump(page,"techbridge");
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

  const touch=await open({touch:true},1024,768);
  await jump(touch.page,"uniarchive");
  await touch.page.locator("#uniarchive .world").waitFor();
  await touch.page.locator("#uniarchive .visual").tap();
  assert.equal(await touch.page.locator("[data-tilt]").count(),0);
  await touch.page.close();

  const {page,requests}=await open({},1440,900);
  await page.locator('[data-mode="full"]').waitFor({state:"attached"});
  const preview=page.locator("#uniarchive .visual");
  for(let i=0;i<2;i++){
    await jump(page,"diuscadi");
    await page.waitForFunction(()=>document.querySelectorAll('#uniarchive [data-reveal]:not([data-reveal="in"])').length===2);
    await jump(page,"uniarchive");
    await page.waitForFunction(()=>document.querySelectorAll('#uniarchive [data-reveal="in"]').length===2);
    await page.locator("#uniarchive .world").waitFor();
    await page.waitForFunction(()=>getComputedStyle(document.querySelector("#uniarchive .visual")).transform==="none");
    await preview.hover({position:{x:20,y:20}});
    await page.locator("#uniarchive [data-tilt]").waitFor();
    const [x,y]=await preview.evaluate(el=>["--tilt-x","--tilt-y"].map(key=>parseFloat(el.style.getPropertyValue(key))));
    assert.ok(x>0 && x<=6 && y<0 && y>=-6);
    await page.mouse.move(5,5);
    await page.locator("[data-tilt]").waitFor({state:"detached"});
    await preview.evaluate(el=>Promise.all(el.querySelector(".tilt").getAnimations().map(a=>a.finished)));
    assert.ok(await preview.evaluate(el=>{
      const matrix=new DOMMatrix(getComputedStyle(el.querySelector(".tilt")).transform);
      return matrix.m11===1 && matrix.m22===1;
    }));
  }
  for(const [width,height] of [[1440,900],[390,844],[320,640],[360,780],[414,896],[640,800],[768,1024],[1024,768],[1280,720],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>scrollTo(0,0));
    await page.evaluate(()=>document.fonts.ready);
    await layout(page);
    const size=width===1440?"desktop":width===390?"mobile":"";
    if(size){
      await page.emulateMedia({colorScheme:size==="desktop"?"light":"dark"});
      await page.screenshot({path:output+"/"+size+"-hero.png"});
      await page.locator("#experience").screenshot({path:output+"/"+size+"-experience.png"});
      await page.locator(".credentials").screenshot({path:output+"/"+size+"-credentials.png"});
    }
    for(const slug of slugs){
      await jump(page,slug);
      await page.locator('[data-world="'+slug+'"] .sprite').first().waitFor();
      await page.waitForFunction(id=>document.getAnimations().some(a=>a instanceof CSSAnimation && a.effect.target.closest(".scene")?.id===id),slug);
      assert.equal(await page.locator(".world").count(),1);
      assert.deepEqual(await page.evaluate(()=>[...new Set(document.getAnimations().filter(a=>a instanceof CSSAnimation).map(a=>a.effect.target.closest(".scene")?.id))]),[slug]);
      await page.locator("#"+slug+" img").evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
      if(size) {
        await page.waitForFunction(id=>document.querySelectorAll("#"+id+" [data-reveal=in]").length===2,slug);
        await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished)));
        const bytes=await page.locator(".world").evaluate(node=>new TextEncoder().encode(node.innerHTML).length);
        console.log(slug,"SVG bytes",bytes);
        await page.screenshot({path:output+"/"+size+"-"+slug+".png"});
        for(const colorScheme of ["light","dark"]){
          await page.emulateMedia({colorScheme});
          const logo=page.locator("#"+slug+" .number img");
          assert.ok(await logo.evaluate(img=>img.naturalWidth>0 && getComputedStyle(img).objectFit==="contain"));
          await page.locator("#"+slug+" .number").screenshot({path:output+"/"+size+"-"+slug+"-"+colorScheme+".png"});
        }
      }
    }
    console.log("Layout and exclusive motion passed",width,height);
  }
  assert.ok(animationRequests(requests).length>0);
  assert.equal(await page.locator("video").count(),0);
  assert.ok(requests.every(s=>s.startsWith(url+"/")));
  const fonts=requests.filter(s=>s.includes(".woff2"));
  assert.ok(fonts.some(s=>s.endsWith("/fonts/inter/inter-latin-wght-normal.woff2")));
  assert.ok(fonts.every(s=>s.startsWith(url+"/fonts/inter/")));
  console.log("Local font requests",[...new Set(fonts.map(s=>s.split("/").pop()))]);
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
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.locator(".pill").waitFor();
  assert.equal(await page.locator(".world,[data-reveal],[data-tilt]").count(),0);
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.locator(".world").waitFor();
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await page.locator(".world").waitFor({state:"detached"});
  await page.screenshot({path:output+"/desktop-contact.png"});
  assert.deepEqual(errors,[]);
  console.log("Passed SSR, visibility, mode switching, media fallback and browser error checks");
} finally {
  await browser?.close();
  server.kill();
}
