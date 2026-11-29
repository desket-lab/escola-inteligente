const people = ['Maria Eduarda Alves', 'João Lucas Santos', 'Ana Souza Lima', 'Rafael Mendes', 'Beatriz Oliveira'];
richProfiles['Beatriz Oliveira'] = ['BO', 'Beatriz Oliveira', '12 anos', '7º B · Manhã', '20260231', 'Luciana Oliveira', '8,0', '98%', '12/12', 'Ótima participação nas atividades.'];

function studentNameIn(element) {
  let current = element;
  while (current && current !== document.body) {
    const name = people.find(person => current.textContent.trim() === person);
    if (name) return name;
    current = current.parentElement;
  }
  return null;
}

function attachProfiles(root = document) {
  root.querySelectorAll('td, p, b, strong, span, a, .class-card, .risk-list > div').forEach(element => {
    const name = people.find(person => element.textContent.trim() === person) || people.find(person => element.classList.contains('class-card') && element.textContent.includes(person));
    if (!name || element.dataset.profileLink) return;
    element.dataset.profileLink = name;
    element.tabIndex = element.tabIndex < 0 ? 0 : element.tabIndex;
    element.setAttribute('role', 'link');
    element.setAttribute('aria-label', `Abrir perfil de ${name}`);
    element.style.cursor = 'pointer';
    element.style.color = '#1558b0';
  });
}

attachProfiles();
new MutationObserver(mutations => mutations.forEach(mutation => mutation.addedNodes.forEach(node => {
  if (node.nodeType === 1) attachProfiles(node);
}))).observe(document.body, { childList: true, subtree: true });

document.addEventListener('click', event => {
  if (event.target.closest('button, input, select, textarea, label')) return;
  const name = event.target.closest('[data-profile-link]')?.dataset.profileLink || studentNameIn(event.target);
  if (!name) return;
  event.preventDefault();
  profile(name);
}, true);

document.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const name = event.target.closest?.('[data-profile-link]')?.dataset.profileLink;
  if (!name) return;
  event.preventDefault();
  profile(name);
});

function frequencyOf(row) {
  return Number((row.cells[3]?.textContent || '0').replace(/[^0-9]/g, ''));
}

function showStudentList(mode) {
  openScreen('students');
  const table = document.querySelector('#students tbody');
  const rows = [...table.querySelectorAll('tr')].sort((a, b) => frequencyOf(b) - frequencyOf(a));
  rows.forEach(row => {
    const frequency = frequencyOf(row);
    const status = row.cells[4]?.textContent.trim() || '';
    const visible = mode === 'active' || (mode === 'attention' && status !== 'Em dia') || (mode === 'critical' && frequency < 75);
    row.hidden = !visible;
    table.append(row);
  });
  let summary = document.getElementById('student-list-summary');
  if (!summary) {
    summary = document.createElement('p');
    summary.id = 'student-list-summary';
    summary.style.cssText = 'margin:-8px 0 14px;color:#526d8c;font-size:14px;font-weight:600';
    document.querySelector('#students .filter').after(summary);
  }
  summary.textContent = mode === 'active' ? 'Todos os alunos ativos, ordenados por maior frequência.' : mode === 'attention' ? 'Alunos marcados com atenção pedagógica.' : 'Alunos com frequência crítica (abaixo de 75%).';
}

document.querySelectorAll('#dashboard .metrics article').forEach(card => {
  const label = card.querySelector('small')?.textContent.trim();
  const mode = label === 'ALUNOS ATIVOS' ? 'active' : label === 'ATENÇÃO PEDAGÓGICA' ? 'attention' : label === 'FREQUÊNCIA CRÍTICA' ? 'critical' : null;
  if (!mode) return;
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Ver ${label.toLowerCase()}`);
  card.style.cursor = 'pointer';
  card.addEventListener('click', () => showStudentList(mode));
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showStudentList(mode); }
  });
});

const header = document.querySelector('header');
const titleArea = header.querySelector('div:first-child');
titleArea.insertAdjacentHTML('afterbegin', '<div class="history-controls"><button id="go-back" aria-label="Voltar">‹</button><button id="go-forward" aria-label="Avançar">›</button></div>');
const style = document.createElement('style');
style.textContent = 'header>div:first-child{position:relative}.history-controls{position:absolute;left:156px;top:-2px;display:flex;gap:7px;margin:0;z-index:2}.history-controls button{width:30px;height:28px;border:1px solid #d7e2ef;background:#fff;border-radius:6px;color:#1558b0;font-size:24px;line-height:18px;cursor:pointer}.history-controls button:disabled{opacity:.35;cursor:not-allowed}@media(max-width:760px){.history-controls{left:148px;top:-3px}}';
document.head.append(style);

const screenOpenOriginal = openScreen;
const visited = ['dashboard'];
let position = 0;
openScreen = id => {
  screenOpenOriginal(id);
  if (visited[position] === id) return;
  visited.splice(position + 1);
  visited.push(id);
  position = visited.length - 1;
  syncNavigation();
};

function syncNavigation() {
  document.getElementById('go-back').disabled = position === 0;
  document.getElementById('go-forward').disabled = position === visited.length - 1;
}

document.getElementById('go-back').onclick = () => {
  if (!position) return;
  position -= 1;
  screenOpenOriginal(visited[position]);
  syncNavigation();
};
document.getElementById('go-forward').onclick = () => {
  if (position === visited.length - 1) return;
  position += 1;
  screenOpenOriginal(visited[position]);
  syncNavigation();
};
syncNavigation();
