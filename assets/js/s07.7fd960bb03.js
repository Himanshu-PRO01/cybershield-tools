
/* Responsive UX helpers: header shadow, sticky toolbar state, pill centering,
   Enter-to-run, cookie-space measurement, result reveal, scrollable code blocks. */
(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
function behavior(){return reduced.matches?"auto":"smooth";}
function headerH(){var n=document.querySelector(".nav");return n?n.getBoundingClientRect().height:62;}

/* Header gains a shadow once the page scrolls */
var nav=document.querySelector(".nav");
var toolbar=document.getElementById("toolsToolbar");
var ticking=false;
function onScroll(){
  if(ticking)return;ticking=true;
  window.requestAnimationFrame(function(){
    ticking=false;
    if(nav)nav.classList.toggle("scrolled",window.scrollY>8);
    if(toolbar){
      var top=toolbar.getBoundingClientRect().top;
      toolbar.classList.toggle("is-stuck",top<=headerH()+9&&window.scrollY>0);
    }
  });
}
window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",onScroll);
onScroll();

/* Keep the active category pill visible inside its scrollable row */
function centrePill(pill){
  if(!pill)return;
  var row=pill.closest(".filter-row");
  if(!row||row.scrollWidth<=row.clientWidth)return;
  var pr=pill.getBoundingClientRect(),rr=row.getBoundingClientRect();
  if(pr.left>=rr.left+4&&pr.right<=rr.right-4)return; /* already fully visible */
  var target=pill.offsetLeft-(row.clientWidth-pill.offsetWidth)/2;
  row.scrollTo({left:Math.max(0,target),behavior:behavior()});
}
document.querySelectorAll(".filter-btn").forEach(function(btn){
  btn.addEventListener("click",function(){centrePill(btn);});
});

/* Enter runs the main action of single-line tools */
var ENTER={
  linkInput:"linkCheckBtn",siteInput:"siteCheckBtn",gstAmount:"gstBtn",
  cronInput:"cronBtn",qrText:"qrBtn",rePattern:"reBtn"
};
Object.keys(ENTER).forEach(function(id){
  var input=document.getElementById(id),btn=document.getElementById(ENTER[id]);
  if(!input||!btn)return;
  input.addEventListener("keydown",function(e){
    if(e.key==="Enter"){e.preventDefault();btn.click();}
  });
});
/* Enter in tool search opens the first matching tool */
var search=document.getElementById("toolSearch");
if(search)search.addEventListener("keydown",function(e){
  if(e.key!=="Enter")return;
  var first=document.querySelector('#toolGrid .tool-link:not([style*="display: none"])');
  if(first){e.preventDefault();first.click();}
});

/* Reserve exactly the cookie banner's height so it never covers content or the menu button */
var banner=document.getElementById("cookieBanner");
function measureConsent(){
  if(!banner||banner.hidden)return;
  var h=banner.getBoundingClientRect().height;
  if(h>0)document.documentElement.style.setProperty("--consent-space",Math.ceil(h+26)+"px");
}
if(banner&&"ResizeObserver" in window)new ResizeObserver(measureConsent).observe(banner);
window.addEventListener("resize",measureConsent);
measureConsent();

/* After a tap/click, bring a fresh result into view if it landed off-screen
   (common on phones where the result appears below the fold). */
var lastInteract=0;
["pointerdown","keydown"].forEach(function(ev){
  document.addEventListener(ev,function(){lastInteract=Date.now();},{passive:true});
});
function revealResult(box){
  if(Date.now()-lastInteract>2500)return;
  window.requestAnimationFrame(function(){
    var r=box.getBoundingClientRect();
    if(r.height===0)return;
    var topLimit=headerH()+12;
    if(r.top>window.innerHeight-110||r.bottom<topLimit){
      box.scrollIntoView({behavior:behavior(),block:"start"});
    }
  });
}
if("MutationObserver" in window){
  var mo=new MutationObserver(function(mutations){
    mutations.forEach(function(m){
      var el=m.target;
      var live={pwResult:1,textResult:1,chmodResult:1,invResult:1,colorResult:1};
      if(m.type==="attributes"&&!live[el.id]&&el.classList&&el.classList.contains("result")&&el.classList.contains("show")&&el.innerHTML.trim()){
        revealResult(el);
      }
      /* Make long code/output blocks keyboard-scrollable */
      if(el.querySelectorAll)el.querySelectorAll("pre.out:not([tabindex])").forEach(function(pre){
        pre.setAttribute("tabindex","0");
        pre.setAttribute("aria-label","Scrollable output");
      });
    });
  });
  document.querySelectorAll(".result").forEach(function(box){
    mo.observe(box,{attributes:true,attributeFilter:["class"],childList:true});
  });
  document.querySelectorAll("pre.out:not([tabindex])").forEach(function(pre){
    pre.setAttribute("tabindex","0");pre.setAttribute("aria-label","Scrollable output");
  });
}
})();
