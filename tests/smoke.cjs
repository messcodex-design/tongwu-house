
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('index.html','utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(js);
const cut=js.indexOf("if (document.readyState === 'loading')");
assert(cut>0);
const sandbox={console,Date,Math, setTimeout,clearTimeout,localStorage:{getItem:()=>null},document:{documentElement:{lang:'zh-CN'}}};
vm.createContext(sandbox);
vm.runInContext(js.slice(0,cut)+'\n globalThis.testApi={generateHouseChoices,buildSchedule,enrichDailyActivities,bedTypeFor,buildRoomNav,houseSVG,ACT,POOL_ACTS,PALETTES,avatarSVG};})();',sandbox);
const api=sandbox.testApi;
for(const h of api.generateHouseChoices()){
 const floors=h.isMulti?h.floors:[h];
 let cap=0;
 for(const f of floors){
  for(const bk of f.bedrooms)cap+=api.bedTypeFor(f.rooms[bk])==='double'?3:1;
  const nav=api.buildRoomNav(f);
  assert(nav.nodes.length>0);
  assert(api.houseSVG(f,{prefix:'test'}).includes('<svg'));
 }
 assert.equal(h.capacity,cap,h.family);
 if(h.family==='share4')assert(h.bedrooms.length>=4);
 console.log(h.family,h.bedrooms.length,h.capacity);
}
const c={id:'test1',name:'测试',age:26,occupation:'designer',traits:[],hobbies:[],habits:[]};
let history=[];
for(let i=0;i<30;i++){
 const blocks=api.buildSchedule(c,i,'2026-12-20',{bedroom:'bed1'});
 const day={index:i,schedules:{test1:blocks}};
 api.enrichDailyActivities(day,[c],history);
 const fresh=blocks.filter(b=>b.label.includes('，')&&!history.includes(b.label));
 console.log('day',i,'fresh',fresh.length);
 assert(fresh.length>=15,'fewer than 15 on day '+i);
 history.push(...blocks.map(b=>b.label));
}
