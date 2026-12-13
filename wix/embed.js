(function(){var s=document.currentScript,base=s.src.replace(/wix\/[^\/]*\.js.*$/,''),page=s.getAttribute('data-page'),part=parseInt(s.getAttribute('data-part')||'0',10);
var d=document,h=d.documentElement,win=window;h.lang='en';h.className='';
var W=win.innerWidth;if(W>=1000&&W<1280){h.style.zoom=(W/1280).toFixed(4);}
function zm(){return parseFloat(h.style.zoom)||1}
/* Wix caps an embed at 9999px, so long pages are split into stacked embeds of equal height.
   Embed N renders the whole page and shifts it up by N x its own height, so the slices join seamlessly.
   The body is position:fixed (wix.css), so an embed's own document never scrolls: only the Wix page does. */
function slice(){if(part)d.body.style.transform='translateY('+(-part*win.innerHeight/zm())+'px)';}
win.addEventListener('resize',slice);
/* only the first slice plays the intro; otherwise a later slice can mark it as seen first */
/* the intro plays on every visit to the homepage (it is about a second long and a click skips it) */
if(part)h.setAttribute('data-skip-intro','');else{try{sessionStorage.removeItem('bridge-intro')}catch(e){}}
var m=d.createElement('meta');m.name='viewport';m.content='width=device-width,initial-scale=1';d.head.appendChild(m);
/* the page is shown only once both stylesheets have loaded, so nothing flashes unstyled or half-animated */
function css(href){return new Promise(function(ok){var k=d.createElement('link');k.rel='stylesheet';k.href=href;k.onload=k.onerror=function(){ok()};d.head.appendChild(k);setTimeout(ok,4000);});}
var ver='?v='+Math.floor(Date.now()/3e5);/* refresh styles within five minutes of an update */
var styled=Promise.all([css(base+'assets/css/bridge.css'+ver),css(base+'wix/wix.css'+ver)]);
/* in-page links (#fit, #talk ...): the target may sit in a sibling slice, so ask the slice that shows it to scroll */
var bc=null;try{bc=new BroadcastChannel('bridge-'+page)}catch(e){}
var ua=navigator.userAgent,wk=/AppleWebKit/.test(ua)&&!/Chrome\/|Chromium|Android|Edg\//.test(ua);
function absY(el){var y=0;while(el){y+=el.offsetTop;el=el.offsetParent}return y}
function go(id,sm){var el=d.getElementById(id);if(!el)return false;var H=win.innerHeight/zm(),y=absY(el)-part*H;
 if(y<0||y>=H-1)return false;
 /* Safari's engine (every iPhone browser) will not let an embed's scrollIntoView move the Wix page, but its built-in
    #fragment jump does; it runs here, in the slice that shows the target, so it lands on the right section */
 if(wk){try{location.replace('#'+encodeURIComponent(id));return true}catch(x){}}
 el.scrollIntoView({behavior:sm?'smooth':'auto',block:'start'});return true}
d.addEventListener('click',function(e){var a=e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a)return;
 var id=decodeURIComponent(a.getAttribute('href').slice(1));if(!id)return;e.preventDefault();
 var sm=!(win.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);if(!go(id,sm)&&bc)bc.postMessage({id:id,sm:sm});});
if(bc)bc.onmessage=function(e){if(e.data&&e.data.id)go(e.data.id,e.data.sm)};
/* menu links to a section of another page (about#team, partner#pathways): Wix pages cannot pass the #section into the embed,
   so remember the jump in storage shared by every BRIDGE embed, and the embed on the next page scrolls there once it renders */
d.addEventListener('click',function(e){var a=e.target.closest?e.target.closest('a[href*="bridgethedistrict.org/"][href*="#"]'):null;if(!a)return;
 var m=a.getAttribute('href').match(/bridgethedistrict\.org\/([a-z0-9-]*)#([A-Za-z0-9_-]+)/);if(!m)return;var tp=m[1]||'index',id=m[2];
 if(tp===page||(tp==='index'&&page==='index')){e.preventDefault();if(!go(id,true)&&bc)bc.postMessage({id:id,sm:true});return;}
 try{localStorage.setItem('bridge-jump',JSON.stringify({p:tp,id:id,t:Date.now()}))}catch(x){}},true);
function pendingJump(){var j=null;try{j=JSON.parse(localStorage.getItem('bridge-jump')||'null')}catch(x){}
 if(!j||j.p!==page||Date.now()-j.t>20000)return;
 setTimeout(function(){if(go(j.id,false)){try{localStorage.removeItem('bridge-jump')}catch(x){}}else if(bc){bc.postMessage({id:j.id,sm:false})}},700);
 setTimeout(function(){try{localStorage.removeItem('bridge-jump')}catch(x){}},4000);}
/* centre the intro on the part of the embed the visitor can actually see (the phone screen), not the whole embed */
function fitIntro(){var it=d.querySelector('.intro');if(!it||part||!('IntersectionObserver' in win))return;var th=[],i;for(i=0;i<=50;i++)th.push(i/50);
 var o=new IntersectionObserver(function(es){var e=es[0],r=e.intersectionRect,z=zm();if(r.height<40)return;
  it.style.top=Math.max(0,Math.round((r.top-e.boundingClientRect.top)/z))+'px';it.style.height=Math.round(r.height/z)+'px';it.style.bottom='auto';o.disconnect();},{threshold:th});
 o.observe(it);setTimeout(function(){o.disconnect()},1500);}
var html=fetch(base+'wix/pages/'+page+'.html',{cache:'no-cache'}).then(function(r){return r.text()});
Promise.all([html,styled]).then(function(v){var t=v[0];
 d.body.innerHTML=t;d.body.style.background='';d.body.setAttribute('data-wix-page',page);slice();fitIntro();pendingJump();
 [].forEach.call(d.querySelectorAll('a[href^="mailto:"],a[href^="tel:"]'),function(a){a.target='_top'});
 var j=d.createElement('script');j.src=base+'assets/js/bridge.js'+ver;j.onerror=function(){h.className='no-js'};d.body.appendChild(j);});
})();
