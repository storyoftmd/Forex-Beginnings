#!/usr/bin/env node
/* Data check for events.json (run: node .claude/validate-events.js [path]).
 * Confirms: file parses; "updated" is ISO with offset; events is an array;
 * ids are unique non-empty strings; every "t" is ISO-8601 WITH a UTC offset
 * (e.g. 2026-12-04T08:30:00-05:00); every "k" is a type code defined in the
 * E table of beta/index.html (read from there so the lists never drift).
 * Exits 1 on any error so it can gate a PR or a promote-to-live. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const file=process.argv[2]||path.join(root,'events.json');
const ISO=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const errs=[];const err=m=>errs.push(m);
let j;try{j=JSON.parse(fs.readFileSync(file,'utf8'))}catch(e){console.error('FAIL: cannot parse '+file+': '+e.message);process.exit(1)}
const html=fs.readFileSync(path.join(root,'beta/index.html'),'utf8');
const m=html.match(/const E=\[([\s\S]*?)\n\];?/);
const allowed=new Set(m?[...m[1].matchAll(/\{k:'([A-Z0-9]+)'/g)].map(x=>x[1]):[]);
if(!allowed.size)err('could not read allowed type codes from beta/index.html');
const okTime=s=>typeof s==='string'&&ISO.test(s)&&isFinite(Date.parse(s));
if(!okTime(j.updated))err('"updated" must be ISO with offset, got '+JSON.stringify(j.updated));
if(!Array.isArray(j.events))err('"events" must be an array');
const seen=new Set();
(j.events||[]).forEach((e,i)=>{const w='events['+i+']'+(e&&e.id?' ('+e.id+')':'');
 if(!e||typeof e!=='object')return err(w+': not an object');
 if(typeof e.id!=='string'||!e.id)err(w+': missing id');else if(seen.has(e.id))err(w+': duplicate id');else seen.add(e.id);
 if(!okTime(e.t))err(w+': "t" must be ISO with offset, got '+JSON.stringify(e.t));
 if(!allowed.has(e.k))err(w+': unknown type code '+JSON.stringify(e.k));});
if(errs.length){console.error('FAIL ('+errs.length+'):\n - '+errs.join('\n - '));process.exit(1)}
console.log('OK: '+j.events.length+' events, '+allowed.size+' allowed codes, updated '+j.updated);
