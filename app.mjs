import { articles, questions, sources } from './content.mjs';
import { clinicWhatsApp } from './config.mjs';

const byId = id => document.getElementById(id);
const matches = (value, query) => value.toLowerCase().includes(query.trim().toLowerCase());
const sourceLink = key => {
  const [label, url] = sources[key];
  return `<a href="${url}">${label}</a>`;
};
const topics = [...new Set(articles.map(([topic]) => topic))];
let activeTopic = 'Semua';
const articleSearch = byId('search');
const dialog = byId('article-dialog');

function renderArticles() {
  byId('articles').innerHTML = articles.map(([topic, title, desc, body], index) => {
    if ((activeTopic !== 'Semua' && topic !== activeTopic) ||
        !matches([topic, title, desc, body].join(' '), articleSearch.value)) return '';
    return `<article class="card"><div class="cover cover-${topics.indexOf(topic)}" aria-hidden="true"></div>
      <div class="card-inner"><p class="topic">${topic}</p><h3>${title}</h3><p>${desc}</p>
      <button class="read" data-article="${index}" aria-label="Baca ${title}">Baca artikel</button></div></article>`;
  }).join('');
  byId('article-status').textContent = byId('articles').children.length ? '' : 'Belum ada hasil. Coba kata kunci atau topik lain.';
}

byId('filters').innerHTML = ['Semua', ...topics].map(topic =>
  `<button aria-pressed="${topic === activeTopic}">${topic}</button>`).join('');
byId('filters').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  activeTopic = button.textContent;
  byId('filters').querySelectorAll('button').forEach(item =>
    item.setAttribute('aria-pressed', String(item === button)));
  renderArticles();
});
articleSearch.addEventListener('input', renderArticles);
byId('articles').addEventListener('click', event => {
  const button = event.target.closest('[data-article]');
  if (!button) return;
  const [topic, title, , body, source] = articles[Number(button.dataset.article)];
  byId('article-body').innerHTML = `<p class="topic">${topic}</p><h2 id="dialog-title">${title}</h2>
    ${body.split('|').map(paragraph => `<p>${paragraph}</p>`).join('')}<p>Rujukan: ${sourceLink(source)}</p>`;
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  dialog.showModal();
});

function renderQuestions() {
  const query = byId('faq-search').value;
  byId('questions').innerHTML = questions.map(([title, answer, source], index) => {
    if (!matches(`${title} ${answer}`, query)) return '';
    return `<details><summary>${index + 1}. ${title}</summary><p>${answer}</p><p>${sourceLink(source)}</p></details>`;
  }).join('');
  byId('faq-status').textContent = byId('questions').children.length ? '' : 'Belum ada pertanyaan yang cocok.';
}
byId('faq-search').addEventListener('input', renderQuestions);

const day = 86400000;
const readable = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' });
function today() {
  const local = new Date();
  return Date.UTC(local.getFullYear(), local.getMonth(), local.getDate());
}
const calculators = [
  ['Perkiraan HPL & usia kehamilan', 'Hitung dari HPHT jika siklus sekitar 28 hari. Konfirmasi perkiraan saat pemeriksaan.', 'Hari pertama haid terakhir', 'hpl', (date, days) => {
    if (days > 294) return 'HPHT berada di luar rentang perkiraan alat ini. Konfirmasi tanggal dengan tenaga kesehatan.';
    return `Perkiraan HPL: ${readable.format(date + 280 * day)}. Usia berdasarkan HPHT: ${Math.floor(days / 7)} minggu ${days % 7} hari.`;
  }],
  ['Tanggal test pack', 'Untuk siklus yang sulit diprediksi.', 'Tanggal hubungan tanpa kontrasepsi terakhir', 'test', date =>
    `Tanggal tes paling awal menurut panduan ini: ${readable.format(date + 21 * day)}.`],
  ['Usia bayi atau anak', 'Hitung waktu sejak tanggal lahir.', 'Tanggal lahir', null, (date, days) =>
    `Usia sejak lahir: ${Math.floor(days / 7)} minggu ${days % 7} hari.`]
];
const checklists = [
  ['Checklist kontrol kehamilan', ['Buku KIA dan hasil pemeriksaan sebelumnya', 'Daftar obat dan suplemen', 'Catatan keluhan dan pertanyaan', 'Jadwal kontrol berikutnya']],
  ['Checklist persiapan persalinan', ['Tempat bersalin dan kontak fasilitas', 'Transportasi serta pendamping', 'Dokumen dan Buku KIA', 'Perlengkapan ibu dan bayi']],
  ['Checklist kunjungan bayi dan balita', ['Buku KIA dan catatan imunisasi', 'Catatan makan, menyusu, dan keluhan', 'Pertanyaan tentang tumbuh kembang', 'Jadwal kunjungan berikutnya']]
];

byId('tools').innerHTML = calculators.map(([title, desc, label, source], index) =>
  `<details class="card tool"${index === 0 ? ' id="kalkulator-hpl" open' : ''}><summary>${title}</summary><p>${desc}</p><form data-calc="${index}"><label for="date-${index}">${label}</label>
    <input type="date" id="date-${index}" required><button class="button" type="submit">Hitung</button>
    <p class="result" role="status"></p></form>${source ? sourceLink(source) : ''}</details>`).join('') +
  checklists.map(([title, items]) =>
    `<details class="card tool"><summary>${title}</summary><div class="checks">${items.map(item =>
      `<label><input type="checkbox">${item}</label>`).join('')}</div><p class="note">Centang berlaku selama halaman ini terbuka.</p></details>`).join('');

byId('tools').querySelectorAll('form').forEach(form => {
  const input = form.querySelector('input');
  const result = form.querySelector('.result');
  input.max = new Date(today()).toISOString().slice(0, 10);
  input.addEventListener('input', () => { result.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const date = input.valueAsNumber;
    const days = (today() - date) / day;
    if (!Number.isFinite(date) || days < 0) {
      result.textContent = 'Masukkan tanggal yang valid dan tidak melewati hari ini.';
      return;
    }
    result.textContent = calculators[Number(form.dataset.calc)][4](date, days);
  });
});

document.querySelectorAll('.tool-link').forEach(link => {
  link.addEventListener('click', () => { byId('kalkulator-hpl').open = true; });
});

const contact = byId('contact-actions');
if (/^[1-9]\d{7,14}$/.test(clinicWhatsApp)) {
  const actions = [
    ['Konsultasi via WhatsApp', 'Halo, Bu Bidan. Saya ingin menanyakan cara konsultasi.'],
    ['Minta jadwal kontrol', 'Halo, Bu Bidan. Boleh dibantu cek jadwal kontrol yang tersedia?']
  ];
  contact.classList.add('actions');
  for (const [label, message] of actions) {
    const link = document.createElement('a');
    link.className = 'button';
    link.href = `https://wa.me/${clinicWhatsApp}?text=${encodeURIComponent(message)}`;
    link.textContent = label;
    contact.append(link);
  }
} else {
  byId('kontak').hidden = true;
}

renderArticles();
renderQuestions();
