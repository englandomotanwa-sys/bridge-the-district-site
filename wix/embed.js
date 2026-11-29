(function(){var s=document.currentScript,base=s.src.replace(/wix\/embed\.js.*$/,''),page=s.getAttribute('data-page');
var d=document,h=d.documentElement;h.lang='en';h.className='no-js';
var W=window.innerWidth;if(W>=1000&&W<1280){h.style.zoom=(W/1280).toFixed(4);}
var m=d.createElement('meta');m.name='viewport';m.content='width=device-width,initial-scale=1';d.head.appendChild(m);
var l=d.createElement('link');l.rel='stylesheet';l.href=base+'assets/css/bridge.css';d.head.appendChild(l);
var w=d.createElement('link');w.rel='stylesheet';w.href=base+'wix/wix.css';d.head.appendChild(w);
fetch(base+'wix/pages/'+page+'.html',{cache:'no-cache'}).then(function(r){return r.text()}).then(function(t){
 d.body.innerHTML=t;d.body.setAttribute('data-wix-page',page);
 var j=d.createElement('script');j.src=base+'assets/js/bridge.js';d.body.appendChild(j);});
})();