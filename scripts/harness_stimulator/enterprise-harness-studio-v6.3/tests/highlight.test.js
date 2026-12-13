/* Simulator highlighting: every event lights real diagram nodes; the selected capability decides
   what stays in full colour; agent-owned steps light the agent; the hot edge is the previous hop. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');require('../tools/load');
for(const m of ['ui/player','ui/view-controls'])vm.runInThisContext(fs.readFileSync(__dirname+'/../src/'+m+'.js','utf8'),{filename:m+'.js'});
const a=HARNESS_REFERENCE;let events=0,agentSteps=0;
for(const f of ['loan-documents','estate-documents']){
 const p=Contract.parse(fs.readFileSync(__dirname+'/../projects/'+f+'.yaml','utf8')),LA=Layout.architecture(a,p),LP=Layout.physical(a,p);
 for(const cap of p.capabilities){const reach=ViewControls.reach(a,p,cap.id);assert(reach.size>0,cap.id);
  for(const sc of Contract.scenarios(p,cap)){const r=Simulate.run(p,cap,sc,a);
   for(const ev of r.trace){events++;const ids=Binding.nodesFor(a,ev,p);assert(ids.length,`${f}/${cap.id}/${sc.id}: event ${ev.sequence} (${ev.role}) lights nothing`);
    for(const id of ids){assert(LA.nodes[id],`${id} missing in logical view`);assert(LP.nodes[id],`${id} missing in physical view`);assert(reach.has(id),`${id} lit but outside ${cap.id} reach`)}
    if(ev.role==='tool'&&ev.system)assert.equal(ids.at(-1),Binding.sysId(ev.system),'system of record is the most specific (last) id');
    const w=ev.step_key&&p.workflows.find(x=>x.id===ev.step_key.split('/')[0]),ag=w&&p.agents.find(x=>x.id===w.agent);
    if(ag&&ev.owner===ag.name){agentSteps++;assert(ids.includes(Binding.agentId(ag.id)),`agent ${ag.id} not lit for its step ${ev.label}`)}
    if(ev.owner==='Harness'&&ev.role!=='duslot')assert(!ids.some(id=>id.startsWith('agent_')),'harness-owned checks do not light an agent')}}}
 // capability focus: in the loan project the two capabilities use different parts of the platform
 if(f==='loan-documents'){const L=LA,b=ViewControls.simSpec(a,L,p,'all','logical','build').focus,c=ViewControls.simSpec(a,L,p,'all','logical','copy').focus;
  assert(!b.has('taskresolver')&&c.has('taskresolver'),'Task Resolver belongs to the delegated copy flow only');
  assert(b.has('certification')&&!c.has('certification'),'certification belongs to the factory build only');
  const rt=ViewControls.simSpec(a,L,p,'runtime','logical','copy').focus;assert([...rt].every(id=>c.has(id)),'plane focus is narrowed to capability reach')}}
assert(agentSteps>0);console.log(`highlight: ${events} events map to existing nodes in logical and physical views, stay within capability reach; ${agentSteps} agent-owned steps light their agent; capability and plane focus checked`);
assert.deepEqual(Harness.lensIssues(a),[],'reference lens definitions only reference existing components, layers and roles');
{const b=Harness.copy(a);b.components.find(c=>c.id==='pattern').id='pattern2';assert(Harness.lensIssues(b).some(x=>x.includes('"pattern"')),'a renamed component is reported by lensIssues')}
console.log('lenses: data-driven view definitions validated');
