import { chapters, legacySections } from './pages.js';
import { entries as dialogueEntries } from './dialogues/moments.js';
import { balanceGalleryText, loadGalleryFont } from './font/gallery-font.js';

const dialoguePages = new Set(dialogueEntries.map(entry => entry.id));
const pages = chapters.flatMap(chapter => chapter.pages.map(([id, title, passage]) => ({
  id, title, passage, chapter: chapter.name,
})));
const get = id => document.getElementById(id);
const nav = get('page-list');
const select = get('page-select');
const stage = document.querySelector('.stage');
const modes = [...document.querySelectorAll('[data-font]')];
const links = new Map();
const lightbox = get('lightbox');
let current;
let font;
let fontsReady = false;

function urlFor(id, face) {
  const url = new URL(location.href);
  url.searchParams.delete('dev');
  url.searchParams.delete('section');
  url.searchParams.set('page', id);
  if (face === 'original') url.searchParams.set('font', 'original');
  else url.searchParams.delete('font');
  return url;
}

function showPage() {
  const query = new URLSearchParams(location.search);
  const id = query.get('page') ?? legacySections[query.get('section')];
  current = pages.find(page => page.id === id) ?? pages[0];
  document.querySelector('.design-link').href = dialoguePages.has(current.id)
    ? './dialogues/?line=' + encodeURIComponent(current.id)
    : './dialogues/';
  font = query.get('font') === 'original' ? 'original' : 'chu';
  document.body.dataset.font = font;

  for (const [id, link] of links) {
    link.href = urlFor(id, font);
    if (id === current.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const selected = links.get(current.id);
  const navBox = nav.getBoundingClientRect();
  const rowBox = selected.getBoundingClientRect();
  if (rowBox.top < navBox.top || rowBox.bottom > navBox.bottom) {
    nav.scrollTop += rowBox.top - navBox.top - nav.clientHeight / 2 + rowBox.height / 2;
  }

  select.value = current.id;
  modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.font === font)));
  get('chapter').textContent = current.chapter;
  get('page-title').textContent = current.title;
  get('passage').textContent = current.passage;
  if (font === 'chu' && fontsReady) balanceGalleryText(get('passage'));
  document.title = current.title + ' · 雁門褚體試樣';
  const index = pages.indexOf(current);
  get('position').textContent = (index + 1) + ' / ' + pages.length;
  get('prev').disabled = index === 0;
  get('next').disabled = index === pages.length - 1;
  showStill();
}

function showStill() {
  const url = new URL('./stills/' + current.id + '-' + font + '.webp', import.meta.url);
  const image = new Image(1280, 720);
  image.id = 'still';
  image.alt = current.title + '，' + (font === 'chu' ? '褚體試樣' : '遊戲原字體') + '。' + current.passage;
  stage.removeAttribute('data-loaded');
  stage.setAttribute('aria-busy', 'true');
  get('enlarge').disabled = true;
  get('image-error').hidden = true;
  get('still').replaceWith(image);
  image.onload = () => {
    if (!image.isConnected) return;
    stage.dataset.loaded = 'true';
    stage.setAttribute('aria-busy', 'false');
    get('enlarge').disabled = false;
  };
  image.onerror = () => {
    if (!image.isConnected) return;
    stage.setAttribute('aria-busy', 'false');
    get('image-error').hidden = false;
  };
  image.src = url.href;
}

function navigate(id, face = font) {
  if (id === current.id && face === font) return;
  history.pushState(null, '', urlFor(id, face));
  showPage();
}

function turn(delta) {
  const other = pages[pages.indexOf(current) + delta];
  if (other) navigate(other.id);
}

for (const chapter of chapters) {
  const heading = document.createElement('h3');
  heading.textContent = chapter.name;
  nav.append(heading);
  const group = document.createElement('optgroup');
  group.label = chapter.name;
  for (const [id, title] of chapter.pages) {
    const link = document.createElement('a');
    link.className = 'page-link';
    link.textContent = title;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(id);
    });
    nav.append(link);
    links.set(id, link);
    group.append(new Option(title, id));
  }
  select.append(group);
}

select.addEventListener('change', () => navigate(select.value));
modes.forEach(button => button.addEventListener('click', () => navigate(current.id, button.dataset.font)));
get('prev').addEventListener('click', () => turn(-1));
get('next').addEventListener('click', () => turn(1));
get('retry').addEventListener('click', showStill);
function enlarge() {
  if (get('enlarge').disabled) return;
  const image = get('still');
  get('large-image').src = image.src;
  get('large-image').alt = image.alt;
  get('large-title').textContent = current.title + ' · ' + (font === 'chu' ? '褚體試樣' : '原字體');
  lightbox.showModal();
  const magnifier = lightbox.querySelector('.magnifier');
  magnifier.scrollLeft = (magnifier.scrollWidth - magnifier.clientWidth) / 2;
  magnifier.scrollTop = (magnifier.scrollHeight - magnifier.clientHeight) / 2;
}
get('enlarge').addEventListener('click', enlarge);
stage.addEventListener('click', event => { if (event.target.id === 'still') enlarge(); });
get('close').addEventListener('click', () => lightbox.close());
window.addEventListener('popstate', () => {
  if (lightbox.open) lightbox.close();
  showPage();
});
document.addEventListener('keydown', event => {
  if (lightbox.open || event.target.closest('select, input, textarea') ||
    event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    turn(event.key === 'ArrowRight' ? 1 : -1);
  }
});

showPage();
loadGalleryFont().then(() => {
  fontsReady = true;
  if (font === 'chu') balanceGalleryText(get('passage'));
}).catch(error => console.error(error));
