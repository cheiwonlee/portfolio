const nav = document.querySelector('.nav');
const toggle = nav.querySelector('button');

function menu(open) {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
}

toggle.addEventListener('click', () => menu(!nav.classList.contains('is-open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    menu(false);
    toggle.focus();
  }
});

// Preserve the reader's disclosure choices after the print dialog closes.
let collapsed = [];
window.addEventListener('beforeprint', () => {
  collapsed = [...document.querySelectorAll('details:not(.study):not([open])')];
  collapsed.forEach(item => { item.open = true; });
});
window.addEventListener('afterprint', () => {
  collapsed.forEach(item => { item.open = false; });
});

// Load the existing case study only on demand, keeping its return links local.
document.querySelectorAll('.study').forEach(study => {
  const frame = study.querySelector('iframe');
  study.addEventListener('toggle', () => {
    if (!study.open || frame.hasAttribute('src') || window.matchMedia('print').matches) return;
    frame.addEventListener('load', () => {
      frame.contentDocument.querySelectorAll('a[href^="index.html"]').forEach(link => {
        link.textContent = '← 상세 닫기';
        link.href = '#';
        link.onclick = event => {
          event.preventDefault();
          study.open = false;
          study.querySelector('summary').focus();
        };
      });
    });
    frame.src = frame.dataset.src;
  });
});
