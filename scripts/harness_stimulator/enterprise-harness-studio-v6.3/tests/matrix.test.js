/* Cross-combination matrix: every project (built-in + shape fixtures) × capability × scenario,
   every view × plane × layout, exports and trace tools. Asserts invariants, not snapshots. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');require('../tools/load');
for(const m of ['ui/player','ui/view-controls','ui/trace-tools'])vm.runInThisContext(fs.readFileSync(__dirname+'/../src/'+m+'.js','utf8'),{filename:m+'.js'});
const a=HARNESS_REFERENCE,root=__dirname+'/..';
const files=['projects/loan-documents.yaml','projects/estate-documents.yaml','tests/fixtures/bpmn-variants.yaml'];
const stat={runs:0,events:0,views:0,exports:0};
const ownerOf=(p,id)=>p.workflows.find(w=>w.id===id)?.agent;
for(const f of files){
 const p=Contract.parse(fs.readFileSync(root+'/'+f,'utf8')),LA=Layout.architecture(a,p),LP=Layout.physical(a,p),L0=Layout.architecture(a,null);
 assert(Binding.fit(a,p).ok,f+' fits the reference harness');
 // views × planes × layouts (with and without project overlay)
 for(const L of [LA,LP,L0])for(const [v] of ViewControls.VIEWS)for(const [pl] of ViewControls.planes(a)){const sp=ViewControls.specs(a,L,p,pl,v);stat.views++;
  for(const id of sp.focus||[])assert(L.nodes[id],`${f} ${v}/${pl}: focus id ${id} not on the canvas`);for(const id of Object.keys(sp.badges))assert(L.nodes[id])}
 // exports
 for(const x of Pack.projectFiles(a,p,fs.readFileSync(root+'/'+f,'utf8'))){assert(x.content&&x.content.length>50,`${f}: empty export ${x.name}`);assert(!/undefined|NaN|\[object Object\]/.test(typeof x.content==='string'?x.content:''),`${f}: bad text in ${x.name}`);stat.exports++}
 for(const cap of p.capabilities){
  const reach=ViewControls.reach(a,p,cap.id),scs=Contract.scenarios(p,cap),bpmn=ownerOf(p,cap.workflow)==='workflow_engine',runs=[];
  for(const sc of scs)for(const L of [LA,LP])ViewControls.simSpec(a,L,p,'all','logical',cap.id);
  for(const sc of scs){const r=Simulate.run(p,cap,sc,a),T=r.trace,tag=`${f}/${cap.id}/${sc.id}`;stat.runs++;runs.push(r);
   assert(!['READY','RUNNING','WAITING'].includes(r.status),tag+': not terminal');assert(T.length>0,tag);
   assert.deepEqual(T.map(e=>e.sequence),T.map((_,i)=>i+1),tag+': sequence gaps');
   const v=Simulate.check(sc,r);assert.notEqual(v.verdict,'FAIL',`${tag}: expected ${v.expected}, got ${r.status}`);
   for(const e of T){stat.events++;const ids=Binding.nodesFor(a,e,p);assert(ids.length,`${tag} #${e.sequence} ${e.role} lights nothing`);
    for(const id of ids){assert(LA.nodes[id]&&LP.nodes[id],`${tag}: ${id} missing on canvas`);assert(reach.has(id),`${tag}: ${id} outside reach`)}
    assert(TraceTools.KINDS[TraceTools.kind(e)])}
   // call semantics by caller/callee owner
   for(const e of T.filter(e=>e.step_key)){const [w,st]=e.step_key.split('/'),step=p.workflows.find(x=>x.id===w)?.steps.find(x=>x.id===st);if(step?.type!=='call')continue;
    const caller=ownerOf(p,w),callee=ownerOf(p,step.workflow),ext=caller==='workflow_engine'&&callee!=='workflow_engine';
    if(!ext)assert(!['taskresolver','intake'].includes(e.role)&&!e.label.includes('external task'),`${tag}: ${e.step_key} is ${caller}→${callee} but shows ${e.label}`)}
   if(bpmn){
    assert.equal(T[0].role,'workflowengine',tag+': BPMN case starts in the process engine');
    if(!r.replayed&&!T.some(e=>e.label==='Process start rejected'))assert.match(T.filter(e=>!/Duplicate delivery/.test(e.label)).at(-1).label,/Process instance ended/,tag);
    const bpmnSteps=new Set(p.workflows.filter(w=>w.agent==='workflow_engine').flatMap(w=>w.steps.filter(s=>s.type!=='call').map(s=>w.id+'/'+s.id)));
    for(const e of T)assert(!(e.owner==='Harness'&&bpmnSteps.has(e.step_key)),`${tag}: harness control on BPMN step ${e.step_key}`)}
   else assert(!T.some(e=>e.role==='taskresolver'),tag+': direct capability has no external tasks');
   // diagrams and exports of the trace
   assert(!/NaN|undefined/.test(Sequence.svg(T)),tag+': sequence svg');assert(!/undefined/.test(Sequence.mermaid(T)));
   assert.deepEqual(TraceTools.groups(T).flatMap(g=>g.items),T.map((_,i)=>i));
   const o=TraceTools.otel(r,{project:p.project.id,capability:cap.id,scenario:sc.id});assert.equal(o.resourceSpans[0].scopeSpans[0].spans.slice(1).reduce((n,x)=>n+x.events.length,0),T.length)}
  // comparison of every scenario against the happy path
  for(const r of runs.slice(1)){const c=TraceTools.compare(runs[0],r);assert.equal(c.rows.filter(x=>x.a).length,runs[0].trace.filter(TraceTools.business).length)}
  // breakpoints never skip a decision and always stop on a matching event
  for(const [id,,hit] of TraceTools.STOPS){const reg=ArtifactRegistry.create();if(p.lifecycle?.runtime_capabilities.includes(cap.id)){const fc=p.capabilities.find(x=>x.id===p.lifecycle.factory_capability);Engine.run(Engine.create(p,fc,{id:'prep'},Contract.request(fc,{}),{registry:reg,architecture:a}),true)}
   const s={pos:-1,run:Engine.create(p,cap,{id:'happy'},Contract.request(cap,{id:'happy'}),{registry:reg,architecture:a})};
   for(let k=0;k<200;k++){const why=TracePlayer.runTo(s,null,hit);if(why==='hit')assert(hit(s.run.trace[s.pos],s.run.trace[s.pos-1]),id);if(why==='decision'){TracePlayer.decision(s,'approve');continue}if(why==='end')break}
   assert(!TracePlayer.running(s.run)&&s.run.status!=='WAITING',`${f}/${cap.id}: run-to ${id} did not finish`)}}}
// harness edits: removing any role either denies with a clear gap or still runs and renders
for(const role of Object.keys(a.roles)){const h=Harness.copy(a);h.components.forEach(c=>c.provides=c.provides.filter(x=>x!==role));
 for(const f of files){const p=Contract.parse(fs.readFileSync(root+'/'+f,'utf8')),fit=Binding.fit(h,p),L=Layout.architecture(h,p);
  for(const cap of p.capabilities){const r=Simulate.run(p,cap,{id:'happy'},h);
   if(!fit.ok)assert(r.status==='DENIED'&&r.trace.some(e=>/Harness incompatible/.test(e.detail?.reason||'')),`${role}: gap must deny ${cap.id}`);
   else r.trace.forEach(e=>Binding.nodesFor(h,e,p).forEach(id=>assert(L.nodes[id],`${role}: ${id} not on canvas`)))}}}
// invalid shape is rejected at onboarding
assert.throws(()=>Contract.parse(fs.readFileSync(__dirname+'/fixtures/agent-calls-bpmn.yaml','utf8')),/cannot start the business process/);
console.log(`matrix: ${files.length} projects, ${stat.runs} scenario runs, ${stat.events} events, ${stat.views} view×plane×layout specs, ${stat.exports} export files; call semantics, BPMN boundaries, verdicts, breakpoints, traces checked`);
