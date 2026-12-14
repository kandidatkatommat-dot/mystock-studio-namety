// ===== HELP / KEYBOARD SHORTCUTS =====
const HELP_SHORTCUTS = [
  { section: 'Obecné', items: [
    { keys: 'Ctrl+Z', desc: 'Zpět' },
    { keys: 'Ctrl+Y / Ctrl+Shift+Z', desc: 'Vpřed' },
    { keys: 'Ctrl+S', desc: 'Uložit projekt' },
    { keys: 'Esc', desc: 'Zavřít dialog' },
    { keys: 'Delete', desc: 'Smazat vybraný prvek' },
  ]},
  { section: 'Diagram', items: [
    { keys: 'levý tah', desc: 'Posun plátna (pan)' },
    { keys: 'kolečko', desc: 'Zoom' },
    { keys: 'Ctrl+tah', desc: 'Box-select (výběr obdélníkem)' },
    { keys: 'klik', desc: 'Výběr uzlu' },
    { keys: 'Shift+klik', desc: 'Přidat / ubrat uzel z výběru' },
    { keys: 'tah uzlu', desc: 'Posun (vybrané se posunou společně)' },
    { keys: 'tah z portu', desc: 'Vytvořit šipku na cíl (u okraje plátna se diagram sám posouvá)' },
    { keys: 'klik na port', desc: 'Spojení na dva kroky — pak klik na cíl (Esc / klik do prázdna zruší)' },
    { keys: 'L (během spojování)', desc: 'Vybrat cíl spojení ze seznamu obrazovek' },
    { keys: 'šipky', desc: 'Jemný posun vybraných (1 px)' },
    { keys: 'Shift+šipky', desc: 'Posun vybraných (10 px)' },
    { keys: 'Delete', desc: 'Smazat vybrané uzly' },
    { keys: 'dvojklik na obrazovku', desc: 'Otevřít v editoru' },
    { keys: 'dvojklik na logický uzel', desc: 'Editovat uzel' },
  ]},
  { section: 'Editor', items: [
    { keys: 'Ctrl+Z / Ctrl+Y', desc: 'Zpět / Vpřed' },
    { keys: 'Delete', desc: 'Smazat vybraný prvek' },
    { keys: 'drag & drop', desc: 'Přeskupení prvků' },
  ]},
];

function openHelpModal() {
  const body = document.getElementById('help-modal-body');
  if (body) {
    body.innerHTML = HELP_SHORTCUTS.map(sec =>
      `<h3 style="margin:14px 0 6px;font-size:14px;">${sec.section}</h3>` +
      `<table style="width:100%;border-collapse:collapse;font-size:13px;">` +
      sec.items.map(it =>
        `<tr><td style="padding:3px 10px 3px 0;white-space:nowrap;"><kbd>${it.keys}</kbd></td>` +
        `<td style="padding:3px 0;">${it.desc}</td></tr>`).join('') +
      `</table>`
    ).join('');
  }
  openModal('help-modal');
}

// Klávesy ? (Shift+/) a F1 otevřou nápovědu (mimo textová pole)
document.addEventListener('keydown', (e) => {
  const active = document.activeElement;
  if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) return;
  if (e.key === '?' || e.key === 'F1') { e.preventDefault(); openHelpModal(); }
});
