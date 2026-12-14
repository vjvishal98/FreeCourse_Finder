'use strict';
const theme=document.getElementById('theme');
function apply(dark){document.body.classList.toggle('dark',dark);theme.textContent=dark?'☀':'☾';theme.setAttribute('aria-pressed',String(dark));try{localStorage.setItem('fcf-dark',JSON.stringify(dark));}catch{}}
let dark=false;try{dark=JSON.parse(localStorage.getItem('fcf-dark'))===true}catch{}apply(dark);theme.addEventListener('click',()=>apply(!document.body.classList.contains('dark')));
