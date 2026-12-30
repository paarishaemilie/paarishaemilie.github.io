// Article index: always open on larger screens, a drop-down bar on phones.
(() => {
  const box = document.querySelector('.toc details'), wide = matchMedia('(min-width:560px)');
  const fit = () => { box.open = wide.matches; };
  fit(); wide.addEventListener('change', fit);
  box.querySelector('summary').addEventListener('click', e => { if (wide.matches) e.preventDefault(); });
  const close = () => { if (!wide.matches) box.open = false; };
  box.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  document.addEventListener('click', e => { if (!box.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.open && !wide.matches) { close(); box.querySelector('summary').focus(); } });
  document.addEventListener('DOMContentLoaded', () => {
    const links = [...box.querySelectorAll('a')], heads = links.map(a => document.getElementById(a.hash.slice(1)));
    let wait = false;
    const mark = () => {
      wait = false;
      let now = -1;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) now = i; });
      links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  });
})();
