/* Loads the browser modules into Node (no DOM needed) for CLI export and tests. */
const fs=require('fs'),path=require('path'),vm=require('vm');const root=path.join(__dirname,'..');
global.window=global;global.jsyaml=require(path.join(root,'vendor/js-yaml.min.js'));
if(!global.TextEncoder)global.TextEncoder=require('util').TextEncoder;
const MODULES=['core/contract','core/control-engine','core/artifact-registry','core/pattern-registry','core/engine','core/simulate','harness/model','harness/binding','render/theme','render/layout','render/sequence','export/drawio','export/markdown','export/extended','export/pack'];
for(const m of MODULES)vm.runInThisContext(fs.readFileSync(path.join(root,'src',m+'.js'),'utf8'),{filename:m+'.js'});
global.HARNESS_REFERENCE=JSON.parse(fs.readFileSync(path.join(root,'harness/architecture.json'),'utf8'));
module.exports={root,MODULES};
