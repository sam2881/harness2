/* Diagram geometry quality for every layout (logical, physical) × project overlay:
   no card overlaps, no connector through a card, every connector routed (no fallback),
   labels never on cards, titles or other labels, and routing fast enough for interactive use. */
const assert=require('node:assert/strict'),fs=require('node:fs');require('../tools/load');
const a=HARNESS_REFERENCE,root=__dirname+'/..';
const projs=[null,...['projects/loan-documents.yaml','projects/estate-documents.yaml','tests/fixtures/bpmn-variants.yaml'].map(f=>Contract.parse(fs.readFileSync(root+'/'+f,'utf8')))];
const hit=(r,q)=>r.x<q.x+q.w&&q.x<r.x+r.w&&r.y<q.y+q.h&&q.y<r.y+r.h;
let layouts=0,edges=0;
for(const [name,fn] of [['logical',Layout.architecture],['physical',Layout.physical]])for(const p of projs){
 const arch=Harness.copy(a),t=Date.now(),L=fn(arch,p),ms=Date.now()-t,N=Object.values(L.nodes),tag=name+'/'+(p?p.project.id:'harness');layouts++;
 assert(ms<2500,`${tag}: routing took ${ms} ms`);
 assert.equal(fn(arch,p),L,tag+': layout is cached for the same architecture and project');
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)assert(!hit(N[i],N[j]),`${tag}: ${N[i].id} overlaps ${N[j].id}`);
 for(const n of N){const b=L.bands.find(b=>b.id===n.layer);assert(b&&n.x>=b.x&&n.y>=b.y&&n.x+n.w<=b.x+b.w&&n.y+n.h<=b.y+b.h,`${tag}: ${n.id} outside its plane`)}
 const titles=[...L.bands.map(b=>({x:b.x+10,y:b.y+6,w:Math.min(b.w-20,b.name.length*7),h:12})),...L.zones.map(z=>({x:z.x+10,y:z.y+6,w:Math.min(z.w-20,z.name.length*6.5),h:12}))],labels=[];
 for(const e of L.edges){edges++;
  assert(!e.fallback,`${tag}: ${e.from}→${e.to} could not be routed`);
  for(let i=1;i<e.points.length;i++){const [x1,y1]=e.points[i-1],[x2,y2]=e.points[i];assert(x1===x2||y1===y2,`${tag}: diagonal segment in ${e.id}`);
   const seg={x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x2-x1)||0.1,h:Math.abs(y2-y1)||0.1};
   for(const n of N)if(n.id!==e.from&&n.id!==e.to)assert(!hit(seg,n),`${tag}: ${e.from}→${e.to} runs through ${n.id}`)}
  if(e.lx!=null){const w=Math.min(e.label.length,22)*5.6+8,r=e.la==='start'?{x:e.lx-1,y:e.ly-9,w,h:12}:e.la==='end'?{x:e.lx-w+1,y:e.ly-9,w,h:12}:{x:e.lx-w/2,y:e.ly-9,w,h:12};
   for(const n of N)assert(!hit(r,n),`${tag}: label "${e.label}" on card ${n.id}`);for(const q of titles)assert(!hit(r,q),`${tag}: label "${e.label}" on a title`);for(const q of labels)assert(!hit(r,q),`${tag}: label "${e.label}" overlaps another label`);labels.push(r)}}}
console.log(`layout: ${layouts} layouts, ${edges} connectors routed around cards and titles, no overlaps, labels clear, cached`);
