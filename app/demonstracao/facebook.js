
// Anonymous, independent milestones. Never submit form values or order data.
const trackAcheiStep = (() => {
  const key = 'achei-fb-journey-v1';
  let session;
  return function record(step) {
    try {
      const now = Date.now();
      if (!session) {
        try { session = JSON.parse(sessionStorage.getItem(key)); } catch {}
      }
      if (!session || !/^[A-F0-9]{9}$/.test(session.id) || !(now - session.last >= 0 && now - session.last < 1800000)) {
        const bytes = crypto.getRandomValues(new Uint8Array(5));
        session = {id:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').slice(0,9).toUpperCase()};
      }
      session.last = now;
      try { sessionStorage.setItem(key,JSON.stringify(session)); } catch {}
      const body = JSON.stringify({id:'AE-FB'+session.id+step,stage:1});
      const send = () => fetch('https://etiquetas-zap.nayaraguedes5129.workers.dev/event',{
        method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true
      }).then(r=>{if(!r.ok) throw Error('evento');});
      send().catch(()=>setTimeout(()=>send().catch(()=>{}),1500));
    } catch {}
  };
})();
trackAcheiStep('2');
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

const payment = new URL(checkout.href);
const source = new URLSearchParams(location.search);
for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id']) {
  if(source.get(key)) payment.searchParams.set(key,source.get(key));
}
checkout.href = payment.href;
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
    trackAcheiStep('B');
    return showError('Não foi possível gerar o QR Code. Confira sua conexão e tente novamente.', form.querySelector('button'));
  }
  updateLabelPreview();
  document.getElementById('message-preview').textContent = message;
  document.getElementById('qr-test').href = url;
  completed.hidden = false;
  resetPdf();
  purchaseOptions.hidden = false;
  trackAcheiStep('3');
  if (!trackedTrial) {
    trackPixel('EtiquetaTesteGerada');
    trackedTrial = true;
  }
  title.textContent = 'Sua etiqueta de teste está pronta';
  preparePdf();
});

function trackPixel(eventName) {
  if (typeof window.fbq === 'function') window.fbq('trackCustom', eventName);
}

let trackedTrial = false;
checkout.addEventListener('click', () => {trackAcheiStep('7');trackPixel('CliqueComprarEtiquetas');});


function addTransferGuide(pdf, image) {
  const left = 17;
  const width = 176;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#a50e4a');
  pdf.setFontSize(22);
  pdf.text('Achei Etiquetas', left, 23);
  pdf.setTextColor('#382530');
  pdf.setFontSize(13);
  pdf.text('Como aplicar sua etiqueta de 3 × 4 cm', left, 31);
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

  const buttonHeight = 32, buttonWidth = width;
  const center = left + width/2;
  pdf.setFillColor('#a3124c');
  pdf.roundedRect(left,y,width,buttonHeight,4,4,'F');
  pdf.setTextColor('#ffffff');
  pdf.setFont('helvetica','bold');
  pdf.setFontSize(14);
  pdf.text('Kit Essencial com até 14 etiquetas', center,y+12,{align:'center'});
  pdf.text('Comprar na Hotmart por R$ 19,90 >',center,y+23,{align:'center'});
  pdf.link(left,y,width,buttonHeight,{url:checkout.href});
  pdf.setTextColor('#382530');
  pdf.setFont('helvetica','normal');
  pdf.setFontSize(10);
  pdf.text('Pagamento único. Impressão por sua conta.',left,y+buttonHeight+7);
  const iconY=y+buttonHeight+14;
  const instagramText = 'Siga @acheietiquetas no Instagram';
  pdf.setDrawColor('#a50e4a');
  pdf.setFillColor('#a50e4a');
  pdf.roundedRect(left, iconY, 6, 6, 1.5, 1.5, 'S');
  pdf.circle(left + 3, iconY + 3, 1.35, 'S');
  pdf.circle(left + 4.65, iconY + 1.4, 0.38, 'F');
  pdf.text(instagramText, left + 8, iconY + 4.3);
  pdf.link(left, iconY - 1, 8 + pdf.getTextWidth(instagramText), 8, {url: instagramUrl});
}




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
      trackAcheiStep('8');
      title.textContent='Prévia da etiqueta • amostra já utilizada';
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
    function remember(){try{localStorage.setItem(key,hash)}catch{}}
    trackAcheiStep('4');
    download.onclick=()=>{remember();trackAcheiStep('5')};
    openPdf.onclick=()=>{remember();trackAcheiStep('6')};
    if(window.File && navigator.share && navigator.canShare){
      const file=new File([blob],filename,{type:'application/pdf'});
      if(navigator.canShare({files:[file]})){
        sendPdf.hidden=false;
        sendPdf.onclick=async()=>{
          try{await navigator.share({files:[file]});remember();trackAcheiStep('A')}
          catch(err){if(err.name!=='AbortError')downloadStatus.textContent='Baixe o PDF e anexe como Documento no WhatsApp.'}
        };
      }
    }
  }catch{
    if(version===previewVersion && !blobUrl)trackAcheiStep('9');
    if(version===previewVersion && !blobUrl)downloadStatus.textContent='Não foi possível preparar o PDF. Abra esta página no Chrome ou Safari e toque em Gerar novamente.';
  }
}

