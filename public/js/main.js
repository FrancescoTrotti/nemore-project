(() => {
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero');
  const menu = document.querySelector('.mobile-menu');
  const toggle = document.querySelector('.menu-toggle');
  const navLinks = [...document.querySelectorAll('.nav a')];
  const interior = document.body.dataset.page === 'interior' || !hero;
  // The header changes color after the hero passes behind it; subpages use the light header from the start.
  function updateHeader(){
    const heroPassed = interior || (hero && hero.getBoundingClientRect().bottom <= (header?.offsetHeight || 80)+8);
    header?.classList.toggle('scrolled', Boolean(heroPassed));
  }
  window.addEventListener('scroll', updateHeader, {passive:true});
  window.addEventListener('resize', updateHeader, {passive:true});
  updateHeader();
  function closeMenu(){
    menu?.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded','false');
    toggle?.setAttribute('aria-label','Open navigation');
    document.body.classList.remove('menu-open');
  }
  toggle?.addEventListener('click',()=>{
    const open=toggle.getAttribute('aria-expanded')!=='true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    menu?.classList.toggle('is-open',open);
    document.body.classList.toggle('menu-open',open);
  });
  menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  if(!interior && 'IntersectionObserver' in window){
    const sections=[...document.querySelectorAll('main section[id]')];
    const observer=new IntersectionObserver(items=>{
      for(const item of items) if(item.isIntersecting){
        navLinks.forEach(l=>l.classList.toggle('active', l.getAttribute('href')==='#'+item.target.id));
      }
    }, {rootMargin:'-25% 0px -65% 0px'});
    sections.forEach(s=>observer.observe(s));
  }
})();
