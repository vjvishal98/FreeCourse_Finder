'use strict';
let busy=false;
async function save(id,status){
 if(busy)return;busy=true;const notice=document.getElementById('dashboardNotice');const controls=[...document.querySelectorAll('[data-course],[data-remove]')];controls.forEach(c=>c.disabled=true);
 try{const r=await fetch(`/api/learning/${id}/`,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRFToken':document.querySelector('#csrfForm [name=csrfmiddlewaretoken]').value},body:JSON.stringify({status})});if(!r.ok)throw new Error('Unable to save. Refresh and try again.');location.reload();}
 catch(e){notice.hidden=false;notice.textContent=e.message;controls.forEach(c=>c.disabled=false);busy=false;}
}
document.addEventListener('change',e=>{if(e.target.matches('[data-course]'))save(e.target.dataset.course,e.target.value);});
document.addEventListener('click',e=>{if(e.target.matches('[data-remove]')&&confirm('Remove this course from your dashboard?'))save(e.target.dataset.remove,'remove');});

document.querySelectorAll('.provider-logo').forEach(img=>{function loaded(){if(img.naturalWidth)img.classList.add('loaded');else img.hidden=true;}img.addEventListener('load',loaded);img.addEventListener('error',()=>{img.hidden=true});if(img.complete)loaded();});
