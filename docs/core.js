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
