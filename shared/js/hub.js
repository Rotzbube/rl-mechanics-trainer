/* Use the established Speedflip language preference, including across web labs. */
(()=>{
  const key='speedflip-lab-language';
  const select=document.getElementById('hub-language');
  const valid=value=>Object.hasOwn(HUB_STRINGS,value);
  function read(){try{const value=localStorage.getItem(key);return valid(value)?value:'en'}catch(e){return 'en'}}
  function apply(code){if(!valid(code))code='en';const t=HUB_STRINGS[code];document.documentElement.lang=code;document.documentElement.dir=code==='ar'?'rtl':'ltr';select.value=code;for(const el of document.querySelectorAll('[data-hub]'))el.textContent=t[el.dataset.hub]??HUB_STRINGS.en[el.dataset.hub];for(const el of document.querySelectorAll('[data-hub-aria]'))el.setAttribute('aria-label',t[el.dataset.hubAria]??HUB_STRINGS.en[el.dataset.hubAria]);}
  select.addEventListener('change',()=>{if(!valid(select.value))return;try{localStorage.setItem(key,select.value)}catch(e){}apply(select.value)});
  addEventListener('pageshow',event=>{if(event.persisted)apply(read())});
  addEventListener('storage',event=>{if(event.key===key)apply(read())});
  apply(read());
})();
