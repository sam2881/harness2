/* BPMN-owned capabilities follow the external-task pattern:
   channel → process start → external task on topic → Task Resolver fetch & lock → prepare request →
   API gateway → harness ingress (intake → intent → workload → release) → agent → typed outcome →
   bridge → complete/fail external task → process continues → process ends in BPMN. */
const assert=require('node:assert/strict'),fs=require('node:fs');require('../tools/load');
const a=HARNESS_REFERENCE,p=Contract.parse(fs.readFileSync(__dirname+'/../projects/loan-documents.yaml','utf8')),cap=p.capabilities.find(c=>c.id==='copy');
const lit=ev=>Binding.nodesFor(a,ev,p);
const r=Simulate.run(p,cap,{id:'happy'},a),T=r.trace;assert.equal(r.status,'SUCCEEDED');
// starts in the business process, not in the harness
assert.equal(T[0].role,'workflowengine');assert.equal(T[0].source,'channel');assert(lit(T[0]).includes('channels')&&lit(T[0]).includes('workflowengine'));
assert(T.findIndex(e=>e.role==='intake')>T.findIndex(e=>e.label.includes('external task created')),'harness intake only after an external task exists');
// ends in the business process
assert.equal(T.at(-1).role,'workflowengine');assert.match(T.at(-1).label,/Process instance ended/);assert(!T.some(e=>e.label==='Return typed outcome'),'no direct-caller outcome for a BPMN-owned case');
// every delegated task follows the same hop order
const bpmnSteps=new Set(p.workflows.find(w=>w.id==='case_flow').steps.map(s=>'case_flow/'+s.id));
const tasks=[...new Set(T.filter(e=>e.label.includes('external task created')).map(e=>e.step_key))];assert.equal(tasks.length,3);
for(const key of tasks){const ev=T.filter(e=>e.step_key===key),at=l=>ev.findIndex(e=>l instanceof RegExp?l.test(e.label):e.label===l);
 const order=[/external task created/,'Fetch and lock external task','Prepare typed task request from process variables','Invoke harness through API gateway','Validate typed task request','Identity and entitlement',/Resolve task capability/,'Resolve workload','Compose configured workflow',/Start workload/,/Return typed task outcome/,/Map task result/,'Complete external task'];
 const idx=order.map(at);assert(idx.every(i=>i>=0),`${key}: missing hop ${order[idx.indexOf(-1)]}`);assert.deepEqual([...idx].sort((x,y)=>x-y),idx,`${key}: hops out of order`);
 assert(lit(ev[at('Invoke harness through API gateway')]).includes('apigee'),'gateway hop lights the API gateway');
 assert(lit(ev[at(/external task created/)]).includes('requestedge'),'external task lights the task topic')}
// harness controls never wrap plain BPMN steps (only the ingress of delegated tasks)
for(const e of T)if(e.owner==='Harness'&&bpmnSteps.has(e.step_key))assert(tasks.includes(e.step_key),`harness control on BPMN step ${e.step_key}: ${e.label}`);
// the human decision is a BPMN user task
const human=T.filter(e=>e.role==='hitl');assert(human.length&&human.every(e=>e.owner!=='Harness'));
// denial inside a task fails the external task and ends the process in BPMN
const d=Simulate.run(p,cap,Contract.scenarios(p,cap).find(s=>s.id==='control/unauthenticated'),a);assert.equal(d.status,'DENIED');
assert(d.trace.some(e=>e.label==='Fail external task'));assert.match(d.trace.at(-1).label,/Process instance ended · DENIED/);
// missing start input is rejected by the process API before any task is created
const m=Simulate.run(p,cap,Contract.scenarios(p,cap).find(s=>s.id==='missing/customer_ref'),a);assert.equal(m.status,'DENIED');assert(!m.trace.some(e=>e.role==='taskresolver'));
// no published release: the first task is denied at harness ingress with a clear reason
const none=Engine.run(Engine.create(p,cap,{id:'happy'},Contract.request(cap,{id:'happy'}),{registry:ArtifactRegistry.create(),architecture:a}),true);
assert.equal(none.status,'DENIED');assert(none.trace.some(e=>e.detail?.reason?.startsWith('No matching published Skill Factory release')));
// sequence diagram uses only known lanes
assert(!/NaN|undefined/.test(Sequence.svg(T)));assert(Sequence.lanes(Sequence.messages(T)).map(x=>x[0]).includes('gateway'));
console.log(`bpmn flow: ${tasks.length} delegated tasks follow topic → fetch&lock → gateway → harness ingress → agent → outcome → bridge → complete; process starts and ends in BPMN; denials fail the external task`);
