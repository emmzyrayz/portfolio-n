import {test} from "node:test";
import assert from "node:assert/strict";
import {discover, selectProjects} from "../src/lib/github-projects.ts";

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
