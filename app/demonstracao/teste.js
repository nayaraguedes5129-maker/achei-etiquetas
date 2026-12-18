const trialPalette = document.createElement('style');
trialPalette.textContent = `
#label-card { background: white; border: 1px solid #ded8da; border-radius: 11px; }
#label-card .achei, #label-card .label-msg-heart { color: #ad1454; }
#label-card .etiquetas, #label-card .label-brand { color: #00796e; }
#label-card .label-name { background: #e5f6ef; color: #183e37; }
#label-card .label-name span { color: #183e37; }
#label-card .label-name::after, #label-card .label-brand::before, #label-card .label-brand::after { color: #ad1454; }
#label-card .label-msg { background: #fceaf0; border-color: #f8e5ed; color: #213e38; }
#label-card .label-msg span:not(.label-msg-heart) { color: #213e38; }
`;
document.head.appendChild(trialPalette);

const form = document.getElementById('trial-form');
const nameField = document.getElementById('f-nome');
const phoneField = document.getElementById('f-tel1');
const messageField = document.getElementById('f-whatsapp-message');
const result = document.getElementById('result');
const error = document.getElementById('error');
const qr = document.getElementById('qrcode');
const checkout = document.getElementById('checkout');
const familyCheckout = document.getElementById('checkout-family');

const instagramUrl = 'https://www.instagram.com/acheietiquetas/';


const title = document.getElementById('result-title');
const download = document.getElementById('download-trial');
const downloadStatus = document.getElementById('download-status');
let previewVersion = 0;
const delivery=document.getElementById('delivery'),invite=document.getElementById('invite-friend') || document.querySelector('a.wa'),tip=document.getElementById('pdf-tip');
let blobUrl;
function resetPdf(){
  if(blobUrl)URL.revokeObjectURL(blobUrl);
  blobUrl=null;
  document.body.classList.remove('pdf-ready');
  delivery.hidden=download.hidden=invite.hidden=tip.hidden=true;
  download.onclick=null;
  download.removeAttribute('href');
}
const figureField = document.getElementById('f-figura');
const printedMessage = document.getElementById('f-msg');
const mascot = document.getElementById('label-mascot');
const ribbon = document.getElementById('label-ribbon');
const originalMascot = mascot.innerHTML;
const namePreview = document.querySelector('#prev-nome span');
const printedPreview = document.querySelector('#prev-msg span');

const sales='https://wa.me/5519992348473?text=';
let deal;
function priceAt(age){
 return age<1800000?[1990,2990,1800000]:age<86400000?[2490,3490,86400000]:[2990,4990,0];
}
function updateOffer(){
 if(!deal)return;
 const age=Math.max(0,Date.now()-deal.start);
 const [e,f,end]=priceAt(age);
 const time=new Date(Math.max(0,end-age)).toISOString().slice(11,19);
 document.getElementById('clock').textContent=end?'Valores válidos por mais '+time:'Valores regulares';
 [checkout,familyCheckout].forEach((a,i)=>{
 const plan=i?'Familiar ilimitado':'Essencial até 14';
 const price='R$ '+((i?f:e)/100).toFixed(2).replace('.',',');
 const msg='Olá! Quero o plano '+plan+' por '+price+'. Pedido '+deal.id+'. Pode enviar o Pix?';
 a.href=sales+encodeURIComponent(msg);
 const label=plan+' • '+price;
 if(a.textContent!==label)a.textContent=label;
 });
}
const zapService='https://etiquetas-zap.nayaraguedes5129.workers.dev';
let reference;
try{reference=JSON.parse(localStorage.getItem('achei-offer1'))?.id||localStorage.getItem('zap-code')}catch{}
if(!/^AE-[A-F0-9]{12}$/.test(reference))reference='AE-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
try{localStorage.setItem('zap-code',reference)}catch{}
function sendStage(stage,plan='',amount=0){
 const id=deal?.id||reference;
 fetch(zapService+'/event',{method:'POST',referrerPolicy:'no-referrer',credentials:'omit',keepalive:true,body:JSON.stringify({id,stage,plan,amount})}).catch(()=>{});
}
sendStage(1);
[checkout,familyCheckout].forEach((a,i)=>a.addEventListener('click',()=>{
 updateOffer();
 const prices=priceAt(Math.max(0,Date.now()-deal.start));
 sendStage(4,i?'F':'E',prices[i]);
}));

function startOffer(){
 if(!deal){
 try{deal=JSON.parse(localStorage.getItem('achei-offer1'))}catch{}
 if(!/^AE-[A-F0-9]{12}$/.test(deal?.id)||!Number.isFinite(deal.start)){
 deal={id:reference,start:Date.now()};
 try{localStorage.setItem('achei-offer1',JSON.stringify(deal))}catch{}
 }
 setInterval(updateOffer,1000);
 }
 updateOffer();
}
document.addEventListener('visibilitychange',updateOffer);
function showError(message, field) {
  error.textContent = message;
  error.hidden = false;
  field.focus();
}

function renderCode(url) {
  const temporary = document.createElement('div');
  const generator = new QRCode(temporary, {text: url, width: 170, height: 170, correctLevel: QRCode.CorrectLevel.M});
  const matrix = generator._oQRCode;
  const size = matrix.getModuleCount();
  const moduleWidth = 12;
  const margin = 4;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = (size + 2 * margin) * moduleWidth;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'QR Code da etiqueta de teste');
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#000';
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      if (matrix.isDark(row, column)) {
        context.fillRect((column + margin) * moduleWidth, (row + margin) * moduleWidth, moduleWidth, moduleWidth);
      }
    }
  }
  qr.replaceChildren(canvas);
}

function drawMascot(v){
  const svg = mascot;
  ribbon.toggleAttribute('hidden',v!=='laco-autismo');
  svg.toggleAttribute('hidden',v==='laco-autismo');
  if(v==='urso'||v==='laco-autismo'){svg.innerHTML=originalMascot;return;}
  if(v==='autismo'){
    svg.innerHTML=`<defs>
      <linearGradient id="autism-infinity-colors" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#D32F2F"/>
        <stop offset="22%" stop-color="#C65305"/>
        <stop offset="40%" stop-color="#A67A00"/>
        <stop offset="60%" stop-color="#087B47"/>
        <stop offset="80%" stop-color="#1769B0"/>
        <stop offset="100%" stop-color="#783BB3"/>
      </linearGradient>
    </defs>
    <path d="M32 32C25 20 20 16 14 18C2 21 2 43 14 46C20 48 25 44 32 32C39 20 44 16 50 18C62 21 62 43 50 46C44 48 39 44 32 32Z" fill="none" stroke="url(#autism-infinity-colors)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    return;
  }
  const older=v==='idosa'||v==='idoso', female=['menina','adulta','idosa'].includes(v), child=v==='menina'||v==='menino';
  const hair=older?'#A5A5AC':'#805A46', skin='#F1C6A4', shirt=female?'#DA8BA8':'#79B9B8';
  const ears=`<circle cx="15" cy="30" r="4" fill="${skin}"/><circle cx="49" cy="30" r="4" fill="${skin}"/>`;
  const back=female?`<path d="M13 35V24a19 19 0 0 1 38 0v23H13z" fill="${hair}"/>`:'';
  const head=`<circle cx="32" cy="28" r="18" fill="${skin}"/>`;
  const top=older?`<path d="M15 25C13 4 51 3 49 25l-5-7-24 1z" fill="${hair}"/>`:female?`<path d="M14 27C10 8 46 0 51 27c-9-1-16-9-18-14-5 9-12 12-19 14" fill="${hair}"/>`:`<path d="M14 25C12 5 48 5 50 25l-8-11-11 6-5-5z" fill="${hair}"/>`;
  const details=older?'<g fill="none" stroke="#755A65" stroke-width="2"><rect x="20" y="27" width="10" height="7" rx="3"/><rect x="34" y="27" width="10" height="7" rx="3"/><path d="M30 30h4"/></g>':'';
  const bow=child&&female?'<path d="m43 8 7-3-1 7 7 1-7 5-4-6z" fill="#C2185B"/>':'';
  svg.innerHTML=`${back}<path d="M9 62q2-17 16-19h14q14 2 16 19z" fill="${shirt}"/>${ears}${head}${top}<circle cx="25" cy="30" r="2" fill="#3F3935"/><circle cx="39" cy="30" r="2" fill="#3F3935"/><path d="M28 38q4 4 8 0" stroke="#755A65" stroke-width="2" fill="none" stroke-linecap="round"/>${details}${bow}`;
}

function updateLabelPreview() {
  const name = nameField.value.trim();
  namePreview.textContent = name || 'Nome da criança';
  namePreview.parentElement.style.fontSize = name.length > 22 ? '11px' : '13px';
  printedPreview.textContent = printedMessage.value.trim() || 'Escaneie para avisar meu responsável';
  drawMascot(figureField.value);
}

form.addEventListener('input', (event) => {
  previewVersion++;
  downloadStatus.textContent = '';
  updateLabelPreview();
  resetPdf();



  title.textContent = 'Prévia da sua etiqueta';
  error.hidden = true;
  qr.textContent = 'Seu QR Code vai aparecer aqui';

});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  previewVersion++;
  downloadStatus.textContent = '';
  error.hidden = true;
  const name = nameField.value.trim();
  const message = messageField.value.trim();
  let digits = phoneField.value.replace(/\D/g, '');
  if (/^[1-9]\d{9,10}$/.test(digits)) digits = '55' + digits;
  if (!name) return showError('Informe um nome ou apelido.', nameField);
  if (!/^55[1-9]\d{9,10}$/.test(digits)) return showError('Informe um WhatsApp brasileiro com DDD.', phoneField);
  if (!message) return showError('Escreva a mensagem que você quer receber.', messageField);

  const url = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message);
  try {
    renderCode(url);
  } catch {
    return showError('Não foi possível gerar o QR Code. Confira sua conexão e tente novamente.', form.querySelector('button'));
  }
  updateLabelPreview();



  resetPdf();
  startOffer();
  title.textContent = 'Prévia da sua etiqueta';
  preparePdf(url);
});

function trackPixel(eventName) {
  if (typeof window.fbq === 'function') window.fbq('trackCustom', eventName);
}

let trackedTrial = false;
checkout.addEventListener('click', () => trackPixel('CliqueComprarEtiquetas'));
familyCheckout.addEventListener('click', () => trackPixel('CliqueComprarEtiquetas'));

const LOGO_ACHEI = 'data:image/jpeg;base64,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';
function addTransferGuide(pdf, image) {
  const left = 17;
  const width = 176;
  try { pdf.addImage(LOGO_ACHEI, 'JPEG', 168, 8, 25, 25); } catch (e) {}
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#a50e4a');
  pdf.setFontSize(22);
  pdf.text('Achei Etiquetas', left, 23);
  pdf.setTextColor('#382530');
  pdf.setFontSize(13);
  pdf.text('Como aplicar sua etiqueta de 2,1 × 2,8 cm', left, 31);
  pdf.setFontSize(11);
  pdf.text('Guarde este guia no celular. Você só precisa imprimir a etiqueta.', left, 37);

  pdf.setFillColor('#fff3bc');
  pdf.roundedRect(left, 40, width, 18, 3, 3, 'F');
  pdf.setFontSize(13);
  pdf.text('Imprima somente a página 2 deste PDF em papel transfer.', left + 5, 51);
  const steps = [
    ['1. Escolha o papel e a roupa',
      'Prefira roupa branca ou clara. Use papel transfer que peça imagem espelhada e seja compatível com o tecido e a impressora (jato de tinta ou laser). Confira a embalagem.'],
    ['2. Por que a etiqueta está invertida?',
      'A imagem fica de frente para o tecido e volta à posição certa na aplicação. O PDF já está espelhado. Desative o espelhamento na impressora, inclusive se for automático.'],
    ['3. Imprima em casa ou envie à papelaria',
      'Envie o PDF como documento pelo WhatsApp. Peça apenas a página 2 em A4, tamanho real (100%), sem ajustar à folha. Imprima no lado indicado pelo fabricante do papel.'],
    ['4. Recorte e aplique',
      'Recorte sem cortar a borda branca do QR Code. Com a roupa limpa, seca e lisa, evite costuras. Siga a embalagem para temperatura, pressão, tempo e retirada do suporte.'],
    ['5. Confira antes de usar',
      'Depois de esfriar, escaneie o QR com outro celular e confira o contato no WhatsApp. Se a leitura falhar, refaça a etiqueta. Respeite o prazo do fabricante antes de lavar.']
  ];
  let y = 69;
  for (const [heading, text] of steps) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(heading, left, y);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    const lines = pdf.splitTextToSize(text, width);
    pdf.text(lines, left, y + 6, {lineHeightFactor: 1.3});
    y += 11 + lines.length * 5;
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.text('Viu como é fácil criar sua etiqueta?', left, y);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text('Crie outras para as roupas do seu filho do mesmo jeito, com a sua mensagem.', left, y + 6);
  y += 12;

  const buttonHeight = 32, buttonWidth = (width - 6) / 2;
  const [e,f,end]=priceAt(Math.max(0,Date.now()-deal.start));
  const money=n=>'R$ '+(n/100).toFixed(2).replace('.',',');
  const stamp=ms=>new Date(deal.start+ms).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const validity=end?'Valores até '+stamp(end)+' (Brasília).':'Valores regulares.';
  for(const i of [0,1]){
    const x=left+i*(buttonWidth+6), center=x+buttonWidth/2;
    const plan=i?'Familiar ilimitado':'Essencial até 14';
    const price=money(i?f:e);
    pdf.setFillColor(i?'#064936':'#b57a04');
    pdf.roundedRect(x,y+1,buttonWidth,buttonHeight,4,4,'F');
    pdf.setFillColor(i?'#096447':'#ffda46');
    pdf.roundedRect(x,y,buttonWidth,buttonHeight,4,4,'F');
    pdf.setTextColor(i?'#ffffff':'#442700');
    pdf.setFont('helvetica','bold');
    pdf.setFontSize(12);
    pdf.text(i?'Familiar  /  Etiquetas ilimitadas':'Essencial  /  Até 14 etiquetas',center,y+7,{align:'center'});
    pdf.setFontSize(22);
    pdf.text(price,center,y+17,{align:'center'});
    pdf.setFontSize(11);
    pdf.text('Pedir pelo WhatsApp  >',center,y+26,{align:'center'});
    const msg='Olá! Quero o plano '+plan+'. Pedido '+deal.id+'. Vi '+price+' no PDF. '+validity+' Pode confirmar o valor e enviar o Pix?';
    pdf.link(x,y,buttonWidth,buttonHeight,{url:sales+encodeURIComponent(msg)});
  }
  pdf.setTextColor('#382530');
  pdf.setFontSize(10);
  pdf.text(validity+' Pagamento único via Pix. Impressão por sua conta.',left,y+buttonHeight+7);
  pdf.setFont('helvetica','normal');
  let noteY=y+buttonHeight+13;
  if(end===1800000){
    pdf.text('Depois, até '+stamp(86400000)+' (Brasília), Essencial por R$ 24,90 e Familiar por R$ 34,90.',left,noteY);
    noteY+=6;
  }
  if(end){pdf.text('Após a promoção, Essencial por R$ 29,90 e Familiar por R$ 49,90.',left,noteY);noteY+=6;}
  pdf.setFont('helvetica','bold');
  pdf.setFontSize(11);
  pdf.setTextColor('#a50e4a');
  const iconY=noteY+1;
  const instagramText = 'Siga @acheietiquetas no Instagram';
  pdf.setDrawColor('#a50e4a');
  pdf.setFillColor('#a50e4a');
  pdf.roundedRect(left, iconY, 6, 6, 1.5, 1.5, 'S');
  pdf.circle(left + 3, iconY + 3, 1.35, 'S');
  pdf.circle(left + 4.65, iconY + 1.4, 0.38, 'F');
  pdf.text(instagramText, left + 8, iconY + 4.3);
  pdf.link(left, iconY - 1, 8 + pdf.getTextWidth(instagramText), 8, {url: instagramUrl});
}




async function preparePdf(url){
  const version=previewVersion;
  delivery.hidden=false;
  downloadStatus.textContent='Preparando seu PDF…';
  delivery.focus({preventScroll:true});
  delivery.scrollIntoView({block:'center'});
  try {
    const sample = JSON.stringify([nameField.value.trim(),url,figureField.value,printedMessage.value.trim()]);
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sample)))).join('-');
    if(version!==previewVersion)return;
    const key='achei-sample-v2';
    let previous;
    try{previous=localStorage.getItem(key)}catch{}
    if(previous && previous!==hash){
      downloadStatus.textContent='A amostra grátis já foi usada neste navegador. Para baixar de novo, repita o nome, o WhatsApp, a mensagem, o desenho e a frase da primeira etiqueta.';
      return;
    }
    const {jsPDF} = window.jspdf || {};
    if (!window.html2canvas || !jsPDF) throw new Error('Biblioteca de impressão indisponível');
    await document.fonts.ready;
    if (version !== previewVersion) return;
    const image = await window.html2canvas(document.getElementById('label-card'), {
      scale: 4, backgroundColor: '#ffffff', logging: false
    });
    if (version !== previewVersion) return;

    const mirrored = document.createElement('canvas');
    mirrored.width = image.width;
    mirrored.height = image.height;
    const context = mirrored.getContext('2d');
    context.translate(mirrored.width, 0);
    context.scale(-1, 1);
    context.drawImage(image, 0, 0);

    const pdf = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4', compress: true});
    addTransferGuide(pdf, mirrored);
    pdf.addPage('a4', 'portrait');
    pdf.addImage(mirrored, 'PNG', 17, 17, 21, 28);
    const blob=pdf.output('blob');
    if(version!==previewVersion)return;
    blobUrl=URL.createObjectURL(blob);
    download.href=blobUrl;
    download.hidden=invite.hidden=tip.hidden=false;
    downloadStatus.textContent='';
    title.textContent='Sua etiqueta está pronta';
    document.body.classList.add('pdf-ready');
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'start'});
    sendStage(2);
    if(!trackedTrial){trackPixel('EtiquetaTesteGerada');trackedTrial=true;}
    function remember(){sendStage(3);try{localStorage.setItem(key,hash)}catch{}}
    download.onclick=remember;
  }catch{
    if(version===previewVersion && !blobUrl)downloadStatus.textContent='Não foi possível preparar o PDF. Abra esta página no Chrome ou Safari e toque em Gerar novamente.';
  }
}

