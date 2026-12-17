const rindas = document.getElementById('rindas');

function pievienotRindu() {
  const rinda = document.createElement('div');
  rinda.className = 'rinda';
  rinda.innerHTML = `
    <input placeholder="Ko darīji">
    <input type="number" min="0" value="1" class="daudzums">
    <input type="number" min="0" step="0.01" value="0" class="cena"> <button class="dzest">x</button>`;
  rindas.appendChild(rinda);
}

function aprekinat() {
  let kopa = 0;
  document.querySelectorAll('#rindas .rinda').forEach(rinda => {
    const daudzums = Number(rinda.querySelector('.daudzums').value);
    const cena = Number(rinda.querySelector('.cena').value);
    kopa += daudzums * cena;
  });
  const arPvn = document.getElementById('pvn').checked;
const pvn = arPvn ? kopa * 0.21 : 0;

document.getElementById('summa').textContent =
  'Kopā: ' + (kopa + pvn).toFixed(2) + ' €' +
  (arPvn ? ' (t. sk. PVN ' + pvn.toFixed(2) + ' €)' : '');
}

document.getElementById('pievienot').addEventListener('click', pievienotRindu);
rindas.addEventListener('input', aprekinat);
rindas.addEventListener('click', event => {
  if (event.target.classList.contains('dzest')) {
    event.target.closest('.rinda').remove();
    if (arPvn) {
  document.getElementById('summa').textContent +=
    ', bez PVN ' + kopa.toFixed(2) + ' €';
}
    aprekinat();
}
});
pievienotRindu();
document.getElementById('pvn').addEventListener('change', aprekinat);
document.getElementById('datums').addEventListener('change', event => {
  const diena = event.target.valueAsDate;
  if (!diena) return;
  document.getElementById('termins').valueAsDate = diena;
});
['izrakstitajs', 'iban', 'kods', 'adrese', 'sanemejs'].forEach(id => {
  const lauks = document.getElementById(id);
  lauks.value = localStorage.getItem(id) || ''; 
  lauks.addEventListener('input', () => {
    localStorage.setItem(id, lauks.value);       
  });
});
const numurs = document.getElementById('numurs');
const pedejais = localStorage.getItem('numurs');

if (pedejais) {
  numurs.value = pedejais.replace(/\d+$/, cipari =>
    String(Number(cipari) + 1).padStart(cipari.length, '0'));
}

window.addEventListener('beforeprint', () => {
  localStorage.setItem('numurs', numurs.value);
});