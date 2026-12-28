// Kleiner PDF-Erzeuger (Helvetica, A4), ohne fremde Bibliothek
(function(root){
function ansi(s){const map={'€':128,'‚':130,'„':132,'…':133,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151};
  let o='';for(const c of s.normalize('NFC')){const n=c.codePointAt(0);
    if(map[c])o+=String.fromCharCode(map[c]);else if((n>=32&&n<127)||(n>=160&&n<256))o+=c;else if(n>0x2000)o+='';else o+=' ';}return o;}
// Breiten in Tausendstel, bewusst etwas großzügig
function breite(c){if("il.,:;'|!".includes(c))return 280;if("fjtrI()[]- /".includes(c))return 350;
  if("mMW".includes(c))return 900;if(c==='w')return 750;if(c>='A'&&c<='Z'||'ÄÖÜ'.includes(c))return 700;return 560;}
const laenge=(s,g)=>[...s].reduce((a,c)=>a+breite(c),0)*g/1000;
function umbrechen(text,g,max){const z=[];for(const absatz of String(text).split(/\r?\n/)){let akt='';
  for(let w of ansi(absatz).split(' ')){
    while(laenge(w,g)>max){let i=w.length;while(laenge(w.slice(0,i),g)>max)i--;if(akt){z.push(akt);akt='';}z.push(w.slice(0,i));w=w.slice(i);}
    const t=akt?akt+' '+w:w;if(laenge(t,g)>max){z.push(akt);akt=w;}else akt=t;}
  z.push(akt);}return z;}
function machePdf(titel,bloecke){ // bloecke: [{frage, antwort}]
  const seiten=[[]];let y=780;
  const zeile=(t,g,fett,ab)=>{if(y<70){seiten.push([]);y=780;}
    seiten[seiten.length-1].push(`BT /F${fett?2:1} ${g} Tf 60 ${y} Td (${t.replace(/[\\()]/g,'\\$&')}) Tj ET`);y-=ab;};
  seiten[0].push('0.05 0.20 0.27 rg 0 752 595 90 re f 0.97 0.73 0.22 rg 0 748 595 4 re f 1 1 1 rg');
  y=800;umbrechen(titel,18,470).forEach(t=>zeile(t,18,true,24));seiten[0].push('0.1 0.16 0.22 rg');y=710;
  for(const b of bloecke){if(y<130){seiten.push([]);y=780;}
    umbrechen(b.frage,12,470).forEach(t=>zeile(t,12,true,17));y-=2;
    umbrechen(b.antwort||'-',11,470).forEach(t=>zeile(t,11,false,16));y-=16;}
  const obj=['<</Type/Catalog/Pages 2 0 R>>','',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'];
  const kinder=[];
  for(const s of seiten){const inhalt=s.join('\n');const n=obj.length+1;kinder.push(`${n} 0 R`);
    obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${n+1} 0 R>>`);
    obj.push(`<</Length ${inhalt.length}>>\nstream\n${inhalt}\nendstream`);}
  obj[1]=`<</Type/Pages/Count ${kinder.length}/Kids[${kinder.join(' ')}]>>`;
  let pdf='%PDF-1.4\n';const off=[];obj.forEach((o,i)=>{off.push(pdf.length);pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});
  const x=pdf.length;pdf+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+
    `trailer\n<</Size ${obj.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return Uint8Array.from(pdf,c=>c.charCodeAt(0));
}
if(typeof module!=='undefined')module.exports=machePdf;else root.machePdf=machePdf;
})(this);
