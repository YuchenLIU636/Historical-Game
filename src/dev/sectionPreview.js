export function mountSectionPreviewMenu(sections, selectedSectionId) {
  if (!Array.isArray(sections) || sections.length === 0) return;

  const toolbar = document.createElement('div');
  toolbar.id = 'dev-section-preview';
  toolbar.setAttribute('aria-label', '開發者劇情分段預覽');
  toolbar.style.cssText = [
    'position:fixed',
    'top:10px',
    'left:10px',
    'z-index:10000',
    'display:flex',
    'align-items:center',
    'gap:8px',
    'padding:8px 10px',
    'border:1px solid rgba(218,190,137,.75)',
    'border-radius:6px',
    'background:rgba(20,18,16,.88)',
    'color:#f3e8cf',
    'font:13px/1.2 system-ui,sans-serif',
    'box-shadow:0 2px 10px rgba(0,0,0,.3)',
  ].join(';');

  const label = document.createElement('label');
  label.textContent = '開發預覽';
  label.htmlFor = 'dev-section-select';

  const select = document.createElement('select');
  select.id = 'dev-section-select';
  select.style.cssText = 'max-width:180px;padding:4px 6px;border-radius:4px;font:inherit;color:#211b13;background:#f3e8cf';
  const chapters = new Map();
  sections.forEach((section) => {
    const chapter = section.chapter ?? '1.1·雁門之圍';
    if (!chapters.has(chapter)) {
      const group = document.createElement('optgroup');
      group.label = chapter;
      select.append(group);
      chapters.set(chapter, group);
    }
    const option = document.createElement('option');
    option.value = section.id;
    option.textContent = section.group ? `${section.group} · ${section.label}` : section.label;
    option.selected = section.id === selectedSectionId;
    chapters.get(chapter).append(option);
  });

  const enterButton = document.createElement('button');
  enterButton.type = 'button';
  enterButton.textContent = '進入段落';
  enterButton.style.cssText = 'padding:5px 8px;border:1px solid #dabe89;border-radius:4px;color:#f3e8cf;background:#513823;cursor:pointer;font:inherit';
  enterButton.addEventListener('click', () => {
    const url = new URL(window.location.href);
    url.searchParams.set('dev', '1');
    url.searchParams.set('section', select.value);
    window.location.assign(url.toString());
  });

  toolbar.append(label, select, enterButton);
  document.body.append(toolbar);
}
