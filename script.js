(() => {
  'use strict';
  const $ = (s, el=document) => el.querySelector(s);
  const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = $('#header'), video = $('#heroVideo'), toggle = $('.menu-toggle');
  // Set official links here when the business confirms them.
  const contactLinks = { Facebook: '', Instagram: '', WhatsApp: '' };
  // Enter the official business contacts when confirmed (international digits, no +).
  const businessContact = { whatsappNumber: '', email: '' };
  const waNumber = businessContact.whatsappNumber.replace(/\D/g,'');
  const hasWhatsApp = /^\d{8,15}$/.test(waNumber);
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessContact.email);
  if(hasWhatsApp)contactLinks.WhatsApp='https://wa.me/'+waNumber;
  root.classList.add('js');
  document.querySelectorAll('.booth-card h3,.step h3,.event-caption h3,.venue-panel>h3').forEach(el=>el.setAttribute('data-split',''));
  document.querySelectorAll('[data-split]').forEach(el => {
    let idx=0;
    [...el.childNodes].forEach(node=>{
      if(node.nodeType!==Node.TEXT_NODE)return;
      const fragment=document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part=>{
        if(!part)return;
        if(/^\s+$/.test(part)){fragment.append(document.createTextNode(part));return;}
        const word=document.createElement('span'),inner=document.createElement('span');
        word.className='word';word.style.setProperty('--i',idx++);inner.textContent=part;
        word.append(inner);fragment.append(word);
      });node.replaceWith(fragment);
    });
  });
  const reveal = () => {
    $$('[data-split],.reveal,.event-card').forEach((el,i)=>{
      const parent=el.parentElement.matches('.process-grid,.booth-grid')?el.parentElement:null;
      if(parent)el.style.transitionDelay=Array.from(parent.children).indexOf(el)*100+'ms';
    });
    if(!('IntersectionObserver' in window) || reduced.matches){$$('.reveal,[data-split]').forEach(e=>e.classList.add('visible'));return;}
    const ob=new IntersectionObserver(entries=>entries.forEach(ent=>{
      if(ent.isIntersecting){ent.target.classList.add('visible');ob.unobserve(ent.target);}
    }),{threshold:0.08,rootMargin:'0px 0px -12px 0px'});
    $$('.reveal,[data-split]:not(.hero h1)').forEach(e=>ob.observe(e));
  };
  reveal();
  let ready=false;
  const finish=()=>{if(ready)return;ready=true;$('#loader').classList.add('done');root.classList.add('ready');$('.hero h1').classList.add('visible');if(!reduced.matches)video.play().catch(()=>{});};
  setTimeout(finish,reduced.matches?0:1750);
  // Start the hero at the beginning once the branded opening has cleared.
  if (!reduced.matches) video.pause();
  // Smooth, bounded parallax. On small screens reduce travel to protect the crop.
  const parallax=$$('[data-parallax]');
  const editorialImages=$$('.intro-image,.service-visual,.event-photo,.venue-visual');
  const links=$$('#navigation a');
  let raf=0;
  function tick(){
    raf=0;
    const y=window.scrollY,h=window.innerHeight;
    header.classList.toggle('scrolled',y>35);
    const total=Math.max(1,document.documentElement.scrollHeight-h);
    $('#pageProgress').style.transform='scaleX('+Math.min(1,y/total)+')';
    if(!reduced.matches){
      for(const el of editorialImages){const r=el.getBoundingClientRect();if(r.bottom<0||r.top>h)continue;const p=Math.max(0,Math.min(1,(h-r.top)/(h+r.height)));el.style.setProperty('--editorial-drift',((p-.5)*(innerWidth<760?8:16)).toFixed(2)+'px');}
      $$('.event-photo,.venue-visual').forEach(photo=>{
        const rect=photo.getBoundingClientRect();
        if(rect.bottom<0||rect.top>h)return;
        const move=Math.max(-13,Math.min(13,(h/2-(rect.top+rect.height/2))*.035));
        photo.style.setProperty('--image-drift',move+'px');
      });
    }
    let id='';
    for(const link of links){
      const sec=$(link.getAttribute('href'));
      if(sec&&sec.getBoundingClientRect().top<Math.min(h*.45,250))id=link.hash;
    }
    links.forEach(link=>link.classList.toggle('active',link.hash===id));
    for(const el of parallax){
      if(reduced.matches){el.style.transform='';continue;}
      const parent=el.parentElement,rect=parent.getBoundingClientRect();
      if(rect.bottom<0||rect.top>h)continue;
      const speed=Number(el.dataset.parallax)*(innerWidth<760?.52:1);
      let dy=(h/2-(rect.top+rect.height/2))*speed;
      const limit=Math.max(0,(el.offsetHeight-rect.height)/2);
      el.style.transform='translate3d(0,'+Math.max(-limit,Math.min(limit,dy))+'px,0)';
    }
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(tick);}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();
  function setMenu(open){header.classList.toggle('menu-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu');}
  toggle.addEventListener('click',()=>setMenu(!header.classList.contains('menu-open')));
  links.forEach(x=>x.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});
  addEventListener('resize',()=>{if(innerWidth>940)setMenu(false)});
  // Respect reduced-motion preferences without adding playback controls.
  if(reduced.matches){video.autoplay=false;video.pause();}
  reduced.addEventListener?.('change',()=>{if(reduced.matches){video.autoplay=false;video.pause();}else if(ready){video.play().catch(()=>{});}schedule();});
  // Image-backed service accordions.
  const services=[
    ['gala.webp','Event planning & coordination','Elegant event ballroom concept'],
    ['garden.webp','Venue sourcing & rental','Outdoor tropical garden event venue'],
    ['dinner.webp','Event styling & setup','Sophisticated decorated dinner table'],
    ['launch.webp','On-the-day support','Contemporary event stage concept']
  ];
  const serviceImg=$('#serviceImage');
  let serviceTimer;
  $$('.service').forEach(btn=>btn.addEventListener('click',()=>{
    if(btn.classList.contains('active'))return;
    $$('.service').forEach(item=>{item.classList.toggle('active',item===btn);item.setAttribute('aria-expanded',String(item===btn));});
    const s=services[Number(btn.dataset.service)];
    clearTimeout(serviceTimer);serviceImg.classList.add('changing');
    serviceTimer=setTimeout(()=>{serviceImg.src='assets/'+s[0];serviceImg.alt=s[2];$('#serviceCaption').textContent=s[1];serviceImg.classList.remove('changing');},reduced.matches?0:230);
  }));
  $$('[data-service-link]').forEach(link=>link.addEventListener('click',()=>{
    const active=$('.service[data-service="'+link.dataset.serviceLink+'"]');
    if(active)active.click();
  }));
  // Venue selector: venue types and planning guidance, not venue availability.
  const venueOptions=[
    {name:'Hotel & ballroom',image:'venue-ballroom.webp',alt:'Refined modern ballroom with warm chandeliers'},
    {name:'Garden & glasshouse',image:'venue-garden.webp',alt:'Light-filled tropical glasshouse venue'},
    {name:'Private & contemporary',image:'venue-private.webp',alt:'Elegant contemporary private event venue'}
  ];
  let venueSelection=0, chosenVenue='', venueTimer;
  const venueInput=$('#venueGuests'),venueImage=$('#venueImage');
  function venueUpdate(changePhoto=false){
    const guests=Number(venueInput.value);
    const v=venueOptions[venueSelection];
    $('#guestOutput').textContent=(guests===500?'500+':guests)+' guests';
    const notes=[
      guests<=100?['An elegant function room','A hotel function room is worth exploring for seated dinners, polished celebrations and convenient amenities.']:guests<=250?['A spacious hotel ballroom','Consider ballroom layouts with space for dining, a stage, registration and guest circulation.']:['A large ballroom or event hall','Explore larger hotel or dedicated event halls with flexible floor plans and appropriate facilities.'],
      guests<=100?['An intimate garden or glasshouse','A tropical garden or glasshouse can offer beautiful natural light and a more personal atmosphere.']:guests<=250?['A garden venue with covered space','Explore a spacious venue with indoor or covered alternatives for weather, dining and guest comfort.']:['A larger indoor-outdoor event venue','For bigger gatherings, consider spacious indoor-outdoor venues with covered areas, accessibility and weather contingencies.'],
      guests<=80?['A private dining space or studio','Consider a private dining room, creative studio or boutique space for a tailored and intimate event.']:guests<=180?['A flexible contemporary event space','Look for a flexible venue with suitable seating, AV options and the freedom to style your own setup.']:['A contemporary event hall','A larger, flexible event hall can accommodate more guests and a wider range of seating and production layouts.']
    ][venueSelection];
    $('#venueRecommendation').textContent=notes[0];$('#venueDescription').textContent=notes[1];
    if(changePhoto){
      clearTimeout(venueTimer);venueImage.classList.add('changing');
      venueTimer=setTimeout(()=>{venueImage.src='assets/'+v.image;venueImage.alt=v.alt;$('#venuePhotoTitle').textContent=v.name;venueImage.classList.remove('changing');},reduced.matches?0:190);
    }
  }
  $$('.venue-choice').forEach(btn=>btn.addEventListener('click',()=>{
    const next=Number(btn.dataset.venue);
    if(next===venueSelection)return;
    venueSelection=next;
    $$('.venue-choice').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));});
    venueUpdate(true);
  }));
  venueInput.addEventListener('input',()=>venueUpdate());
  venueUpdate();
  $('#venuePlan').addEventListener('click',()=>{
    chosenVenue=venueOptions[venueSelection].name+' — '+$('#venueRecommendation').textContent;
    $('#preferredVenueText').textContent=chosenVenue;
    $('#venuePreference').hidden=false;
    $('#eventForm input[name="guests"]').value=venueInput.value;
    $('#eventForm input[value="Venue sourcing"]').checked=true;
    $('#contact').scrollIntoView({behavior:'instant'});
    $('#eventForm').classList.add('visible');
  });
  $('#clearVenue').addEventListener('click',()=>{chosenVenue='';$('#venuePreference').hidden=true;});
  // Keep FAQ expansion focused and tidy.
  $$('.faq-list details').forEach(detail=>detail.addEventListener('toggle',()=>{
    if(detail.open)$$('.faq-list details').forEach(other=>{if(other!==detail)other.open=false;});
  }));
  // Native scrolling, responsive paging, and a slow auto-advance.
  const gallery=$('#gallery'), cards=$$('.event-card',gallery), dots=$('#galleryDots'), progress=$('#galleryProgress');
  let pages=[],index=0,galleryInView=false,hovering=false,pauseUntil=0,galleryTimer;
  function createPages(){
    const max=Math.max(0,gallery.scrollWidth-gallery.clientWidth);
    pages=[0];cards.forEach(card=>{const x=Math.min(max,card.offsetLeft-cards[0].offsetLeft);if(x-pages[pages.length-1]>8)pages.push(x);});
    dots.replaceChildren();pages.forEach((_,i)=>{const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label','Go to inspiration page '+(i+1));btn.addEventListener('click',()=>advance(i,true));dots.append(btn);});updateGallery();
  }
  function updateGallery(){
    const x=gallery.scrollLeft;
    index=pages.reduce((best,v,i)=>Math.abs(v-x)<Math.abs(pages[best]-x)?i:best,0);
    $$('#galleryDots button').forEach((d,i)=>{d.classList.toggle('active',i===index);d.setAttribute('aria-current',i===index?'true':'false');});
    progress.style.width=100*(index+1)/Math.max(1,pages.length)+'%';
  }
  function advance(i,manual=false){if(!pages.length)return;if(manual)pauseUntil=Date.now()+10000;const next=(i+pages.length)%pages.length;gallery.scrollTo({left:pages[next],behavior:reduced.matches?'instant':'smooth'});}
  createPages();addEventListener('resize',()=>{clearTimeout(galleryTimer);galleryTimer=setTimeout(createPages,120)});
  gallery.addEventListener('scroll',updateGallery,{passive:true});
  gallery.addEventListener('pointerenter',()=>hovering=true);gallery.addEventListener('pointerleave',()=>hovering=false);
  gallery.addEventListener('touchstart',()=>pauseUntil=Date.now()+10000,{passive:true});
  gallery.addEventListener('focusin',()=>hovering=true);gallery.addEventListener('focusout',()=>hovering=false);
  gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(index+(e.key==='ArrowRight'?1:-1),true);}});
  $('#galleryPrev').addEventListener('click',()=>advance(index-1,true));$('#galleryNext').addEventListener('click',()=>advance(index+1,true));
  if('IntersectionObserver' in window)new IntersectionObserver(e=>galleryInView=e[0].isIntersecting,{threshold:.4}).observe(gallery);else galleryInView=true;
  setInterval(()=>{if(galleryInView&&!hovering&&!document.hidden&&!reduced.matches&&Date.now()>pauseUntil&&!$('dialog[open]'))advance(index+1)},6500);
  const events=[
    ['Corporate dinners & galas','Bring a polished sense of occasion to company dinners, awards evenings and team celebrations. Explore ballroom venues, table styling, staging and guest flow.','gala.webp','Corporate dinner / gala'],
    ['Weddings & celebrations','Make personal celebrations feel like you. Explore a romantic garden setting, thoughtful décor, venue layouts and the practical details that bring your gathering together.','garden.webp','Wedding / celebration'],
    ['Launches & brand events','Set the scene for a launch, networking event or brand activation. Consider the venue, lighting, stage concept, guest arrivals and a clear run of show.','launch.webp','Launch / brand event'],
    ['Private & social gatherings','From birthdays to intimate dinners, create a warm atmosphere with a carefully chosen venue, tablescape and setup that reflect your occasion.','dinner.webp','Private / social gathering']
  ];
  const eventDialog=$('#eventDialog');let chosen=0;
  $$('.event-open').forEach(btn=>btn.addEventListener('click',()=>{
    chosen=Number(btn.dataset.event);const [title,copy,img]=events[chosen];
    $('#dialogTitle').textContent=title;$('#dialogCopy').textContent=copy;$('#dialogImage').src='assets/'+img;$('#dialogImage').alt=title+' inspiration';eventDialog.showModal();
  }));
  $('#dialogPlan').addEventListener('click',()=>{eventDialog.close();$('#eventType').value=events[chosen][3];$('#contact').scrollIntoView({behavior:'instant'});});
  $$('dialog').forEach(d=>{ $('.close',d).addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close();}); });
  // Booth planner transfers editable requirements to the existing enquiry.
  $$('.booth-select').forEach(b=>b.addEventListener('click',()=>{$('#boothType').value=b.dataset.booth;$('#boothPlanner').open=true;$('#boothPlanner').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});$('#boothType').focus({preventScroll:true});}));
  $('#boothPlan').addEventListener('click',()=>{
    const f=$('#eventForm'), val=id=>$(id).value;
    $('#eventType').value=val('#boothType');f.elements.budget.value=val('#boothBudget');
    const need=val('#boothNeed');
    f.querySelector('[value="Booth rental"]').checked=need!=='Booth setup only';
    f.querySelector('[value="Booth setup"]').checked=need!=='Space rental only';
    const previous=f.elements.details.value.replace(/\[Booth planner\][\s\S]*?\[End booth planner\]\n?/g,'').trim();
    f.elements.details.value=[previous,'[Booth planner]','Venue type: '+val('#boothVenue'),'Requirements: '+need,'Duration: '+val('#boothDuration'),'[End booth planner]'].filter(Boolean).join('\n');
    $('#contact').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
  });
  // Make a shareable brief without implying a delivery channel has been configured.
  let brief='';
  const form=$('#eventForm'),briefDialog=$('#briefDialog');
  form.addEventListener('submit',e=>{
    e.preventDefault();const data=new FormData(form);
    const field=name=>String(data.get(name)||'').trim()||'To be discussed';
    brief=['BUDDIFI — Event enquiry','', 'Name: '+field('name'),'Contact: '+field('contact'),'Occasion: '+field('type'),'Preferred date: '+field('date'),'Area: '+field('location'),'Guest count: '+field('guests'),'Budget: '+field('budget'),'Venue preference: '+(chosenVenue||'To be discussed'),'Support: '+(data.getAll('support').join(', ')||'To be discussed'),'','Additional details:',field('details')].join('\n');
    $('#briefText').textContent=brief;$('#briefStatus').textContent='';
    if(hasWhatsApp)$('#sendWhatsApp').href='https://wa.me/'+waNumber+'?text='+encodeURIComponent(brief);
    if(hasEmail)$('#sendEmail').href='mailto:'+businessContact.email+'?subject='+encodeURIComponent('BUDDIFI event enquiry')+'&body='+encodeURIComponent(brief);
    briefDialog.showModal();
  });
  $('#copyBrief').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(brief);$('#briefStatus').textContent='Brief copied.';}catch{const range=document.createRange();range.selectNodeContents($('#briefText'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('#briefStatus').textContent='Brief selected. Copy it manually.';}
  });
  $('#saveBrief').addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([brief],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='BUDDIFI-event-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#briefStatus').textContent='Brief prepared for download.';
  });
  const socials=$('#businessSocials');
  $$('[data-social]').forEach(btn=>{
    const url=contactLinks[btn.dataset.social];
    btn.hidden=!url;
    if(url)btn.addEventListener('click',()=>window.open(url,'_blank','noopener,noreferrer'));
  });
  socials.hidden=!Object.values(contactLinks).some(Boolean);
  $('#sendWhatsApp').hidden=!hasWhatsApp;
  $('#sendEmail').hidden=!hasEmail;
  if(hasWhatsApp||hasEmail){
    $('.form-note').textContent='Review your enquiry, then choose an available contact method to send it.';
    $('#briefDialog .dialog-content > p:not(.eyebrow)').textContent='Review your details and choose a contact method. Your enquiry has not been sent yet.';
  }
  if(hasWhatsApp){
    const floating=$('#floatingEnquiry');
    floating.href=contactLinks.WhatsApp;floating.target='_blank';floating.rel='noopener noreferrer';
    floating.setAttribute('aria-label','Contact BUDDIFI via WhatsApp');
    floating.querySelector('use').setAttribute('href','#i-whatsapp');
  }
  // Lightweight tilt and image depth on pointer devices, with touch-friendly reveal motion.
  if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!reduced.matches){
    $$('.event-photo,.venue-visual').forEach(photo=>{
      photo.addEventListener('pointermove',e=>{
        const r=photo.getBoundingClientRect();
        photo.style.setProperty('--focus-x',((e.clientX-r.left)/r.width*100)+'%');
        photo.style.setProperty('--focus-y',((e.clientY-r.top)/r.height*100)+'%');
        photo.style.setProperty('--pointer-glow','1');
      });
      photo.addEventListener('pointerleave',()=>photo.style.setProperty('--pointer-glow','0'));
    });
  }
  $('#year').textContent=new Date().getFullYear();
})();

/* BUDDIFI: subtle champagne stardust, independent of page interactions. */
(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const layer=document.createElement('div');
  layer.className='buddifi-stardust';layer.setAttribute('aria-hidden','true');
  document.body.appendChild(layer);
  let last=0,x=-100,y=-100;
  function sparkle(px,py,burst=false){
    if(motion.matches||document.hidden||document.querySelector('dialog[open]')||layer.children.length>=32)return;
    const star=document.createElement('i');
    const size=4+Math.random()*5;
    star.style.cssText=`left:${px}px;top:${py}px;--star-size:${size}px;--dx:${(Math.random()-.5)*(burst?64:32)}px;--dy:${-12-Math.random()*(burst?36:20)}px;--spin:${Math.random()*100-50}deg;--star-color:${Math.random()>.45?'#d8b784':'#fff1cf'}`;
    layer.appendChild(star);
    star.addEventListener('animationend',()=>star.remove(),{once:true});
    setTimeout(()=>star.remove(),850);
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||motion.matches)return;
    const now=performance.now();
    if(now-last<90||Math.hypot(e.clientX-x,e.clientY-y)<12)return;
    last=now;x=e.clientX;y=e.clientY;sparkle(x,y);
  },{passive:true});
  let touch=null;
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'&&e.isPrimary)touch={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
  },{passive:true});
  document.addEventListener('pointercancel',()=>{touch=null;},{passive:true});
  document.addEventListener('pointerup',e=>{
    if(!touch||e.pointerId!==touch.id)return;
    const start=touch;touch=null;
    if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>10||performance.now()-start.t>450||e.target.closest('input,textarea,select,label'))return;
    for(let i=0;i<3;i++)sparkle(e.clientX+(Math.random()-.5)*18,e.clientY+(Math.random()-.5)*18,true);
  },{passive:true});
  motion.addEventListener('change',()=>{if(motion.matches)layer.replaceChildren();});
})();

/* V7 cinematic hero: one transform per layer, bounded movement and no idle loop. */
(()=>{
  const hero=document.querySelector('#home');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  let targetX=0,targetY=0,x=0,y=0,frame=0;
  const reset=()=>{targetX=targetY=0;request();};
  function request(){if(!frame)frame=requestAnimationFrame(render);}
  function render(){
    frame=0;
    const rect=hero.getBoundingClientRect(), small=innerWidth<=760;
    const progress=Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height)));
    if(motion.matches){
      x=y=targetX=targetY=0;
      hero.style.setProperty('--hero-progress','0');
      hero.style.setProperty('--hero-x','0px');hero.style.setProperty('--hero-y','0px');
      hero.style.setProperty('--hero-scroll','0px');hero.style.setProperty('--hero-copy','0px');
      hero.style.setProperty('--hero-scale','1');hero.style.setProperty('--hero-fade','1');return;
    }
    if(!fine.matches||small||rect.bottom<=0){targetX=targetY=0;}
    x+=(targetX-x)*.15;y+=(targetY-y)*.15;
    if(Math.abs(x-targetX)<.05)x=targetX;if(Math.abs(y-targetY)<.05)y=targetY;
    hero.style.setProperty('--hero-x',x.toFixed(2)+'px');
    hero.style.setProperty('--hero-y',y.toFixed(2)+'px');
    hero.style.setProperty('--hero-progress',progress.toFixed(3));
    hero.style.setProperty('--hero-scroll',(progress*(small?12:28)).toFixed(2)+'px');
    hero.style.setProperty('--hero-copy',(progress*(small?10:24)).toFixed(2)+'px');
    hero.style.setProperty('--hero-scale',(1.10+progress*(small?.035:.065)).toFixed(3));
    hero.style.setProperty('--hero-fade',String(1-Math.max(0,progress-.3)*.40));
    if(x!==targetX||y!==targetY)request();
  }
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!fine.matches||motion.matches||innerWidth<=760)return;
    const r=hero.getBoundingClientRect();
    targetX=-Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1))*12;
    targetY=-Math.max(-1,Math.min(1,2*(e.clientY-r.top)/r.height-1))*8;
    request();
  },{passive:true});
  hero.addEventListener('pointerleave',reset);
  window.addEventListener('blur',reset);
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',reset,{passive:true});
  motion.addEventListener?.('change',reset);
  fine.addEventListener?.('change',reset);
  request();
})();
