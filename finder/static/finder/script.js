'use strict';
const $=id=>document.getElementById(id);
const COURSES=JSON.parse($('course-data').textContent);
const PLATFORMS=JSON.parse($('platform-data').textContent);
const signedIn=JSON.parse($('signed-in').textContent);
let learning=JSON.parse($('learning-data').textContent);
const accessText={free:'Free learning',cert:'Free certificate',audit:'Open materials'};
const state={query:'',category:'All',savedOnly:false,limit:12};
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
const saved=new Set(signedIn?Object.keys(learning).map(Number):read('fcf-django-guest',[]).filter(id=>COURSES.some(c=>c.id===id)));
const statuses={saved:'Saved for later',learning:'In progress',completed:'Completed'};
let busy=false;
function notify(msg){$('notice').hidden=false;$('notice').textContent=msg;}
async function updateLearning(id,status){
  if(busy)return; busy=true; $('courses').querySelectorAll('[data-save],[data-progress]').forEach(el=>el.disabled=true);
  try{const res=await fetch(`/api/learning/${id}/`,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRFToken':$('csrfForm').querySelector('[name=csrfmiddlewaretoken]').value},body:JSON.stringify({status})});
  if(!res.ok)throw new Error(res.status===401?'Please sign in again.':'Unable to save. Please retry.');
  learning=(await res.json()).learning; saved.clear();Object.keys(learning).forEach(id=>saved.add(Number(id)));notify(status==='remove'?'Course removed.':'Learning progress saved.');
  }catch(e){notify(e.message||'Unable to save.');}finally{busy=false;render();}
}
function progressControl(c){return signedIn?`<label class="progress-control">Learning status<select data-progress="${c.id}" aria-label="Progress for ${esc(c.title)}"><option value="remove" ${!learning[c.id]?'selected':''}>Not saved</option>${Object.entries(statuses).map(([k,v])=>`<option value="${k}" ${learning[c.id]===k?'selected':''}>${v}</option>`).join('')}</select></label>`:'';}
const categories=['All',...new Set(COURSES.map(c=>c.category))];
const platformFor=name=>PLATFORMS.find(p=>p.name===name);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Load each provider's website icon, keeping its initials visible until it loads.
// Google favicons and DuckDuckGo icons are external services; no API key is required.
const iconHosts={'Harvard CS50':'cs50.harvard.edu','Microsoft Learn':'microsoft.com','Google Developers':'developers.google.com','Google Skillshop':'skillshop.withgoogle.com','IBM SkillsBuild':'skillsbuild.org','AWS Skill Builder':'aws.amazon.com','GitHub Skills':'github.com','Figma':'figma.com','Tableau':'tableau.com','free Excel training':'gcfglobal.org'};
function providerLogo(name){
  const p=platformFor(name);
  const host=iconHosts[name]||(p?new URL(p.url).hostname.replace(/^www\./,''):'');
  const mark=esc(p?.mark||'↗');
  if(!host)return `<div class="monogram provider-mark" aria-hidden="true">${mark}</div>`;
  const url='https://www.google.com/s2/favicons?domain='+encodeURIComponent(host)+'&sz=128';
  const fallback='https://icons.duckduckgo.com/ip3/'+encodeURIComponent(host)+'.ico';
  return `<div class="monogram provider-mark" aria-hidden="true"><span class="provider-initials">${mark}</span><img class="provider-logo" alt="" src="${esc(url)}" data-fallback="${esc(fallback)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>`;
}
// Capturing image events also covers cards inserted by search, filters and Show more.
document.addEventListener('load',e=>{
  if(e.target.classList?.contains('provider-logo'))e.target.classList.add('loaded');
},true);
document.addEventListener('error',e=>{
  const img=e.target;
  if(!img.classList?.contains('provider-logo'))return;
  img.classList.remove('loaded');
  if(img.dataset.fallback){const next=img.dataset.fallback;delete img.dataset.fallback;img.src=next;}
  else img.hidden=true;
},true);
const searchURL=(q,domain='')=>'https://www.google.com/search?q='+encodeURIComponent((domain?'site:'+domain+' ':'')+(q||'online')+' free courses');
function renderCategories(){ $('categories').innerHTML=categories.map(c=>`<button class="chip ${state.category===c?'active':''}" data-category="${esc(c)}" aria-pressed="${state.category===c}">${esc(c)}</button>`).join(''); }
function filtered(){const tokens=state.query.toLowerCase().trim().split(/\s+/).filter(Boolean);let list=COURSES.filter(c=>{const hay=[c.title,c.provider,c.category,c.description].join(' ').toLowerCase();return tokens.every(t=>hay.includes(t))&&(state.category==='All'||c.category===state.category)&&(!$('platformFilter').value||c.provider===$('platformFilter').value)&&(!$('levelFilter').value||c.level===$('levelFilter').value)&&(!$('accessFilter').value||c.access===$('accessFilter').value||($('accessFilter').value==='free'&&c.access==='cert'))&&(!state.savedOnly||saved.has(c.id))});if($('sortFilter').value==='az')list.sort((a,b)=>a.title.localeCompare(b.title));if($('sortFilter').value==='platform')list.sort((a,b)=>a.provider.localeCompare(b.provider));return list}
function render(){const list=filtered();renderCategories();$('savedCount').textContent=saved.size;$('savedNav').setAttribute('aria-pressed',state.savedOnly);$('catalogTitle').textContent=state.savedOnly?'Your saved courses':'Explore free courses';$('showAll').hidden=!state.savedOnly;$('resultCount').textContent=`Showing ${Math.min(list.length,state.limit)} of ${list.length} ${state.savedOnly?'saved ':''}courses${state.query?' for “'+state.query+'”':''}`;$('courses').innerHTML=list.slice(0,state.limit).map(c=>`<article class="course course-card"><div class="course-top card-top">${providerLogo(c.provider)}<span class="tag access ${c.access}">${accessText[c.access]}</span><button class="save ${saved.has(c.id)?'is-saved':''}" data-save="${c.id}" aria-label="${saved.has(c.id)?'Remove saved course':'Save course'}" aria-pressed="${saved.has(c.id)}">${saved.has(c.id)?'♥':'♡'}</button></div><p class="provider">${esc(c.provider)}</p><h3>${esc(c.title)}</h3><p class="description">${esc(c.description)}</p><div class="tags course-meta"><span>${esc(c.category)}</span><span>·</span><span>${esc(c.level)}</span></div>${progressControl(c)}<a class="course-link" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">View course <span>↗</span></a></article>`).join('');if(busy)$('courses').querySelectorAll('[data-save],[data-progress]').forEach(el=>el.disabled=true);$('empty').hidden=list.length>0;$('more').hidden=list.length<=state.limit;renderPlatforms()}
function renderPlatforms(){const q=state.query;$('discoverTitle').textContent=q?`Find more courses for “${q}”`:'Discover more free courses';$('webSearch').href=searchURL(q);$('platformGrid').innerHTML=PLATFORMS.map(p=>`<article class="platform-card">${providerLogo(p.name)}<div class="pinfo"><strong>${esc(p.name)}</strong><div class="platform-links"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Visit platform ↗</a><a href="${esc(searchURL(q,p.domain))}" target="_blank" rel="noopener noreferrer">Search ${q?'topic':'free courses'} ↗</a></div></div></article>`).join('')}
function changeQuery(q){state.query=q.trim();$('searchTerm').value=state.query;state.savedOnly=false;state.limit=12;render();$('catalog').scrollIntoView({behavior:'smooth'})}
function reset(){state.query='';state.category='All';state.savedOnly=false;state.limit=12;$('searchTerm').value='';['platformFilter','levelFilter','accessFilter'].forEach(id=>$(id).value='');$('sortFilter').value='featured';render()}
$('courseTotal').textContent=COURSES.length;$('platformTotal').textContent=PLATFORMS.length;$('platformFilter').innerHTML+=[...new Set(COURSES.map(c=>c.provider))].sort().map(p=>`<option>${esc(p)}</option>`).join('');
$('searchForm').addEventListener('submit',e=>{e.preventDefault();changeQuery($('searchTerm').value)});
$('searchTerm').addEventListener('input',()=>{state.query=$('searchTerm').value.trim();state.limit=12;render()});
document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>changeQuery(b.dataset.query)));
$('categories').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b){state.category=b.dataset.category;state.limit=12;render()}});
['platformFilter','levelFilter','accessFilter','sortFilter'].forEach(id=>$(id).addEventListener('change',()=>{state.limit=12;render()}));
$('courses').addEventListener('click',e=>{const b=e.target.closest('[data-save]');if(!b)return;const id=Number(b.dataset.save);if(signedIn){updateLearning(id,saved.has(id)?'remove':'saved');return;}saved.has(id)?saved.delete(id):saved.add(id);write('fcf-django-guest',[...saved]);render();$('courses').querySelector(`[data-save="${id}"]`)?.focus()});
$('courses').addEventListener('change',e=>{const el=e.target.closest('[data-progress]');if(el&&signedIn)updateLearning(Number(el.dataset.progress),el.value);});
$('savedNav').addEventListener('click',()=>{const next=!state.savedOnly;reset();state.savedOnly=next;render();$('catalog').scrollIntoView({behavior:'smooth'})});
$('showAll').addEventListener('click',reset);$('reset').addEventListener('click',reset);$('emptyReset').addEventListener('click',reset);$('more').addEventListener('click',()=>{state.limit+=12;render()});
function applyTheme(dark){document.body.classList.toggle('dark',dark);$('theme').textContent=dark?'☀':'☾';$('theme').setAttribute('aria-pressed',dark);write('fcf-dark',dark)}
applyTheme(read('fcf-dark',false));$('theme').addEventListener('click',()=>applyTheme(!document.body.classList.contains('dark')));
render();

const portrait=$('developerPhoto');
function photoFallback(){portrait.hidden=true;}
portrait.addEventListener('error',photoFallback);
if(portrait.complete&&!portrait.naturalWidth)photoFallback();
