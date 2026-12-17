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
  const testNow=document.getElementById('test-now'); if(testNow)testNow.hidden=true;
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

const zapService='https://etiquetas-zap.nayaraguedes5129.workers.dev';
let reference;
try{reference=JSON.parse(localStorage.getItem('achei-offer-en1'))?.id||localStorage.getItem('zap-code-en')}catch{}
if(!/^AE-[A-F0-9]{12}$/.test(reference))reference='AE-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
try{localStorage.setItem('zap-code-en',reference)}catch{}
function sendStage(stage,plan='',amount=0){
 const id=reference;
 fetch(zapService+'/event',{method:'POST',referrerPolicy:'no-referrer',credentials:'omit',keepalive:true,body:JSON.stringify({id,stage,plan,amount})}).catch(()=>{});
}
sendStage(1);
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
  canvas.setAttribute('aria-label', 'QR code of the trial label');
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
  namePreview.textContent = name || 'Child\'s name';
  namePreview.parentElement.style.fontSize = name.length > 22 ? '11px' : '13px';
  printedPreview.textContent = printedMessage.value.trim() || 'Scan to contact my mom';
  drawMascot(figureField.value);
}

form.addEventListener('input', (event) => {
  previewVersion++;
  downloadStatus.textContent = '';
  updateLabelPreview();
  resetPdf();



  title.textContent = 'Preview of your label';
  error.hidden = true;
  qr.textContent = 'Your QR code will appear here';

});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  previewVersion++;
  downloadStatus.textContent = '';
  error.hidden = true;
  const name = nameField.value.trim();
  const message = messageField.value.trim();
  // International: full number with country code, 8-15 digits. Never prefix 55.
  const digits = phoneField.value.replace(/\D/g, '');
  if (!name) return showError('Enter a first name or nickname.', nameField);
  if (!/^[1-9]\d{7,14}$/.test(digits)) return showError('Enter a WhatsApp number with country code (for example +1 555 123 4567).', phoneField);
  if (!message) return showError('Write the message you want to receive.', messageField);

  const url = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message);
  const testNow=document.getElementById('test-now');
  if(testNow){
    document.getElementById('test-now-message').textContent=message;
    document.getElementById('test-now-whatsapp').href=url;
    testNow.hidden=false;
  }
  try {
    renderCode(url);
  } catch {
    return showError('Could not generate the QR code. Check your connection and try again.', form.querySelector('button'));
  }
  updateLabelPreview();



  resetPdf();

  title.textContent = 'Preview of your label';
  preparePdf(url);
});

function trackPixel(eventName) {
  if (typeof window.fbq === 'function') window.fbq('trackCustom', eventName);
}

let trackedTrial = false;
for(const id of ['ae-digital','ae-print','ae-hot'])document.getElementById(id).addEventListener('click',()=>{trackPixel('CliqueComprarEtiquetas')});


function addTransferGuide(pdf, image) {
  const left = 17;
  const width = 176;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#a50e4a');
  pdf.setFontSize(22);
  pdf.text('Achei Etiquetas', left, 23);
  pdf.setTextColor('#382530');
  pdf.setFontSize(13);
  pdf.text('How to apply your 2.1 × 2.8 cm label', left, 31);
  pdf.setFontSize(11);
  pdf.text('Keep this guide on your phone. You only need to print the label.', left, 37);

  pdf.setFillColor('#fff3bc');
  pdf.roundedRect(left, 40, width, 18, 3, 3, 'F');
  pdf.setFontSize(13);
  pdf.text('Print only page 2 of this PDF on iron-on transfer paper.', left + 5, 51);
  const steps = [
    ['1. Choose the paper and clothing',
      'Prefer white or light clothing. Use transfer paper that requires a mirrored image and matches the fabric and printer (inkjet or laser). Check the package.'],
    ['2. Why is the label mirrored?',
      'The image faces the fabric and flips back to the correct position when applied. The PDF is already mirrored. Turn off mirroring in the printer settings, including automatic mirroring.'],
    ['3. Print at home or send it to a print shop',
      'Send the PDF as a document by WhatsApp or email. Ask for page 2 only, A4, actual size (100%), without fit-to-page. Print on the side indicated by the paper manufacturer.'],
    ['4. Trim and apply',
      'Trim without cutting the white border of the QR code. On clean, dry, flat clothing, avoid seams. Follow the package for temperature, pressure, time, and peeling.'],
    ['5. Check before use',
      'After it cools, scan the QR code with another phone and check the WhatsApp contact. If it does not scan, remake the label. Follow the manufacturer waiting time before washing.']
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
  pdf.text('See how easy it is to create your label?', left, y);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text('Create more labels the same way, with your own message.', left, y + 6);
  y += 12;

  const buttonHeight = 32, buttonWidth = (width - 6) / 2;
  for(const i of [0,1]){
    const x=left+i*(buttonWidth+6), center=x+buttonWidth/2;
    const price=i?'Unlimited':'US$ 12.99';
    pdf.setFillColor(i?'#064936':'#b57a04');
    pdf.roundedRect(x,y+1,buttonWidth,buttonHeight,4,4,'F');
    pdf.setFillColor(i?'#096447':'#ffda46');
    pdf.roundedRect(x,y,buttonWidth,buttonHeight,4,4,'F');
    pdf.setTextColor(i?'#ffffff':'#442700');
    pdf.setFont('helvetica','bold');
    pdf.setFontSize(12);
    pdf.text(i?'Family Plan  /  Unlimited':'Digital  /  Up to 14 labels',center,y+7,{align:'center'});
    pdf.setFontSize(22);
    pdf.text(price,center,y+17,{align:'center'});
    pdf.setFontSize(11);
    pdf.text('Tell us you want it  >',center,y+26,{align:'center'});
    pdf.link(x,y,buttonWidth,buttonHeight,{url:document.getElementById(i?'ae-print':'ae-digital').href});
  }
  pdf.setTextColor('#382530');
  pdf.setFontSize(10);
  pdf.text('Print at home or at a print shop. No shipping to wait for.',left,y+buttonHeight+6);
  pdf.setTextColor('#a3124c');
  pdf.text('Join the list for the set of 14 (planned US$ 12.99) >',left,y+buttonHeight+13);
  pdf.link(left,y+buttonHeight+8,110,7,{url:document.getElementById('ae-hot').href});
  pdf.setTextColor('#382530');
  const iconY=y+buttonHeight+17;
  const instagramText = 'Follow @acheietiquetas on Instagram';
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
  downloadStatus.textContent='Preparing your PDF…';
  delivery.focus({preventScroll:true});
  delivery.scrollIntoView({block:'center'});
  try {
    const sample = JSON.stringify([nameField.value.trim(),url,figureField.value,printedMessage.value.trim()]);
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sample)))).join('-');
    if(version!==previewVersion)return;
    const key='achei-sample-en-v1';
    let previous;
    try{previous=localStorage.getItem(key)}catch{}
    if(previous && previous!==hash){
      downloadStatus.textContent='The free sample was already used in this browser. To download it again, repeat the name, WhatsApp number, message, picture, and phrase from the first label.';
      return;
    }
    const {jsPDF} = window.jspdf || {};
    if (!window.html2canvas || !jsPDF) throw new Error('Printing library unavailable');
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
    title.textContent='Your label is ready';
    document.body.classList.add('pdf-ready');
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'start'});
    sendStage(2);
    if(!trackedTrial){trackPixel('EtiquetaTesteGerada');trackedTrial=true;}
    function remember(){sendStage(3);try{localStorage.setItem(key,hash)}catch{}}
    download.onclick=remember;
  }catch{
    if(version===previewVersion && !blobUrl)downloadStatus.textContent='Could not prepare the PDF. Open this page in Chrome or Safari and tap Generate again.';
  }
}

