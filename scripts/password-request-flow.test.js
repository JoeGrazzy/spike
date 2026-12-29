import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class Node {
  constructor(id) { this.id=id; this.value=''; this.textContent=''; this.className=''; this.hidden=false; this.disabled=false; this.dataset={}; this.attrs=new Map(); this.listeners=new Map(); this.children=new Map(); }
  addEventListener(type, fn) { const list=this.listeners.get(type)||[]; list.push(fn); this.listeners.set(type,list); }
  setAttribute(k,v) { this.attrs.set(k,String(v)); }
  querySelector(selector) { return selector==='.button-label' ? this.children.get('label') : null; }
  focus() { this.focused=true; }
  async dispatch(type,event={}) { for(const fn of this.listeners.get(type)||[]) await fn({preventDefault(){},...event}); }
}

async function boot({error=null}={}) {
  const ids=['recoveryRequestForm','recoveryEmail','sendRecoveryBtn','sentView','status','sentEmail','resendRecoveryBtn','changeEmailBtn'];
  const nodes=new Map(ids.map(id=>[id,new Node(id)]));
  for(const id of ['sendRecoveryBtn','resendRecoveryBtn']) { const label=new Node('label'); label.textContent=id==='sendRecoveryBtn'?'Send secure recovery link':'Resend recovery email'; nodes.get(id).children.set('label',label); }
  nodes.get('sentView').hidden=true;
  const calls=[];
  const client={auth:{async resetPasswordForEmail(email,options){calls.push({email,options});return {error};}}};
  const source=fs.readFileSync(new URL('../js/spike-password-request.js',import.meta.url),'utf8').replace("import { supabase } from './spike-supabase-client.js';",'const supabase = window.SPIKE_SUPABASE;');
  const context=vm.createContext({window:{SPIKE_SUPABASE:client},document:{getElementById:id=>nodes.get(id)||null},location:{origin:'https://spike.test'},URL,Date,Math,String,RegExp});
  vm.runInContext(source,context);
  return {nodes,calls};
}

test('recovery request validates email, sends directly to the canonical recovery page and shows neutral inbox guidance', async()=>{
  const app=await boot();
  const email=app.nodes.get('recoveryEmail');
  email.value='not-an-email';
  await app.nodes.get('recoveryRequestForm').dispatch('submit');
  assert.equal(app.calls.length,0);
  assert.match(app.nodes.get('status').textContent,/valid email/i);
  email.value=' PERSON@EXAMPLE.COM ';
  await app.nodes.get('recoveryRequestForm').dispatch('submit');
  assert.equal(app.calls.length,1);
  assert.equal(app.calls[0].email,'person@example.com');
  assert.equal(app.calls[0].options.redirectTo,'https://spike.test/recovery_password.html');
  assert.equal(app.nodes.get('sentView').hidden,false);
  assert.match(app.nodes.get('sentEmail').textContent,/person@example.com/);
});

test('recovery request errors never show the sent state',async()=>{
  const app=await boot({error:new Error('network failed')});
  app.nodes.get('recoveryEmail').value='person@example.com';
  await app.nodes.get('recoveryRequestForm').dispatch('submit');
  assert.equal(app.nodes.get('sentView').hidden,true);
  assert.match(app.nodes.get('status').textContent,/could not reach/i);
  assert.equal(app.calls.length,1);
});
