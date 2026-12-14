(() => {
  'use strict';
  const wedding = window.WEDDING;
  if (!wedding) return;
  const $ = (selector) => document.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const date = new Date(wedding.dateISO);
  const validDate = !Number.isNaN(date.getTime());
  const safeUrl = (value) => {
    try {
      const url = new URL(value, location.href);
      // HTTP(S) anywhere. A relative path also resolves when the invitation is
      // previewed by opening index.html directly (file://) — without this the
      // music URL was rejected there and no control or playback appeared.
      // Absolute file: URLs stay rejected.
      const isRelative = !/^[a-z][\w+.-]*:/i.test(value);
      return /^https?:$/.test(url.protocol) || (isRelative && url.protocol === 'file:') ? url.href : '';
    }
    catch { return ''; }
  };
  document.querySelectorAll('[data-field]').forEach((node) => {
    const value = wedding[node.dataset.field];
    if (typeof value === 'string') node.textContent = value;
  });
  document.title = `${wedding.groom} & ${wedding.bride} · A celebration of love`;
  const directionUrl = safeUrl(wedding.mapsUrl);
  if (directionUrl) $('#directions').href = directionUrl;
  else $('#directions').hidden = true;
  if (wedding.rsvpUrl && safeUrl(wedding.rsvpUrl)) {
    $('#rsvp-link').href = safeUrl(wedding.rsvpUrl);
    $('#rsvp-link').hidden = false;
    $('#rsvp-link').target = '_blank';
    $('#rsvp-link').rel = 'noopener noreferrer';
  }

  // Keep the calendar in the event's timezone, regardless of the guest's timezone.
  if (validDate) {
    const parts = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata',day:'numeric',month:'long',year:'numeric',weekday:'long'}).formatToParts(date);
    const values = Object.fromEntries(parts.map(({type,value}) => [type,value]));
    $('.hero-side-right .vertical-note').textContent = `${wedding.location.split(',').pop().trim()} · ${values.month} ${values.year}`;
    document.querySelectorAll('[data-date-part]').forEach(node => { node.textContent = values[node.dataset.datePart]; });
    $('#calendar-month').textContent = values.month;
    $('.header-date').innerHTML = `${values.day.padStart(2,'0')} <span>·</span> ${String(new Date(`${values.month} 1, 2000`).getMonth()+1).padStart(2,'0')} <span>·</span> ${values.year.slice(-2)} <svg aria-hidden="true"><use href="#heart"/></svg>`;
    const monthNumber = Number(new Intl.DateTimeFormat('en-US',{month:'numeric',timeZone:'Asia/Kolkata'}).format(date))-1;
    const year = Number(values.year);
    const days = new Date(Date.UTC(year,monthNumber+1,0)).getUTCDate();
    const offset = new Date(Date.UTC(year,monthNumber,1)).getUTCDay();
    const grid = $('#calendar-grid');
    grid.setAttribute('aria-label', `${values.month} ${year}, with our wedding on ${values.day} circled`);
    for (let i = 0; i < offset; i++) grid.append(document.createElement('span'));
    for (let i = 1; i <= days; i++) {
      const cell = document.createElement('span'); cell.textContent = i;
      if (i === Number(values.day)) cell.className = 'wedding-day';
      grid.append(cell);
    }
  }
  let countdownTimer;
  function tick() {
    if (!validDate) { $('#countdown').hidden = true; return; }
    const total = Math.max(0,Math.floor((date.getTime()-Date.now())/1000));
    const units = {days:Math.floor(total/86400),hours:Math.floor(total/3600)%24,minutes:Math.floor(total/60)%60,seconds:total%60};
    for (const [name,value] of Object.entries(units)) {
      const node = $(`[data-count="${name}"]`);
      const text = String(value).padStart(2,'0');
      if (node.textContent !== text) node.textContent = text;
    }
    if (!total) {
      $('#countdown-status').textContent = Date.now() < date.getTime()+86400000 ? 'Our wedding day is here!' : 'Our forever has begun.';
      clearInterval(countdownTimer);
    }
  }
  tick();
  if (validDate && date.getTime()>Date.now()) countdownTimer = setInterval(tick,1000);

  // A standard calendar file works without connecting to a calendar account.
  $('#save-date').addEventListener('click', () => {
    if (!validDate) return;
    const utc = (d) => d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
    const escape = (s) => String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Watercolor Love Story//Wedding//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:wedding-${date.getTime()}@watercolor-invitation`,`DTSTAMP:${utc(new Date())}`,`DTSTART:${utc(date)}`,`SUMMARY:${escape(`${wedding.groom} & ${wedding.bride} — Wedding`)}`,`LOCATION:${escape(`${wedding.venue}, ${wedding.location}`)}`,`DESCRIPTION:${escape(`We joyfully invite you to celebrate our wedding. ${wedding.time}.`)}`,'END:VEVENT','END:VCALENDAR'];
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
    const link = document.createElement('a'); link.href=url; link.download='our-wedding.ics'; document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),3000);
  });

  // No artwork or wedding details depend on animation initialization succeeding.
  $('.hero').setAttribute('data-ambient','');
  $('.calendar-scene').setAttribute('data-ambient','');
  // Observers arm only when the invitation opens (startMotion, called from
  // revealInvitation): arming them at page load let one-shot animations
  // (leaf-unfold, in-view reveals) play out unseen behind the opaque gate,
  // so phones whose intro took seconds showed a static site afterwards.
  let motionStarted=false;
  function startMotion() {
    if (motionStarted || !('IntersectionObserver' in window))return;
    motionStarted=true;
    const reveals = new IntersectionObserver((entries,observer) => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }, {threshold:.08});
    document.querySelectorAll('[data-reveal]').forEach(node => reveals.observe(node));
    const ambient = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('is-active',entry.isIntersecting);
        if (entry.isIntersecting) entry.target.classList.add('botanical-grown');
      }
    }, {threshold:0});
    document.querySelectorAll('[data-ambient]').forEach(node => ambient.observe(node));
    document.body.classList.add('motion-ready');
  }
  // No manual motion button. Decorative motion pauses only while the page
  // is hidden: many phones report reduced-motion from OS animator settings
  // (e.g. Android "Remove animations"), but the guest's explicit opening
  // tap is consent to play the intro and the site's animations, so those
  // run after opening regardless (see the scoped CSS media query).
  function updateMotion() {
    document.body.classList.toggle('motion-paused',document.hidden);
  }
  document.addEventListener('visibilitychange',()=>{
    updateMotion(); clearInterval(countdownTimer);
    if (!document.hidden) { tick(); if(validDate && date.getTime()>Date.now()) countdownTimer=setInterval(tick,1000); }
  });
  updateMotion();

  const photoDialog = $('#photo-dialog');
  $('#portrait-open').addEventListener('click',()=>{
    if (typeof photoDialog.showModal === 'function') photoDialog.showModal();
    else window.open('assets/couple.webp','_blank','noopener');
  });
  $('#close-photo').addEventListener('click',()=>photoDialog.close());
  photoDialog.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();photoDialog.close();}
  });
  photoDialog.addEventListener('click',(event)=>{if(event.target===photoDialog)photoDialog.close();});
  let celebrationCleanup;
  $('#celebrate').addEventListener('click',()=>{
    $('#celebration-status').textContent = 'With love, from Jeffrin and Sweetly.';
    const layer = $('#celebration-layer'); layer.replaceChildren(); clearTimeout(celebrationCleanup);
    const shades = ['#b8c2a8','#8e9b76','#c5b38e','#d9b5ab','#b8796c','#e5d6c4'];
    for(let i=0;i<25;i++) {
      const petal = document.createElement('i'); petal.className='celebration-particle';
      petal.style.setProperty('--particle-color',shades[i%shades.length]);
      petal.style.setProperty('--x',`${(Math.random()-.5)*Math.min(innerWidth,850)}px`);
      petal.style.setProperty('--y',`${-100-Math.random()*400}px`);
      petal.style.setProperty('--rotation',`${Math.random()*720-360}deg`);
      petal.style.setProperty('--delay',`${Math.random()*.15}s`); layer.append(petal);
    }
    celebrationCleanup=setTimeout(()=>layer.replaceChildren(),2300);
  });

  // The cover is enabled last, so a scripting failure can never trap a guest.
  const cover = $('#cover'); const video = $('#intro-video');
  const main = $('#main'); const header = $('.site-header'); const footer = $('footer');
  let opened=false,playing=false,safetyTimer,coverTimer,audio,musicControl,musicWanted=false;
  const retry=$('#retry-intro');
  const finalImage = $('.final-frame');
  if (finalImage.decode) finalImage.decode().catch(()=>{});
  function revealInvitation() {
    if(opened)return; opened=true;clearTimeout(safetyTimer);clearTimeout(coverTimer);retry.hidden=true;
    startMusic(); // No-op if already started on open; covers Escape and deep links.
    video.pause(); cover.classList.add('is-leaving');
    document.body.classList.remove('cover-visible'); document.body.classList.add('invitation-open');
    startMotion();
    main.inert=false;header.inert=false;footer.inert=false;
    $('#hero-title').focus({preventScroll:true});
    setTimeout(()=>{cover.hidden=true;},reduced.matches?0:600);
  }
  // The track is created and loading from page load (see the gate setup at
  // the bottom), so opening the invitation starts it instantly; playback
  // itself still waits for a guest gesture, as browsers block audible autoplay.
  function renderMusic() {
    if(!audio || !musicControl)return;
    const isPlaying=!audio.paused;
    musicControl.textContent=isPlaying?'❚❚ Pause music':'♪ Play music';
    musicControl.setAttribute('aria-pressed',String(isPlaying));
    musicControl.setAttribute('aria-label',isPlaying?'Pause background music':'Play background music');
  }
  function musicUnavailable() {
    if(!musicControl)return;
    musicControl.textContent='Music unavailable';musicControl.disabled=true;
  }
  function playMusic(onError) {
    if(!audio)return;
    const fail=onError||renderMusic;
    // Called synchronously inside a trusted tap handler: no await/timers first.
    try { const attempt=audio.play(); if(attempt && attempt.catch)attempt.catch(fail); }
    catch { fail(); }
  }
  function initMusic() {
    if (audio || !wedding.musicUrl || !safeUrl(wedding.musicUrl))return;
    audio = $('#music') || new Audio(); audio.loop=true; audio.preload='auto';
    const trackUrl=safeUrl(wedding.musicUrl);
    if(audio.dataset.src!==trackUrl){ audio.src=trackUrl; audio.dataset.src=trackUrl; }
    audio.load(); // begin fetching now, while the guest reads the opening gate
    musicControl=document.createElement('button');musicControl.className='music-toggle';musicControl.type='button';
    musicControl.addEventListener('click',()=>{
      if(audio.paused){ musicWanted=true; playMusic(musicUnavailable); }
      else { musicWanted=false; audio.pause(); }
    });
    audio.addEventListener('play',renderMusic);audio.addEventListener('pause',renderMusic);
    audio.addEventListener('canplay',()=>{ if(musicWanted && audio.paused)playMusic(); });
    audio.addEventListener('error',musicUnavailable);
    renderMusic();document.body.append(musicControl);
  }
  function startMusic() {
    initMusic();
    if(!audio)return;
    musicWanted=true;
    // Browsers only allow audible playback after a guest gesture (opening
    // the cover); a deep-link visit leaves the control paused for the guest.
    playMusic();
  }
  // Mobile-safe opening: start the music first, synchronously inside the
  // trusted tap (touchend is the gesture iOS WebKit honours; click covers
  // desktop and WebViews), then try the muted video. Neither blocks the
  // other, and an explicit tap plays the intro even with Reduce Motion on
  // (that preference now only affects decorative CSS/transitions).
  function showRetry(){
    if(opened)return;
    playing=false;retry.hidden=false;
  }
  function openInvitation(){
    if(playing||opened)return;
    playing=true;cover.classList.add('is-playing');retry.hidden=true;
    startMusic();
    video.muted=true;video.defaultMuted=true;
    // Seeking before any data is loaded can abort play() on iOS/WebKit;
    // only rewind once the video actually has data.
    if(video.readyState>0)video.currentTime=0;
    let attempt;
    try { attempt=video.play(); }
    catch {
      // Do not skip straight into the site: offer replay first (some
      // Android/WebView players throw here), with the timed fallback below.
      showRetry();
      setTimeout(()=>{ if(!opened && video.currentTime<0.05)revealInvitation(); },10000);
      return;
    }
    if(attempt && attempt.catch)attempt.catch(()=>{
      if(opened)return;
      showRetry();
      setTimeout(()=>{ if(!opened && video.currentTime<0.05)revealInvitation(); },10000);
    });
    // Silent-stall detection: some iOS/WebView players resolve play() yet
    // never start (still paused at 0). Surface the replay path instead of
    // leaving the gate stuck on the poster.
    setTimeout(()=>{
      if(playing && !opened && video.paused && video.currentTime<0.05)showRetry();
    },2500);
    // Unconditional failsafe: the gate can never trap a guest, even if the
    // video stalls mid-play. A normal 2.9s intro ends long before this.
    clearTimeout(safetyTimer);
    safetyTimer=setTimeout(revealInvitation,12000);
  }
  video.addEventListener('pause',()=>{
    if(playing && !opened && !video.ended && video.currentTime<video.duration)showRetry();
  });
  ['touchend','click'].forEach(type=>{
    $('#open-invitation').addEventListener(type,openInvitation,{passive:true});
    retry.addEventListener(type,openInvitation,{passive:true});
  });
  // Recovery layers: retry rejected audio on the next tap anywhere (the
  // music toggle handles its own taps), on canplay (in initMusic), and
  // resume both elements after an app switch.
  function retryMusicFromGesture(event){
    if(event.target.closest?.('.music-toggle'))return;
    if(musicWanted && audio && audio.paused && (playing||opened))playMusic();
  }
  document.addEventListener('touchend',retryMusicFromGesture,true);
  document.addEventListener('click',retryMusicFromGesture,true);
  function resumeMedia(){
    if(musicWanted && audio && audio.paused)playMusic();
    if(playing && !opened && video.paused && retry.hidden){
      try { const attempt=video.play(); if(attempt&&attempt.catch)attempt.catch(showRetry); }
      catch { showRetry(); }
    }
  }
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden)resumeMedia(); });
  window.addEventListener('pageshow',resumeMedia);
  // Guard 'ended': an unloaded/failed video can fire it at duration 0 on
  // some Android players, which used to skip straight into the site.
  video.addEventListener('ended',()=>{ if(video.duration>0)revealInvitation(); });
  video.addEventListener('error',()=>{
    if(!playing||opened)return;
    showRetry();
    setTimeout(()=>{ if(!opened && video.currentTime<0.05)revealInvitation(); },10000);
  });
  // Maintain a usable keyboard boundary among the cover actions currently
  // visible (the open button, plus the replay button if it was shown).
  cover.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();revealInvitation();}
    if(event.key==='Tab'){
      event.preventDefault();
      const controls=retry.hidden?[$('#open-invitation')]:[$('#open-invitation'),retry];
      const index=Math.max(0,controls.indexOf(document.activeElement));
      controls[(index+(event.shiftKey?-1:1)+controls.length)%controls.length].focus();
    }
  });
  // Refreshing always restarts at the opening gate, at the top of the page:
  // the URL may still carry a section hash from in-page links, and the browser
  // would otherwise restore the previous scroll position behind the gate.
  // Only a first arrival on a section deep link bypasses the gate.
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  const navEntry=performance.getEntriesByType?.('navigation')?.[0];
  const isRefresh=navEntry?navEntry.type==='reload':performance.navigation?.type===1;
  if(location.hash && !isRefresh){revealInvitation();return;}
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  window.scrollTo(0,0);
  cover.hidden=false;document.body.classList.add('cover-visible');main.inert=true;header.inert=true;footer.inert=true;
  initMusic(); // preload the song at load; its toggle stays hidden behind the gate
  $('#open-invitation').focus({preventScroll:true});
})();
