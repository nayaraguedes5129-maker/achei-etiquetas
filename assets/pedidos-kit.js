(() => {
  const byId=id=>document.getElementById(id);
  const mint=()=>crypto.randomUUID().replaceAll('-','').toUpperCase();
  const digital='AE-D'+mint().slice(0,11);
  // Reserved anonymous event prefix. The dashboard maps stage 1 + FA64 to a print enquiry.
  const print='AE-FA64'+mint().slice(0,8);
  const a=byId('ae-digital'),b=byId('ae-print'),hot=byId('ae-hot');
  const wa='https://wa.me/5519992348473?text=';
  a.href=wa+encodeURIComponent('Olá! Quero o kit Digital com até 14 etiquetas por R$ 19,90. Pedido '+digital+'. Pode enviar o Pix?');
  b.href=wa+encodeURIComponent('Olá! Quero o kit Impresso com 14 etiquetas por R$ 64,90 mais frete. Pedido '+print+'. Pode calcular o frete e o prazo pelo CEP antes do Pix?');
  const url=new URL(hot.href);
  url.searchParams.set('sck',location.pathname.endsWith('facebook.html')?'facebook_grupos':'site_digital');
  for(const [k,v] of new URLSearchParams(location.search))if(/^utm_(source|medium|campaign|content|term|id)$/.test(k))url.searchParams.set(k,v);
  hot.href=url.href;
  function track(data){
    fetch('https://etiquetas-zap.nayaraguedes5129.workers.dev/event',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify(data)}).catch(()=>{});
  }
  a.addEventListener('click',()=>track({id:digital,stage:4,plan:'E',amount:1990}));
  b.addEventListener('click',()=>track({id:print,stage:1}));
})();