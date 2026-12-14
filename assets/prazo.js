(() => {
 const key='achei-free-until-v1';
 const box=document.querySelector('#free-window');
 const form=document.querySelector('#trial-form');
 const contact='https://wa.me/5519992348473?text=Quero%20conhecer%20os%20planos%20da%20Achei';
 let last;
 function read(){
   try{
     if(localStorage.getItem('achei-sample-v2') || JSON.parse(localStorage.getItem('achei-offer1'))?.start) return 'created';
     if(!localStorage.getItem(key)) localStorage.setItem(key,String(Date.now()+300000));
     return Math.max(0,Math.ceil((Number(localStorage.getItem(key))-Date.now())/1000));
   }catch{return 'blocked'}
 }
 function update(){
   const value=read();
   if(value===last)return;
   last=value;
   const open=value>0, created=value==='created';
   const text=open?'Gere sua etiqueta grátis em até 5 minutos':created?'Sua etiqueta já foi gerada neste navegador.':value==='blocked'?'Permita o armazenamento no navegador para acessar a amostra.':'O prazo da etiqueta grátis terminou neste navegador.';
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
     document.querySelector('.hero-proof strong').textContent=created?'Sua amostra já foi criada.':'Conheça os planos de etiquetas.';
     document.querySelectorAll('a[href*="app/demonstracao/"]').forEach(link=>{
       link.textContent=created?'Acessar o gerador':'Ver planos';
       if(!created && !facebook)link.href=contact;
       if(box.contains(link))link.textContent=created?"Abrir":"Ver planos";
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
