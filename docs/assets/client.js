document.documentElement.classList.add('js');

const toggle = document.querySelector('[data-menu-toggle]');
const navigation = document.querySelector('[data-navigation]');
if (toggle && navigation) {
  const closeMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  };
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(expanded));
    navigation.classList.toggle('is-open', expanded);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });
  const desktop = window.matchMedia('(min-width: 981px)');
  desktop.addEventListener('change', (event) => { if (event.matches) closeMenu(); });
}

const search = document.querySelector('[data-search]');
const topic = document.querySelector('[data-topic]');
const entries = [...document.querySelectorAll('[data-entry]')];
const result = document.querySelector('[data-result-count]');
const empty = document.querySelector('[data-no-results]');
const normalize = (value) => value.normalize('NFKC').replaceAll('ي', 'ی').replaceAll('ك', 'ک').replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) - (digit <= '٩' ? 1632 : 1776))).replace(/[\u200c\u200e\u200f]/g, ' ').toLocaleLowerCase('fa').trim();
function filterEntries() {
  const query = normalize(search?.value || '');
  let visible = 0;
  for (const entry of entries) {
    const matchesText = normalize(entry.dataset.searchText || '').includes(query);
    const matchesTopic = !topic?.value || entry.dataset.topic === topic.value;
    entry.hidden = !(matchesText && matchesTopic);
    if (!entry.hidden) visible++;
  }
  if (result) result.textContent = `${visible.toLocaleString(document.documentElement.lang === 'fa' ? 'fa-IR' : 'en-US')} ${visible===1?result.dataset.countSingular:result.dataset.countLabel}`;
  if (empty) empty.hidden = visible !== 0;
}
if (search) {
  search.addEventListener('input', filterEntries);
  topic?.addEventListener('change', filterEntries);
  document.querySelector('[data-clear-search]')?.addEventListener('click', () => {
    search.value = '';
    if (topic) topic.value = '';
    filterEntries();
    search.focus();
  });
  filterEntries();
}
