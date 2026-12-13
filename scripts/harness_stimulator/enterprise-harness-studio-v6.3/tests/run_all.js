/* Runs every Node test in order: node tests/run_all.js */
const {execFileSync}=require('node:child_process');
for(const t of ['engine','harness_export','player_views','highlight','trace_tools','bpmn_flow','matrix','layout'])execFileSync(process.execPath,[__dirname+'/'+t+'.test.js'],{stdio:'inherit'});
