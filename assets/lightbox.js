// Screenshot pop-up: click a screenshot to view it large on the page.
// Click the image again or outside it (or press Esc) to close; < > or the arrow keys move between screenshots.
(function () {
  const links = Array.from(document.querySelectorAll('.gallery a'));
  if (!links.length) return;
  const en = document.documentElement.lang === 'en';
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.innerHTML =
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button type="button" class="lb-prev" aria-label="' + (en ? 'Previous' : '前の画像') + '">&lsaquo;</button>' +
    '<button type="button" class="lb-next" aria-label="' + (en ? 'Next' : '次の画像') + '">&rsaquo;</button>' +
    '<span class="lb-count" aria-live="polite"></span>';
  document.body.appendChild(box);
  const img = box.querySelector('img'), cap = box.querySelector('figcaption'), count = box.querySelector('.lb-count');
  let index = 0;

  function show(i) {
    index = (i + links.length) % links.length;
    const a = links[index], thumb = a.querySelector('img');
    img.src = a.href;
    img.alt = thumb ? thumb.alt : '';
    const fc = a.closest('figure') && a.closest('figure').querySelector('figcaption');
    cap.textContent = fc ? fc.textContent : '';
    count.textContent = (index + 1) + ' / ' + links.length;
    // Load the neighbours ahead so < > feels instant
    [index - 1, index + 1].forEach((j) => { new Image().src = links[(j + links.length) % links.length].href; });
  }
  function close() { box.close(); }

  links.forEach((a, i) => a.addEventListener('click', (e) => {
    e.preventDefault();
    show(i);
    box.showModal();
  }));
  box.querySelector('.lb-prev').addEventListener('click', (e) => { e.stopPropagation(); show(index - 1); });
  box.querySelector('.lb-next').addEventListener('click', (e) => { e.stopPropagation(); show(index + 1); });
  // Anything except the arrows closes: the image itself, its caption, or the dark area around it
  box.addEventListener('click', (e) => { if (!e.target.closest('button')) close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });
  // Swipe on touch screens
  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) { show(index + (dx < 0 ? 1 : -1)); }
  });
  box.addEventListener('close', () => { img.removeAttribute('src'); const a = links[index]; if (a) a.focus(); });
})();
