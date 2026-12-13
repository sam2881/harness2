#!/usr/bin/env node
/* Usage: node tools/export-pack.js <manifest.yaml> <outDir> [architecture.json]
   Writes the project artifact pack (draw.io, Markdown, manifest, scenarios, zip). Use --harness to export the harness only. */
const fs=require('fs'),path=require('path');require('./load.js');
const [,,input,out='out',archPath]=process.argv;
if(!input){console.error('Usage: node tools/export-pack.js <manifest.yaml|--harness> <outDir> [architecture.json]');process.exit(2)}
const arch=Harness.validate(Harness.normalize(archPath?JSON.parse(fs.readFileSync(archPath,'utf8')):HARNESS_REFERENCE));
fs.mkdirSync(out,{recursive:true});
let files,zipName;
if(input==='--harness'){files=Pack.harnessFiles(arch);zipName='harness-v'+arch.version+'-pack.zip'}
else{const text=fs.readFileSync(input,'utf8'),p=Contract.parse(text);files=Pack.projectFiles(arch,p,text);zipName=p.project.id.toLowerCase()+'-artifact-pack.zip'}
for(const f of files)fs.writeFileSync(path.join(out,f.name),f.content);
fs.writeFileSync(path.join(out,zipName),Pack.zip(files));
console.log('Wrote',files.length+1,'files to',out);
