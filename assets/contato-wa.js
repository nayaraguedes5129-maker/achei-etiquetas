(()=>{
 const api='https://etiquetas-zap.nayaraguedes5129.workers.dev';
 const consent=document.getElementById('ae-consent'),phone=document.getElementById('f-tel1'),status=document.getElementById('ae-status'),link=document.getElementById('download-trial');
 if(!crypto.subtle||!consent)return;
 let ok=false,attempt=0;
 const clear=()=>{consent.checked=false;attempt++;status.textContent=''};
 phone.addEventListener('input',clear);
 consent.addEventListener('change',()=>{attempt++;status.textContent=''});
 const opts={credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'};
 fetch(api+'/contact-ready',{...opts,signal:AbortSignal.timeout(6000)}).then(async r=>{
 if(r.ok&&(await r.json()).v==='wa1'){ok=true;document.getElementById('ae-permission').hidden=false}
 }).catch(()=>{});
 const normalize=()=>{let d=phone.value.replace(/\D/g,'');return d.length<12?'55'+d:d};
 let grant;
 document.getElementById('trial-form').addEventListener('submit',()=>{
 grant=ok&&consent.checked?{number:normalize(),rev:attempt}:null;
 },true);
 new MutationObserver(async()=>{
 if(!grant||link.hidden||!link.href.startsWith('blob:'))return;
 const {number,rev}=grant;grant=null;
 if(rev!==attempt||!consent.checked||number!==normalize())return;
 try{
 if(!/^55[1-9]\d{9,10}$/.test(number))throw Error();
 const key=await crypto.subtle.importKey('jwk',{kty:'RSA',e:'AQAB',n:'syiEvDLHucAfk-N--kEZjUIhpLsuEzkC2qtcxHHymy9k_Fm4MXQVpO9NUF5dTL_IMNneTCLlzXCP8UfvW0Ve5OdmQiPKsVcyrtFZLyH7FpWBYvgvORsipA4nD0rDzxk5H9TWSyf51ltj4cFL_sIuP4qFJxXZuVLIacNJe2G5jhN1_uAGB673F2uBGfUfN3iCjYrTZ4Ff6RL4MwzeEIpuCecT_dQra64Eqvuo8ixJ3gpDM3A_11kqBr4blqK2JUDFQf_Uzh7g-Bhp9-hdIBJYOYcZ3yeG2gD96I1_9jRrTR5GYibfg7A9QV_3RCTmRfUhVMJ73ZEbaxvGNFItn7hXjQ'},{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);
 const id=document.getElementById('ae-digital').href.match(/AE-D[A-F0-9]{11}/)?.[0];
 const kit=document.getElementById('ae-print').href.match(/AE-FA64[A-F0-9]{8}/)?.[0];
 if(!id||!kit)throw Error();
 const cipher=await crypto.subtle.encrypt({name:'RSA-OAEP'},key,new TextEncoder().encode(JSON.stringify({number,id,kit,v:'wa1'})));
 if(rev!==attempt||!consent.checked||number!==normalize())return;
 const r=await fetch(api+'/contact',{...opts,method:'POST',keepalive:true,body:JSON.stringify({id,v:'wa1',box:btoa(String.fromCharCode(...new Uint8Array(cipher)))})});
 if(!r.ok)throw Error();
 status.textContent='Pedido de contato registrado. Para cancelar, envie SAIR ao WhatsApp da loja.';
 }catch{status.textContent='Não foi possível registrar seu pedido de contato. O PDF continua disponível.'}
 }).observe(link,{attributes:true,attributeFilter:['hidden','href']});
})();