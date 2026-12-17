const rindas = document.getElementById('rindas');
const pvnRutina = document.getElementById('pvn');

function pievienotRindu() {
  const rinda = document.createElement('div');
  rinda.className = 'rinda';
  rinda.innerHTML = `
    <input placeholder="Ko darīji">
    <input type="number" min="0" value="1" class="daudzums">
    <input type="number" min="0" step="0.01" value="0" class="cena">
    <button class="dzest">×</button>`;
  rindas.appendChild(rinda);
}

function aprekinat() {
  let kopa = 0;
  rindas.querySelectorAll('.rinda').forEach(rinda => {
    kopa += Number(rinda.querySelector('.daudzums').value) *
            Number(rinda.querySelector('.cena').value);
  });
  const pvn = pvnRutina.checked ? kopa * 0.21 : 0;
  let teksts = 'Kopā: ' + (kopa + pvn).toFixed(2) + ' €';
  if (pvnRutina.checked) {
    teksts += ' (bez PVN ' + kopa.toFixed(2) + ' €, PVN 21% ' + pvn.toFixed(2) + ' €)';
  }
  document.getElementById('summa').textContent = teksts;
}

document.getElementById('pievienot').addEventListener('click', pievienotRindu);
rindas.addEventListener('input', aprekinat);
pvnRutina.addEventListener('change', aprekinat);
rindas.addEventListener('click', event => {
  if (event.target.classList.contains('dzest')) {
    event.target.closest('.rinda').remove();
    aprekinat();
  }
});

document.getElementById('datums').addEventListener('change', event => {
  const diena = event.target.valueAsDate;
  if (!diena) return;
  diena.setUTCDate(diena.getUTCDate() + 14);
  document.getElementById('termins').valueAsDate = diena;
});

['izrakstitajs', 'kods', 'adrese', 'iban'].forEach(id => {
  const lauks = document.getElementById(id);
  lauks.value = localStorage.getItem(id) || '';
  lauks.addEventListener('input', () => localStorage.setItem(id, lauks.value));
});

const numurs = document.getElementById('numurs');
const pedejais = localStorage.getItem('numurs');
if (pedejais) {
  numurs.value = pedejais.replace(/\d+$/, cipari =>
    String(Number(cipari) + 1).padStart(cipari.length, '0'));
}
window.addEventListener('beforeprint', () => localStorage.setItem('numurs', numurs.value));

pievienotRindu();
aprekinat();
