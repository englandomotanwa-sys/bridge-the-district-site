(function(){var s=document.currentScript,base=s.src.replace(/wix\/[^\/]*\.js.*$/,''),page=s.getAttribute('data-page'),part=parseInt(s.getAttribute('data-part')||'0',10);
var d=document,h=d.documentElement;h.lang='en';h.className='no-js';
var W=window.innerWidth;if(W>=1000&&W<1280){h.style.zoom=(W/1280).toFixed(4);}
/* Wix caps an embed at 9999px, so long pages are split into stacked embeds of equal height.
   Embed N renders the whole page and shifts it up by N x its own height, so the slices join seamlessly. */
function slice(){if(!part)return;var z=parseFloat(h.style.zoom)||1;h.style.overflow='hidden';
 d.body.style.transform='translateY('+(-part*window.innerHeight/z)+'px)';}
window.addEventListener('resize',slice);
var m=d.createElement('meta');m.name='viewport';m.content='width=device-width,initial-scale=1';d.head.appendChild(m);
var l=d.createElement('link');l.rel='stylesheet';l.href=base+'assets/css/bridge.css';d.head.appendChild(l);
var w=d.createElement('link');w.rel='stylesheet';w.href=base+'wix/wix.css';d.head.appendChild(w);
fetch(base+'wix/pages/'+page+'.html',{cache:'no-cache'}).then(function(r){return r.text()}).then(function(t){
 d.body.innerHTML=t;d.body.style.background='';d.body.setAttribute('data-wix-page',page);slice();
 var j=d.createElement('script');j.src=base+'assets/js/bridge.js';d.body.appendChild(j);});
})();
