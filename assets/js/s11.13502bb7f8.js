
/* ===== Info pages =====
   About, Contact, FAQ and the legal pages each get their own real URL at
   ?page=<slug> (for example ?page=privacy-policy): its own title,
   description, canonical URL and breadcrumb, so the page can be linked,
   bookmarked and indexed on its own. The existing section is moved into
   the page, so its content, form and buttons keep working exactly as
   before. Old links like #privacy open the same page. */
(function(){
"use strict";
function $(id){return document.getElementById(id);}
function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}

var SITE="https://cybershield-tools.pages.dev/";
var PAGES={
  "about":{id:"about",title:"About CyberShield Tools",type:"AboutPage",
    desc:"CyberShield Tools is 181 free browser-based tools made in India by Himanshu — scam checkers, PDF and photo compressors, calculators and converters. No signup, nothing uploaded."},
  "contact":{id:"contact",title:"Contact",type:"ContactPage",
    desc:"Contact CyberShield Tools: suggest a tool, report a mistake, or send a business, privacy or DMCA enquiry by email."},
  "faq":{id:"faq",title:"Frequently Asked Questions",type:"WebPage",
    desc:"Answers about CyberShield Tools: are the tools free, is your data saved, how the password breach checker works, and what to do if you have been defrauded."},
  "privacy-policy":{id:"privacy",title:"Privacy Policy",type:"WebPage",
    desc:"CyberShield Tools privacy policy: tool inputs and files stay in your browser, there are no accounts, and how cookies, future advertising and consent work."},
  "cookie-policy":{id:"cookies",title:"Cookie Policy",type:"WebPage",
    desc:"CyberShield Tools cookie policy: the essential browser storage we use, advertising cookies, and how to accept, reject or change your choice."},
  "terms-of-use":{id:"terms",title:"Terms of Use",type:"WebPage",
    desc:"CyberShield Tools terms of use: acceptable use of the free tools, limits of pattern-based results, and availability."},
  "disclaimer":{id:"disclaimer",title:"Disclaimer",type:"WebPage",
    desc:"CyberShield Tools disclaimer: checks are pattern-based and a clean result is not a guarantee of safety. Always verify through official channels."},
  "dmca":{id:"dmca",title:"DMCA / Copyright Takedown",type:"WebPage",
    desc:"How to send a copyright takedown notice to CyberShield Tools."}
};
var ORDER=["about","contact","faq","privacy-policy","cookie-policy","terms-of-use","disclaimer","dmca"];
var ALIAS={"privacy":"privacy-policy","cookies":"cookie-policy","terms":"terms-of-use"};
var LEGACY={};ORDER.forEach(function(slug){LEGACY[PAGES[slug].id]=slug;});
function resolve(slug){return PAGES[slug]?slug:(ALIAS[slug]||null);}

/* tool ids, so a tool link clicked from an info page is left to the tool router */
var toolIds={"link-checker":1,"website-score":1};
document.querySelectorAll("#toolGrid .tool-link").forEach(function(card){
  var m=(card.getAttribute("href")||"").match(/(?:[?&]tool=|#)([a-z0-9-]+)/);
  if(m)toolIds[m[1]]=1;
});

var page=$("infoPage");
if(!page)return;
var crumbs=el("nav","tp-crumbs");crumbs.setAttribute("aria-label","Breadcrumb");
var slot=el("div","ip-slot");
var links=el("nav","ip-links");links.setAttribute("aria-label","About, contact and legal pages");
var backRow=el("div","ip-back");
[crumbs,slot,links,backRow].forEach(function(n){page.appendChild(n);});

var current=null,moved=null;
var HOME=window.__CS_HOME||{title:document.title,
  desc:(document.querySelector('meta[name="description"]')||{}).content||"",
  ogTitle:(document.querySelector('meta[property="og:title"]')||{}).content||"",
  canonical:(document.querySelector('link[rel="canonical"]')||{}).href||SITE};
function setMeta(name,content,isProp){
  var sel=isProp?'meta[property="'+name+'"]':'meta[name="'+name+'"]';
  var m=document.querySelector(sel);
  if(m&&content!=null)m.setAttribute("content",content);
}
function pageUrl(slug){return location.pathname+"?page="+encodeURIComponent(slug);}
function pushUrl(url,mode){
  if(mode==="none")return;
  try{
    if(mode==="replace")history.replaceState({infoPage:1},"",url);
    else history.pushState({infoPage:1},"",url);
  }catch(e){
    /* sandboxed frames can refuse pushState — fall back to a hash route */
    var m=url.match(/[?&]page=([a-z0-9-]+)/);
    try{location.hash=m?"/page/"+m[1]:"";}catch(err){}
  }
}
function restoreMoved(){
  if(!moved)return;
  if(moved.placeholder.parentNode)moved.placeholder.parentNode.insertBefore(moved.unit,moved.placeholder);
  if(moved.placeholder.parentNode)moved.placeholder.parentNode.removeChild(moved.placeholder);
  moved=null;
}
function setPageMeta(slug){
  var info=PAGES[slug],title=info.title+" | CyberShield Tools",url=SITE+"?page="+slug;
  document.title=title;
  setMeta("description",info.desc);
  setMeta("og:title",title,true);setMeta("og:description",info.desc,true);
  setMeta("og:url",url,true);
  setMeta("twitter:title",title);setMeta("twitter:description",info.desc);
  var canon=document.querySelector('link[rel="canonical"]');
  /* canonical stays on the page; ?page=/?corner= are app states only */
  var old=$("ipJsonLd");if(old)old.parentNode.removeChild(old);
  var ld=document.createElement("script");ld.type="application/ld+json";ld.id="ipJsonLd";
  ld.textContent=JSON.stringify({"@context":"https://schema.org","@graph":[
    {"@type":info.type,"name":info.title,"url":url,"description":info.desc,"inLanguage":"en",
     "isPartOf":{"@type":"WebSite","name":"CyberShield Tools","url":SITE}},
    {"@type":"BreadcrumbList","itemListElement":[
      {"@type":"ListItem","position":1,"name":"Home","item":SITE},
      {"@type":"ListItem","position":2,"name":info.title,"item":url}]}
  ]});
  document.head.appendChild(ld);
}
function setHomeMeta(){
  document.title=HOME.title;
  setMeta("description",HOME.desc);
  setMeta("og:title",HOME.ogTitle,true);setMeta("og:description",HOME.desc,true);
  setMeta("og:url",SITE,true);
  setMeta("twitter:title",HOME.ogTitle);setMeta("twitter:description",HOME.desc);
  var canon=document.querySelector('link[rel="canonical"]');
  if(canon&&HOME.canonical)canon.href=HOME.canonical;
  var old=$("ipJsonLd");if(old)old.parentNode.removeChild(old);
}
function openInfo(slug,opts){
  opts=opts||{};
  slug=resolve(slug);if(!slug)return false;
  var info=PAGES[slug],unit=$(info.id);
  if(!unit)return false;
  if(current===slug){window.scrollTo({top:0,behavior:"instant"});return true;}
  if(document.body.classList.contains("tool-page-open")&&window.CyberShieldToolPages){
    window.CyberShieldToolPages.close({history:"none",scroll:false});
  }
  restoreMoved();
  crumbs.innerHTML="";
  var home=el("a",null,"Home");home.href="#top";crumbs.appendChild(home);
  crumbs.appendChild(el("span","sep","›"));
  var cur=el("span",null,info.title);cur.setAttribute("aria-current","page");crumbs.appendChild(cur);
  slot.innerHTML="";
  var ph=document.createComment("info-page-placeholder:"+info.id);
  unit.parentNode.insertBefore(ph,unit);
  slot.appendChild(unit);
  moved={unit:unit,placeholder:ph};
  links.innerHTML="";
  ORDER.forEach(function(other){
    var a=el("a",null,PAGES[other].title.replace(" CyberShield Tools",""));
    a.href="?page="+other;
    if(other===slug)a.setAttribute("aria-current","page");
    links.appendChild(a);
  });
  backRow.innerHTML="";
  var back=el("a","btn","← Back to All Tools");back.href="#all-tools";backRow.appendChild(back);
  var other=el("a","btn ghost",slug==="contact"?"About CyberShield Tools":"Contact us");
  other.href="?page="+(slug==="contact"?"about":"contact");backRow.appendChild(other);
  current=slug;
  document.body.classList.add("info-page-open");
  page.hidden=false;
  setPageMeta(slug);
  pushUrl(pageUrl(slug),opts.history||"push");
  window.scrollTo({top:0,behavior:"instant"});
  if(opts.focus){
    var h=unit.querySelector("h2");
    if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
  }
  return true;
}
function closeInfo(opts){
  opts=opts||{};
  if(!current)return;
  current=null;
  restoreMoved();
  document.body.classList.remove("info-page-open");
  page.hidden=true;
  if(!opts.keepMeta)setHomeMeta();
  if(opts.history!=="none"){
    pushUrl(location.pathname+(opts.target?"#"+opts.target:""),opts.history||"push");
  }
  if(opts.scroll===false)return;
  if(opts.target&&opts.target!=="top"){
    var t=$(opts.target);
    if(t){t.scrollIntoView({behavior:"smooth",block:"start"});return;}
  }
  window.scrollTo({top:0,behavior:"smooth"});
}

document.addEventListener("click",function(e){
  if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var t=e.target;
  /* Shield Assistant tool buttons: leave opening to the tool router */
  if(current&&t.closest&&t.closest(".chat-open-btn")){
    closeInfo({history:"none",scroll:false,keepMeta:true});return;
  }
  var a=t.closest?t.closest("a"):null;
  if(!a)return;
  var href=a.getAttribute("href")||"";
  var pm=href.match(/(?:^|[?&])page=([a-z0-9-]+)/);
  if(pm&&resolve(pm[1])){e.preventDefault();openInfo(pm[1],{history:"push",focus:true});return;}
  if(!current)return;
  if(/(?:^|[?&])tool=/.test(href)){closeInfo({history:"none",scroll:false,keepMeta:true});return;}
  if(href.charAt(0)!=="#")return;
  var id=href.slice(1);
  if(id.indexOf("/page/")===0){
    if(resolve(id.slice(6))){e.preventDefault();openInfo(id.slice(6),{history:"push",focus:true});}
    return;
  }
  if(LEGACY[id]){e.preventDefault();openInfo(LEGACY[id],{history:"push",focus:true});return;}
  if(toolIds[id]){closeInfo({history:"none",scroll:false,keepMeta:true});return;}
  e.preventDefault();
  closeInfo({history:"push",target:id||"top"});
},true);

function routeFromUrl(){
  var params=new URLSearchParams(location.search);
  var q=params.get("page");
  if(q&&resolve(q))return{page:resolve(q)};
  var hash=location.hash.slice(1);
  if(hash.indexOf("/page/")===0&&resolve(hash.slice(6)))return{page:resolve(hash.slice(6))};
  if(LEGACY[hash])return{page:LEGACY[hash]};
  return{page:null,hash:hash,tool:params.get("tool")};
}
window.addEventListener("popstate",function(){
  var r=routeFromUrl();
  if(r.page)openInfo(r.page,{history:"none",focus:false});
  else if(current)closeInfo({history:"none",target:r.hash||null,keepMeta:!!r.tool,scroll:!r.tool});
});
window.addEventListener("hashchange",function(){
  var r=routeFromUrl();
  if(r.page&&r.page!==current)openInfo(r.page,{history:"replace",focus:false});
  else if(!r.page&&current&&r.hash)closeInfo({history:"replace",target:r.hash});
});

/* first load: ?page=, #/page/ and old #privacy-style links */
var initial=routeFromUrl();
if(initial.page)openInfo(initial.page,{history:"replace",focus:false});
window.CyberShieldInfoPages={open:function(slug){return openInfo(slug,{history:"push",focus:true});},
  close:function(){closeInfo({history:"push"});},pages:PAGES};
})();
