export const STAGES = ['Saved', 'Preparing', 'Applied', 'Interviewing', 'Offer', 'Rejected', 'Withdrawn'];
export const emptyState = () => ({ version: 1, jobs: [], profile: { name: '', skills: '', experience: '', interests: '' }, preferences: { roles: '', locations: '', arrangement: '' } });
export function safeUrl(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
}
export function dateLabel(value) {
  if (!value) return 'No date set';
  return new Date(value + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
export function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function makeDrafts(job, profile) {
  const experience = profile.experience.trim(), skills = profile.skills.trim(), interests = profile.interests.trim();
  return [
    {question:'Tell us about yourself.',text:[`I am interested in the ${job.role} role at ${job.company}.`,skills?`My skills include ${skills}.`:'[Add your relevant skills.]',experience||'[Add a specific project or experience.]'].join('\n\n')},
    {question:'Why are you interested in this role?',text:[`I am applying for the ${job.role} opportunity at ${job.company}.`,interests?`My interests: ${interests}`:'[Explain what interests you about this work.]','[Connect one responsibility from the posting to your interests. Add a researched reason for choosing this company.]'].join('\n\n')},
    {question:'Describe a relevant project or experience.',text:[experience||'[Describe a real project: the problem, your contribution, and the result.]','[Explain how this experience relates to the role. Verify all claims before approving.]'].join('\n\n')}
  ].map(answer=>({...answer,id:crypto.randomUUID(),approved:false}));
}
export function reviseAnswer(answer, text) { return {...answer,text,approved:false}; }
export function hasPlaceholders(text) { return /\[[^\]]+\]/.test(text); }
export function validateState(input) {
  const fail=()=>{throw new Error('Invalid backup. Use a version 1 backup exported by Application Organizer.');};
  const string=(v,max=30000)=>typeof v==='string'&&v.length<=max;
  const date=v=>v===''||(string(v,10)&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00'))&&new Date(v+'T12:00:00').toISOString().slice(0,10)===v);
  if (!input || input.version!==1 || !Array.isArray(input.jobs) || input.jobs.length>2000 || !input.profile || !input.preferences) fail();
  const output=emptyState();
  for(const key of Object.keys(output.profile)){if(!string(input.profile[key]))fail();output.profile[key]=input.profile[key];}
  for(const key of Object.keys(output.preferences)){if(!string(input.preferences[key]))fail();output.preferences[key]=input.preferences[key];}
  if(!['','Remote','Hybrid','On-site'].includes(output.preferences.arrangement))fail();
  const ids=new Set();
  output.jobs=input.jobs.map(job=>{
    if(!job||!string(job.id,200)||!job.id||ids.has(job.id)||!STAGES.includes(job.stage)||!Array.isArray(job.answers)||job.answers.length>100)fail();
    ids.add(job.id);
    const clean={id:job.id,stage:job.stage,demo:job.demo===true};
    for(const key of ['company','role','url','location','arrangement','deadline','followup','description','notes','createdAt']){if(!string(job[key]))fail();clean[key]=job[key];}
    if(!clean.company.trim()||!clean.role.trim()||!date(clean.deadline)||!date(clean.followup)||!['','Remote','Hybrid','On-site'].includes(clean.arrangement)||(clean.url&&!safeUrl(clean.url)))fail();
    const answerIds=new Set();
    clean.answers=job.answers.map(answer=>{if(!answer||!string(answer.id,200)||!answer.id||answerIds.has(answer.id)||!string(answer.question,1000)||!answer.question.trim()||!string(answer.text)||typeof answer.approved!=='boolean')fail();answerIds.add(answer.id);return {id:answer.id,question:answer.question,text:answer.text,approved:answer.approved && !!answer.text.trim() && !hasPlaceholders(answer.text)};});
    return clean;
  });
  return output;
}
export function matchJob(job, preferences) {
  const split = value => value.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  const checks = [];
  for (const [key, field, label] of [['roles','role','Role'],['locations','location','Location']]) {
    const wanted = split(preferences[key]);
    if (!wanted.length) continue;
    const actual = job[field].trim();
    const matched = wanted.filter(word=>actual.toLowerCase().includes(word));
    checks.push({ label, status: !actual ? 'unknown' : matched.length ? 'match' : 'mismatch', reason: !actual ? 'Not provided in the posting.' : matched.length ? `Matches ${matched.join(', ')}.` : `“${actual}” does not contain your preferred ${label.toLowerCase()} keywords.` });
  }
  if (preferences.arrangement) checks.push({label:'Work arrangement',status:!job.arrangement?'unknown':job.arrangement===preferences.arrangement?'match':'mismatch',reason:job.arrangement?`Posting: ${job.arrangement}. Preference: ${preferences.arrangement}.`:'Not provided in the posting.'});
  return { checks, matched: checks.filter(c=>c.status==='match').length, total: checks.length };
}
