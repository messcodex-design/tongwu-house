
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('index.html','utf8');
let js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
js=js.slice(0,js.indexOf("if (document.readyState === 'loading')"))+'globalThis.api={generateHouseChoices,sleepPosition,buildRoomNav,houseSVG};})();';
const ctx={Date,Math,console,document:{documentElement:{lang:'zh-CN'}}};
vm.runInNewContext(js,ctx);
for(const house of ctx.api.generateHouseChoices()){
 for(const floor of house.isMulti?house.floors:[house]){
  const rooms=Object.entries(floor.rooms);
  for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++){
   const [ka,a]=rooms[i],[kb,b]=rooms[j];
   const w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
   const h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
   assert(!(w>0&&h>0),house.family+' overlap '+ka+' '+kb);
  }
  const nav=ctx.api.buildRoomNav(floor),seen=new Set([0]);
  for(let i=0;i<nav.nodes.length;i++)for(const e of nav.edges){
   if(seen.has(e.a))seen.add(e.b);if(seen.has(e.b))seen.add(e.a);
  }
  for(const [room,idx] of Object.entries(nav.roomIdx))assert(seen.has(idx),house.family+' disconnected '+room);
  for(const room of floor.bedrooms){
   const p=ctx.api.sleepPosition(floor,room,0,1);
   assert(p,house.family+' missing bed '+room);
   const r=floor.rooms[room];assert(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h);
  }
  assert(!/NaN|undefined/.test(ctx.api.houseSVG(floor,{prefix:'test'})));
 }
}
console.log('Layout, navigation and bed placement checks passed.');
