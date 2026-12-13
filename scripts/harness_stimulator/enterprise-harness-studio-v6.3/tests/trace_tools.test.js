/* Simulator trace tools: breakpoints, classification, grouping, OpenTelemetry export, comparison. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');require('../tools/load');
for(const m of ['ui/player','ui/trace-tools'])vm.runInThisContext(fs.readFileSync(__dirname+'/../src/'+m+'.js','utf8'),{filename:m+'.js'});
const a=HARNESS_REFERENCE,p=Contract.parse(fs.readFileSync(__dirname+'/../projects/loan-documents.yaml','utf8')),reg=ArtifactRegistry.create();
const make=(id,sc={id:'happy'})=>{const cap=p.capabilities.find(c=>c.id===id);return {pos:-1,run:Engine.create(p,cap,sc,Contract.request(cap,sc),{registry:reg,architecture:a})}};
const S=id=>TraceTools.stop(id)[2];
// breakpoints stop on the first matching event, never skip a human decision
let s=make('build');assert.equal(TracePlayer.runTo(s,null,S('tool')),'hit');assert.equal(TraceTools.kind(s.run.trace[s.pos]),'tool');
const before=s.pos;assert.equal(TracePlayer.runTo(s,null,S('model')),'hit');assert(s.pos>before);assert.equal(s.run.trace[s.pos].role,'model');
assert.equal(TracePlayer.runTo(s,null,S('decision')),'hit');assert.equal(s.run.trace[s.pos].role,'hitl');
assert.equal(TracePlayer.runTo(s,null,()=>false),'decision','a pending approval stops any breakpoint');
TracePlayer.decision(s,'approve');TracePlayer.runAll(s);assert.equal(s.run.status,'SUCCEEDED');
assert.equal(TracePlayer.runTo(s,null,()=>false),'end');
// every event is classified, business filter keeps all non-control work and every issue
const cap=p.capabilities.find(c=>c.id==='copy');let issues=0,total=0;
for(const sc of Contract.scenarios(p,cap)){const r=Simulate.run(p,cap,sc,a);
 for(const ev of r.trace){total++;assert(TraceTools.KINDS[TraceTools.kind(ev)]);if(TraceTools.issue(ev)){issues++;assert(TraceTools.business(ev))}}
 // groups cover every event exactly once, in order
 assert.deepEqual(TraceTools.groups(r.trace).flatMap(g=>g.items),r.trace.map((_,i)=>i));
 if(['DENIED','FAILED'].includes(r.status))assert(r.trace.some(TraceTools.issue),`${sc.id}: a ${r.status} run shows at least one issue`);
 // OpenTelemetry export: valid ids, children point at the root, one span event per trace event
 const o=TraceTools.otel(r,{project:'MORT',capability:cap.id,scenario:sc.id}),spans=o.resourceSpans[0].scopeSpans[0].spans;
 assert.match(spans[0].traceId,/^[0-9a-f]{32}$/);assert(spans.every(x=>/^[0-9a-f]{16}$/.test(x.spanId)));assert.equal(new Set(spans.map(x=>x.spanId)).size,spans.length);
 assert(spans.slice(1).every(x=>x.parentSpanId===spans[0].spanId));assert.equal(spans.slice(1).reduce((n,x)=>n+x.events.length,0),r.trace.length);
 assert.equal(spans[0].status.message,r.status)}
// comparison: a run equals itself; happy vs fault diverges at the failing lookup
const happy=Simulate.run(p,cap,{id:'happy'},a),fault=Simulate.run(p,cap,Contract.scenarios(p,cap).find(x=>x.id==='fault/assemble/lookup'),a);
const same=TraceTools.compare(happy,happy);assert.equal(same.firstDiff,-1);assert.equal(same.onlyA+same.onlyB,0);
const c=TraceTools.compare(happy,fault);assert.deepEqual(c.outcomes,['SUCCEEDED','FAILED']);assert(c.firstDiff>=0&&c.onlyA>0);
assert.equal(c.rows.filter(r=>r.a).length,happy.trace.filter(TraceTools.business).length);assert.equal(c.rows.filter(r=>r.b).length,fault.trace.filter(TraceTools.business).length);
console.log(`trace tools: breakpoints (tool, model, decision, end), ${total} events classified with ${issues} issues, step groups, OpenTelemetry spans, scenario comparison passed`);
