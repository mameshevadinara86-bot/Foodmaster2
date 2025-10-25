// Modern, vanilla JS — логику и анимации держим в одном модуле
(function(){
  'use strict';

  // Helpers
  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

  // Preloader
  window.addEventListener('load', ()=>{
    const pre = $('#preloader');
    if(pre){ pre.style.opacity = 0; setTimeout(()=>pre.remove(),450); }
    // trigger reveal checks in case some visible
    revealOnScroll();
  });

  // Burger menu animation (1)
  const burger = $('#burger');
  const nav = $('#nav');
  burger && burger.addEventListener('click', ()=>{
    const open = burger.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    // slide nav
    if(open){ nav.style.display='block'; setTimeout(()=>nav.classList.add('open'),10)} else { nav.classList.remove('open'); setTimeout(()=>nav.style.display='none',220)}
  });

  // Modal (2)
  const modal = $('#modal');
  document.querySelectorAll('[data-modal-open]').forEach(btn=>btn.addEventListener('click',()=>{ openModal(); }));
  document.querySelectorAll('[data-modal-close]').forEach(btn=>btn.addEventListener('click',()=>{ closeModal(); }));
  function openModal(){ if(!modal) return; modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
  function closeModal(){ if(!modal) return; modal.setAttribute('aria-hidden','true'); document.body.style.overflow='auto'; }

  // Tabs with fade (12)
  $$('.tab-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const tab = btn.dataset.tab;
      $$('.tab-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      $$('.tab-panel').forEach(p=>p.classList.remove('active'));
      const panel = $('#'+tab);
      if(panel){ panel.classList.add('active'); panel.classList.add('fade'); setTimeout(()=>panel.classList.remove('fade'),450) }
    })
  });

  // Accordion (4)
  $$('.acc-head').forEach(h=>{
    h.addEventListener('click', ()=>{
      const active = h.classList.toggle('active');
      // close others
      $$('.acc-head').forEach(other=>{ if(other!==h){ other.classList.remove('active'); other.nextElementSibling.style.maxHeight = null } });
      const body = h.nextElementSibling;
      if(active){ body.style.maxHeight = body.scrollHeight + 'px' } else { body.style.maxHeight = null }
    })
  });

  // Parallax (5)
  const parallax = document.querySelectorAll('.parallax');
  window.addEventListener('scroll', ()=>{
    const top = window.scrollY;
    parallax.forEach(el=>{ const speed = parseFloat(el.dataset.speed)||0.4; el.style.transform = `translateY(${top*speed}px)` });
    // shrink header
    const header = document.getElementById('site-header');
    if(window.scrollY>80) header.classList.add('shrink'); else header.classList.remove('shrink');
    // progress
    updateScrollProgress();
  }, {passive:true});

  // Counters (6)
  const counters = $$('.count');
  function animateCounters(){
    counters.forEach(c=>{
      if(c.dataset.animated) return;
      if(isElementInViewport(c, .6)){
        const target = +c.dataset.target;
        const duration = 1200; // ms
        const start = performance.now();
        c.dataset.animated = '1';
        requestAnimationFrame(function step(now){
          const t = Math.min(1, (now-start)/duration);
          c.textContent = Math.floor(t * target);
          if(t<1) requestAnimationFrame(step); else c.textContent = target;
        })
      }
    })
  }

  // Typewriter (7)
  const typeEl = document.querySelector('.typewriter');
  if(typeEl){
    const text = typeEl.textContent.trim(); typeEl.textContent='';
    let i=0; setTimeout(function type(){ if(i<=text.length){ typeEl.textContent = text.slice(0, i++); setTimeout(type, 36) } }, 350);
  }

  // Scroll reveal (3) + initial check
  const revealEls = $$('.reveal');
  function revealOnScroll(){ revealEls.forEach(el=>{ if(el.classList.contains('visible')) return; if(isElementInViewport(el, .8)){ el.classList.add('visible') } }); animateCounters() }
  window.addEventListener('scroll', revealOnScroll, {passive:true});

  // Progress bar by scroll (8)
  function updateScrollProgress(){
    const prog = $('#scroll-progress'); if(!prog) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h>0 ? (window.scrollY / h) * 100 : 0;
    prog.style.width = pct + '%';
  }

  // Tilt 3D (9)
  $$('.tilt').forEach(card=>{
    card.addEventListener('mousemove', e=>{
      const r = card.getBoundingClientRect();
      const cx = r.left + r.width/2; const cy = r.top + r.height/2;
      const dx = e.clientX - cx; const dy = e.clientY - cy; const rx = (dy / r.height) * -8; const ry = (dx / r.width) * 12;
      card.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener('mouseleave', ()=>{ card.style.transform = ''; });
  });

  // Ripple (11)
  document.addEventListener('click', e=>{
    const el = e.target.closest('.ripple');
    if(!el) return;
    const r = document.createElement('span'); r.className='ripple-effect';
    const rect = el.getBoundingClientRect(); const size = Math.max(rect.width, rect.height);
    r.style.width = r.style.height = size + 'px'; r.style.left = (e.clientX - rect.left - size/2) + 'px'; r.style.top = (e.clientY - rect.top - size/2) + 'px';
    el.appendChild(r);
    setTimeout(()=>r.remove(),620);
  });

  // Form validation shake (13)
  const form = $('#contact-form');
  if(form){
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const invalid = Array.from(form.elements).filter(f=>f.required && !f.value.trim());
      if(invalid.length){
        invalid.forEach(inp=>shake(inp));
        return;
      }
      // fake submit
      openModal();
    })
  }
  function shake(el){ el.classList.add('shake'); setTimeout(()=>el.classList.remove('shake'),600) }

  // Shake styles via JS-added class
  const style = document.createElement('style'); style.textContent = '.shake{animation:shake .5s}@keyframes shake{10%{transform:translateX(-6px)}30%{transform:translateX(6px)}50%{transform:translateX(-4px)}70%{transform:translateX(4px)}90%{transform:none}}'; document.head.appendChild(style);

  // Simple slider (15) — auto-switching
  // (demo) if you want to expand -> replace with proper Swiper etc.
  // Tabs autoplay as slider demo
  let tabIndex = 0; setInterval(()=>{
    const tabs = $$('.tab-btn'); if(!tabs.length) return; tabIndex = (tabIndex+1)%tabs.length; tabs[tabIndex].click();
  }, 7000);

  // Utility: is element in viewport
  function isElementInViewport(el, factor=0.7){ const r = el.getBoundingClientRect(); return (r.top + r.height*factor) <= window.innerHeight && (r.bottom - r.height*factor) >= 0 }

  // Reveal check immediately
  setTimeout(revealOnScroll, 260);

  // Small accessibility: close modal with ESC
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeModal(); });

})();
