// Bewegte Landschaft im Porträt, 12-Sekunden-Schleife
(function(){
const P=12, maske=new Image(); maske.src='frei.png?v=4';
let z=7; const r=()=>(z=(z*16807)%2147483647)/2147483647, zw=(a,b)=>a+r()*(b-a);
const sterne=Array.from({length:46},()=>({x:zw(520,960),y:zw(110,330),g:zw(1.4,3.4),f:1+(r()*4|0),p:r()*6.28}));
const glitzer=Array.from({length:70},()=>({x:zw(420,1040),y:zw(795,930),l:zw(10,44),f:2+(r()*4|0),p:r()*6.28}));
const funken=Array.from({length:22},()=>({x:zw(380,1020),y:zw(760,960),a:zw(10,34),f:1+(r()*2|0),p:r()*6.28}));
const voegel=Array.from({length:8},(_,i)=>({v:i/8+r()*.06,y:zw(70,250),g:zw(10,30),f:14+(r()*6|0)}));
const bilder=[...document.querySelectorAll('.motiv .figur')].map(el=>{
  const c=el.querySelector('canvas'); c.width=750; c.height=500;
  const h=document.createElement('canvas'); h.width=750; h.height=500;
  return {el,x:c.getContext('2d'),h:h.getContext('2d'),puffer:h,sichtbar:true};
});
function male(b,t){
  const w=t/P*Math.PI*2, h=b.h, x=b.x;
  h.setTransform(.5,0,0,.5,0,0); h.globalCompositeOperation='source-over'; h.clearRect(0,0,1500,1000);
  // Sonnenschein atmet
  const sr=150+26*Math.sin(w*2), g=h.createRadialGradient(815,415,50,815,415,sr);
  g.addColorStop(0,'rgba(255,224,160,.55)'); g.addColorStop(1,'rgba(255,224,160,0)');
  h.fillStyle=g; h.fillRect(600,200,430,430);
  for(const s of sterne){h.fillStyle='rgba(255,246,224,'+(.15+.85*Math.pow(Math.max(0,Math.sin(w*s.f+s.p)),3))+')';h.beginPath();h.arc(s.x,s.y,s.g,0,6.29);h.fill();}
  // Nebelbänke ziehen
  for(const [y,v,a] of [[650,0,.34],[722,.45,.3],[790,.75,.26]]){
    for(let k=-1;k<2;k++){const cx=300+((t/P+v)%1)*900+k*900, n=h.createRadialGradient(0,0,10,0,0,300);
      n.addColorStop(0,'rgba(255,218,190,'+a+')'); n.addColorStop(1,'rgba(255,218,190,0)');
      h.save();h.translate(cx,y);h.scale(1,.11);h.fillStyle=n;h.fillRect(-300,-300,600,600);h.restore();}
  }
  h.lineCap='round'; h.lineWidth=4;
  for(const q of glitzer){const s=Math.sin(w*q.f+q.p); if(s<=0)continue; const dx=10*Math.sin(w+q.p);
    h.strokeStyle='rgba(255,228,170,'+(s*.85)+')';h.beginPath();h.moveTo(q.x+dx-q.l*s/2,q.y);h.lineTo(q.x+dx+q.l*s/2,q.y);h.stroke();}
  for(const f of funken){const fx=f.x+f.a*Math.sin(w*f.f+f.p), fy=f.y+f.a*.6*Math.cos(w*f.f*2+f.p), an=.35+.65*Math.max(0,Math.sin(w*3+f.p));
    h.fillStyle='rgba(255,214,110,'+an*.22+')';h.beginPath();h.arc(fx,fy,11,0,6.29);h.fill();
    h.fillStyle='rgba(255,236,160,'+an+')';h.beginPath();h.arc(fx,fy,3.2,0,6.29);h.fill();}
  h.globalCompositeOperation='destination-in'; h.drawImage(maske,0,0,1500,1000);
  x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,750,500); x.drawImage(b.puffer,0,0);
  // Vögel steigen aus dem Dutt auf
  x.setTransform(.5,0,0,.5,0,0); x.strokeStyle='#163444'; x.lineCap='round';
  for(const v of voegel){const u=(t/P+v.v)%1, px=455-u*430, py=270-(270-v.y)*u-40*Math.sin(u*3.14), g=v.g*(1-u*.45), fl=Math.sin(w*v.f+v.v*9)*.55;
    x.globalAlpha=Math.min(1,u*6,(1-u)*5); x.lineWidth=Math.max(3,g*.17);
    x.beginPath(); x.moveTo(px-g,py-g*fl); x.quadraticCurveTo(px-g*.45,py-g*(fl*.3+.45),px,py); x.quadraticCurveTo(px+g*.45,py-g*(fl*.3+.45),px+g,py-g*fl); x.stroke();}
  x.globalAlpha=1;
}
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{bilder.find(b=>b.el===e.target).sichtbar=e.isIntersecting}));bilder.forEach(b=>io.observe(b.el));}
let zuletzt=0;
function lauf(ms){ if(ms-zuletzt>40){zuletzt=ms; bilder.forEach(b=>{if(b.sichtbar&&b.el.offsetWidth)male(b,(ms/1000)%P)});} requestAnimationFrame(lauf); }
maske.onload=()=>{ if(ruhig)bilder.forEach(b=>male(b,3)); else requestAnimationFrame(lauf); };
})();
