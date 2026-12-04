const CALENDLY_URL = 'https://calendly.com/smjemd/discovery-call';
const localKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;

export function createBookingDays(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  return Array.from({ length:14 }, (_,index) => {
    const date = new Date(start);
    date.setDate(start.getDate()+index);
    return { key:localKey(date), number:date.getDate(), label:index===0?'Today':date.toLocaleDateString('en-US',{weekday:'short'}), full:date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}), month:date.toLocaleDateString('en-US',{month:'long',year:'numeric'}), today:index===0 };
  });
}

export function bookingUrl(date) {
  const url = new URL(CALENDLY_URL);
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    url.searchParams.set('month',date.slice(0,7));
    url.searchParams.set('date',date);
  }
  return url.href;
}

if (typeof document !== 'undefined') {
  const section = document.getElementById('book-call');
  const grid = document.getElementById('booking-days');
  const month = document.getElementById('booking-month');
  const loader = document.getElementById('booking-loader');
  const status = document.getElementById('booking-status');
  let todayKey = '';
  let loading = false;
  let assets;
  let lastTrigger;
  let popupOpen = false;
  let midnightTimer;

  function renderDays() {
    const days = createBookingDays();
    if (days[0].key !== todayKey) {
      todayKey = days[0].key;
      grid.replaceChildren(...days.map(day => {
        const link = document.createElement('a');
        link.className='booking-day'; link.href=bookingUrl(day.key); link.target='_blank'; link.rel='noopener noreferrer';
        link.dataset.calendarPopup=''; link.dataset.date=day.key;
        link.setAttribute('aria-label',`Choose ${day.full}${day.today?', today':''}`);
        if(day.today) link.setAttribute('aria-current','date');
        const weekday=document.createElement('span'); weekday.textContent=day.label;
        const number=document.createElement('strong'); number.textContent=day.number;
        link.append(weekday,number); return link;
      }));
      month.textContent=days[0].month===days[13].month?days[0].month:`${days[0].month} – ${days[13].month}`;
    }
    clearTimeout(midnightTimer);
    const now=new Date(); const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    midnightTimer=setTimeout(renderDays,Math.max(1000,midnight-now+500));
  }

  function syncPopup() {
    const open=loading||Boolean(document.querySelector('.calendly-overlay'));
    document.documentElement.classList.toggle('booking-open',open);
    if(open!==popupOpen){
      popupOpen=open;
      window.dispatchEvent(new CustomEvent('booking:toggle',{detail:{open}}));
      if(!open) lastTrigger?.focus({preventScroll:true});
    }
    const overlay=document.querySelector('.calendly-overlay');
    if(overlay){
      overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true'); overlay.setAttribute('aria-label','Book a Discovery Call with Javad');
      const close=overlay.querySelector('.calendly-popup-close');
      if(close&&!close.hasAttribute('aria-label')){
        close.setAttribute('role','button');close.setAttribute('tabindex','0');close.setAttribute('aria-label','Close booking calendar');
        close.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();close.click();}});
        close.focus({preventScroll:true});
      }
      const frame=overlay.querySelector('iframe');if(frame)frame.title='Book a Discovery Call with Javad';
    }
  }

  function loadAsset(tag,url) {
    return new Promise((resolve,reject)=>{
      const node=document.createElement(tag);
      if(tag==='link'){node.rel='stylesheet';node.href=url;}else{node.src=url;node.async=true;}
      const timeout=setTimeout(()=>{node.remove();reject(new Error('Calendar assets timed out'));},12000);
      node.onload=()=>{clearTimeout(timeout);resolve();};
      node.onerror=()=>{clearTimeout(timeout);node.remove();reject(new Error('Calendar assets unavailable'));};
      document.head.append(node);
    });
  }

  function loadCalendly() {
    if(!assets) assets=Promise.all([
      loadAsset('link','https://assets.calendly.com/assets/external/widget.css'),
      window.Calendly?Promise.resolve():loadAsset('script','https://assets.calendly.com/assets/external/widget.js')
    ]).catch(error=>{assets=null;throw error;});
    return assets;
  }

  section.addEventListener('click',async event=>{
    const link=event.target.closest('a[data-calendar-popup]');
    if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();if(loading||document.querySelector('.calendly-overlay'))return;
    lastTrigger=link;loading=true;loader.hidden=false;section.setAttribute('aria-busy','true');status.textContent='';syncPopup();
    grid.querySelectorAll('.booking-day').forEach(day=>day.classList.toggle('is-selected',day===link));
    try {
      await loadCalendly();
      window.Calendly.initPopupWidget({url:link.href});
    } catch {
      status.textContent='The calendar couldn’t load here. Please use “Open Calendly in a new tab” to book your call.';
      status.focus({preventScroll:true});
    } finally {
      loading=false;loader.hidden=true;section.removeAttribute('aria-busy');syncPopup();
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&document.querySelector('.calendly-overlay'))window.Calendly?.closePopupWidget();
  });
  new MutationObserver(syncPopup).observe(document.body,{childList:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderDays();});
  window.addEventListener('focus',renderDays);
  renderDays();
}
