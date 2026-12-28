
/* ===== Per-tool pages =====
   Every tool gets its own page at ?tool=<id> (for example ?tool=emi-tool):
   its own title, description, breadcrumb, how-to steps, FAQ and related
   tools. The tool itself is moved into the page, so all of its existing
   buttons, inputs and results keep working exactly as before. Old links
   like #emi-tool and #/tool/emi-tool open the same page. */
(function(){
"use strict";
function $(id){return document.getElementById(id);}
function txt(el){return el?el.textContent.replace(/\s+/g," ").trim():"";}
function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}

var CAT_LABEL={security:"Security",calculator:"Calculators",developer:"Developer",network:"Network / DevOps",company:"Company / Office",converters:"File Converters",student:"Student / Utilities",image:"Image Tools",pdf:"PDF Tools",social:"Text & Social",business:"Business",design:"Design"};
var ALIAS={};
var CHAT_ALIAS={"Hash Generator":"hash-tool","JWT Decoder":"jwt-tool","Base64 Encode / Decode":"base64-tool","JSON ↔ XML Converter":"json-xml-tool","JSON ↔ YAML Converter":"json-yaml-tool","Markdown ↔ HTML Converter":"md-tool","Audio to WAV Converter":"audio-tool","ZIP Creator":"zip-create-tool","ZIP Extractor":"zip-extract-tool"};

/* ---- catalog: built from the All Tools cards, plus the 2 website checks ---- */
var catalog=[],byId={},byTitle={};
function addTool(t){if(byId[t.id])return;byId[t.id]=t;byTitle[t.title]=t.id;catalog.push(t);}
addTool({id:"link-checker",title:"Scam Link Checker",cat:"security",iconText:"LINK",
  desc:"Paste a suspicious link from WhatsApp, SMS or email and see how risky it is — with every danger sign explained in simple language."});
addTool({id:"website-score",title:"Website Safety Check",cat:"security",iconText:"WEB",
  desc:"Get a quick security score for any website before you pay on it or share personal information with it."});
document.querySelectorAll("#toolGrid .tool-link").forEach(function(card){
  var m=(card.getAttribute("href")||"").match(/(?:[?&]tool=|#)([a-z0-9-]+)/);
  if(!m)return;
  var ic=card.querySelector(".ic");
  addTool({id:m[1],title:txt(card.querySelector("h3")),desc:txt(card.querySelector("p")),
    cat:card.getAttribute("data-cat")||"student",iconNode:ic?ic.cloneNode(true):null,
    iconText:ic?txt(ic):""});
});
/* old favourites/recents pointed at the combined #dev-tools card */
try{["cybershield_favourites_v1","cybershield_recent_v1"].forEach(function(k){
  var list=JSON.parse(window.localStorage.getItem(k)||"[]"),changed=false;
  list.forEach(function(r){
    if(r.href==="#dev-tools"){r.href="?tool=hash-tool";r.title="Hash Generator";r.icon="SHA";changed=true;}
    else if(/^#[a-z0-9-]+$/.test(r.href||"")){r.href="?tool="+r.href.slice(1);changed=true;}
  });
  if(changed)window.localStorage.setItem(k,JSON.stringify(list));
});}catch(e){}
function resolve(id){return byId[id]?id:(ALIAS[id]&&byId[ALIAS[id]]?ALIAS[id]:null);}

/* ---- page skeleton ---- */
var page=$("toolPage");
if(!page||!catalog.length)return;
var crumbs=el("nav","tp-crumbs");crumbs.setAttribute("aria-label","Breadcrumb");
var head=el("div","tp-head");
var headText=el("div");
var catTag=el("span","tp-cat");
var h1=el("h1");h1.tabIndex=-1;
var descP=el("p","tp-desc");
headText.appendChild(catTag);headText.appendChild(h1);headText.appendChild(descP);
var chips=el("div","tp-chips");
var slot=el("div","tp-slot");
var howBlock=el("div","tp-block");
var aboutBlock=el("div","tp-block");
var faqBlock=el("div","tp-block");
var relBlock=el("div","tp-block");
var prevNext=el("nav","tp-prevnext");prevNext.setAttribute("aria-label","Previous and next tool");
var backRow=el("div","tp-back");
[crumbs,head,chips,slot,howBlock,aboutBlock,faqBlock,relBlock,prevNext,backRow].forEach(function(n){page.appendChild(n);});

var current=null,moved=[],homeScrollY=0;
var HOME=window.__CS_HOME||{title:document.title,
  desc:(document.querySelector('meta[name="description"]')||{}).content||"",
  canonical:(document.querySelector('link[rel="canonical"]')||{}).href||""};
function setMeta(name,content,isProp){
  var sel=isProp?'meta[property="'+name+'"]':'meta[name="'+name+'"]';
  var m=document.querySelector(sel);
  if(m&&content!=null)m.setAttribute("content",content);
}
function toolUrl(id){return location.pathname+"?tool="+encodeURIComponent(id);}
function pushUrl(url,mode){
  if(mode==="none")return;
  try{
    if(mode==="replace")history.replaceState({toolPage:1},"",url);
    else history.pushState({toolPage:1},"",url);
  }catch(e){
    /* sandboxed frames can refuse pushState — fall back to a hash route */
    var m=url.match(/[?&]tool=([a-z0-9-]+)/);
    try{location.hash=m?"/tool/"+m[1]:"";}catch(err){}
  }
}
function restoreMoved(){
  moved.forEach(function(m){
    m.unit.classList.remove("in-tool-page");
    if(m.placeholder.parentNode)m.placeholder.parentNode.insertBefore(m.unit,m.placeholder);
    if(m.placeholder.parentNode)m.placeholder.parentNode.removeChild(m.placeholder);
  });
  moved=[];
}
function unitsFor(id){
  var list=[],main=$(id);
  if(main)list.push(main);
  return list;
}
function longDesc(tool,unit){
  if(!unit)return tool.desc;
  var sec=unit.querySelector(".sec-head p");
  if(sec&&txt(sec))return txt(sec);
  var guide=unit.querySelector(".guide-line");
  if(guide&&txt(guide))return txt(guide);
  return tool.desc;
}
function privacyLine(id){
  if(id==="password-breach")return "Your password itself never leaves your browser — only the first 5 characters of its scrambled hash are sent to Have I Been Pwned, which is not enough to reveal the password.";
  return "Everything runs inside your own browser — what you type or select here is not uploaded to any server, and nothing is saved after you close the page.";
}
function rememberRecent(tool){
  try{
    var key="cybershield_recent_v1";
    var list=JSON.parse(window.localStorage.getItem(key)||"[]").filter(function(r){return r.href!=="?tool="+tool.id&&r.href!=="#"+tool.id;});
    list.unshift({href:"?tool="+tool.id,title:tool.title,icon:tool.iconText||"•"});
    list=list.slice(0,6);
    window.localStorage.setItem(key,JSON.stringify(list));
    var row=$("recentRow"),chipsBox=$("recentChips");
    if(row&&chipsBox){
      row.hidden=false;chipsBox.innerHTML="";
      list.forEach(function(item){
        var a=el("a","quick-chip");a.href=item.href;a.setAttribute("data-recent-title",item.title);
        a.appendChild(el("span","qic",item.icon||"•"));
        a.appendChild(document.createTextNode(item.title));
        chipsBox.appendChild(a);
      });
    }
  }catch(e){}
}
function relatedCard(t){
  var a=el("a","tool-link");a.href="?tool="+t.id;
  if(t.iconNode)a.appendChild(t.iconNode.cloneNode(true));
  else{var ic=el("span","ic",t.iconText||"•");a.appendChild(ic);}
  a.appendChild(el("h3",null,t.title));
  a.appendChild(el("p",null,t.desc));
  return a;
}
function buildPage(tool){
  var unit=unitsFor(tool.id)[0];
  var about=longDesc(tool,unit);
  var catLabel=CAT_LABEL[tool.cat]||"All Tools";
  /* breadcrumb */
  crumbs.innerHTML="";
  var home=el("a",null,"Home");home.href="#top";crumbs.appendChild(home);
  crumbs.appendChild(el("span","sep","›"));
  var all=el("a",null,"All Tools");all.href="#all-tools";crumbs.appendChild(all);
  crumbs.appendChild(el("span","sep","›"));
  var cat=el("a",null,catLabel);cat.href="#all-tools";cat.setAttribute("data-tp-cat",tool.cat);crumbs.appendChild(cat);
  crumbs.appendChild(el("span","sep","›"));
  var cur=el("span",null,tool.title);cur.setAttribute("aria-current","page");crumbs.appendChild(cur);
  /* heading */
  head.innerHTML="";
  if(tool.iconNode)head.appendChild(tool.iconNode.cloneNode(true));
  else head.appendChild(el("span","ic",tool.iconText||"•"));
  catTag.textContent=catLabel;
  h1.textContent=tool.title;
  descP.textContent=tool.desc;
  head.appendChild(headText);
  /* trust chips */
  chips.innerHTML="";
  ["Free forever","No signup","Works on mobile"].forEach(function(c){
    var s=el("span");s.appendChild(el("b",null,"✓"));s.appendChild(document.createTextNode(c));chips.appendChild(s);
  });
  var priv=el("span");priv.appendChild(el("b",null,"✓"));
  priv.appendChild(document.createTextNode(tool.id==="password-breach"?"Password never leaves your browser":"Runs in your browser — nothing uploaded"));
  chips.appendChild(priv);
  /* how to use — steps from the tool's own fields and main button */
  howBlock.innerHTML="";
  howBlock.appendChild(el("h2",null,"How to use the "+tool.title));
  var howCard=el("div","card"),steps=el("ol","tp-steps");
  var labels=[];
  if(unit)unit.querySelectorAll("label.field-label").forEach(function(l){
    var t=txt(l).replace(/[:：]\s*$/,"");
    if(t&&labels.indexOf(t)===-1&&labels.length<4)labels.push(t);
  });
  var mainBtn=unit?unit.querySelector(".btn:not(.ghost)"):null;
  var btnText=mainBtn?txt(mainBtn):"";
  if(labels.length){
    var li1=el("li");li1.appendChild(el("b",null,"Fill in the details: "));
    li1.appendChild(document.createTextNode(labels.join(", ")+"."));steps.appendChild(li1);
  }else{
    steps.appendChild(el("li",null,"Open the tool above — it is ready to use, with nothing to install."));
  }
  if(btnText){
    var li2=el("li");li2.appendChild(el("b",null,"Press “"+btnText+"”"));
    li2.appendChild(document.createTextNode(" and the result appears on this page itself."));steps.appendChild(li2);
  }
  var hasCopy=unit&&/copy|download/i.test(unit.textContent);
  steps.appendChild(el("li",null,hasCopy?"Copy or download the result if you need it, or change the values and run it again — it is unlimited and free.":"Read the result, then change the values and run it again as many times as you like — it is unlimited and free."));
  howCard.appendChild(steps);howBlock.appendChild(howCard);
  /* about */
  aboutBlock.innerHTML="";
  aboutBlock.appendChild(el("h2",null,"About this tool"));
  var aboutCard=el("div","card");
  aboutCard.appendChild(el("p",null,about));
  aboutCard.appendChild(el("p",null,"The "+tool.title+" is one of the free "+catLabel.toLowerCase()+" tools on CyberShield Tools, made for students, creators, engineers and small businesses in India. "+privacyLine(tool.id)));
  aboutBlock.appendChild(aboutCard);
  /* FAQ */
  faqBlock.innerHTML="";
  faqBlock.appendChild(el("h2",null,tool.title+" — questions"));
  var faqs=[
    ["Is the "+tool.title+" really free?","Yes — completely free, with no locked results and no limit on how many times you use it. To keep them free, CyberShield Tools may show clearly labelled advertisements in future."],
    ["Do I need to sign up or install anything?","No. There is no account, no OTP and nothing to install. Open this page on any phone or computer and use the tool straight away."],
    ["Is my data uploaded or saved anywhere?",privacyLine(tool.id)],
    ["Does it work on a mobile phone?","Yes. Every CyberShield tool is built mobile-first and works in any modern phone or desktop browser."]
  ];
  faqs.forEach(function(f){
    var d=el("details");d.appendChild(el("summary",null,f[0]));d.appendChild(el("p",null,f[1]));faqBlock.appendChild(d);
  });
  /* related tools — same category first */
  relBlock.innerHTML="";
  relBlock.appendChild(el("h2",null,"Related "+catLabel.toLowerCase()+" tools"));
  var relGrid=el("div","tp-related");
  var same=catalog.filter(function(t){return t.cat===tool.cat&&t.id!==tool.id;});
  var idx=catalog.indexOf(tool);
  var ordered=same.slice().sort(function(a,b){
    return ((catalog.indexOf(a)-idx+catalog.length)%catalog.length)-((catalog.indexOf(b)-idx+catalog.length)%catalog.length);
  }).slice(0,6);
  if(ordered.length<3){
    catalog.forEach(function(t){if(ordered.length<6&&t.id!==tool.id&&ordered.indexOf(t)===-1)ordered.push(t);});
  }
  ordered.forEach(function(t){relGrid.appendChild(relatedCard(t));});
  relBlock.appendChild(relGrid);
  /* previous / next */
  prevNext.innerHTML="";
  var prev=catalog[(idx-1+catalog.length)%catalog.length];
  var next=catalog[(idx+1)%catalog.length];
  [[prev,"← Previous tool","tp-pn"],[next,"Next tool →","tp-pn next"]].forEach(function(pair){
    var a=el("a",pair[2]);a.href="?tool="+pair[0].id;
    a.appendChild(el("small",null,pair[1]));a.appendChild(el("b",null,pair[0].title));
    prevNext.appendChild(a);
  });
  /* back row */
  backRow.innerHTML="";
  var back=el("a","btn","← Back to All Tools");back.href="#all-tools";backRow.appendChild(back);
  var dir=el("a","btn ghost","Browse every tool page");dir.href="#tool-directory";backRow.appendChild(dir);
  return {about:about,faqs:faqs,catLabel:catLabel};
}
function setToolMeta(tool,info){
  var title=tool.title+" — Free Online Tool | CyberShield Tools";
  var desc=(info.about+" Free, no signup, runs in your browser.").slice(0,300);
  document.title=title;
  setMeta("description",desc);
  setMeta("og:title",title,true);setMeta("og:description",desc,true);
  setMeta("og:url","https://cybershield-tools.pages.dev/?tool="+tool.id,true);
  setMeta("twitter:title",title);setMeta("twitter:description",desc);
  var canon=document.querySelector('link[rel="canonical"]');
  if(canon)canon.href="https://cybershield-tools.pages.dev/?tool="+tool.id;
  var old=$("tpJsonLd");if(old)old.parentNode.removeChild(old);
  var ld=document.createElement("script");ld.type="application/ld+json";ld.id="tpJsonLd";
  ld.textContent=JSON.stringify({"@context":"https://schema.org","@graph":[
    {"@type":"WebApplication","name":tool.title+" — CyberShield Tools",
     "url":"https://cybershield-tools.pages.dev/?tool="+tool.id,
     "applicationCategory":"UtilitiesApplication","operatingSystem":"Any (web browser)",
     "description":info.about,"offers":{"@type":"Offer","price":"0","priceCurrency":"INR"}},
    {"@type":"BreadcrumbList","itemListElement":[
      {"@type":"ListItem","position":1,"name":"Home","item":"https://cybershield-tools.pages.dev/"},
      {"@type":"ListItem","position":2,"name":"All Tools","item":"https://cybershield-tools.pages.dev/#all-tools"},
      {"@type":"ListItem","position":3,"name":info.catLabel,"item":"https://cybershield-tools.pages.dev/#all-tools"},
      {"@type":"ListItem","position":4,"name":tool.title,"item":"https://cybershield-tools.pages.dev/?tool="+tool.id}]},
    {"@type":"FAQPage","mainEntity":info.faqs.map(function(f){
      return {"@type":"Question","name":f[0],"acceptedAnswer":{"@type":"Answer","text":f[1]}};})}
  ]});
  document.head.appendChild(ld);
}
function setHomeMeta(){
  document.title=HOME.title;
  setMeta("description",HOME.desc);
  setMeta("og:title","CyberShield Tools — Free Scam Link Checker & 181 Online Tools",true);
  setMeta("og:description",HOME.desc,true);
  setMeta("og:url","https://cybershield-tools.pages.dev/",true);
  setMeta("twitter:title","CyberShield Tools — Free Scam Link Checker & 181 Online Tools");
  setMeta("twitter:description",HOME.desc);
  var canon=document.querySelector('link[rel="canonical"]');
  if(canon&&HOME.canonical)canon.href=HOME.canonical;
  var old=$("tpJsonLd");if(old)old.parentNode.removeChild(old);
}
function openTool(id,opts){
  opts=opts||{};
  id=resolve(id);if(!id)return false;
  var tool=byId[id];
  if(current===id){window.scrollTo({top:0,behavior:"instant"});return true;}
  if(!current)homeScrollY=window.scrollY||0;
  restoreMoved();
  var info=buildPage(tool);
  slot.innerHTML="";
  unitsFor(id).forEach(function(unit){
    var ph=document.createComment("tool-page-placeholder:"+id);
    unit.parentNode.insertBefore(ph,unit);
    unit.classList.add("in-tool-page");
    slot.appendChild(unit);
    moved.push({unit:unit,placeholder:ph});
  });
  current=id;
  document.querySelectorAll("#sideList a[aria-current]").forEach(function(l){l.removeAttribute("aria-current");});
  document.body.classList.add("tool-page-open");
  document.body.classList.toggle("pdf-workspace-open",id==="pdf-compress-tool"||id==="pdf-editor-tool");
  page.hidden=false;
  setToolMeta(tool,info);
  pushUrl(toolUrl(id),opts.history||"push");
  rememberRecent(tool);
  window.scrollTo({top:0,behavior:"instant"});
  if(opts.focus)h1.focus({preventScroll:true});
  return true;
}
function closeTool(opts){
  opts=opts||{};
  if(!current)return;
  var was=current;current=null;
  restoreMoved();
  document.body.classList.remove("tool-page-open");
  document.body.classList.remove("pdf-workspace-open");
  page.hidden=true;
  setHomeMeta();
  if(opts.history!=="none"){
    pushUrl(location.pathname+(opts.target?"#"+opts.target:""),opts.history||"push");
  }
  if(opts.scroll===false)return;
  if(opts.target==="top"||!opts.target&&opts.toTop){window.scrollTo({top:0,behavior:"smooth"});return;}
  if(opts.target){
    var t=$(opts.target);
    if(t){t.scrollIntoView({behavior:"smooth",block:"start"});return;}
  }
  if(opts.restoreScroll){window.scrollTo(0,homeScrollY);return;}
  var card=document.querySelector('#toolGrid .tool-link[href="?tool='+was+'"]');
  if(card){card.scrollIntoView({behavior:"smooth",block:"center"});return;}
  var all=$("all-tools");if(all)all.scrollIntoView({behavior:"smooth",block:"start"});
}
function applyCategory(cat){
  var pill=document.querySelector('.filter-btn[data-filter="'+cat+'"]');
  if(pill)pill.click();
  var all=$("all-tools");
  if(all)all.scrollIntoView({behavior:"smooth",block:"start"});
}

/* ---- link interception: tool links open tool pages, home links go home ---- */
document.addEventListener("click",function(e){
  if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var t=e.target;
  /* Shield Assistant "Open <tool>" buttons */
  var chatBtn=t.closest?t.closest(".chat-open-btn"):null;
  if(chatBtn){
    var label=(chatBtn.getAttribute("aria-label")||"").replace(/^Open the /,"").replace(/ tool$/,"");
    var cid=byTitle[label]||CHAT_ALIAS[label];
    if(cid&&resolve(cid)){
      e.preventDefault();e.stopPropagation();
      var panel=$("chatPanel"),fab=$("chatFab");
      if(panel)panel.classList.remove("open");
      if(fab){fab.setAttribute("aria-expanded","false");fab.setAttribute("aria-label","Open Shield Assistant chat to find a tool. Drag to move it anywhere on screen.");}
      openTool(cid,{history:"push",focus:true});
    }
    return;
  }
  if(t.closest&&t.closest(".chat-cat-btn")&&current){closeTool({history:"push",scroll:false});return;}
  var a=t.closest?t.closest("a"):null;
  if(!a)return;
  var href=a.getAttribute("href")||"";
  var qm=href.match(/(?:^|[?&])tool=([a-z0-9-]+)/);
  if(qm&&resolve(qm[1])){e.preventDefault();openTool(qm[1],{history:"push",focus:true});return;}
  if(href.charAt(0)!=="#")return;
  var id=href.slice(1);
  if(id.indexOf("/tool/")===0){
    var rid=id.slice(6);
    if(resolve(rid)){e.preventDefault();openTool(rid,{history:"push",focus:true});}
    return;
  }
  if(resolve(id)){e.preventDefault();openTool(id,{history:"push",focus:true});return;}
  if(!current)return;
  if(id==="main-content"){e.preventDefault();h1.focus({preventScroll:true});window.scrollTo(0,0);return;}
  var tpCat=a.getAttribute("data-tp-cat");
  if(tpCat){e.preventDefault();closeTool({history:"push",scroll:false});applyCategory(tpCat);return;}
  if(a.closest&&a.closest("#sideList")){closeTool({history:"push",scroll:false});return;}
  e.preventDefault();
  closeTool({history:"push",target:id||"top"});
},true);

/* Ctrl+K from a tool page goes home first, then the search handler runs */
document.addEventListener("keydown",function(e){
  if(current&&(e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"){
    closeTool({history:"push",scroll:false});
  }
},true);

function routeFromUrl(){
  var params=new URLSearchParams(location.search);
  var q=params.get("tool");
  if(q&&resolve(q))return{tool:resolve(q)};
  var hash=location.hash.slice(1);
  if(hash.indexOf("/tool/")===0&&resolve(hash.slice(6)))return{tool:resolve(hash.slice(6))};
  if(hash&&resolve(hash))return{tool:resolve(hash)};
  return{tool:null,hash:hash,cat:params.get("cat")};
}
window.addEventListener("popstate",function(){
  var r=routeFromUrl();
  if(r.tool)openTool(r.tool,{history:"none",focus:false});
  else if(current)closeTool({history:"none",target:r.hash||null,restoreScroll:!r.hash});
});
window.addEventListener("hashchange",function(){
  var r=routeFromUrl();
  if(r.tool&&r.tool!==current)openTool(r.tool,{history:"replace",focus:false});
  else if(!r.tool&&current&&r.hash)closeTool({history:"replace",target:r.hash});
});

/* ---- first load: ?tool=, #/tool/, old #tool links, ?cat= ---- */
var initial=routeFromUrl();
if(initial.tool){
  openTool(initial.tool,{history:"replace",focus:false});
}else if(initial.cat&&CAT_LABEL[initial.cat]){
  setTimeout(function(){applyCategory(initial.cat);},60);
}
window.CyberShieldToolPages={open:function(id){return openTool(id,{history:"push",focus:true});},
  close:function(opts){closeTool(opts||{history:"push"});},catalog:catalog};
})();
