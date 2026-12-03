/* Portfolio motion, reconstructed from the supplied screen recording.
   Unsupplied media slots remain empty. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const lerp = (a, b, progress) => a + (b - a) * progress;
  const pad = (value, digits = 2) => String(Math.floor(value)).padStart(digits, '0');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animated = Boolean(window.gsap && window.ScrollTrigger && window.Lenis && !reduced);
  const descriptions = [
    'Vertical edits with a strong opening and a clear story.',
    'Focused moments from longer conversations.',
    'Clear ideas, purposeful motion and readable captions.'
  ];
  const media = window.portfolioConfig?.samples || [];
  let lenis = null;
  let reelTrigger = null;
  let currentSample = -1;
  let currentProgress = 0;
  const sequenceButtons = [];
  let sequenceSizeFrame = 0;
  const timecode = seconds => {
    const frames = Math.floor(Math.max(0, seconds) * 25);
    return `${pad(frames / 90000)}:${pad(frames / 1500 % 60)}:${pad(frames / 25 % 60)}:${pad(frames % 25)}`;
  };

  function scrollTo(target, options = {}) {
    if (lenis) lenis.scrollTo(target, { duration: 1.4, ...options });
    else if (typeof target === 'number') window.scrollTo({top:target,behavior:reduced?'instant':'smooth'});
    else target.scrollIntoView({behavior:reduced?'instant':'smooth'});
  }

  function selectSample(index, progress = currentProgress) {
    currentProgress = progress;
    const lane = $('#sequence-clips');
    const host = $('.sequence-timeline');
    const laneRect = lane.getBoundingClientRect();
    const hostRect = host.getBoundingClientRect();
    $('.sequence-playhead').style.left = `${laneRect.left - hostRect.left + clamp(progress) * laneRect.width}px`;
    $('#sequence-time').textContent = timecode(progress * 40);
    $('#monitor-time').textContent = timecode(progress * 40);
    if (index === currentSample || !media[index]) return;
    const previous = currentSample;
    currentSample = index;
    const sample = media[index];
    $('#sequence-index').textContent = pad(index + 1);
    $('#sequence-name').textContent = sample.title;
    $('#sequence-description').textContent = sample.description || descriptions[index] || sample.format;
    $('#sequence-ratio').textContent = sample.type === 'long' ? '16:9' : '9:16';
    $('#monitor-format').textContent = sample.format.toUpperCase();
    $('.monitor-safe').style.aspectRatio = sample.type === 'long' ? '16/9' : '9/16';
    sequenceButtons.forEach((button, i) => {
      button.classList.toggle('is-on', index === i);
      button.setAttribute('aria-pressed', String(index === i));
    });
    const container = $('#monitor-media');
    container.replaceChildren();
    const poster = safeUrl(sample.poster);
    $('.sequence-monitor').classList.toggle('has-poster', Boolean(poster));
    if (poster) {
      const image = document.createElement('img');image.src = poster.href;image.alt = '';container.append(image);
    }
    const playable = Boolean(safeUrl(sample.url));
    $('.sequence-monitor').classList.toggle('is-playable', playable);
    $('.monitor-play').hidden = !playable;
    $('.monitor-play').setAttribute('aria-label', 'Play ' + sample.title + ' from timeline');
    $('.monitor-status').textContent = 'VIDEO SAMPLE / COMING SOON';
    scheduleSequenceSize();
    if (animated && previous >= 0) {
      gsap.fromTo('.monitor-flash',{opacity:.75},{opacity:0,duration:.32,ease:'power2.out'});
      gsap.fromTo(['.sequence-copy h3','.sequence-count b'],{yPercent:40,opacity:0},{yPercent:0,opacity:1,duration:.5,ease:'expo.out',stagger:.04,overwrite:true});
    }
  }

  media.forEach((sample, index) => {
    const button = document.createElement('button');
    button.type = 'button';button.textContent = sample.title;button.setAttribute('aria-label', `Go to ${sample.title}`);
    button.addEventListener('click', () => {
      const progress = (index + .5) / media.length;
      if (reelTrigger && animated && !$('.sequence-section').classList.contains('sequence-flow')) {
        ScrollTrigger.refresh();
        selectSample(index,progress);
        const target = $('.sequence-section').getBoundingClientRect().top + scrollY + innerHeight * Math.max(1,media.length) * .62 * progress;
        scrollTo(target,{duration:1.1});
      }
      else selectSample(index,progress);
    });
    sequenceButtons.push(button);$('#sequence-clips').append(button);
  });
  $('.monitor-play').addEventListener('click', () => {
    const sample = media[currentSample];
    if (sample && safeUrl(sample.url)) openVideo(sample, $('.monitor-play'));
  });
  if (media.length) {
    $('.sequence-count>span').textContent = '/ ' + pad(media.length);
    selectSample(0,0);
  }

  // Size the preview from the space left after the timeline and mobile copy.
  // Very short windows use normal document flow so controls stay reachable.
  function sizeSequencePreview(){
    const section=$('.sequence-section'),pin=$('.sequence-pin');
    const mobile=matchMedia('(max-width:700px)').matches;
    const flow=reduced||innerHeight<580;
    section.classList.toggle('sequence-flow',flow);
    const style=getComputedStyle(pin),gap=parseFloat(style.rowGap)||0;
    const availableWidth=pin.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
    let availableHeight=pin.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-$('.sequence-timeline').offsetHeight-gap;
    if(mobile)availableHeight-=$('.sequence-pin>.section-rail').offsetHeight+$('.sequence-head').offsetHeight+$('.sequence-body').offsetHeight+gap*3;
    if(flow)availableHeight=Math.min(400,Math.max(240,innerHeight*.7));
    const ratio=media[currentSample]?.type==='long'?16/9:9/16;
    const width=Math.max(1,Math.min(Math.max(100,availableHeight)*ratio,availableWidth*(mobile?1:.42)));
    const height=width/ratio;
    for(const [name,value] of [['--preview-width',width],['--preview-height',height]]){
      const next=value.toFixed(2)+'px';if(pin.style.getPropertyValue(name)!==next)pin.style.setProperty(name,next);
    }
  }
  function scheduleSequenceSize(){
    if(sequenceSizeFrame)return;
    sequenceSizeFrame=requestAnimationFrame(()=>{sequenceSizeFrame=0;sizeSequencePreview();});
  }
  const sequenceObserver=new ResizeObserver(scheduleSequenceSize);
  ['.sequence-pin','.sequence-head','.sequence-body','.sequence-timeline'].forEach(selector=>sequenceObserver.observe($(selector)));
  window.addEventListener('resize',scheduleSequenceSize,{passive:true});
  document.fonts.ready.then(scheduleSequenceSize);

  // Keep ordinary anchor navigation working with the pinned scroll distances.
  $$('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    const href=link.getAttribute('href');if(href.length<2)return;
    const target=$(href);if(!target)return;
    event.preventDefault();
    const destination=target.id==='home'?0:target.getBoundingClientRect().top+window.scrollY;
    scrollTo(destination,{offset:target.closest('.pin-spacer')?0:-95});
    if(location.hash!==href)history.replaceState(null,'',href);
  }));

  function activateChapter(){
    const sections=$$('[data-chapter]');let chapter='home';
    sections.forEach(section=>{if(section.getBoundingClientRect().top<=innerHeight*.45)chapter=section.dataset.chapter;});
    $$('#navigation a').forEach(link=>link.classList.toggle('is-current',link.getAttribute('href')==='#'+chapter));
    const max=document.documentElement.scrollHeight-innerHeight;
    $('.page-progress i').style.transform=`scaleX(${max>0?clamp(scrollY/max):0})`;
  }
  window.addEventListener('scroll',activateChapter,{passive:true});

  // An animated answer wrapper preserves native details/summary semantics.
  $$('.faq-list details').forEach(details=>{
    const summary=details.querySelector('summary');const answer=document.createElement('div');answer.className='faq-answer';
    [...details.children].filter(child=>child!==summary).forEach(child=>answer.append(child));details.append(answer);
    let tween;
    summary.addEventListener('click',event=>{
      if(!animated)return;
      event.preventDefault();tween?.kill();
      if(details.open){tween=gsap.to(answer,{height:0,duration:.5,ease:'expo.inOut',onComplete:()=>{details.open=false;answer.style.height='';ScrollTrigger.refresh();}});}
      else{details.open=true;tween=gsap.fromTo(answer,{height:0},{height:answer.scrollHeight,duration:.6,ease:'expo.out',onComplete:()=>{answer.style.height='';ScrollTrigger.refresh();}});}
    });
  });
  const resize=()=>{if(currentSample>=0)selectSample(currentSample,currentProgress);};
  window.addEventListener('resize',resize,{passive:true});
  document.fonts.ready.then(()=>{
    if(animated)startMotion();else{
      document.documentElement.classList.add('no-motion');
      $$('.controls-row').forEach(row=>{row.style.setProperty('--value',row.dataset.value);row.querySelector('.controls-value').textContent=(+row.dataset.value*100).toFixed(1);});
    }
    activateChapter();
  });

  function startMotion(){
    gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
    lenis=new Lenis({duration:1.15,smoothWheel:true,wheelMultiplier:.9});
    lenis.on('scroll',()=>{ScrollTrigger.update();activateChapter();});
    gsap.ticker.add(time=>lenis.raf(time*1000));gsap.ticker.lagSmoothing(0);
    const reel={progress:0};
    document.documentElement.style.setProperty('--sequence-scroll',`${100+Math.max(1,media.length)*62}svh`);
    gsap.to(reel,{progress:1,ease:'none',scrollTrigger:{trigger:'.sequence-section',start:'top top',end:()=>`+=${innerHeight*Math.max(1,media.length)*.62}`,scrub:.5,onRefresh:self=>{reelTrigger=self;},onEnter:self=>{reelTrigger=self;}},onUpdate:()=>{if(!$('.sequence-section').classList.contains('sequence-flow'))selectSample(Math.min(media.length-1,Math.floor(reel.progress*media.length)),reel.progress);}});
    gsap.from('.sequence-monitor,.sequence-body,.sequence-timeline',{y:60,opacity:0,duration:1.1,ease:'expo.out',stagger:.1,scrollTrigger:{trigger:'.sequence-section',start:'top 75%',once:true}});
    const scenes=$$('.feel-scene');const steps=$$('.feel-steps i');let activeScene=0;
    function showScene(index){
      if(index===activeScene)return;const direction=index>activeScene?1:-1;
      scenes[activeScene].classList.remove('is-on');activeScene=index;const scene=scenes[index];scene.classList.add('is-on');
      steps.forEach((step,i)=>step.classList.toggle('is-on',i===index));
      gsap.fromTo('.feel-flash',{opacity:.9},{opacity:0,duration:.28,ease:'power2.out',overwrite:true});
      gsap.fromTo(scene.querySelector('.feel-word'),{x:40*direction,skewX:-8*direction,scale:1.06},{x:0,skewX:0,scale:1,duration:.5,ease:'expo.out',overwrite:true});
      gsap.fromTo(scene.querySelector('.feel-caption'),{y:20,opacity:0},{y:0,opacity:1,duration:.6,ease:'expo.out',delay:.05,overwrite:true});
    }
    // Read the current sticky-section position, including after anchor navigation.
    // Keep the same 210%-viewport span and three equal animation stages.
    const updateFeel=()=>{
      const progress=clamp(-$('.feel-section').getBoundingClientRect().top/(innerHeight*2.1));
      $('#feel-frame').textContent=pad(1+progress*124,4);
      showScene(Math.min(2,Math.floor(progress*3)));
    };
    window.addEventListener('scroll',updateFeel,{passive:true});
    window.addEventListener('resize',updateFeel,{passive:true});
    updateFeel();

    // Clip each heading word and lift it independently as in the recording.
    $$('h2:not(.sr-only)').forEach(heading=>{
      const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);const textNodes=[];while(walker.nextNode())textNodes.push(walker.currentNode);
      textNodes.forEach(node=>{
        if(!node.textContent.trim())return;const fragment=document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(word=>{if(!word.trim()){fragment.append(document.createTextNode(word));return;}const mask=document.createElement('span');mask.className='heading-mask';const inner=document.createElement('span');inner.textContent=word;mask.append(inner);fragment.append(mask);});node.replaceWith(fragment);
      });
      gsap.from(heading.querySelectorAll('.heading-mask>span'),{yPercent:115,duration:1.1,ease:'expo.out',stagger:.05,scrollTrigger:{trigger:heading,start:'top 88%',once:true}});
    });
    gsap.set('.sample-frame',{clipPath:'inset(100% 0% 0% 0% round 10px)'});
    ScrollTrigger.batch('.sample-frame',{start:'top 90%',once:true,onEnter:batch=>gsap.to(batch,{clipPath:'inset(0% 0% 0% 0% round 10px)',duration:1.3,ease:'expo.out',stagger:.09})});
    ['.service-list article','.about-copy>p,.tool-chips,.edit-controls','.quote-note,.contact-right>*,.process-grid>article'].forEach(selector=>{
      ScrollTrigger.batch(selector,{start:'top 90%',once:true,onEnter:batch=>gsap.fromTo(batch,{y:45,opacity:0},{y:0,opacity:1,duration:1,ease:'expo.out',stagger:.08,overwrite:'auto'})});
    });
    ScrollTrigger.create({trigger:'.edit-controls',start:'top 80%',once:true,onEnter:()=>$$('.controls-row').forEach((row,index)=>{
      const state={value:0};gsap.to(state,{value:+row.dataset.value,duration:1.6,delay:.15+index*.15,ease:'expo.inOut',onUpdate:()=>{row.style.setProperty('--value',state.value);row.querySelector('.controls-value').textContent=(state.value*100).toFixed(1);}});
    })});
    const vertical=matchMedia('(max-width:700px)').matches;
    gsap.to('.process-line i',{[vertical?'scaleY':'scaleX']:1,ease:'none',scrollTrigger:{trigger:'.process-grid',start:'top 78%',end:'bottom 55%',scrub:.4,onUpdate:self=>$$('.process-grid>article').forEach((article,index)=>article.classList.toggle('is-on',self.progress>=index/3+.02))}});
    gsap.fromTo('.contact-marquee',{scale:.82,yPercent:10},{scale:1,yPercent:0,ease:'none',scrollTrigger:{trigger:'.contact',start:'top bottom',end:'top 20%',scrub:.5}});
    gsap.fromTo('.footer-name',{yPercent:30},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.site-footer',start:'top bottom',end:'bottom bottom',scrub:.5}});

    if(matchMedia('(hover:hover) and (pointer:fine)').matches){
      const dot=$('.cursor-dot'),ring=$('.cursor-ring');let target={x:-100,y:-100},position={x:-100,y:-100};
      const moveX=gsap.quickSetter(dot,'x','px'),moveY=gsap.quickSetter(dot,'y','px');
      const root=document.documentElement;
      const cursorMedia=matchMedia('(hover:hover) and (pointer:fine)');
      const hideCursor=()=>{root.classList.remove('custom-cursor-active');dot.classList.remove('is-on');ring.classList.remove('is-on');};
      window.addEventListener('pointermove',event=>{
        if(event.pointerType==='touch'||!cursorMedia.matches){hideCursor();return;}
        target={x:event.clientX,y:event.clientY};
        if(!root.classList.contains('custom-cursor-active')){position={...target};gsap.set(ring,position);}
        moveX(target.x);moveY(target.y);dot.classList.add('is-on');ring.classList.add('is-on');root.classList.add('custom-cursor-active');
        ring.classList.toggle('is-hover',Boolean(event.target.closest('a,button,summary')));
      },{passive:true});
      document.addEventListener('pointerleave',hideCursor);
      window.addEventListener('blur',hideCursor);
      document.addEventListener('visibilitychange',()=>{if(document.hidden)hideCursor();});
      cursorMedia.addEventListener('change',event=>{if(!event.matches)hideCursor();});
      // A dialog is rendered above the page; keep the custom cursor in its top layer.
      const cursorModal=$('#video-dialog');
      const syncCursorLayer=()=>{const host=cursorModal.open?cursorModal:document.body;[dot,ring].forEach(node=>{if(node.parentElement!==host)host.append(node);});};
      new MutationObserver(syncCursorLayer).observe(cursorModal,{attributes:true,attributeFilter:['open']});
      syncCursorLayer();
      gsap.ticker.add(()=>{position.x=lerp(position.x,target.x,.16);position.y=lerp(position.y,target.y,.16);gsap.set(ring,{x:position.x,y:position.y});});
      $$('.button,.nav-contact').forEach(button=>{
        button.addEventListener('pointermove',event=>{const box=button.getBoundingClientRect();gsap.to(button,{x:(event.clientX-box.left-box.width/2)*.18,y:(event.clientY-box.top-box.height/2)*.18,duration:.45,ease:'power2.out',overwrite:true});});
        button.addEventListener('pointerleave',()=>gsap.to(button,{x:0,y:0,duration:.8,ease:'elastic.out(1,.4)',overwrite:true}));
      });
    }
    const modal=$('#video-dialog');modal.addEventListener('close',()=>lenis.start());
    const modalObserver=new MutationObserver(()=>{if(modal.open)lenis.stop();});modalObserver.observe(modal,{attributes:true,attributeFilter:['open']});
    const menu=$('.menu-toggle');new MutationObserver(()=>{if(menu.getAttribute('aria-expanded')==='true')lenis.stop();else if(!modal.open)lenis.start();}).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
    $$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{gsap.set('.sample-frame',{clipPath:'inset(0% 0% 0% 0% round 10px)'});ScrollTrigger.refresh();}));
    ScrollTrigger.refresh();
  }
})();
