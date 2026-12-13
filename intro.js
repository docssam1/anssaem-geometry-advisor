/* 인트로 진행. 화면을 누르거나 Esc·Enter 를 누르면 바로 책장이 열린다. */
(() => {
  'use strict';
  const intro = document.getElementById('brand-intro');
  if (!intro) return;
  let delay = 0.9;
  intro.querySelectorAll('.bi-title [data-say]').forEach(part => {
    for (const ch of part.dataset.say) {
      const span = document.createElement('span');
      span.textContent = ch;
      span.style.animationDelay = (delay += 0.055).toFixed(2) + 's';
      part.append(span);
    }
  });
  /* 그라데이션 글자는 조각내면 칠이 사라지므로 통째로 올린다 */
  const last = intro.querySelector('.bi-title em');
  if (last) { last.innerHTML = '<span style="animation-delay:' + (delay + 0.1).toFixed(2) + 's;background:inherit;-webkit-background-clip:text;background-clip:text">' + last.textContent + '</span>'; }
  intro.querySelectorAll('.bi-book i').forEach(slot => { slot.innerHTML = window.geoMascot?.(+slot.dataset.mascot) || ''; });

  let done = false;
  const open = () => {
    if (done) return;
    done = true;
    document.removeEventListener('keydown', onKey);
    intro.classList.add('open');
    setTimeout(() => intro.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1150);
  };
  const onKey = event => { if (['Escape', 'Enter', ' '].includes(event.key)) { event.preventDefault(); open(); } };
  intro.addEventListener('click', open);
  document.addEventListener('keydown', onKey);
  setTimeout(open, matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 3900);
})();
