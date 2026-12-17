(() => {
 const key='achei-free-until-en-v1';
 const box=document.querySelector('#free-window');
 const form=document.querySelector('#trial-form');
 const contact='https://acheietiquetas.com.br/en/free/#purchase-options'; // waitlist on the free-label page while EN sales are not open
 let last;
 function read(){
   try{
     if(localStorage.getItem('achei-sample-en-v1') || JSON.parse(localStorage.getItem('achei-offer-en1'))?.start) return 'created';
     if(!localStorage.getItem(key)) localStorage.setItem(key,String(Date.now()+300000));
     return Math.max(0,Math.ceil((Number(localStorage.getItem(key))-Date.now())/1000));
   }catch{return 'blocked'}
 }
 function update(){
   const value=read();
   if(value===last)return;
   last=value;
   const open=value>0, created=value==='created';
   const text=open?'Create your free label in up to 5 minutes':created?'Your label was already created in this browser.':value==='blocked'?'Allow browser storage to access the free sample.':'The free label window has ended in this browser.';
   box.querySelector('strong').textContent=text;
   const timer=box.querySelector('time');
   timer.hidden=!open;
   if(open) timer.textContent=Math.floor(value/60)+':'+String(value%60).padStart(2,'0');
   if(form){
     if(!open&&!created){
       form.hidden=true;
       document.querySelector('main header').hidden=true;
       document.querySelectorAll('.layout,.instructions').forEach(el=>el.hidden=true);
       box.querySelector('a').hidden=false;
     }
     if(created)box.hidden=true;
   }else if(!open){
     const facebook=location.pathname.endsWith('/facebook.html');
     document.querySelector('.hero-proof strong').textContent=created?'Your free sample was already created.':'See the label plans.';
     document.querySelectorAll('a[href*="free/"]').forEach(link=>{
       link.textContent=created?'Open the generator':'See plans';
       if(!created && !facebook)link.href=contact;
       if(box.contains(link))link.textContent=created?"Open":"See plans";
     });
   }
 }
 form?.addEventListener('submit',event=>{
   const value=read();
   if(!value||value==='blocked'){event.preventDefault();event.stopImmediatePropagation();update()}
 },true);
 update();
 setInterval(update,500);
 window.addEventListener('pageshow',update);
 window.addEventListener('storage',update);
})();
