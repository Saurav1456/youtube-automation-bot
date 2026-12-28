const test = require('node:test');
const assert = require('node:assert/strict');
const workflow = require('./YouTube_Automation.json');
const nodes = Object.fromEntries(workflow.nodes.map(n => [n.name, n.parameters]));
const state = {};
function run(name, input, index = 0) {
  const rows = [].concat(input).map(json => ({json}));
  const execute = new Function('$input', '$', '$runIndex', nodes[name].jsCode);
  const result = execute({first:()=>rows[0], all:()=>rows}, key=>({first:()=>state[key][0]}), index);
  state[name] = result;
  return result[0]?.json;
}
const select = 'Select pending topic';
const parse = 'Parse AI Response1';
const prepare = 'Prepare Render Input1';
const identify = 'Store Render ID1';
const update = 'Prepare Sheet Update1';
const job = {Topic:'Jupiter'};
const script = {title:'Why "stripes"?', hook:'Look closely.', script:'Wind\nshapes these bands.',
  cta:'Follow for more', hashtags:'#space', tags:['space'], search_keyword:'Jupiter'};
const poll = (status, index, extra={}) => run('Safety Counter',{id:'job',status,...extra},index);
test('dry run from pending topic to a simulated private upload',()=>{
  assert.deepEqual(run(select,[job,{Topic:'Mars'}]),{...job,Status:'Processing'});
  run(parse,{message:{content:JSON.stringify(script)}});
  const file={width:720,height:1280,file_type:'video/mp4',link:'https://example.org/jupiter.mp4'};
  const data=run(prepare,{videos:[{video_files:[]},{video_files:[file]}]});
  const body=nodes['Create Render (Creatomate)1'].jsonBody.slice(3,-2);
  const mods=JSON.parse(new Function('$json','return '+body)(data)).modifications;
  assert.equal(mods.Title,script.title);
  assert.equal(mods.Background,file.link);
  assert.equal(mods.Voiceover,[script.hook,script.script,script.cta].join(' '));
  run(identify,{id:'job'});
  assert.equal(poll('rendering',0).poll_attempts,1);
  assert.equal(poll('succeeded',9,{url:'https://example.org/final.mp4'}).poll_attempts,10);
  const row=run(update,{videoId:'demo1234567'});
  assert.equal(row.Topic,job.Topic);
  assert.equal(row.Status,'Uploaded');
  assert.ok(row.VideoURL.endsWith('demo1234567'));
  console.log('SIMULATION • Jupiter → Processing → portrait MP4 + narration → Uploaded');
});
test('empty queue and duplicate keys',()=>{
  assert.equal(run(select,[]),undefined);
  assert.throws(()=>run(select,[job,job]),/Duplicate/);
});
test('malformed and incomplete model responses',()=>{
  assert.throws(()=>run(parse,{message:{content:'oops'}}),/Invalid script/);
  assert.throws(()=>run(parse,{}),/Missing title/);
});
test('no unrelated fallback footage',()=>assert.throws(()=>run(prepare,{videos:[]}),/portrait/));
test('missing render ID',()=>assert.throws(()=>run(identify,{}),/render ID/));
test('bounded polling, failed and mismatched jobs',()=>{
  run(identify,{id:'job'});
  assert.equal(poll('waiting',8).poll_attempts,9);
  assert.throws(()=>poll('rendering',9),/timed out/);
  assert.throws(()=>poll('failed',0),/failed/);
  assert.throws(()=>poll('succeeded',0),/URL/);
  assert.throws(()=>poll('waiting',0,{id:'other'}),/Wrong/);
});
test('no success without upload evidence',()=>assert.throws(()=>run(update,{}),/Studio/));
test('wiring and privacy defaults',()=>{
  assert.equal(workflow.active,false);
  assert.equal(nodes['Upload to YouTube1'].options.privacyStatus,'private');
  assert.equal(workflow.connections['Is Render Ready?'].main[1][0].node,'Wait 30s');
  for (const {main} of Object.values(workflow.connections))
    for (const edge of main.flat()) assert.ok(nodes[edge.node]);
  for (const node of workflow.nodes) assert.ok(!node.credentials);
});
