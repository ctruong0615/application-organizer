import { STAGES, emptyState, safeUrl, escapeHtml as e, dateLabel, today, matchJob } from './core.js';
const KEY = 'application-organizer-v1';
let state = emptyState();
let view = 'opportunities', selected = null, query = '', filter = 'All stages';
try { const saved = localStorage.getItem(KEY); if (saved) state = JSON.parse(saved); } catch { alert('Your saved data could not be loaded. Export a backup before making changes.'); }
const main = document.querySelector('main');
const dialog = document.querySelector('#job-dialog');
const form = document.querySelector('#job-form');
function toast(message) { document.querySelector('#toast').textContent = message; }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { toast('Could not save in this browser. Export a backup now; changes are only in memory.'); return false; }
}
function heading(title, subtitle, action = '') { return `<div class="page-heading"><div><p class="eyebrow">A LITTLE STRUCTURE. A LOT OF POSSIBILITY.</p><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${action}</div>`; }
function render() {
  document.querySelectorAll('[data-view]').forEach(button => { button.classList.toggle('active', button.dataset.view === view); button.setAttribute('aria-current', button.dataset.view === view ? 'page' : 'false'); });
  document.querySelector('#nav-count').textContent = state.jobs.length;
  if (view === 'profile') return renderProfile();
  if (selected) return renderDetail();
  const followups = view === 'followups';
  const active = state.jobs.filter(job => !['Rejected', 'Withdrawn', 'Offer'].includes(job.stage));
  const due = active.filter(job => job.followup && job.followup <= today());
  main.innerHTML = heading(followups ? 'Keep the conversation going.' : 'Your next opportunity starts here.', followups ? 'A clear view of who to check in with, and when.' : 'Save the roles that matter. Make your next move with confidence.', '<button class="primary" id="add-job">+ Save opportunity</button>') +
    `<section class="stats" aria-label="Application overview"><div><span>In your pipeline</span><strong>${active.length}</strong><small>opportunities in motion</small></div><div><span>Applications sent</span><strong>${state.jobs.filter(j=>['Applied','Interviewing','Offer'].includes(j.stage)).length}</strong><small>one step closer</small></div><div><span>Interviewing</span><strong>${state.jobs.filter(j=>j.stage==='Interviewing').length}</strong><small>conversations underway</small></div><div><span>Follow-ups due</span><strong>${due.length}</strong><small>today or overdue</small></div></section>` +
    `<section class="pipeline"><div class="section-heading"><h2>${followups ? 'Upcoming check-ins' : 'Your opportunities'}</h2><span class="muted">${state.jobs.length} saved</span></div><div class="toolbar"><label class="search-label"><span class="sr-only">Search opportunities</span><input id="search" placeholder="Search company, role, or location" value="${e(query)}" type="search"></label><label><span class="sr-only">Filter by stage</span><select id="stage-filter">${['All stages',...STAGES].map(s=>`<option ${s===filter?'selected':''}>${s}</option>`).join('')}</select></label></div><div id="job-list"></div></section>`;
  document.querySelector('#add-job').onclick = () => openJob();
  document.querySelector('#search').oninput = event => { query = event.target.value; renderList(); };
  document.querySelector('#stage-filter').onchange = event => { filter = event.target.value; renderList(); };
  renderList();
}
function renderList() {
  let jobs = state.jobs.filter(j => (filter === 'All stages' || j.stage === filter) && `${j.company} ${j.role} ${j.location}`.toLowerCase().includes(query.toLowerCase()));
  if (view === 'followups') jobs = jobs.filter(j=>j.followup && !['Rejected','Withdrawn','Offer'].includes(j.stage)).sort((a,b)=>a.followup.localeCompare(b.followup));
  document.querySelector('#job-list').innerHTML = jobs.length ? jobs.map(job=>`<button class="job-row" data-job="${e(job.id)}"><span class="company-avatar">${e(job.company.slice(0,2).toUpperCase())}</span><span class="job-title"><strong>${e(job.role)}</strong><span>${e(job.company)} <span class="separator">·</span> ${e(job.location || 'Location not specified')}</span></span><span class="row-date">${view==='followups'?'Follow up':'Deadline'}<strong>${dateLabel(view==='followups'?job.followup:job.deadline)}</strong></span><span class="badge stage-${job.stage.toLowerCase()}">${e(job.stage)}</span><span class="row-fit" data-fit="${e(job.id)}"></span></button>`).join('') : `<div class="empty"><div class="empty-icon">+</div><h3>${state.jobs.length ? 'No opportunities in this view' : 'Make room for your next chapter'}</h3><p>${state.jobs.length ? 'Try another search or filter, or add a follow-up date to an opportunity.' : 'Save your first role, or try fictional demo data to explore the workflow.'}</p>${!state.jobs.length?'<button class="secondary" id="empty-demo">Explore demo</button>':''}</div>`;
  document.querySelectorAll('[data-job]').forEach(button=>button.onclick=()=>{selected=button.dataset.job;render();});
  document.querySelector('#empty-demo')?.addEventListener('click', loadDemo);
  decorateMatches();
}
function openJob(job) {
  form.reset();
  for (const field of form.elements) if (field.name) field.value = job?.[field.name] || '';
  document.querySelector('#job-heading').textContent = job ? 'Edit opportunity' : 'Save an opportunity';
  dialog.showModal();
}
form.onsubmit = event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(data)) data[key] = data[key].trim();
  if (!data.company || !data.role) { toast('Enter a company and role.'); return; }
  if (data.url && !safeUrl(data.url)) { form.elements.url.setCustomValidity('Use an http or https URL.'); form.elements.url.reportValidity(); return; }
  const previous = state.jobs.find(job=>job.id===data.id);
  const job = { ...previous, ...data, id: previous?.id || crypto.randomUUID(), stage: previous?.stage || 'Saved', answers: previous?.answers || [], createdAt: previous?.createdAt || new Date().toISOString() };
  if (previous) state.jobs = state.jobs.map(j=>j.id===job.id?job:j); else state.jobs.unshift(job);
  save(); dialog.close(); render(); toast('Opportunity saved.');
};
form.elements.url.oninput = () => form.elements.url.setCustomValidity('');
for (const id of ['close-dialog','cancel-dialog']) document.getElementById(id).onclick=()=>dialog.close();
function renderDetail() {
  const job = state.jobs.find(j=>j.id===selected);
  if (!job) { selected=null;render();return; }
  main.innerHTML = `<button class="back quiet" id="back">Back to opportunities</button>` + heading(e(job.role), e(job.company) + ' · ' + e(job.location || 'Location not specified'), '<button class="secondary" id="edit-job">Edit opportunity</button>') +
  `<div class="detail-grid"><section class="panel"><div class="section-heading"><h2>Application workspace</h2><span class="badge">${e(job.stage)}</span></div><div class="form-grid"><label>Application stage<select id="job-stage">${STAGES.map(s=>`<option ${s===job.stage?'selected':''}>${s}</option>`).join('')}</select></label><label>Follow-up date<input type="date" id="followup" value="${e(job.followup)}"></label></div><div class="metadata"><span>Deadline <strong>${dateLabel(job.deadline)}</strong></span><span>Arrangement <strong>${e(job.arrangement || 'Not specified')}</strong></span></div><h3>Job description</h3><p class="prewrap">${e(job.description || 'No description added yet.')}</p><h3>Notes</h3><p class="prewrap">${e(job.notes || 'No notes yet.')}</p><div class="button-row">${safeUrl(job.url)?`<a class="primary" href="${e(safeUrl(job.url))}" target="_blank" rel="noopener noreferrer">Open application page</a>`:''}<button id="delete-job" class="danger">Delete opportunity</button></div></section><aside class="panel" id="match-panel"></aside></div><section class="panel answer-panel" id="answer-panel"></section>`;
  document.querySelector('#back').onclick=()=>{selected=null;render();};
  document.querySelector('#edit-job').onclick=()=>openJob(job);
  document.querySelector('#job-stage').onchange=event=>{job.stage=event.target.value;save();render();toast('Application stage updated.');};
  document.querySelector('#followup').onchange=event=>{job.followup=event.target.value;save();toast('Follow-up updated.');};
  document.querySelector('#delete-job').onclick=()=>{if(confirm(`Delete ${job.role} at ${job.company}?`)){state.jobs=state.jobs.filter(j=>j.id!==job.id);selected=null;save();render();toast('Opportunity deleted.');}};
  renderMatch(job);renderAnswers(job);
}
// Added in the next feature milestone.
function decorateMatches() {
  document.querySelectorAll('[data-fit]').forEach(element=>{const match=matchJob(state.jobs.find(j=>j.id===element.dataset.fit),state.preferences);element.textContent=match.total?`${match.matched}/${match.total} fit`:'Set preferences';});
}
function renderMatch(job) {
  const match=matchJob(job,state.preferences);
  document.querySelector('#match-panel').innerHTML=`<p class="eyebrow">YOUR PERSONAL SHORTLIST</p><h2>How this role fits</h2>${match.total?`<div class="match-score">${match.matched}<small> / ${match.total} preferences matched</small></div><p class="muted">Keyword checks help you screen roles. This is not a hiring or qualification prediction.</p>${match.checks.map(c=>`<div class="match-item"><strong>${e(c.label)} <span class="badge">${{match:'Matches',mismatch:'Does not match',unknown:'Unknown'}[c.status]}</span></strong><small>${e(c.reason)}</small></div>`).join('')}`:'<p class="muted">Add your preferred roles, locations, and work arrangement to see an explained comparison.</p>'}<button class="secondary" id="edit-preferences">Edit preferences</button>`;
  document.querySelector('#edit-preferences').onclick=()=>{selected=null;view='profile';render();};
}
function renderAnswers() { document.querySelector('#answer-panel').innerHTML='<h2>Prepare with intention</h2><p class="muted">Answer preparation and review are coming in the next milestone.</p>'; }
function renderProfile() {
  main.innerHTML=heading('Put your experience to work.', 'A few details to make your search more intentional.')+`<form id="profile-form" class="profile-grid"><section class="panel"><h2>Your experience</h2><p class="muted">Use accurate details you would be comfortable sharing in an application.</p><label>Name<input name="name" maxlength="150" value="${e(state.profile.name)}" placeholder="Your preferred name"></label><label>Skills<textarea name="skills" rows="3" maxlength="5000" placeholder="Python, SQL, data visualization…">${e(state.profile.skills)}</textarea></label><label>Experience and projects<textarea name="experience" rows="6" maxlength="15000" placeholder="Describe projects, your contribution, and any results. Specific examples make better answers.">${e(state.profile.experience)}</textarea></label><label>What interests you?<textarea name="interests" rows="3" maxlength="5000" placeholder="The problems and work you want to explore">${e(state.profile.interests)}</textarea></label></section><section class="panel"><h2>Search preferences</h2><p class="muted">Use comma-separated keywords. Any keyword in a category can match; categories are checked separately.</p><label>Role keywords<input name="roles" maxlength="1000" value="${e(state.preferences.roles)}" placeholder="Data science, analytics, machine learning"></label><label>Location keywords<input name="locations" maxlength="1000" value="${e(state.preferences.locations)}" placeholder="San Diego, Los Angeles, Remote"></label><label>Work arrangement<select name="arrangement"><option value="">Any arrangement</option>${['Remote','Hybrid','On-site'].map(s=>`<option ${s===state.preferences.arrangement?'selected':''}>${s}</option>`).join('')}</select></label><p class="notice">Your profile stays in this browser. Export a backup before switching browsers or clearing site data.</p><button class="primary" type="submit">Save profile & preferences</button></section></form>`;
  document.querySelector('#profile-form').onsubmit=event=>{event.preventDefault();const data=Object.fromEntries(new FormData(event.target));for(const key of Object.keys(state.profile))state.profile[key]=data[key].trim();for(const key of Object.keys(state.preferences))state.preferences[key]=data[key].trim();save();toast('Profile and preferences saved.');};
}
function loadDemo() {
  const date = new Date(); date.setDate(date.getDate()+5); const deadline = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const demo = [
    {company:'Northstar Labs',role:'Data Science Intern',location:'San Diego, CA',arrangement:'Hybrid',description:'Fictional demo posting. Explore product data with Python and SQL, build dashboards, and communicate findings to the product team.',stage:'Saved'},
    {company:'Canopy',role:'Product Analytics Intern',location:'Remote',arrangement:'Remote',description:'Fictional demo posting. Use SQL and statistics to evaluate experiments and improve the customer experience.',stage:'Preparing'},
    {company:'Orbit Studio',role:'Software Engineering Intern',location:'San Francisco, CA',arrangement:'On-site',description:'Fictional demo posting. Build web interfaces with JavaScript and collaborate with designers.',stage:'Applied',followup:today()}
  ];
  if(state.jobs.some(j=>j.demo)) {toast('Demo opportunities are already in your workspace.');return;}
  state.jobs.push(...demo.map(j=>({url:'',notes:'Fictional sample for exploring the app.',followup:'',answers:[],...j,id:crypto.randomUUID(),demo:true,deadline,createdAt:new Date().toISOString()})));
  save();selected=null;view='opportunities';render();toast('Added three fictional opportunities. Your existing data was kept.');
}
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>{view=button.dataset.view;selected=null;render();});
document.querySelector('#demo').onclick=loadDemo;
document.querySelector('#export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`application-organizer-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup exported.');};
document.querySelector('#import').onchange=()=>toast('Backup import will be available in the backup milestone.');
render();
