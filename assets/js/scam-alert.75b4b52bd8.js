(function(){
    var SITE="https://cybershield-tools.pages.dev/";
    var ALERTS=[
      {cat:"Bank / KYC",title:"“Update KYC or your account will close”",
       how:"A message or call says your bank account, SIM or wallet will be blocked today unless you click a link and “verify” your details.",
       signs:["Link spelling looks slightly wrong","Asks for OTP, PIN or card number","Creates panic: “last day, act now”"],
       doText:"<b>Do not click.</b> Open your bank app yourself, or call the number on your card. Banks never ask for an OTP.",
       tool:"Check that link free",href:"?tool=link-checker"},
      {cat:"UPI / QR",title:"“Scan this QR and enter PIN to receive money”",
       how:"A buyer or “customer care” agent sends a QR code and says your refund or payment will come after you scan it and enter your UPI PIN.",
       signs:["PIN asked for receiving money","Amount already filled in the QR","Pressure to scan quickly"],
       doText:"<b>Never enter a PIN to receive money.</b> PIN means money leaves your account. Check the QR first.",
       tool:"Check a QR / UPI free",href:"?tool=upi-checker"},
      {cat:"Digital arrest",title:"“You are under digital arrest — stay on video call”",
       how:"A caller posing as police, CBI or customs says a parcel or account in your name is linked to a crime, and demands money to “clear” it.",
       signs:["Threat of immediate arrest","Told not to tell family","Money asked to a personal account"],
       doText:"<b>Hang up.</b> No agency arrests anyone on a video call or takes money this way. Report on helpline <b>1930</b>.",
       tool:"See emergency steps",href:"#emergency"},
      {cat:"Courier",title:"“Your parcel is stuck — pay a small fee”",
       how:"An SMS or WhatsApp message says your parcel cannot be delivered and asks you to pay ₹25–₹99 or update your address on a link.",
       signs:["You ordered nothing recently","Link is not the courier’s real site","Card details asked for a tiny fee"],
       doText:"<b>Do not pay.</b> Track the parcel only in the shopping app where you ordered it.",
       tool:"Check that link free",href:"?tool=link-checker"},
      {cat:"Jobs",title:"“Work from home — earn ₹3,000 a day”",
       how:"A message offers easy online tasks, then asks for a joining fee, “security deposit” or paid training before your first salary.",
       signs:["Salary too high for simple work","Money asked before joining","Only chat contact, no real office"],
       doText:"<b>Real jobs pay you — you never pay them.</b> Verify the company on its official website first.",
       tool:"Check the website free",href:"?tool=website-score"},
      {cat:"Electricity",title:"“Your power will be cut tonight — pay now”",
       how:"A message claims your electricity bill is unpaid and your connection will be disconnected unless you call a number or pay on a link.",
       signs:["Personal mobile number given","Payment link is not the board’s site","Threat of same-night disconnection"],
       doText:"<b>Check your bill in the official app only.</b> Electricity boards do not collect payment through chat links.",
       tool:"Check that message free",href:"?tool=message-checker"},
      {cat:"Customer care",title:"Fake customer-care numbers on search",
       how:"You search for a bank or app helpline and call the first number shown. It belongs to a fraudster who asks you to install an app or share an OTP.",
       signs:["Number found on a random website","Asked to install a screen-share app","OTP or PIN requested on call"],
       doText:"<b>Use only the number in the official app or on your card.</b> Never install apps on a caller’s instruction.",
       tool:"See emergency steps",href:"#emergency"},
      {cat:"Investment",title:"“Guaranteed profit” trading tips group",
       how:"A WhatsApp or Telegram group shows screenshots of huge profits and asks you to invest through their app or a personal account.",
       signs:["Guaranteed or fixed daily returns","Profit screenshots, no losses shown","Money to a personal UPI ID"],
       doText:"<b>No investment guarantees profit.</b> Use only SEBI-registered platforms you open yourself.",
       tool:"Check the website free",href:"?tool=website-score"},
      {cat:"OTP call",title:"“I am from the bank — share the OTP”",
       how:"A polite caller knows your name and says a fraud is happening on your account. To “stop” it, they ask for the OTP that just arrived.",
       signs:["OTP asked on a call","Caller creates urgency and fear","You did not start any transaction"],
       doText:"<b>Never share an OTP with anyone.</b> The OTP approves a payment from your account — hang up and call your bank.",
       tool:"Check your password free",href:"?tool=password-breach"},
      {cat:"Screen share",title:"“Install this app, I will fix it for you”",
       how:"A “support agent” asks you to install AnyDesk, TeamViewer or a similar app and read out a code — giving them full control of your phone.",
       signs:["Remote-access app requested","Code asked over the call","Bank app opened during the call"],
       doText:"<b>Never install remote apps for a caller.</b> Real support never needs control of your phone.",
       tool:"See emergency steps",href:"#emergency"},
      {cat:"Prize / lottery",title:"“You won a prize — pay the tax first”",
       how:"A message says you won a phone, car or cash prize in a lucky draw you never entered, and asks for a small “processing” payment.",
       signs:["Prize without entering any contest","Fee asked before the prize","Link asks for bank details"],
       doText:"<b>Real prizes never ask for money first.</b> Delete the message and do not click the link.",
       tool:"Check that message free",href:"?tool=message-checker"},
      {cat:"WhatsApp takeover",title:"“I sent a code by mistake — please share it”",
       how:"A message from a friend’s hacked account asks for the 6-digit code that just came to your phone. That code logs the fraudster into your WhatsApp.",
       signs:["Code requested over chat","Friend suddenly asks for money next","Urgency: “quick, it expires”"],
       doText:"<b>Never share login codes.</b> Turn on two-step verification in WhatsApp settings today.",
       tool:"Make a strong PIN free",href:"?tool=pin-tool"},
      {cat:"Loan app",title:"Instant loan apps that steal your contacts",
       how:"An unknown app promises a loan in minutes, takes access to your contacts and photos, then blackmails you with morphed images.",
       signs:["Loan without any documents","Contacts and gallery access demanded","App not from a known bank or NBFC"],
       doText:"<b>Borrow only from banks and RBI-registered lenders.</b> Delete unknown loan apps and report blackmail on <b>1930</b>.",
       tool:"See emergency steps",href:"#emergency"},
      {cat:"Free recharge / scheme",title:"“Free recharge” and fake government scheme links",
       how:"A forwarded message promises free recharge, a free laptop or scheme money, and opens a page asking for your mobile number and OTP.",
       signs:["Offer forwarded many times","Website name is not a .gov.in address","OTP asked to “claim” the benefit"],
       doText:"<b>Check schemes only on official .gov.in websites</b> you type yourself. Free offers asking for OTP are traps.",
       tool:"Check that link free",href:"?tool=link-checker"},
      {cat:"Voice clone",title:"A familiar voice asking for urgent money",
       how:"A call or voice note sounds exactly like your son, daughter or boss, asking for urgent money. AI can now copy a voice from a few seconds of audio.",
       signs:["Urgent money, new number","Told to keep it secret","Refuses a normal video call"],
       doText:"<b>Call back on the saved number</b> and ask a question only they can answer before sending anything.",
       tool:"See emergency steps",href:"#emergency"},
      {cat:"Challan / FASTag",title:"Fake traffic challan and FASTag messages",
       how:"An SMS says a challan is pending or your FASTag is blocked, with a payment link that steals your card details.",
       signs:["Link is not the official portal","Vehicle number missing or wrong","Payment asked within hours"],
       doText:"<b>Check challans only on the official Parivahan website</b> and FASTag only in your bank app.",
       tool:"Check that link free",href:"?tool=link-checker"},
      {cat:"SIM / eSIM",title:"“Upgrade to eSIM” SIM-swap fraud",
       how:"A caller from your “mobile company” asks you to scan a QR or share a code to upgrade your SIM. Your number then moves to the fraudster’s phone.",
       signs:["QR code sent to scan","Code asked over call or chat","Network suddenly stops working"],
       doText:"<b>SIM changes happen only at the company store.</b> If your network dies suddenly, contact your operator at once.",
       tool:"See emergency steps",href:"#emergency"},
      {cat:"Password leak",title:"One password for every account",
       how:"If one website leaks and you reuse the same password everywhere, fraudsters try it on your email, bank and shopping accounts within hours.",
       signs:["Same password on many sites","No two-step verification","Password is a name or birth date"],
       doText:"<b>Use a different password for email and banking</b>, and turn on two-step verification everywhere.",
       tool:"Check password leak free",href:"?tool=password-breach"}
    ];
    function istToday(){
      try{
        var p=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
        var o={};p.forEach(function(x){o[x.type]=x.value;});
        return new Date(Date.UTC(+o.year,+o.month-1,+o.day));
      }catch(e){var n=new Date();return new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()));}
    }
    function alertFor(date){var days=Math.floor(date.getTime()/86400000);return ALERTS[((days%ALERTS.length)+ALERTS.length)%ALERTS.length];}
    function fmt(date){return date.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});}
    function fmtShort(date){return date.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});}
    function plainText(date,a){
      return "🛡️ CyberShield Daily Scam Alert — "+fmt(date)+"\n\n*"+a.title+"*\n"+a.how+
        "\n\nDanger signs:\n• "+a.signs.join("\n• ")+
        "\n\nWhat to do: "+a.doText.replace(/<[^>]+>/g,"")+
        "\n\nCheck any suspicious link free: "+SITE+"#daily-alert";
    }
    var today=istToday(),current=today;
    var els={date:document.getElementById("alertDate"),cat:document.getElementById("alertCat"),
      title:document.getElementById("alertTitle"),how:document.getElementById("alertHow"),
      signs:document.getElementById("alertSigns"),doText:document.getElementById("alertDo"),
      share:document.getElementById("alertShareWa"),share2:document.getElementById("alertShareWa2"),
      tool:document.getElementById("alertToolLink"),copy:document.getElementById("alertCopyBtn"),
      status:document.getElementById("alertStatus"),week:document.getElementById("alertWeek")};
    function render(date){
      current=date;var a=alertFor(date);
      els.date.textContent=(date.getTime()===today.getTime()?"Today · ":"")+fmt(date);
      els.cat.textContent=a.cat;els.title.textContent=a.title;els.how.textContent=a.how;
      els.signs.innerHTML="";
      a.signs.forEach(function(s){
        var li=document.createElement("li");
        li.innerHTML='<span class="tick" aria-hidden="true">!</span>';
        li.appendChild(document.createTextNode(s));els.signs.appendChild(li);
      });
      els.doText.innerHTML=a.doText;
      els.tool.textContent=a.tool;els.tool.setAttribute("href",a.href);
      var wa="https://wa.me/?text="+encodeURIComponent(plainText(date,a));
      els.share.setAttribute("href",wa);els.share2.setAttribute("href",wa);
      els.status.textContent="";
      var btns=els.week.querySelectorAll("button");
      Array.prototype.forEach.call(btns,function(b){
        if(+b.getAttribute("data-day")===date.getTime())b.setAttribute("aria-current","true");
        else b.removeAttribute("aria-current");
      });
    }
    for(var i=0;i<7;i++){
      (function(offset){
        var d=new Date(today.getTime()+offset*86400000),a=alertFor(d);
        var li=document.createElement("li"),b=document.createElement("button");
        b.type="button";b.setAttribute("data-day",String(d.getTime()));
        var wd=document.createElement("span");wd.className="wd";
        wd.textContent=offset===0?"Today":offset===1?"Tomorrow":fmtShort(d);
        b.appendChild(wd);b.appendChild(document.createTextNode(a.title));
        b.addEventListener("click",function(){render(d);});
        li.appendChild(b);els.week.appendChild(li);
      })(i);
    }
    els.copy.addEventListener("click",function(){
      var text=plainText(current,alertFor(current));
      function done(){els.status.textContent="✓ Alert copied — paste it into WhatsApp or your channel.";}
      function fallback(){
        var ta=document.createElement("textarea");ta.value=text;ta.setAttribute("readonly","");
        ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);
        ta.select();
        try{document.execCommand("copy");done();}
        catch(e){els.status.textContent="Copy did not work here — use the WhatsApp share button instead.";}
        document.body.removeChild(ta);
      }
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(done,fallback);
      }else fallback();
    });
    render(today);
  })();
