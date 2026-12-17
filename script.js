const rindas = document.getElementById('rindas');
const pvnRutina = document.getElementById('pvn');

// 1. Jauna pakalpojuma rinda
function pievienotRindu() {
  const rinda = document.createElement('div');
  rinda.className = 'rinda';
  rinda.innerHTML = `
    <label><span>Pakalpojums</span><input placeholder="Ko darīji"></label>
    <label><span>Daudzums</span><input type="number" inputmode="decimal" min="0" step="any" value="1" class="daudzums"></label>
    <label><span>Cena, €</span><input type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00" class="cena"></label>
    <button class="dzest" aria-label="Dzēst rindu">×</button>`;
  rindas.appendChild(rinda);
}

// 2. Summas un PVN aprēķins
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
  document.getElementById('pdf').textContent = 'Saglabāt PDF · ' + (kopa + pvn).toFixed(2) + ' €';
}

// 3. Rindu pievienošana, dzēšana un pārrēķins
document.getElementById('pievienot').addEventListener('click', pievienotRindu);
rindas.addEventListener('input', aprekinat);
pvnRutina.addEventListener('change', aprekinat);
rindas.addEventListener('click', event => {
  if (event.target.classList.contains('dzest')) {
    event.target.closest('.rinda').remove();
    aprekinat();
  }
});

// 4. Termiņš = datums + 14 dienas
document.getElementById('datums').addEventListener('change', event => {
  const diena = event.target.valueAsDate;
  if (!diena) return;
  diena.setUTCDate(diena.getUTCDate() + 14);
  document.getElementById('termins').valueAsDate = diena;
});

// 5. Atceras tavus datus
['izrakstitajs', 'kods', 'adrese', 'iban'].forEach(id => {
  const lauks = document.getElementById(id);
  lauks.value = localStorage.getItem(id) || '';
  lauks.addEventListener('input', () => localStorage.setItem(id, lauks.value));
});

// 6. Nākamais rēķina numurs
const numurs = document.getElementById('numurs');
const pedejais = localStorage.getItem('numurs');
if (pedejais) {
  numurs.value = pedejais.replace(/\d+$/, cipari =>
    String(Number(cipari) + 1).padStart(cipari.length, '0'));
}
window.addEventListener('beforeprint', () => localStorage.setItem('numurs', numurs.value));

pievienotRindu();
aprekinat();

// 7. Klienti un rēķinu vēsture
const lasit = (atslega, tukss) => JSON.parse(localStorage.getItem(atslega)) || tukss;
const rakstit = (atslega, dati) => localStorage.setItem(atslega, JSON.stringify(dati));
const elements = id => document.getElementById(id);

function raditKlientus() {
  elements('klienti').replaceChildren(
    ...Object.keys(lasit('klienti', {})).map(vards => new Option(vards)));
}

elements('sanemejs').addEventListener('input', event => {
  const info = lasit('klienti', {})[event.target.value];
  if (info !== undefined) elements('sanemejsInfo').value = info;
});

function raditVesturi() {
  const vesture = lasit('vesture', []);
  const parads = vesture.filter(r => !r.samaksats).reduce((s, r) => s + r.summa, 0);
  elements('parads').textContent = 'Neapmaksāts: ' + parads.toFixed(2) + ' €';

  elements('vesture').replaceChildren(...vesture.map((r, i) => {
    const bloks = document.createElement('div');
    bloks.className = 'ieraksts';
    const teksts = document.createElement('span');
    teksts.textContent = `${r.numurs} · ${r.klients || 'bez saņēmēja'} · ${r.summa.toFixed(2)} €` +
      (r.termins ? ` · līdz ${r.termins.split('-').reverse().join('.')}` : '');

    const statuss = document.createElement('button');
    statuss.textContent = r.samaksats ? 'Samaksāts ✓' : 'Nav samaksāts';
    statuss.onclick = () => {
      r.samaksats = !r.samaksats;
      rakstit('vesture', vesture);
      raditVesturi();
    };

    const dzest = document.createElement('button');
    dzest.textContent = '×';
    dzest.onclick = () => {
      vesture.splice(i, 1);
      rakstit('vesture', vesture);
      raditVesturi();
    };

    bloks.append(teksts, statuss, dzest);
    return bloks;
  }));
}

window.addEventListener('beforeprint', () => {
  const klients = elements('sanemejs').value.trim();
  if (klients) {
    const klienti = lasit('klienti', {});
    klienti[klients] = elements('sanemejsInfo').value;
    rakstit('klienti', klienti);
    raditKlientus();
  }

  let summa = 0;
  rindas.querySelectorAll('.rinda').forEach(rinda => {
    summa += Number(rinda.querySelector('.daudzums').value) *
             Number(rinda.querySelector('.cena').value);
  });
  if (pvnRutina.checked) summa *= 1.21;

  const vesture = lasit('vesture', []);
  const vecais = vesture.find(r => r.numurs === numurs.value);
  const ieraksts = {
    numurs: numurs.value, klients, summa,
    termins: elements('termins').value,
    samaksats: vecais ? vecais.samaksats : false
  };
  if (vecais) Object.assign(vecais, ieraksts);
  else vesture.unshift(ieraksts);
  rakstit('vesture', vesture);
  raditVesturi();
});

raditKlientus();
raditVesturi();

// 8. Logo
const logo = elements('logo');
function raditLogo() {
  const dati = localStorage.getItem('logo');
  logo.hidden = !dati;
  if (dati) logo.src = dati;
  elements('logoNost').hidden = !dati;
}

elements('logoFails').addEventListener('change', event => {
  const fails = event.target.files[0];
  if (!fails) return;
  const bilde = new Image();
  bilde.onload = () => {
    const merogs = Math.min(1, 400 / Math.max(bilde.width, bilde.height));
    const audekls = document.createElement('canvas');
    audekls.width = bilde.width * merogs;
    audekls.height = bilde.height * merogs;
    audekls.getContext('2d').drawImage(bilde, 0, 0, audekls.width, audekls.height);
    localStorage.setItem('logo', audekls.toDataURL('image/png'));
    URL.revokeObjectURL(bilde.src);
    raditLogo();
  };
  bilde.src = URL.createObjectURL(fails);
});

elements('logoNost').onclick = () => {
  localStorage.removeItem('logo');
  elements('logoFails').value = '';
  raditLogo();
};
raditLogo();

// 9. Rezerves kopija
const atslegas = ['izrakstitajs', 'kods', 'adrese', 'iban', 'numurs', 'klienti', 'vesture', 'logo'];

elements('kopet').onclick = () => {
  const dati = {};
  atslegas.forEach(a => {
    const v = localStorage.getItem(a);
    if (v !== null) dati[a] = v;
  });
  const saite = document.createElement('a');
  saite.href = URL.createObjectURL(new Blob([JSON.stringify(dati)], { type: 'application/json' }));
  saite.download = 'rekini-kopija.json';
  saite.click();
};

elements('atjaunot').addEventListener('change', async event => {
  const fails = event.target.files[0];
  if (!fails || !confirm('Aizstāt pašreizējos datus ar datiem no faila?')) return;
  try {
    const dati = JSON.parse(await fails.text());
    const derigas = atslegas.filter(a => typeof dati[a] === 'string');
    if (!derigas.length) throw new Error();
    if (dati.vesture && !JSON.parse(dati.vesture).every(r => typeof r.summa === 'number')) throw new Error();
    if (dati.klienti) JSON.parse(dati.klienti);
    derigas.forEach(a => localStorage.setItem(a, dati[a]));
    location.reload();
  } catch {
    alert('Šis fails nav derīga rezerves kopija.');
  }
});
