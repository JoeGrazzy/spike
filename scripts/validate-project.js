import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const errors = [];
const walk = dir => fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const full=path.join(dir,entry.name);
  if(entry.isDirectory())return walk(full);
  return [full];
});
const publicDir=root;
const htmlFiles=walk(publicDir).filter(file=>file.endsWith('.html'));
const cssFiles=walk(path.join(root,'css')).filter(file=>file.endsWith('.css'));
const jsFiles=walk(path.join(root,'js')).filter(file=>file.endsWith('.js'));
jsFiles.push(path.join(root,'worker.js'));
for(const file of jsFiles){
  const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  if(result.status!==0)errors.push(`JavaScript syntax: ${path.relative(root,file)}\n${result.stderr||result.stdout}`);
}
for(const file of htmlFiles){
  const source=fs.readFileSync(file,'utf8');
  const ids=[...source.matchAll(/\bid=["']([^"']+)["']/gi)].map(match=>match[1]);
  if(new Set(ids).size!==ids.length)errors.push(`Duplicate HTML id: ${path.relative(root,file)}`);
  for(const attr of ['src','href']){
    const refs=[...source.matchAll(new RegExp(`${attr}=[\"']([^\"']+)[\"']`,'gi'))]
      .map(match=>match[1].split(/[?#]/,1)[0])
      .filter(ref=>ref.endsWith('.js'));
    if(new Set(refs).size!==refs.length)errors.push(`Duplicate JavaScript include: ${path.relative(root,file)}`);
  }
  for(const match of source.matchAll(/(?:src|href)=["']([^"']+)["']/gi)){
    const ref=match[1].trim();
    if(!ref||ref.includes('${')||/^(?:#|data:|javascript:|mailto:|tel:|https?:|\/\/)/i.test(ref))continue;
    const clean=ref.split(/[?#]/,1)[0];
    if(!clean)continue;
    const target=clean.startsWith('/')?path.join(root,clean.slice(1)):path.resolve(path.dirname(file),clean);
    if(!fs.existsSync(target))errors.push(`Missing local reference: ${path.relative(root,file)} -> ${ref}`);
  }
}
// Catch duplicate stylesheet tags per page and truly orphaned CSS files without
// treating intentional selector overrides across ordered theme layers as dead code.
const referencedCss=new Set();
for(const file of htmlFiles){
  const source=fs.readFileSync(file,'utf8');
  const pageCss=[...source.matchAll(/<link\b[^>]*href=[\"']([^\"']+\.css(?:\?[^\"']*)?)[\"'][^>]*>/gi)]
    .map(match=>match[1].split(/[?#]/,1)[0])
    .filter(ref=>! /^(?:https?:|\/\/)/i.test(ref));
  const seen=new Set();
  for(const ref of pageCss){
    const clean=ref.replace(/^\.\//,'').replace(/^\//,'');
    referencedCss.add(path.resolve(root,clean));
    if(seen.has(clean))errors.push(`Duplicate stylesheet include: ${path.relative(root,file)} -> ${clean}`);
    seen.add(clean);
  }
}
for(const file of cssFiles){
  if(!referencedCss.has(path.resolve(file)))errors.push(`Unreferenced CSS file: ${path.relative(root,file)}`);
}
for(const file of cssFiles){
  const source=fs.readFileSync(file,'utf8');
  if(/(?:^|,)\s*:hover\s*(?:,|\{)/m.test(source))errors.push(`Overbroad bare :hover selector: ${path.relative(root,file)}`);
  for(const match of source.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)){
    const ref=match[2].trim();
    if(!ref||/^(?:data:|https?:|blob:|#|var\()/i.test(ref))continue;
    const clean=ref.split(/[?#]/,1)[0];
    const target=clean.startsWith('/')?path.join(root,clean.slice(1)):path.resolve(path.dirname(file),clean);
    if(!fs.existsSync(target))errors.push(`Missing CSS asset: ${path.relative(root,file)} -> ${ref}`);
  }
}
const wrangler=JSON.parse(fs.readFileSync(path.join(root,'wrangler.jsonc'),'utf8'));
if(wrangler.main!=='worker.js')errors.push('Wrangler main must point to worker.js');
if(!fs.existsSync(path.join(root,wrangler.main||'worker.js')))errors.push('Worker entrypoint is missing');
if(wrangler.assets?.directory!=='.')errors.push('Wrangler static assets must point to the archive root (.)');
if(!fs.existsSync(path.join(root,'index.html')))errors.push('Root index.html is missing');
if(wrangler.assets?.not_found_handling==='404-page'&&!fs.existsSync(path.join(root,'404.html')))errors.push('404-page handling requires root 404.html');
if(wrangler.assets?.binding!=='ASSETS')errors.push('Wrangler assets binding must be ASSETS');
const migrationDir=path.join(root,'supabase','migrations');
const versions=fs.readdirSync(migrationDir).filter(name=>name.endsWith('.sql')).map(name=>name.slice(0,14)).sort();
if(new Set(versions).size!==versions.length)errors.push('Duplicate active Supabase migration versions detected');
// Validate only the checked-in migration source set. A fresh Supabase project has
// its own empty migration ledger; never compare this archive with a historical
// remote project's applied-version list.
const migrationFiles=fs.readdirSync(migrationDir).filter(name=>name.endsWith('.sql')).sort();
for(const name of migrationFiles){
  if(!/^\d{14}_[a-z0-9_]+\.sql$/i.test(name))errors.push(`Invalid migration filename: ${name}`);
  const sql=fs.readFileSync(path.join(migrationDir,name),'utf8');
  if(!sql.trim())errors.push(`Empty Supabase migration: ${name}`);
}
if(!migrationFiles.length)errors.push('No checked-in Supabase migrations found');
const messagingSource=fs.readFileSync(path.join(root,'js','spike-messages.js'),'utf8');
if(!/currentPeerId\s*=\s*!isGroup\s*&&\s*peerId/.test(messagingSource))errors.push('Direct-message setup must assign the resolved one-to-one presence recipient');
if(/RTCPeerConnection|spike_call_sessions|voiceCallBtn|videoCallBtn|spikeCall/.test(messagingSource))errors.push('Call implementation references must be absent from messaging');
if(!/function bindVoiceNote\(/.test(messagingSource)||!/new MediaRecorder/.test(messagingSource))errors.push('Voice note recording must remain available');
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
if(!pkg.scripts?.deploy||!pkg.devDependencies?.wrangler)errors.push('package.json must include a Wrangler deployment script and dependency');
if(fs.existsSync(path.join(root,'node_modules')))errors.push('node_modules must never be included in the deployment archive');
if(!fs.existsSync(path.join(root,'supabase','migrations')))errors.push('Supabase migrations are missing');
if(errors.length){console.error(`SPIKE validation failed (${errors.length} issue(s))`);for(const error of errors)console.error(`\n- ${error}`);process.exit(1);}
console.log(`SPIKE validation passed: ${jsFiles.length} JavaScript files, ${htmlFiles.length} HTML pages and ${cssFiles.length} CSS files checked; local references, Worker config and the checked-in migration source set is structurally consistent. This check does not compare or assume any remote Supabase migration history.`);
