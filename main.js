(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 930px)');
  const header = $('.header');
  const menu = $('.menu');
  const navigation = $$('#navigation a');
  const hero = $('.hero');
  const scenes = $$('.scene');

  function setMenu(open) {
    header.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) navigation[0].focus({preventScroll: true});
  }

  menu.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
  header.addEventListener('click', e => {
    if (e.target.closest('a, [data-brief]')) setMenu(false);
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
  });
  mobile.addEventListener('change', () => setMenu(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('expanded')) {
      setMenu(false);
      menu.focus();
    }
  });
  const sections = navigation.map(link => $(link.hash));
  let frame = 0;
  function updateHeader() {
    header.classList.toggle('is-scrolled', scrollY > 38);
    sections.forEach((section, i) => {
      const { top, bottom } = section.getBoundingClientRect();
      if (top <= 130 && bottom > 130) navigation[i].setAttribute('aria-current','location');
      else navigation[i].removeAttribute('aria-current');
    });
    frame = 0;
  }
  function scheduleHeader() {
    if (!frame) frame = requestAnimationFrame(updateHeader);
  }
  addEventListener('scroll', scheduleHeader, {passive: true});
  addEventListener('resize', scheduleHeader);
  updateHeader();
  $('#year').textContent = new Date().getFullYear();

  if ('IntersectionObserver' in window && !reduced.matches) {
    const reveals = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (isIntersecting) {
          target.classList.remove('waiting');
          reveals.unobserve(target);
        }
      }
    }, {rootMargin: '0px 0px 0px 0px', threshold: 0.025});
    $$('.reveal').forEach(element => {
      if (element.getBoundingClientRect().top > innerHeight - 16) {
        element.classList.add('waiting');
        reveals.observe(element);
      }
    });
  }

  // Slides change only on request. Keep the hero readable while the artwork crossfades.
  const lines = $$('h1 > span');
  const explore = $('#explore');
  const slides = [
    { label: $('#chapter').textContent, title: lines.map(el => el.firstChild.nodeValue),
      summary: $('.summary').textContent, action: explore.textContent, target: explore.hash },
    { label: 'AI & automation', title: ['Less admin,', 'more time'],
      summary: 'We turn emails, documents and scattered data into clear next steps your team can review.',
      action: 'Try the demos', target: '#products' },
    { label: 'Product engineering', title: ['From idea', 'to first user'],
      summary: 'Work with one team to prototype, build and launch your next web, mobile or SaaS product.',
      action: 'Our process', target: '#process' }
  ];
  let current = 0;
  function particles() {
    if (reduced.matches) return;
    const sparks = document.createDocumentFragment();
    for (let i = 0; i < 35; i++) {
      const dot = document.createElement('i');
      dot.style.cssText = '--x:' + (38 + Math.random()*62) + '%;--y:' + (18 + Math.random()*60)
        + '%;--size:' + (1 + Math.random()*1.25) + 'px;--delay:' + Math.random()*1.35 + 's';
      sparks.appendChild(dot);
    }
    $('.embers').replaceChildren(sparks);
  }
  particles();
  function changeSlide(delta) {
    current = (current + delta + slides.length) % slides.length;
    const slide = slides[current];
    scenes.forEach((image, i) => image.classList.toggle('current', i === current));
    $('#chapter').textContent = slide.label;
    lines.forEach((element, i) => { element.firstChild.nodeValue = slide.title[i]; });
    $('.summary').textContent = slide.summary;
    explore.href = slide.target;
    explore.textContent = slide.action;
    $('#slide-number').textContent = String(current + 1).padStart(2, '0');
    $('.track i').style.width = ((current + 1) / slides.length * 100) + '%';
    if (!reduced.matches) {
      [$('#chapter'), ...lines, $('.summary'), explore].forEach((el, i) => {
        el.getAnimations().forEach(animation => animation.cancel());
        el.animate([{opacity: 0, transform:'translateY(16px)'},{opacity: 1,transform:'translateY(0)'}],
          {duration: 500, delay: i * 45, easing: 'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
      });
      particles();
    }
  }
  $('.prev').onclick = () => changeSlide(-1);
  $('.next').onclick = () => changeSlide(1);
  hero.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      changeSlide(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let touch;
  hero.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  hero.addEventListener('touchend', e => {
    if (!touch || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > 1.8 * Math.abs(dy)) changeSlide(dx > 0 ? -1 : 1);
  },{passive:true});
  const art = $('.landscapes');
  hero.addEventListener('pointermove', e => {
    if (reduced.matches || mobile.matches || e.pointerType !== 'mouse') return;
    art.style.setProperty('--dx', (e.clientX / innerWidth - .5) * -13 + 'px');
    art.style.setProperty('--dy', (e.clientY / innerHeight - .5) * -9 + 'px');
  });
  hero.addEventListener('pointerleave', () => {
    art.style.removeProperty('--dx');
    art.style.removeProperty('--dy');
  });

  // A family of parametric folded curves responds to service selection.
  const ribbon = $('#ribbon');
  function drawFold(index) {
    const group = document.createDocumentFragment();
    const count = 35;
    for (let n = 0; n < count; n++) {
      const t = n / (count - 1);
      const line = document.createElementNS('http://www.w3.org/2000/svg','path');
      const points = [];
      for (let step = 0; step <= 170; step++) {
        const u = step * Math.PI / 85;
        const offset = t * 1.32;
        const a = u + .21 * Math.sin(3*u + offset);
        const r = 98 + 39*Math.cos((index === 1 ? 4 : 3)*a + offset*2);
        let x, y;
        if (index === 0) {
          x = 143 * Math.cos(u) + 17 * Math.cos(2*u + offset*2);
          y = 78 * Math.sin(2*u + offset) - x * .25;
        } else if (index === 2) {
          x = 116 * Math.cos(u) + 52 * Math.sin(offset*3);
          y = 92 * Math.sin(u + .55 * Math.cos(offset*4)) + 19*Math.sin(offset*3);
        } else {
          x = r * Math.cos(a) * 1.1;
          y = r * Math.sin(a) * .84;
        }
        points.push(x.toFixed(1) + ',' + y.toFixed(1));
      }
      line.setAttribute('d', 'M' + points.join('L') + 'Z');
      line.setAttribute('pathLength', '1');
      group.appendChild(line);
    }
    ribbon.replaceChildren(group);
    if (!reduced.matches) [...ribbon.children].forEach((line, i) => {
      line.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],
        {duration:820, delay:i*10, fill:'backwards', easing:'ease-out'});
    });
  }
  const services = $$('.service-list details');
  services.forEach((element, i) => element.addEventListener('toggle', () => {
    if (element.open) drawFold(i);
  }));
  drawFold(0);

  // Native dialogs provide focus containment and Escape to close.
  $$('dialog').forEach(dialog => {
    $('.close', dialog).onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });
  });
  $('[data-privacy]').onclick = () => $('#privacy').showModal();
  const brief = $('#brief');
  const form = $('#project-form');
  const preview = $('#prepared');
  const output = $('textarea',preview);
  const field = form.elements.description;
  const inbox = (window.CIRROFOLD?.publicEmail || '').trim();
  const hasMailbox = /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(inbox);
  const copyStatus = $('#copy-status');
  const emailDraft = $('#email-draft');
  if (hasMailbox) {
    const email = $('[data-inbox]');
    email.href = 'mailto:' + inbox;
    email.textContent = inbox;
    email.hidden = false;
    $('#handling').textContent = 'Preview your brief before sending it to ' + inbox + ' with your email app.';
    $('#sharing').textContent = 'Open your email app and send the draft, or share your brief with ' + inbox + '.';
  }
  function editForm() {
    form.hidden = false;
    preview.hidden = true;
    $('#brief-title').firstChild.nodeValue = 'Let’s talk';
    copyStatus.textContent = '';
    brief.scrollTop = 0;
  }
  $$('[data-brief]').forEach(button => {
    button.addEventListener('click', () => {
      editForm();
      if (button.dataset.brief) form.elements.service.value = button.dataset.brief;
      brief.showModal();
    });
  });
  field.addEventListener('input', () => field.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!field.value.trim()) {
      field.setCustomValidity('Please describe the project.');
      field.reportValidity();
      return;
    }
    const {name,email,service,description} = Object.fromEntries(new FormData(form));
    const subject = 'Cirrofold project enquiry — ' + service;
    output.value = [subject, '', description.trim(), '', name.trim(), email.trim()].join('\n');
    $('#save-brief').href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(output.value);
    if (hasMailbox) {
      emailDraft.href = 'mailto:' + inbox + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(output.value);
      emailDraft.hidden = false;
    }
    form.hidden = true;
    preview.hidden = false;
    $('#brief-title').firstChild.nodeValue = 'Your brief';
    brief.scrollTop = 0;
    output.focus({preventScroll:true});
  });
  $('#edit-brief').onclick = () => { editForm(); field.focus(); };
  $('#reset-brief').onclick = () => {
    form.reset();
    output.value = '';
    $('#save-brief').removeAttribute('href');
    emailDraft.removeAttribute('href');
    editForm();
    form.elements.name.focus();
  };
  $('#copy-brief').onclick = async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      copyStatus.textContent = 'Brief copied.';
    } catch {
      output.focus();
      output.select();
      copyStatus.textContent = 'Brief selected. Use Copy on your device.';
    }
  };

  // A seekable, silent 20-second motion reel. All scenes share one clock.
  const reel = $('#reel');
  const timeline = $('#reel input');
  const playPause = $('.transport button');
  const shots = $$('.shot');
  const sceneTimes = [0,2.7,6.1,11.3,16.4,20];
  const end = Number(timeline.max);
  let time = 0;
  let running = false;
  let raf = null;
  let lastTick = 0;
  const clamp = n => Math.max(0,Math.min(n,1));
  const smooth = n => 1 - (1 - clamp(n)) ** 3;
  function seek(seconds) {
    time = Math.max(0,Math.min(end,seconds));
    timeline.value = time;
    $('#elapsed').textContent = '0:' + Math.floor(time).toString().padStart(2,'0');
    shots.forEach((shot, i) => {
      const age = time - sceneTimes[i];
      const span = sceneTimes[i+1] - sceneTimes[i];
      const visible = age >= 0 && (age < span || i === shots.length-1);
      shot.style.opacity = visible ? 1 : 0;
      if (!visible || reduced.matches) return;
      const enter = smooth(age*1.7);
      [...shot.children].forEach((el,j) => {
        const progress = smooth((age - .09*j)*1.9);
        el.style.opacity = progress;
        el.style.transform = 'translateY(' + (1-progress)*30 + 'px) scale(' + (.93 + .07*enter + age/span*.04) + ')';
      });
      if (i === 2) $$('.reel-ui p',shot).forEach((row,j)=>{
        const progress = smooth((age-.35-.85*j)*2);
        row.style.opacity = progress;
        row.style.transform = 'translateY(' + (1-progress)*16 + 'px)';
      });
      if (i === 3) {
        const trail = $('.reel-map path',shot);
        trail.style.strokeDasharray = 350;
        trail.style.strokeDashoffset = 350*(1-clamp((age-.5)/2.3));
        $('.reel-map strong',shot).style.opacity = smooth(age-2.7);
      }
    });
  }
  function tick(now) {
    if (!running) return;
    seek(time + (now-lastTick)/1000);
    lastTick = now;
    if (time >= end) setRunning(false);
    else raf = requestAnimationFrame(tick);
  }
  function setRunning(state) {
    cancelAnimationFrame(raf);
    running = state;
    if (state) {
      if (time >= end) seek(0);
      lastTick = performance.now();
      raf = requestAnimationFrame(tick);
    }
    playPause.setAttribute('aria-label', state ? 'Pause showreel' : 'Play showreel');
    $('use',playPause).setAttribute('href',state ? '#pause' : '#play');
  }
  $('.play-reel').onclick = () => {
    reel.showModal();
    seek(0);
    setRunning(true);
  };
  playPause.onclick = () => setRunning(!running);
  reel.addEventListener('close', () => setRunning(false));
  timeline.addEventListener('input', () => { seek(Number(timeline.value)); lastTick = performance.now(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && reel.open) setRunning(false);
  });
})();
