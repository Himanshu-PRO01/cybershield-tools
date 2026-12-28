
(function(){
"use strict";
var menu=document.getElementById("sideMenu");
var toggle=document.getElementById("sideToggle");
var panel=document.getElementById("sidePanel");
var closeBtn=document.getElementById("sideClose");
var list=document.getElementById("sideList");
if(!menu||!toggle||!panel||!list)return;
var links=Array.prototype.slice.call(list.querySelectorAll("a[data-spy]"));
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
function behavior(){return reduced.matches?"auto":"smooth";}
function isDesktop(){return window.matchMedia("(min-width: 1024px)").matches;}

/* --- mobile open / close --- */
function setOpen(open,focusToggle){
  menu.classList.toggle("open",open);
  toggle.setAttribute("aria-expanded",open?"true":"false");
  toggle.setAttribute("aria-label",open?"Close quick menu":"Open quick menu");
  if(focusToggle)toggle.focus();
}
toggle.addEventListener("click",function(){
  setOpen(!menu.classList.contains("open"),false);
});
if(closeBtn)closeBtn.addEventListener("click",function(){setOpen(false,true);});
document.addEventListener("click",function(e){
  if(menu.classList.contains("open")&&!menu.contains(e.target))setOpen(false,false);
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&menu.classList.contains("open"))setOpen(false,true);
});

/* --- scrollspy: highlight current section + auto-scroll the menu itself --- */
var spyTargets=[
  ["malicious","malicious-check"],
  ["all-tools","all-tools"],
  ["security","message-checker"],
  ["security","password"],
  ["security","password-breach"],
  ["security","upi-checker"],
  ["security","qr-scanner-tool"],
  ["developer","dev-tools"],
  ["developer","engineer-tools"],
  ["network","network-tools"],
  ["company","company-tools"],
  ["converters","file-converters"],
  ["calculator","calculator-tools"],
  ["student","student-more-tools"],
  ["social","text-tools"],
  ["developer","developer-more-tools"],
  ["design","design-tools"],
  ["image","image-more-tools"],
  ["pdf","pdf-file-tools"],
  ["business","social-business-tools"],
  ["student","utility-tools"],
  ["security","security-more-tools"],
  ["safety","safety"],
  ["safety","emergency"],
  ["safety","about"],
  ["faq","faq"],
  ["faq","privacy"],
  ["faq","contact"]
].map(function(pair){return{key:pair[0],el:document.getElementById(pair[1])};})
 .filter(function(t){return !!t.el;});

var activeKey=null;
function ensureMenuItemVisible(link){
  if(list.scrollHeight<=list.clientHeight)return;
  var top=link.offsetTop,bottom=top+link.offsetHeight;
  if(top<list.scrollTop){
    list.scrollTo({top:Math.max(0,top-8),behavior:behavior()});
  }else if(bottom>list.scrollTop+list.clientHeight){
    list.scrollTo({top:bottom-list.clientHeight+8,behavior:behavior()});
  }
}
function setActive(key){
  if(key===activeKey)return;
  activeKey=key;
  links.forEach(function(link){
    var on=link.getAttribute("data-spy")===key;
    link.classList.toggle("active",on);
    if(on){link.setAttribute("aria-current","location");ensureMenuItemVisible(link);}
    else link.removeAttribute("aria-current");
  });
}
function currentKey(){
  var probe=window.scrollY+Math.max(150,window.innerHeight*0.35);
  var key="top";
  spyTargets.forEach(function(t){
    var top=t.el.getBoundingClientRect().top+window.scrollY;
    if(top<=probe)key=t.key;
  });
  /* In the All Tools grid, highlight the active category filter if one is chosen. */
  if(key==="all-tools"){
    var pressed=document.querySelector('.filter-btn[aria-pressed="true"]');
    var f=pressed?pressed.getAttribute("data-filter"):null;
    if(f&&f!=="all")key=f;
  }
  return key;
}
var ticking=false;
function onScroll(){
  if(ticking)return;
  ticking=true;
  window.requestAnimationFrame(function(){
    ticking=false;
    setActive(currentKey());
  });
}
window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",onScroll);
setActive(currentKey());

/* --- menu link clicks: scroll (+ category filter for tool categories) --- */
links.forEach(function(link){
  link.addEventListener("click",function(e){
    e.preventDefault();
    var filter=link.getAttribute("data-filter");
    if(filter){
      var search=document.getElementById("toolSearch");
      if(search&&search.value)search.value="";
      var pill=document.querySelector('.filter-btn[data-filter="'+filter+'"]');
      if(pill)pill.click();
    }
    var hash=link.getAttribute("href");
    if(!hash||hash.charAt(0)!=="#")return;
    var target=hash.length>1?document.querySelector(hash):null;
    if(!isDesktop())setOpen(false,false);
    setActive(link.getAttribute("data-spy"));
    if(hash==="#top"||!target){
      window.scrollTo({top:0,behavior:behavior()});
    }else{
      target.scrollIntoView({behavior:behavior(),block:"start"});
    }
    try{window.history.replaceState(null,"",hash);}catch(err){}
  });
});
})();
