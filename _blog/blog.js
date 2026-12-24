(() => {
  const $ = s => document.querySelector(s);
  $('#yr').textContent = new Date().getFullYear();

  // header border once scrolled
  const hdr = $('header');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // theme: same rules as the homepage (device setting, then the visitor's stored choice)
  // (The script in <head> sets the starting theme before the page paints.)
  const root = document.documentElement, tBtn = $('#theme');
  const paint = () => {
    const dark = root.dataset.theme === 'dark';
    tBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    $('meta[name=theme-color]').content = dark ? '#13150e' : '#f6f3ec';
  };
  const setTheme = dark => {
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    paint();
    root.dispatchEvent(new Event('ct-themechange')); // e.g. the booking calendar follows
  };
  const stored = () => { try { return localStorage.getItem('ct-theme'); } catch (e) { return null; } };
  tBtn.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    try { localStorage.setItem('ct-theme', dark ? 'dark' : 'light'); } catch (e) {}
    setTheme(dark);
  });
  // Without a stored choice, follow the device setting as it changes.
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  if (mq) {
    const follow = e => { const s = stored(); if (s !== 'dark' && s !== 'light') setTheme(e.matches); };
    if (mq.addEventListener) mq.addEventListener('change', follow); else if (mq.addListener) mq.addListener(follow);
  }
  // A choice made in another tab applies here too (and clearing it goes back to the device).
  window.addEventListener('storage', e => {
    if (e.key !== 'ct-theme' && e.key !== null) return;
    const s = stored(), dark = s === 'dark' || (s !== 'light' && !!mq && mq.matches);
    if (dark !== (root.dataset.theme === 'dark')) setTheme(dark);
  });
  paint();

  // mobile menu
  const burger = $('#burger'), panel = $('#mpanel');
  const setMenu = open => {
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    burger.querySelector('.b1').setAttribute('d', open ? 'M6 6l12 12' : 'M4 8h16');
    burger.querySelector('.b2').setAttribute('d', open ? 'M6 18L18 6' : 'M4 16h16');
  };
  burger.addEventListener('click', () => setMenu(!panel.classList.contains('open')));
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // contact links and social, as on the homepage
  const CONTACT = { whatsapp: "919425903134", email: "hello@cracktech.app" };
  const waLink = text => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
  const mailLink = subject => `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`;
  const waFooter = $('[data-contact="whatsapp"]'), mailFooter = $('[data-contact="email"]');
  waFooter.hidden = false; waFooter.querySelector('a').href = waLink("Hi Crack Tech, I have a question about mentorship.");
  const fab = $('#wa-fab'); fab.href = waLink("Hi Crack Tech, I'd like to know more about interview mentorship."); fab.hidden = false;
  mailFooter.hidden = false; const m = mailFooter.querySelector('a'); m.href = mailLink('Crack Tech enquiry'); m.textContent = CONTACT.email;
  const mf = $('#mail-fab'); mf.href = mailLink('Crack Tech enquiry'); mf.hidden = false;
  const SOCIAL = { linkedin: "https://www.linkedin.com/company/crack-tech-app", youtube: "https://www.youtube.com/@cracktechapp", instagram: "https://www.instagram.com/cracktech.app/", medium: "https://medium.com/@cracktech.app" };
  document.querySelectorAll('[data-social]').forEach(a => {
    const url = SOCIAL[a.dataset.social];
    if (url) { a.href = url; a.hidden = false; $('#social').hidden = false; }
  });

  // category filter on the blog list
  const filters = [...document.querySelectorAll('.filter')];
  const cards = [...document.querySelectorAll('.post-card')];
  filters.forEach(f => f.addEventListener('click', () => {
    filters.forEach(x => x.setAttribute('aria-pressed', x === f));
    cards.forEach(c => { c.hidden = f.dataset.filter !== 'all' && c.dataset.category !== f.dataset.filter; });
  }));
})();
