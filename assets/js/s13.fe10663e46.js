
/* ===== Audience corners: ?corner=student | company-office | photo-pdf =====
   Each corner is its own page listing its tools; every card opens that
   tool's own ?tool= page. */
(function(){
"use strict";
function $(id){return document.getElementById(id);}
function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
var CORNERS={
  "student":{title:"Student Corner",
    desc:"Free student tools: photo and PDF size for exam and admission forms, CGPA, attendance, resume, word counter and study timers.",
    tools:["image-tool","pdf-compress-tool","pdf-merge-tool","pdf-split-tool","images-pdf-tool","resume-builder-tool","cgpa-percentage-tool","percentage-cgpa-tool","attendance-tool","marks-percentage-tool","percent-tool","age-tool","unit-tool","word-counter-tool","essay-word-counter-tool","citation-generator-tool","reading-time-tool","pomodoro-tool","countdown-timer-tool","stopwatch-tool","qr-tool","password","link-checker","meme-tool","fancy-tool","hashtag-tool"]},
  "company-office":{title:"Company/Office Corner",
    desc:"Free office and business tools: GST, invoice, salary, income tax, EMI, profit margin, receipts and PDF editing for shops, offices and freelancers.",
    tools:["gst-tool","invoice-tool","receipt-tool","margin-tool","markup-tool","break-even-tool","roi-tool","commission-tool","salary-calculator-tool","income-tax-tool","compound-interest-tool","simple-interest-tool","cagr-tool","loan-calculator-tool","inflation-tool","savings-goal-tool","fd-tool","rd-tool","ppf-tool","gratuity-tool","emi-tool","pdf-editor-tool","pdf-merge-tool","extract-pdf-text-tool","pdf-metadata-tool","qr-tool","word-counter-tool","extract-emails-tool","csv-tool","working-days-tool"]},
  "photo-pdf":{title:"Photo & PDF Corner",
    desc:"Compress, edit, crop, merge, split and convert photos and PDFs — every photo and PDF tool in one place, free and in your browser.",
    tools:["pdf-compress-tool","image-tool","pdf-editor-tool","crop-tool","rotate-tool","watermark-tool","meme-tool","img-convert-tool","svg-tool","images-pdf-tool","pdf-merge-tool","pdf-split-tool","text-pdf-tool","pdf-images-tool","pdf-pages-tool","pdf-numbers-tool","pdf-metadata-tool","extract-pdf-text-tool","favicon-tool","palette-tool","blur-image-tool","grayscale-image-tool","sepia-image-tool","invert-image-tool","image-border-tool","circle-crop-tool","placeholder-image-tool","image-ascii-tool","metadata-tool","social-resize-tool","youtube-thumbnail-tool"]}
};
var page=$("cornerPage");
if(!page||!window.CyberShieldToolPages)return;
var byId={};
window.CyberShieldToolPages.catalog.forEach(function(t){byId[t.id]=t;});
var current=null;
function setMeta(name,content,isProp){
  var m=document.querySelector(isProp?'meta[property="'+name+'"]':'meta[name="'+name+'"]');
  if(m)m.setAttribute("content",content);
}
function setCornerMeta(id){
  var c=CORNERS[id],title=c.title+" — Free Tools | CyberShield Tools";
  var desc=c.desc+" Free, no signup, runs in your browser.";
  var url="https://cybershield-tools.pages.dev/?corner="+id;
  document.title=title;
  setMeta("description",desc);setMeta("og:title",title,true);setMeta("og:description",desc,true);
  setMeta("og:url",url,true);setMeta("twitter:title",title);setMeta("twitter:description",desc);
  var canon=document.querySelector('link[rel="canonical"]');/* canonical stays on the page; ?page=/?corner= are app states only */
}
function setHomeMeta(){
  var h=window.__CS_HOME;if(!h)return;
  document.title=h.title;setMeta("description",h.desc);
  setMeta("og:title",h.ogTitle,true);setMeta("og:description",h.desc,true);
  setMeta("og:url","https://cybershield-tools.pages.dev/",true);
  setMeta("twitter:title",h.ogTitle);setMeta("twitter:description",h.desc);
  var canon=document.querySelector('link[rel="canonical"]');if(canon)canon.href=h.canonical;
}
function toolCard(t){
  var a=el("a","tool-link");a.href="?tool="+t.id;
  if(t.iconNode)a.appendChild(t.iconNode.cloneNode(true));
  else a.appendChild(el("span","ic",t.iconText||"•"));
  a.appendChild(el("h3",null,t.title));
  a.appendChild(el("p",null,t.desc));
  return a;
}
function openCorner(id,opts){
  opts=opts||{};
  if(!CORNERS[id])return false;
  var c=CORNERS[id];
  current=id;
  page.innerHTML="";
  var crumbs=el("nav","tp-crumbs");crumbs.setAttribute("aria-label","Breadcrumb");
  var home=el("a",null,"Home");home.href="#top";crumbs.appendChild(home);
  crumbs.appendChild(el("span","sep","›"));
  var cur=el("span",null,c.title);cur.setAttribute("aria-current","page");crumbs.appendChild(cur);
  page.appendChild(crumbs);
  var head=el("div","tp-head"),headText=el("div");
  headText.appendChild(el("span","tp-cat","Tool corner"));
  var h1=el("h1",null,c.title);h1.tabIndex=-1;headText.appendChild(h1);
  headText.appendChild(el("p","tp-desc",c.desc));
  head.appendChild(headText);page.appendChild(head);
  var grid=el("div","corner-page-grid");
  c.tools.forEach(function(tid){if(byId[tid])grid.appendChild(toolCard(byId[tid]));});
  page.appendChild(grid);
  var other=el("nav","corner-other");other.setAttribute("aria-label","Other corners");
  Object.keys(CORNERS).forEach(function(k){
    var a=el("a",null,CORNERS[k].title);a.href="?corner="+k;
    if(k===id)a.setAttribute("aria-current","page");
    other.appendChild(a);
  });
  var all=el("a",null,"All 181 tools");all.href="#all-tools";other.appendChild(all);
  page.appendChild(other);
  document.body.classList.add("corner-page-open");
  page.hidden=false;
  setCornerMeta(id);
  if(opts.history!=="none"){
    try{history[opts.history==="replace"?"replaceState":"pushState"]({cornerPage:1},"",location.pathname+"?corner="+id);}catch(e){}
  }
  window.scrollTo({top:0,behavior:"instant"});
  if(opts.focus)h1.focus({preventScroll:true});
  return true;
}
function closeCorner(opts){
  opts=opts||{};
  if(!current)return;
  current=null;
  document.body.classList.remove("corner-page-open");
  page.hidden=true;
  if(opts.meta!=="keep")setHomeMeta();
  if(opts.history&&opts.history!=="none"){
    try{history.pushState(null,"",location.pathname+(opts.target?"#"+opts.target:""));}catch(e){}
  }
}
document.addEventListener("click",function(e){
  if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest?e.target.closest("a"):null;
  if(!a)return;
  var href=a.getAttribute("href")||"";
  var cm=href.match(/(?:^|[?&])corner=(student|company-office|photo-pdf)/);
  if(cm){e.preventDefault();openCorner(cm[1],{history:"push",focus:true});return;}
  if(!current)return;
  if(/[?&]tool=/.test(href)||/[?&]page=/.test(href)){closeCorner({history:"none",meta:"keep"});return;}
  if(href.charAt(0)==="#"){
    e.preventDefault();
    var id=href.slice(1);
    closeCorner({history:"push",target:id||"top"});
    var t=id&&$(id);
    if(t)t.scrollIntoView({behavior:"smooth",block:"start"});
    else window.scrollTo({top:0,behavior:"smooth"});
  }
},true);
window.addEventListener("popstate",function(){
  var m=location.search.match(/[?&]corner=(student|company-office|photo-pdf)/);
  if(m)openCorner(m[1],{history:"none"});
  else if(current)closeCorner({history:"none"});
});
var initial=location.search.match(/[?&]corner=(student|company-office|photo-pdf)/);
if(initial)openCorner(initial[1],{history:"replace"});
window.CyberShieldCorners={open:function(id){return openCorner(id,{history:"push",focus:true});}};
})();
