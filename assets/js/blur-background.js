
(function(){
 var card=document.getElementById('blur-image-tool'); if(!card) return;
 var file=document.getElementById('blur-bg-file'), blur=document.getElementById('blur-bg-amount'),
 size=document.getElementById('blur-bg-size'), cx=document.getElementById('blur-bg-x'), cy=document.getElementById('blur-bg-y'),
 canvas=document.getElementById('blur-bg-preview'), status=document.getElementById('blur-bg-status'),
 dl=document.getElementById('blur-bg-download'), sample=document.getElementById('blur-bg-sample');
 var img=null;
 function sampleImage(){
   var c=document.createElement('canvas');c.width=960;c.height=720;var x=c.getContext('2d');
   var g=x.createLinearGradient(0,0,960,720);g.addColorStop(0,'#38bdf8');g.addColorStop(.6,'#a7f3d0');g.addColorStop(1,'#166534');
   x.fillStyle=g;x.fillRect(0,0,960,720);
   x.fillStyle='#fef08a';x.beginPath();x.arc(830,110,60,0,7);x.fill();
   x.fillStyle='#14532d';for(var i=0;i<9;i++){x.beginPath();x.moveTo(i*120,720);x.lineTo(i*120+60,360);x.lineTo(i*120+120,720);x.fill();}
   x.fillStyle='#fbbf24';x.font='800 42px Arial';x.fillText('BACKGROUND',40,80);x.fillText('BACKGROUND',620,650);
   // person centre
   x.fillStyle='#7c2d12';x.beginPath();x.arc(480,300,95,0,7);x.fill();
   x.fillStyle='#fcd9b8';x.beginPath();x.arc(480,315,78,0,7);x.fill();
   x.fillStyle='#111827';x.beginPath();x.arc(450,300,8,0,7);x.arc(510,300,8,0,7);x.fill();
   x.strokeStyle='#111827';x.lineWidth=6;x.beginPath();x.arc(480,335,32,.15*Math.PI,.85*Math.PI);x.stroke();
   x.fillStyle='#dc2626';x.beginPath();x.ellipse(480,610,170,190,0,0,7);x.fill();
   x.fillStyle='#fff';x.font='800 34px Arial';x.fillText('PERSON',405,600);
   return c;
 }
 function render(){
   if(!img){status.textContent='Choose a photo or try the example. Live preview will appear here.';return;}
   var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
   var scale=Math.min(1,1600/Math.max(w,h));
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
   var x=canvas.getContext('2d'), b=+blur.value;
   // blurred background
   x.save();x.filter='blur('+b+'px)';var pad=b*2;
   x.drawImage(img,-pad,-pad,canvas.width+pad*2,canvas.height+pad*2);x.restore();
   // sharp subject ellipse with feathered edge
   var rx=canvas.width*(+size.value/100)/2, ry=canvas.height*(+size.value/100)*0.72;
   var px=canvas.width*(+cx.value/100), py=canvas.height*(+cy.value/100);
   var sharp=document.createElement('canvas');sharp.width=canvas.width;sharp.height=canvas.height;
   var sx=sharp.getContext('2d');sx.drawImage(img,0,0,canvas.width,canvas.height);
   sx.globalCompositeOperation='destination-in';
   var grad=sx.createRadialGradient(px,py,Math.min(rx,ry)*0.55,px,py,Math.max(rx,ry));
   grad.addColorStop(0,'rgba(0,0,0,1)');grad.addColorStop(0.72,'rgba(0,0,0,1)');grad.addColorStop(1,'rgba(0,0,0,0)');
   sx.save();sx.translate(px,py);sx.scale(rx/Math.max(rx,ry),ry/Math.max(rx,ry));sx.translate(-px,-py);
   sx.fillStyle=grad;sx.fillRect(0,0,canvas.width,canvas.height);sx.restore();
   x.drawImage(sharp,0,0);
   document.getElementById('blur-bg-amount-val').textContent=b+' px';
   document.getElementById('blur-bg-size-val').textContent=size.value+'%';
   dl.disabled=false;
   status.textContent='Live preview: subject sharp, background blurred '+b+'px. Drag sliders to adjust.';
 }
 [blur,size,cx,cy].forEach(function(el){el.addEventListener('input',render);});
 file.addEventListener('change',function(){
   var f=file.files[0];if(!f)return;
   if(f.size>15*1024*1024){status.textContent='Image is larger than 15 MB.';return;}
   var url=URL.createObjectURL(f),im=new Image();
   im.onload=function(){img=im;render();};
   im.onerror=function(){status.textContent='That image could not be opened.';};
   im.src=url;
 });
 sample.addEventListener('click',function(){img=sampleImage();render();});
 dl.addEventListener('click',function(){
   if(!img)return;render();
   var a=document.createElement('a');a.download='cybershield-blur-background.png';
   a.href=canvas.toDataURL('image/png');a.click();
   status.textContent='Downloaded cybershield-blur-background.png';
 });
 render();
})();
