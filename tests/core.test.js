import test from 'node:test';
import assert from 'node:assert/strict';
import { matchJob, safeUrl, escapeHtml } from '../docs/core.js';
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
