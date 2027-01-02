import {test} from "node:test";
import assert from "node:assert/strict";
import {candidates, discover, hostedProjects, publicFallback, selectProjects} from "../src/lib/github-projects.ts";

const repo = { id: 12, name: "lab", owner: {login: "emmzyrayz"}, visibility:"public",
  private:false, fork:false, archived:false, disabled:false, size:1, topics:["portfolio"],
  description:"A browser tool", language:"TypeScript", homepage:"javascript:alert(1)" };

test("only explicitly tagged public owner projects qualify", () => {
  for (const bad of [{private:true},{visibility:"internal"},{fork:true},{archived:true},{disabled:true},
    {name:"portfolio-n"},{name:"techbridge-task-1"},{name:"emmzyrayz"},{topics:[]},{topics:["wip","portfolio"]},
    {owner:{login:"another"}},{size:0},{description:" "},{name:"../redirect"}]) {
    assert.deepEqual(selectProjects([{...repo,...bad}]), []);
  }
});
test("curation overrides metadata, suppresses hidden entries and cannot expose private ones", () => {
  const edits = {12:{title:"Lab",description:"Curated"}};
  assert.deepEqual(selectProjects([repo,repo],edits),[{title:"Lab",description:"Curated",url:"https://github.com/emmzyrayz/lab",language:"TypeScript",homepage:undefined}]);
  assert.deepEqual(selectProjects([repo],{12:{hide:true}}),[]);
  assert.deepEqual(selectProjects([{...repo,private:true}],edits),[]);
  assert.equal(selectProjects([{...repo,homepage:"https://example.org"}])[0].homepage,"https://example.org/");
});
test("local switches can add untagged projects and hide automatic entries by stable ID", () => {
  const extra={...repo,id:14,name:"extra",topics:[],description:null,updated_at:"2026-12-31T10:00:00Z"};
  const rows=[repo,extra,{...extra,id:15,private:true},{...extra,id:16,topics:["wip"]}];
  assert.deepEqual(candidates(rows).map(r=>r.id),[14,12]);
  assert.deepEqual(selectProjects(rows).map(r=>r.title),["lab"]);
  assert.deepEqual(selectProjects(rows,{}, {12:false,14:true,15:true,16:true}).map(r=>r.title),["extra"]);
  assert.deepEqual(selectProjects([{...extra,name:"renamed"}],{}, {14:true}).map(r=>r.title),["renamed"]);
});
test("an explicitly hidden demo stays hidden during GitHub outages", async () => {
  const {projects}=await discover(async()=>new Response(null,{status:403}),{640056588:false});
  assert.deepEqual(projects.map(p=>p.title),["Panda Academy","OkeyMart"]);
});
test("saved projects are public, selected and used only when discovery fails",async()=>{
  const visibility={12:true,13:true,14:false};
  const fallback=publicFallback([
    {...repo,topics:[],irrelevant:"ignored"},
    {...repo,id:13,private:true,name:"private"},
    {...repo,id:14,name:"hidden"},
    {...repo,id:15,name:"unselected"},
  ],visibility);
  assert.deepEqual(fallback,[{id:12,title:"lab",description:"A browser tool",language:"TypeScript",
    url:"https://github.com/emmzyrayz/lab",homepage:undefined}]);
  const failed=async()=>new Response(null,{status:429});
  assert.deepEqual((await discover(failed,visibility,fallback)).projects,fallback);
  assert.deepEqual((await discover(failed,{12:false},fallback)).projects,[]);
  assert.deepEqual((await discover(failed,{},[])).projects,[]);
  assert.deepEqual((await discover(async()=>Response.json([]),visibility,fallback)).projects,[]);
  const live=await discover(async()=>Response.json([{...repo,name:"renamed"}]),visibility,fallback);
  assert.equal(live.projects[0].title,"renamed");
  assert.equal(live.offline,false);
});
test("hosted-only cards discard repository details and reject non-production URL shapes",()=>{
  const entry = {id:42, title:"Community", homepage:"https://community.vercel.app",
    name:"sensitive",url:"https://github.com/example/private",description:"private text"};
  assert.deepEqual(hostedProjects([entry]), [{title:"Community", homepage:entry.homepage, description:""}]);
  for(const homepage of ["https://github.com/name/project","https://x.vercel.app.evil.org",
    "http://x.vercel.app","https://x.vercel.app/?token=test","https://me@example.vercel.app"]){
    assert.deepEqual(hostedProjects([{...entry,homepage}]),[]);
  }
});
test("audited public deployments keep GitHub links and omit the unavailable homepage",()=>{
  const [app]=selectProjects([{...repo,id:640056588,name:"panflix"}]);
  assert.equal(app.url,"https://github.com/emmzyrayz/panflix");
  assert.equal(app.homepage,"https://panflix-lyart.vercel.app/");
  for(const id of [851231242,668080953,858414451]){
    const [missing]=selectProjects([{...repo,id,homepage:"https://example.org"}]);
    assert.equal(missing.homepage,undefined);
  }
});
test("pagination, stable IDs and refresh policy",async()=>{
  const result = await discover(async(url, options)=>{
    assert.equal(options.next.revalidate,1800);
    return Response.json(url.endsWith("page=1") ? Array(100).fill(repo) : [{...repo,id:14,name:"tool"}]);
  });
  assert.equal(result.projects.length,2);
  assert.equal(result.offline,false);
  assert.deepEqual((await discover(async()=>Response.json([]))).projects,[]);
});
test("offline, invalid data and rate limits use only curated fallback", async()=>{
  for (const request of [async()=>{throw Error()},async()=>Response.json(null), async()=>new Response(null,{status:429})]) {
    const result=await discover(request);
    assert.equal(result.offline,true);
    assert.deepEqual(result.projects.map(p=>p.title),["Panda Academy","OkeyMart","PanFlix"]);
  }
});
