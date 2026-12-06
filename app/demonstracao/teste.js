const form = document.getElementById('trial-form');
const nameField = document.getElementById('f-nome');
const phoneField = document.getElementById('f-tel1');
const messageField = document.getElementById('f-whatsapp-message');
const result = document.getElementById('result');
const error = document.getElementById('error');
const qr = document.getElementById('qrcode');
const checkout = document.getElementById('checkout');

const visit = new URLSearchParams(window.location.search);
const checkoutUrl = new URL(checkout.href);
for (const parameter of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'sck', 'fbclid']) {
  const value = visit.get(parameter);
  if (value) checkoutUrl.searchParams.set(parameter, value);
}
checkout.href = checkoutUrl.href;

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

form.addEventListener('input', () => {
  result.hidden = true;
  error.hidden = true;
  qr.replaceChildren();
  document.getElementById('qr-test').removeAttribute('href');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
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
  document.querySelector('#prev-nome span').textContent = name;
  document.getElementById('message-preview').textContent = message;
  document.getElementById('qr-test').href = url;
  result.hidden = false;
  result.focus();
});
