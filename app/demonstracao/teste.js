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

const instagramUrl = document.getElementById('trial-instagram').href;
const completed = document.getElementById('trial-complete');
const purchaseOptions = document.getElementById('purchase-options');
const title = document.getElementById('result-title');
const download = document.getElementById('download-trial');
const downloadStatus = document.getElementById('download-status');
let previewVersion = 0;
const delivery=document.getElementById('delivery'),openPdf=document.getElementById('openpdf'),sendPdf=document.getElementById('sendpdf'),tip=document.getElementById('pdf-tip');
let blobUrl;
function resetPdf(){
  if(blobUrl)URL.revokeObjectURL(blobUrl);
  blobUrl=null;
  delivery.hidden=download.hidden=openPdf.hidden=sendPdf.hidden=tip.hidden=true;
  sendPdf.onclick=download.onclick=openPdf.onclick=null;
  download.removeAttribute('href');openPdf.removeAttribute('href');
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
  completed.hidden = true;

  purchaseOptions.hidden = true;
  title.textContent = 'Prévia da sua etiqueta';
  error.hidden = true;
  qr.textContent = 'Seu QR Code vai aparecer aqui';
  document.getElementById('qr-test').removeAttribute('href');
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
  document.getElementById('message-preview').textContent = message;
  document.getElementById('qr-test').href = url;
  completed.hidden = false;
  resetPdf();
  startOffer();sendStage(2);purchaseOptions.hidden = false;
  if (!trackedTrial) {
    trackPixel('EtiquetaTesteGerada');
    trackedTrial = true;
  }
  title.textContent = 'Sua etiqueta de teste está pronta';
  preparePdf();
});

function trackPixel(eventName) {
  if (typeof window.fbq === 'function') window.fbq('trackCustom', eventName, {canal: 'whatsapp'});
}

let trackedTrial = false;
checkout.addEventListener('click', () => { if (checkout.href) trackPixel('CliqueComprarWhatsApp'); });
familyCheckout.addEventListener('click', () => { if (familyCheckout.href) trackPixel('CliqueComprarWhatsApp'); });

function addTransferGuide(pdf, image) {
  const left = 17;
  const width = 176;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#a50e4a');
  pdf.setFontSize(22);
  pdf.text('Achei Etiquetas', left, 23);
  pdf.setTextColor('#382530');
  pdf.setFontSize(13);
  pdf.text('Sua etiqueta está logo abaixo, na página 2.', left, 31);
  pdf.setFontSize(11);
  pdf.text('Antes de imprimir, leia estas informações importantes.', left, 37);

  pdf.setFillColor('#fff3bc');
  pdf.roundedRect(left, 40, width, 18, 3, 3, 'F');
  pdf.setFontSize(13);
  pdf.text('Imprima somente a página 2 deste PDF em papel transfer.', left + 5, 51);
  pdf.text('Por que a etiqueta está espelhada?', left, 70);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text(pdf.splitTextToSize(
    'Ao transferir a imagem para o tecido, a etiqueta fica na posição certa. O arquivo já está preparado: imprima em tamanho real (100%) e mantenha a opção de espelhar desativada.',
    width
  ), left, 77, {lineHeightFactor: 1.3});

  const steps = [
    ['1. Selecione apenas a página 2',
      'Imprima em casa ou mande este PDF pelo WhatsApp para uma papelaria e peça para imprimir somente a página 2 em papel transfer. Imprima em tamanho real (100%).'],
    ['2. Recorte e aplique',
      'Recorte pelo contorno e aplique com ferro na roupa do seu filho, seguindo as instruções do papel transfer.'],
    ['Pronto!',
      'Quem encontrar seu filho pode escanear a etiqueta na roupa e avisar você pelo WhatsApp.']
  ];
  let y = 101;
  for (const [heading, text] of steps) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(heading, left, y);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    const lines = pdf.splitTextToSize(text, width);
    pdf.text(lines, left, y + 6, {lineHeightFactor: 1.3});
    y += 13 + lines.length * 5;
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

const helpPDF = document.createElement('section');
helpPDF.style.cssText = 'text-align:left;padding:16px;margin:12px auto;background:#fff7dd;color:#43283a;border-radius:16px;line-height:1.5;font-size:15px;max-width:520px;overflow-wrap:anywhere';
helpPDF.innerHTML = '<strong>Imprima somente a página 2 em papel transfer.</strong> A página 1 traz as instruções. Use tamanho real (100%) e não espelhe novamente.<hr><strong>Onde encontro o PDF?</strong><p><b>Android</b> · Abra Arquivos ou Meus Arquivos e toque em Downloads.</p><p><b>iPhone</b> · Se abrir uma prévia, toque em Compartilhar, depois em Salvar em Arquivos. Escolha a pasta e toque em Salvar. Para encontrar depois, abra Arquivos e procure nessa pasta ou em Downloads.</p><b>Nome do arquivo</b><br>minha-etiqueta-achei-transfer.pdf<p>Para enviar à papelaria, abra o PDF e toque em Compartilhar. Escolha WhatsApp e peça a impressão apenas da página 2. Compartilhe só com quem você confia.</p>';
completed.prepend(helpPDF);


async function preparePdf(){
  const version=previewVersion;
  delivery.hidden=false;
  downloadStatus.textContent='Preparando seu PDF…';
  delivery.focus({preventScroll:true});
  delivery.scrollIntoView({block:'center'});
  try {
    const sample = JSON.stringify([nameField.value.trim(),document.getElementById('qr-test').href,figureField.value,printedMessage.value.trim()]);
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sample)))).join('-');
    if(version!==previewVersion)return;
    const key='achei-sample-v2';
    let previous;
    try{previous=localStorage.getItem(key)}catch{}
    if(previous && previous!==hash){
      downloadStatus.textContent='Você já baixou a amostra neste navegador. Use os mesmos dados e desenho para repetir o download ou escolha um plano para criar outras etiquetas.';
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
    pdf.addImage(mirrored, 'PNG', 17, 17, 30, 40);
    const filename = 'minha-etiqueta-achei-transfer.pdf';
    const blob=pdf.output('blob');
    if(version!==previewVersion)return;
    blobUrl=URL.createObjectURL(blob);
    download.href=openPdf.href=blobUrl;
    download.hidden=openPdf.hidden=tip.hidden=false;
    downloadStatus.textContent='Seu PDF está pronto!';
    function remember(){sendStage(3);try{localStorage.setItem(key,hash)}catch{}}
    download.onclick=openPdf.onclick=remember;
    if(window.File && navigator.share && navigator.canShare){
      const file=new File([blob],filename,{type:'application/pdf'});
      if(navigator.canShare({files:[file]})){
        sendPdf.hidden=false;
        sendPdf.onclick=async()=>{
          try{await navigator.share({files:[file]});remember()}
          catch(err){if(err.name!=='AbortError')downloadStatus.textContent='Baixe o PDF e anexe como Documento no WhatsApp.'}
        };
      }
    }
  }catch{
    if(version===previewVersion && !blobUrl)downloadStatus.textContent='Não foi possível preparar o PDF. Abra esta página no Chrome ou Safari e toque em Gerar novamente.';
  }
}
