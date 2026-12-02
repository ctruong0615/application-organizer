import test from 'node:test';
import assert from 'node:assert/strict';
import { matchJob, safeUrl, escapeHtml, emptyState, makeDrafts, reviseAnswer, validateState, hasPlaceholders } from '../docs/core.js';
test('preference matching separates matches, mismatches, and missing information',()=>{
  const result=matchJob({role:'Data Science Intern',location:'Austin',arrangement:''},{roles:'analytics, DATA SCIENCE',locations:'San Diego, Remote',arrangement:'Remote'});
  assert.deepEqual(result.checks.map(c=>c.status),['match','mismatch','unknown']);
  assert.equal(result.matched,1);assert.equal(result.total,3);
});
test('unset preferences do not lower a match score',()=>{
  assert.equal(matchJob({role:'',location:'',arrangement:''},{roles:' , ',locations:'',arrangement:''}).total,0);
});
test('posting links reject executable and relative URLs',()=>{
  assert.equal(safeUrl('javascript:alert(1)'), '');assert.equal(safeUrl('/relative'), '');assert.equal(safeUrl('https://example.com/jobs'),'https://example.com/jobs');
  assert.equal(escapeHtml('<script>"&'), '&lt;script&gt;&quot;&amp;');
});
const sample=()=>({id:'sample',company:'Example',role:'Intern',url:'https://example.com',location:'',arrangement:'',deadline:'',followup:'',description:'',notes:'',createdAt:'2026-12-02T12:00:00Z',stage:'Saved',answers:[]});
test('drafts use supplied facts and flag missing details',()=>{
  const drafts=makeDrafts(sample(),{skills:'Python',experience:'I cleaned a public dataset.',interests:''});
  assert.match(drafts[0].text,/I cleaned a public dataset/);assert.match(drafts[0].text,/Python/);
  assert.ok(drafts.every(a=>!a.approved));assert.ok(hasPlaceholders(drafts[1].text));
});
test('editing approved text always invalidates approval',()=>{
  const original={id:'a',question:'Why?',text:'Original',approved:true};
  assert.equal(reviseAnswer(original,'Changed').approved,false);assert.equal(original.approved,true);
});
test('backup round trip preserves records and reviewed answers',()=>{
  const state=emptyState();state.jobs=[{...sample(),answers:[{id:'a',question:'Why?',text:'A real answer.',approved:true}]}];
  assert.deepEqual(validateState(JSON.parse(JSON.stringify(state))).jobs[0].answers,state.jobs[0].answers);
});
test('invalid backups and unsafe links are rejected before replacement',()=>{
  assert.throws(()=>validateState({version:2}));
  for(const patch of [{url:'javascript:alert(1)'},{deadline:'2026-02-30'},{stage:'Unknown'},{answers:[{id:'a',question:'?',text:'text',approved:'yes'}]}]){
    const state=emptyState();state.jobs=[{...sample(),...patch}];assert.throws(()=>validateState(state));
  }
  const duplicate=emptyState();duplicate.jobs=[sample(),sample()];assert.throws(()=>validateState(duplicate));
});
test('import cannot approve empty answers or unfinished prompts',()=>{
  const state=emptyState();state.jobs=[{...sample(),answers:[{id:'a',question:'?',text:'[Add experience]',approved:true}]}];
  assert.equal(validateState(state).jobs[0].answers[0].approved,false);
});
