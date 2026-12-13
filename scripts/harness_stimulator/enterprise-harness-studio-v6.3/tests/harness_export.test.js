/* Harness model + export tests. Run: node tests/harness_export.test.js */
const assert=require('assert/strict');require('../tools/load.js');
const ref=HARNESS_REFERENCE,H=Harness.create(ref);
// Separation: the harness contains no project content
const text=JSON.stringify(ref).toLowerCase();for(const w of ['loan','px001','estate'])assert(!text.includes(w),'harness mentions '+w);
assert.deepEqual(Harness.gaps(H.get()),[]);
// Editing + diff + undo
const id=H.addComponent({name:'Fraud Signals',layer:'shared'});H.addConnection('controller',id,'score');
assert.equal(Harness.diff(ref,H.get()).filter(d=>d.type==='added').length,2);
H.updateComponent('hitl',{...H.get().components.find(c=>c.id==='hitl'),provides:[]});assert.deepEqual(Harness.gaps(H.get()),['hitl']);
const inh=Contract.parse(require('fs').readFileSync(__dirname+'/../projects/estate-documents.yaml','utf8'));
assert.equal(Binding.fit(H.get(),inh).ok,false);H.undo();assert.equal(Binding.fit(H.get(),inh).ok,true);
assert.throws(()=>H.removeLayer('core'),/Move or delete/);assert.throws(()=>H.addConnection('intake','intake'),/two different/);
H.removeComponent(id);assert(!H.get().connections.some(e=>e.to===id));
assert.throws(()=>Harness.validate({...ref,components:[...ref.components,{...ref.components[0]}]}),/duplicate/);
// Role remapping: move 'hitl' to a new component -> still fits, simulator lights the new node
const H2=Harness.create(ref);const n=H2.addComponent({name:'Approvals Service',layer:'shared'});H2.updateComponent('hitl',{...H2.get().components.find(c=>c.id==='hitl'),provides:[]});H2.updateComponent(n,{...H2.get().components.find(c=>c.id===n),provides:['hitl']});
assert(!Binding.fit(H2.get(),inh).ok);H2.addConnection('controller',n,'approval','control');assert(Binding.fit(H2.get(),inh).ok);const r=Simulate.run(inh,inh.capabilities[0],{id:'happy'});assert(r.trace.filter(e=>e.role==='hitl').every(e=>Binding.nodesFor(H2.get(),e).includes(n)));
// Exports
const files=Pack.projectFiles(H.get(),inh);assert.equal(files.length,12);
const drawio=files.find(f=>f.name.endsWith('.drawio')).content;assert.equal((drawio.match(/<diagram /g)||[]).length,3+inh.capabilities.length+inh.workflows.length);
const ids=[...drawio.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);for(const pg of drawio.split('<diagram ').slice(1)){const pid=[...pg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]).slice(1);assert.equal(new Set(pid).size,pid.length,'duplicate cell id in a page')}
for(const m of drawio.matchAll(/source="([^"]+)" target="([^"]+)"/g)){assert(ids.includes(m[1])&&ids.includes(m[2]),'dangling edge '+m[0])}
const arch=files.find(f=>f.name.endsWith('solution-architecture.md')).content;for(const h of ['## 1. Summary','## 4. Harness components used','## 6. Integration catalogue','```mermaid','## 11. Simulation evidence'])assert(arch.includes(h),h);
const dev=files.find(f=>f.name.endsWith('developer-guide.md')).content;for(const h of ['## 2. Capabilities','## 6. Implementation mapping','## 7. Test scenarios'])assert(dev.includes(h),h);
const z=Pack.zip(files);assert.equal(z[0],0x50);assert.equal(Pack.crc(new TextEncoder().encode('123456789')),0xCBF43926);
const disconnected=Harness.copy(ref);disconnected.connections=[];assert(!Binding.fit(disconnected,inh).ok);assert.equal(Simulate.run(inh,inh.capabilities[0],{id:'happy'},disconnected).status,'DENIED');const ambiguous=Harness.copy(ref);ambiguous.components.find(c=>c.id==='context').provides.push('intake');assert(!Binding.fit(ambiguous,inh).ok);const bypass=Harness.copy(ref);bypass.connections.push({id:'bypass',from:'controller',to:'outcome',type:'request'});assert(Binding.fit(bypass,inh).missing.some(i=>i.reason==='Mandatory gate bypass'));assert.notEqual(Binding.sysId('Customer Registry'),Binding.sysId('Customer-Registry'));const wrong=Harness.copy(ref);wrong.components.find(c=>c.id==='intake').interface_version='2.0';assert(!Binding.fit(wrong,inh).ok);H.undo();H.redo();
console.log('harness+export: separation, edit/diff/undo, gaps, role remapping, draw.io integrity, markdown sections, zip: all passed');
