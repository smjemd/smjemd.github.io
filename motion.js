/* Portfolio motion, reconstructed from the supplied screen recording.
   Unsupplied media slots remain empty. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const lerp = (a, b, progress) => a + (b - a) * progress;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animated = Boolean(window.gsap && window.ScrollTrigger && window.Lenis && !reduced);
  let lenis = null;

  function scrollTo(target, options = {}) {
    if (lenis) lenis.scrollTo(target, { duration: 1.4, ...options });
    else window.scrollTo({top:target + (options.offset || 0),behavior:reduced || options.immediate ? 'instant' : 'smooth'});
  }

  // Work links now jump directly to Selected Work.
  $$('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    const href=link.getAttribute('href');if(href.length<2)return;
    const target=$(href);if(!target)return;
    event.preventDefault();
    const destination=target.id==='home'?0:target.getBoundingClientRect().top+window.scrollY;
    scrollTo(destination,{offset:-95,immediate:target.id==='samples'});
    if(location.hash!==href)history.replaceState(null,'',href);
  }));

  document.fonts.ready.then(()=>{
    if (location.hash === '#work' || location.hash === '#approach') {
      scrollTo($('#samples').getBoundingClientRect().top + scrollY, {offset:-95,immediate:true});
      history.replaceState(null,'','#samples');
    }
  });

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
