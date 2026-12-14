(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/ς/g,"σ").replace(/[^\p{L}\p{N}]+/gu," ").trim();
let DATA={d:[],t:{},m:[],date:"",ts:0},LK={ss:{},sp:{},cs:{},cp:{}}, DISCS=[], BY={}, TR=[], MUS={}, MLIST=[], SITE_S={}, SITE_P={}, SONGS=[];
const SITE='https://musicagreca.com/';const CANZ='https://musicagreca.github.io/musica-italiana/';let CS={},CP={};
const czLink=(id,kind)=>id?`<a class="badge cz" href="${CANZ}?${kind||'song'}=${encodeURIComponent(id)}" target="_blank" rel="noopener">canzoniere ↗</a>`:'';
const siteLink=(id,label)=>id?`<a class="badge" href="${SITE}#${encodeURIComponent(id)}" target="_blank" rel="noopener">${label||'sul sito'} ↗</a>`:'';
/* nomi generici (non persone) e gruppi */
const GENERIC=/^(χορωδια|χορωδιες|ορχηστρα|orchestra|orchestre|coro|cori|gruppo|συγκροτημα|κομπανια|choir|chorus|ensemble|μπαντα|banda|band|ζυγια|χορωδια και ορχηστρα|ορχηστρα και χορωδια|coro e orchestra|orchestra e coro|vari|various|varios)$/;
const GRPROLE=/^(gruppo|orchestra|ορχήστρα|συγκρότημα|ensemble|μπάντα|banda|ζυγιά|quartetto|quintetto|trio|coro e orchestra|coro di voci bianche|οργανικό σύνολο|band|κομπανία)/i;
const GRPNAME=/^(χορωδ|ορχήστρ|ορχηστρ|orchestr|coro |συγκρότ|κομπαν|εστουδιαντ|estudiant|quartett|quintett|τρίο |ensemble|μπάντα|banda |ζυγιά|θίασος|compagnia|the )|philharmon|filarmon|orchest|ensemble|sängerknaben|choir|χορωδ|εστουδιαντ|estudiant|ορχήστρ|ορχηστρ|κομπανί|συγκρότ|(?:^|\s)(?:ζυγιά|μπάντα)(?:\s|$)|όμιλος|ομιλος|τετράς|τριάς|κουαρτέτο|quartet|quintet|σύνολο/i;
/* chiave «a orecchio»: greco e lettere latine diventano la stessa cosa (ι/η/υ/ει/οι = i, ω = o, μπ = b, ντ = d…) */
const GRD=[["ου","u"],["αι","e"],["ει","i"],["οι","i"],["υι","i"],["αυ","av"],["ευ","ev"],["μπ","b"],["ντ","d"],["γκ","g"],["γγ","g"],["γχ","gh"]];
const GRL={"α":"a","β":"v","γ":"g","δ":"d","ε":"e","ζ":"z","η":"i","θ":"t","ι":"i","κ":"k","λ":"l","μ":"m","ν":"n","ξ":"x","ο":"o","π":"p","ρ":"r","σ":"s","τ":"t","υ":"i","φ":"f","χ":"h","ψ":"ps","ω":"o"};
const phon=x=>{let s=norm(x);for(const [a,b] of GRD)s=s.split(a).join(b);s=s.replace(/[α-ω]/g,c=>GRL[c]||c);
  return s.replace(/th/g,"t").replace(/ph/g,"f").replace(/dh/g,"d").replace(/kh|ch/g,"h").replace(/gh/g,"g").replace(/n[td]/g,"d").replace(/[td][zj]/g,"z").replace(/ks|x/g,"x").replace(/[cq]/g,"k").replace(/[bf]/g,"v").replace(/y|j/g,"i")
   .replace(/mp|mv/g,"v").replace(/ng[kg]?|g[kg]/g,"g").replace(/g(?=e|i[aeou])/g,"").replace(/ie/g,"e")
   .replace(/ou/g,"u").replace(/ai/g,"e").replace(/[eo]i/g,"i").replace(/ee/g,"i")
   .replace(/h(?=[^aeiou]|$)/g,"").replace(/([a-z])\1+/g,"$1").replace(/\s+/g," ").trim()};
const loose=s=>norm(s).replace(/νδ/g,"ντ").replace(/γγ/g,"γκ").replace(/(^|\s)(και|κι|κ)(?=\s|$)/g,"$1κ").replace(/(\S+?)σ(?=\s|$)/g,"$1").replace(/ει|οι|υ|η/g,"ι").replace(/ω/g,"ο").replace(/\s+/g," ").trim();
const FN={"γιωργησ":"γιωργοσ","γεωργιοσ":"γιωργοσ","θεοδωροσ":"θοδωροσ","ιωαννησ":"γιαννησ","νικολαοσ":"νικοσ","αναστασιοσ":"τασοσ","βασιλειοσ":"βασιλησ","εμμανουηλ":"μανωλησ","κωνσταντινοσ":"κωστασ","δημητριοσ":"δημητρησ","μιχαηλ":"μιχαλησ","σπυριδων":"σπυροσ","ελευθεριοσ":"λευτερησ","στυλιανοσ":"στελιοσ","αθανασιοσ":"θανασησ","γρηγοριοσ":"γρηγορησ","αντωνιοσ":"αντωνησ","χαραλαμποσ":"μπαμπησ","λαμπησ":"μπαμπησ"};
const canonP=k=>{const w=norm(k).split(" ");if(w.length>1&&FN[w[0]])w[0]=FN[w[0]];return "~"+w.join(" ")};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

const QUAL=/^(1[89]\d\d|20\d\d|\d{4}\s*[–-]\s*\d{4}|ο\s+\S+|η\s+\S+|παλαι\S*|παλι\S*|νε[οό]\S*|μικρ\S*|μεγαλ\S*|παππο[υύ]\S*|εγγον\S*|πατερ\S*|πατέρ\S*|γιο\S*|θει\S*|θεί\S*|senior|junior|jr\.?|sr\.?|nonno|nipote|padre|figlio|zio|vecchio|giovane|il vecchio|il giovane)$/i;
const protQ=f=>String(f||"").replace(/\(([^()]*)\)/g,(m,c)=>QUAL.test(c.trim())?"⟨"+c.trim()+"⟩":m);
const unQ=s=>s.replace(/⟨([^⟩]*)⟩/g,"($1)");
const parsePerf=x=>{x=protQ(x.trim());const m=x.match(/^(.*?)\s*(?:\(([^()]*)\))?$/);return m?{name:unQ(m[1].trim()),role:m[2]||""}:null};
const splitN=f=>protQ(f).split(/\s*(?:[,;\/()]|\s[–—-]\s)\s*/).map(x=>unQ(x.trim().replace(/^(διασκευή|διασκ\.|arr\.|el\.|elab\.)\s*/i,"").trim())).filter(Boolean);
const TRAD=/παραδοσιακ|tradizional|traditional|αγνωστ|anonim|sconosciut/;
const surn=f=>new Set(splitN(f).map(x=>{const w=loose(x).split(" ");return TRAD.test(norm(x))?"#trad":w[w.length-1]}).filter(w=>w&&w.length>2));
function authCheck(t,id){const a=surn([t.mus,t.lyr].filter(Boolean).join(", "));const b=surn((LK.sa||{})[id]||"");if(!a.size||!b.size)return "";for(const x of a)if(b.has(x))return "ok";return "diff"}
let MAYBE=null,NOART=null;
const ART=/^(ο|η|το|οι|τα|τη|την|τον|του|της|των|τ|στη|στην|στο|στον|στα|σε|ένα|ενα|μια|μία)\s+/;
const noArt=l=>l.replace(ART,"");
function maybeSite(l){
  if(!NOART){NOART={};Object.keys(SITE_S).forEach(k=>{if(k[0]===" "){const a=noArt(k.trim());if(a&&!NOART[a])NOART[a]=SITE_S[k]}})}
  const na=noArt(l);if(na&&NOART[na])return NOART[na];
  if(!MAYBE){MAYBE=Object.keys(SITE_S).filter(k=>k[0]===" "&&k.trim().split(" ").length>=3).map(k=>[k.trim(),SITE_S[k]])}
  for(const [k,id] of MAYBE){if(l.startsWith(k+" ")||(l.split(" ").length>=3&&k.startsWith(l+" ")))return id}
  return "";
}
function build(){MAYBE=null;NOART=null;
  DISCS=DATA.d.map(r=>({code:r[0],shelf:r[1],pos:r[2],box:r[3],no:r[4],cat:r[5],title:r[6],artist:r[7],genre:r[8],sub:r[9],year:r[10],label:r[11],catno:r[12],country:r[13],n:r[14],dur:r[15],sup:r[16],notes:r[17]}));
  BY={};DISCS.forEach(d=>{BY[d.code]=d;d.tracks=[];d.copies=[];d.k=norm([d.code,d.title,d.artist,d.label,d.catno,d.sub].join(" "));d.pk=phon([d.title,d.artist,d.label,d.sub].join(" "))});
  DISCS.forEach(d=>{const b=/\d[BCD]$/i.test(d.code)&&BY[d.code.slice(0,-1)];if(b&&b!==d){d.copyOf=b;b.copies.push(d)}});
  ALLD=DISCS;DISCS=DISCS.filter(d=>!d.copyOf);
  CS=LK.cs||{};CP=LK.cp||{};SITE_S=LK.ss||{};SITE_P=LK.sp||{};
  TR=[];MUS={};
  const addM=(name,kind,t)=>{name=name.trim();if(!name)return;const k=norm(name);if(!k)return;(MUS[k]||(MUS[k]={name,perf:[],mus:[],lyr:[],roles:new Set()}))[kind].push(t);};
  for(const [code,list] of Object.entries(DATA.t)){const d=BY[code];if(!d||d.copyOf)continue;
    for(const r of list){const t={d,n:r[0],title:r[1],tr:r[2],tipo:r[3],dur:r[4],mus:r[5],lyr:r[6],perf:r[7],note:r[8]};
      t.k=norm(t.title);t.sk=norm(String(t.title).replace(/\s*\([^()]*\)\s*$/,""))||t.k;t.kt=norm(t.tr);t.pk=phon(t.title+" "+(t.tr||""));const _pm=String(t.title).match(/^(.*?)\s*\(([^()]+)\)\s*$/);t.site=SITE_S[t.k]||SITE_S[" "+loose(t.title)]||(_pm&&(SITE_S[" "+loose(_pm[1])]||SITE_S[" "+loose(_pm[2])]))||"";if(!t.site&&/\s[–—-]\s|\s\/\s/.test(t.title)){const ps=t.title.split(/\s+[–—-]\s+|\s+\/\s+/).map(x=>x.trim()).filter(Boolean);t.siteParts=ps.map(x=>({x,id:SITE_S[norm(x)]||SITE_S[" "+loose(x)]||maybeSite(loose(x))&&noArt(loose(x)).length>3&&NOART[noArt(loose(x))]||""}));if(t.siteParts.some(q=>q.id))t.site=t.siteParts.find(q=>q.id).id;else t.siteParts=null}if(!t.site&&t.k){t.siteMaybe=maybeSite(loose(t.title));if(t.siteMaybe)t.maybeAuth=authCheck(t,t.siteMaybe)}t.cz=CS[t.k]||CS[" "+loose(t.title)]||"";d.tracks.push(t);TR.push(t);
      t.perfL=(t.perf||"").split(";").map(parsePerf).filter(x=>x&&x.name);
      t.perfL.forEach(p=>p.name.split(/\s\/\s/).forEach(nm=>{nm=nm.trim();if(!nm||!norm(nm))return;addM(nm,"perf",t);if(p.role)MUS[norm(nm)].roles.add(p.role)}));
      splitN(t.mus).forEach(x=>addM(x,"mus",t));splitN(t.lyr).forEach(x=>addM(x,"lyr",t));}}
  DISCS.forEach(d=>d.tracks.sort((a,b)=>(+a.n||0)-(+b.n||0)));
  (DATA.m||[]).forEach(r=>{const k=norm(r[0]);const m=MUS[k]||(MUS[k]={name:r[0],perf:[],mus:[],lyr:[],roles:new Set()});m.it=r[1];m.born=r[2];m.died=r[3];m.rl=r[4];m.instr=r[5];m.nick=r[6];m.siteFlag=r[7]});
  MLIST=Object.entries(MUS).map(([k,m])=>{m.k=k;m.pk=phon([m.name,m.it,m.nick].filter(Boolean).join(" "));m.cnt=m.perf.length+m.mus.length+m.lyr.length;m.site=SITE_P[k]||SITE_P[canonP(m.name)]||"";m.cz=CP[k]||"";return m}).filter(m=>m.cnt>0&&!/^(παραδοσιακ|traditional|tradizional|trad\b|anonim|διαφορ|αγνωστ|d\.\s?p\.?$|domaine public|public domain|dominio pubblico)/.test(m.k)&&!GENERIC.test(m.k)).map(m=>{m.group=GRPNAME.test(m.name)||m.perf.some(t=>{const p=t.perfL.find(p=>norm(p.name)===m.k);return p&&GRPROLE.test(p.role||"")});return m}).sort((a,b)=>mcounts(b).all-mcounts(a).all||b.cnt-a.cnt);
  const g={};TR.forEach(t=>{if(!t.k)return;(g[t.k]||(g[t.k]={title:t.title,k:t.k,v:[]})).v.push(t)});
  SONGS=Object.values(g).sort((a,b)=>a.k.localeCompare(b.k,"el"));
  $("#stamp").textContent=DISCS.length?`${ALLD.length.toLocaleString("it")} dischi${ALLD.length>DISCS.length?" (di cui "+(ALLD.length-DISCS.length)+" doppi)":""} · ${TR.length.toLocaleString("it")} brani · aggiornato al ${DATA.date}`:"";
}


/* ---------- copertine ---------- */
let CIDX={};const chunkP={};
const noB=c=>(c||"").replace(/[BCD](?=(_\d+)?$)/,"");
const covCode=d=>[d.code,d.box,noB(d.code),noB(d.box)].find(c=>c&&CIDX[c]!==undefined)||null;
const covImg=(d,cls)=>{const c=covCode(d);return c?`<img class="cov ${cls}" data-cov="${esc(c)}" alt="" loading="lazy">`:`<span class="cov ${cls} nocov" aria-hidden="true"></span>`};
function loadChunk(i){return chunkP[i]||(chunkP[i]=fetch(`copertine/cov_${i}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete chunkP[i];return {}}))}
let fillT;function fillCovers(){clearTimeout(fillT);fillT=setTimeout(()=>{document.querySelectorAll("img[data-cov]:not([src])").forEach(img=>{const c=img.dataset.cov;loadChunk(CIDX[c]).then(ch=>{if(ch[c])img.src="data:image/jpeg;base64,"+ch[c]})})},30)}
new MutationObserver(fillCovers).observe(document.body,{childList:true,subtree:true});

/* ---------- helpers ---------- */
const shelf1=d=>d.shelf?`<span class="shelf" title="Scaffale">${esc(d.shelf)}${d.pos?" · "+esc(d.pos):""}</span>`:"";
const shelfOf=d=>(d.copies&&d.copies.length&&!SHELFVIEW)?`<span class="shelves">${[d,...d.copies].map(shelf1).join("")}</span>`:shelf1(d);let SHELFVIEW=false,ALLD=[];
const discRow=d=>`<button class="row disc" data-disc="${esc(d.code)}">${covImg(d,"sm")}<span class="code">${esc(d.code)}</span><span class="main"><b>${esc(d.title)}</b><small>${esc(d.artist||"")}${d.year?" · "+esc(d.year):""}</small></span>${shelfOf(d)}</button>`;
const more=(id,shown,total)=>total>shown?`<button class="more" data-more="${id}">Mostra altri ${Math.min(200,total-shown)} di ${total-shown}</button>`:"";
const mlink=n=>n?`<a href="#" class="mlink" data-mus="${esc(norm(n))}">${esc(n)}</a>`:"";
const mlinks=s=>(s||"").split(/[,;]/).map(x=>x.trim()).filter(Boolean).map(mlink).join(", ");

/* ---------- search ---------- */
function search(q){
  const out=$("#out-cerca"); const k=norm(q);
  if(k.length<2){out.innerHTML=summary();return;}
  const words=k.split(" ");const has=s=>words.every(w=>s.includes(w));
  const pw=phon(q).split(" ").filter(w=>w.length>=2);const hasP=s=>pw.length>0&&!!s&&pw.every(w=>s.includes(w));
  const ds0=DISCS.filter(d=>has(d.k)||hasP(d.pk)),ds=ds0.filter(supOk);
  const gs=SONGS.filter(s=>has(s.k)||s.v.some(t=>(t.kt&&has(t.kt))||hasP(t.pk))).map(s=>dsup?{...s,v:s.v.filter(t=>supOk(t.d))}:s).filter(s=>s.v.length);
  const ms=MLIST.filter(m=>has(m.k)||(m.it&&has(norm(m.it)))||hasP(m.pk));
  let h=supChips(DISCS);
  h+=`<section><h3>Brani <span class="count">${gs.length}</span></h3>${gs.slice(0,40).map(songBlock).join("")||'<p class="empty">Nessun brano con queste parole.</p>'}${gs.length>40?`<p class="hint">Mostro i primi 40: aggiungi una parola per restringere.</p>`:""}</section>`;
  h+=`<section><h3>Dischi <span class="count">${ds.length}</span></h3>${ds.slice(0,60).map(discRow).join("")||'<p class="empty">Nessun disco.</p>'}</section>`;
  h+=`<section><h3>Musicisti <span class="count">${ms.length}</span></h3>${ms.slice(0,30).map(musRow).join("")||'<p class="empty">Nessun musicista.</p>'}</section>`;
  out.innerHTML=h;
}
function songBlock(s){
  const site=(s.v.find(t=>t.site)||{}).site;const cz=(s.v.find(t=>t.cz)||{}).cz;
  return `<div class="song"><div class="songhead"><b>${esc(s.title)}</b>${s.v[0].tr?`<i>${esc(s.v[0].tr)}</i>`:""}<span class="count">${s.v.length} ${s.v.length==1?"versione":"versioni"}</span>${siteLink(site)}${czLink(cz)}${!site&&!cz&&sMaybe(s)?(x=>maybeLink(x.siteMaybe,(s.v.find(t=>t.maybeAuth==="ok")||x).maybeAuth))(s.v.find(t=>t.siteMaybe)):!site&&!cz&&sGr(s)?'<span class="badge off">non sul sito</span>':""}</div>
  <ul>${s.v.map(t=>`<li><button class="ver" data-disc="${esc(t.d.code)}" data-n="${esc(t.n)}">${covImg(t.d,"xs")}<span class="code">${esc(t.d.code)}</span><span>${esc(t.perfL.map(p=>p.name).join(", ")||t.d.artist||"")}<small>${esc(t.d.title)}</small></span>${shelfOf(t.d)}</button></li>`).join("")}</ul></div>`;
}
const musRow=m=>{const c=mcounts(m);const parts=[c.sing&&`${c.sing} ${c.sing==1?"cantata":"cantate"}`,c.ins&&`${c.ins} ${c.ins==1?"suonata":"suonate"}`,c.mus&&`${c.mus} ${c.mus==1?"composta":"composte"}`,c.lyr&&`${c.lyr} ${c.lyr==1?"testo":"testi"}`].filter(Boolean).join(" · ");
  return `<button class="row mus" data-mus="${esc(m.k)}"><span class="main"><b>${esc(m.name)}</b><small>${esc([m.it&&m.it!==m.name?m.it:"",parts].filter(Boolean).join(" — "))}</small></span>${m.site?'<span class="badge">sul sito</span>':m.cz?'<span class="badge cz">canzoniere</span>':m.group?'<span class="badge off">gruppo</span>':'<span class="badge off">da scrivere</span>'}<span class="num">${mval(m)}</span></button>`};

function summary(){
  const cats=count(DISCS,d=>d.cat);
  return `<div class="welcome"><p>Scrivi un titolo, un musicista, un'etichetta o un codice. Gli accenti non contano: <a href="#" data-q="τσιτσανης">τσιτσανης</a> trova Τσιτσάνης.</p>
  <div class="tiles"><div><b>${ALLD.length.toLocaleString("it")}</b><span>dischi${ALLD.length>DISCS.length?", di cui "+(ALLD.length-DISCS.length)+" copie doppie":""}</span></div><div><b>${TR.length.toLocaleString("it")}</b><span>brani</span></div><div><b>${SONGS.length.toLocaleString("it")}</b><span>canzoni diverse</span></div><div><b>${MLIST.length.toLocaleString("it")}</b><span>musicisti</span></div></div>
  <h3>Categorie</h3><div class="chips">${cats.map(([c,n])=>`<button class="chip" data-cat="${esc(c)}">${esc(c)} <span>${n}</span></button>`).join("")}</div></div>`;
}
const count=(arr,f)=>{const m={};arr.forEach(x=>{const k=f(x)||"—";m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
/* ---------- filtro supporto ---------- */
let dsup=store.get("disco-sup")||"";
const supOf=d=>String(d.sup||"").trim()||"—";
const SUPORD=[["libro",8],["dvd",7],["cassett",6],["78",5],["45",4],["33",3],["lp",2],["vinil",2],["cd",1]];
const supRank=v=>{const l=v.toLowerCase();const x=SUPORD.find(([k])=>l.includes(k));return x?x[1]:99};
const supOk=d=>!dsup||supOf(d)===dsup;
function supChips(base){const m=count(base,supOf).sort((a,b)=>supRank(a[0])-supRank(b[0])||a[0].localeCompare(b[0],"it"));
  if(dsup&&!m.some(([v])=>v===dsup))m.push([dsup,0]);
  if(m.length<2&&!dsup)return "";
  return `<div class="chips sup"><span class="lbl">Supporto</span><button class="chip ${dsup?"":"on"}" data-dsup="">Tutti</button>${m.map(([v,n])=>`<button class="chip ${v===dsup?"on":""}" data-dsup="${esc(v)}">${esc(v)} <span>${n}</span></button>`).join("")}</div>`}

/* ---------- dischi ---------- */
let dcat="",dshown=200,dgrid=store.get("disco-grid")==="1";
let dshelf=store.get("disco-shelf")||"";
const shelfIn=(d,v)=>v.startsWith("z:")?shelfKey(d.shelf)===v.slice(2):(d.shelf||"—")===v.slice(2);
function shelfPick(){
  const z={};ALLD.forEach(d=>{const k=shelfKey(d.shelf),s=d.shelf||"—";const e=z[k]||(z[k]={n:0,s:{}});e.n++;e.s[s]=(e.s[s]||0)+1});
  const ks=Object.keys(z).sort((a,b)=>(a==="—")-(b==="—")||a.localeCompare(b,"it",{numeric:true}));
  if(dshelf&&!ks.some(k=>"z:"+k===dshelf||Object.keys(z[k].s).some(s=>"s:"+s===dshelf)))dshelf="";
  const nm=v=>v.slice(2)==="—"?"senza scaffale":v.slice(2);
  const opt=(v,t)=>`<option value="${esc(v)}"${v===dshelf?" selected":""}>${esc(t)}</option>`;
  const opts=ks.map(k=>{const ss=Object.keys(z[k].s).sort((a,b)=>a.localeCompare(b,"it",{numeric:true}));
    return opt("z:"+k,(k==="—"?"Senza scaffale":k)+" ("+z[k].n+")")+(ss.length>1?ss.map(s=>opt("s:"+s,"\u00a0\u00a0\u00a0└ "+s+" ("+z[k].s[s]+")")).join(""):"")}).join("");
  return `<div class="shelfpick"><label for="dshelf">Stampa per numero di catalogo:</label> <select id="dshelf"><option value="">tutti gli scaffali</option>${opts}</select> <button type="button" data-print="dcatno">🖨 Stampa${dshelf?" "+esc(nm(dshelf)):""}</button>${dshelf?`<small class="hint">Tutti i dischi di ${esc(nm(dshelf))}, di qualsiasi categoria.</small>`:""}</div>`;
}
function renderDischi(){
  const cats=count(DISCS.filter(supOk),d=>d.cat);
  const pre=dcat?(DISCS.filter(d=>d.cat===dcat).map(d=>d.code.match(/^[A-Z]+/)?.[0]).reduce((m,p)=>(m[p]=(m[p]||0)+1,m),{})):{};const main=Object.entries(pre).sort((a,b)=>b[1]-a[1])[0]?.[0];
  const list=DISCS.filter(d=>(!dcat||d.cat===dcat)&&supOk(d)).slice().sort((a,b)=>(dcat?((a.code.match(/^[A-Z]+/)?.[0]===main?0:1)-(b.code.match(/^[A-Z]+/)?.[0]===main?0:1)):0)||a.code.localeCompare(b.code,"it",{numeric:true}));
  $("#out-dischi").innerHTML=`<div class="chips"><span class="lbl">Categoria</span><button class="chip ${dcat?"":"on"}" data-dcat="">Tutti <span>${DISCS.filter(supOk).length}</span></button>${cats.map(([c,n])=>`<button class="chip ${c===dcat?"on":""}" data-dcat="${esc(c)}">${esc(c)} <span>${n}</span></button>`).join("")}</div>${supChips(DISCS.filter(d=>!dcat||d.cat===dcat))}<p class="hint">${list.length.toLocaleString("it")} dischi${dcat||dsup?" · "+[dcat,dsup].filter(Boolean).map(esc).join(" · "):""}</p>
  ${pbar([["dpos","Stampa per posizione"],["dtit","Stampa per titolo"]])}${shelfPick()}<div class="seg"><button data-grid="0" class="${dgrid?"":"on"}">Elenco</button><button data-grid="1" class="${dgrid?"on":""}">Copertine</button></div>
  ${dgrid?`<div class="grid">${list.slice(0,dshown).map(d=>`<button class="tile" data-disc="${esc(d.code)}">${covImg(d,"gr")}<span class="code">${esc(d.code)}</span><small>${esc(d.title)}</small></button>`).join("")}</div>`:`<div class="list">${list.slice(0,dshown).map(discRow).join("")}</div>`}${more("dischi",Math.min(dshown,list.length),list.length)}`;
}
/* ---------- brani ---------- */
const AZG=[["Cifre e simboli",l=>!/[\p{L}]/u.test(l)],["Greco",l=>/[\u0370-\u03ff\u1f00-\u1fff]/.test(l)],["Latino",l=>/[a-z\u00c0-\u024f]/i.test(l)],["Cirillico",l=>/[\u0400-\u04ff]/.test(l)],["Altri",l=>true]];
function azBar(L,cur,attr){const used=new Set();return `<div class="azg">${AZG.map(([n,f])=>{const g=L.filter(l=>!used.has(l)&&f(l)).sort((a,b)=>a.localeCompare(b,"el",{numeric:true}));g.forEach(l=>used.add(l));return g.length?`<div class="azrow"><span class="azl">${n}</span><div class="az">${g.map(l=>`<button class="${l===cur?"on":""}" ${attr}="${esc(l)}">${esc(l.toUpperCase())}</button>`).join("")}</div></div>`:""}).join("")}</div>`}
let letter="",bshown=300;
let bfilt="",bsort=store.get("brani-sort")==="n"?"n":"a",bcat="";
const nDisc=s=>s.nd||(s.nd=new Set(s.v.map(t=>t.d.code)).size);
const bSorted=()=>{let l=bList();if(bcat)l=l.filter(s=>s.v.some(t=>t.d.cat===bcat));return l.slice().sort((a,b)=>nDisc(b)-nDisc(a)||a.k.localeCompare(b.k,"el"))};
const maybeLink=(id,au)=>`<a class="badge maybe${au==="ok"?" good":au==="diff"?" weak":""}" href="${SITE}#${encodeURIComponent(id)}" target="_blank" rel="noopener" title="Somiglia a: ${esc((LK.st||{})[id]||"")}">forse sul sito ↗</a><small class="maybe-why">somiglia a: ${esc((LK.st||{})[id]||"?")}${au==="ok"?" · <b>stesso autore</b>":au==="diff"?" · autore diverso ("+esc((LK.sa||{})[id]||"")+")":""}</small>`;
const tBadge=t=>t.siteParts?t.siteParts.map(q=>q.id?siteLink(q.id,"sul sito: "+esc(q.x)):'<span class="badge off">non sul sito: '+esc(q.x)+'</span>').join(" "):t.site?siteLink(t.site):t.siteMaybe?maybeLink(t.siteMaybe,t.maybeAuth):t.cz?czLink(t.cz):sGr({title:t.title})?'<span class="badge off">non sul sito</span>':"";
const sSite=s=>s.v.some(t=>t.site),sMaybe=s=>!sSite(s)&&s.v.some(t=>t.siteMaybe),sCz=s=>s.v.some(t=>t.cz),sGr=s=>/[\u0370-\u03ff\u1f00-\u1fff]/.test(s.title);
const BF={"":["Tutti",s=>true],si:["Sul sito",sSite],maybe:["Forse sul sito",sMaybe],no:["Greci non ancora sul sito",s=>sGr(s)&&!sSite(s)&&!sMaybe(s)],cz:["Nel canzoniere",sCz],czno:["Altri non nel canzoniere",s=>!sGr(s)&&!sCz(s)]};
const bList=()=>SONGS.filter(BF[bfilt][1]);
function renderBrani(){
  const first=s=>(s.k[0]||"#");
  const base=bList();
  const chips=Object.entries(BF).map(([k,[l,f]])=>`<button class="chip ${bfilt===k?"on":""}" data-bfilt="${k}">${l} <span>${SONGS.filter(f).length.toLocaleString("it")}</span></button>`).join("");
  const sortBar=`<div class="chips"><span class="azl" style="align-self:center;margin-right:4px">Ordina:</span><button class="chip ${bsort==="a"?"on":""}" data-bsort="a">Alfabetico</button><button class="chip ${bsort==="n"?"on":""}" data-bsort="n">Più dischi</button></div>`;
  if(bsort==="n"){
    const cats={};base.forEach(s=>new Set(s.v.map(t=>t.d.cat)).forEach(c=>{if(c)cats[c]=(cats[c]||0)+1}));
    const cc=`<div class="chips"><button class="chip ${bcat===""?"on":""}" data-bcat="">Tutte le categorie</button>${Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<button class="chip ${bcat===c?"on":""}" data-bcat="${esc(c)}">${esc(c)} <span>${n.toLocaleString("it")}</span></button>`).join("")}</div>`;
    const list=bSorted();
    $("#out-brani").innerHTML=`<p class="hint">${SONGS.length.toLocaleString("it")} canzoni diverse. In cima quelle che compaiono in più dischi.</p><div class="chips">${chips}</div>${sortBar}${cc}${pbar([["bsrt","Stampa questa lista"]])}
  <div>${list.slice(0,bshown).map(songBlock).join("")}</div>${more("brani",Math.min(bshown,list.length),list.length)}`;
    return;
  }
  const letters=[...new Set(base.map(first))];
  if(!letters.includes(letter))letter=letters.find(l=>/[α-ω]/.test(l))||letters[0]||"";
  const list=base.filter(s=>first(s)===letter);
  $("#out-brani").innerHTML=`<p class="hint">${SONGS.length.toLocaleString("it")} canzoni diverse. Ogni canzone mostra tutti i dischi in cui c'è.</p><div class="chips">${chips}</div>${sortBar}${bfilt==="no"?`<p class="hint">Canzoni con titolo greco che nei tuoi dischi ci sono ma su musicagreca.com non ancora. In cima alla lettera, quelle con più versioni.</p>`:""}${pbar([["blet","Stampa questa lettera"],["ball","Stampa tutto l'elenco"]])}${azBar(letters,letter,"data-letter")}
  <div>${(bfilt==="no"?list.slice().sort((a,b)=>b.v.length-a.v.length):list).slice(0,bshown).map(songBlock).join("")}</div>${more("brani",Math.min(bshown,list.length),list.length)}`;
}
/* ---------- musicisti ---------- */
let mshown=150,mq="",mrole="",msite="",msort="n",mlet="";
// voci: anche i registri della lirica (tenore, soprano…) e i cori
const VOC=/τραγο|φων|voce|voci|vocal|canto|cant|ερμην|tenor|soprano|baritono|contralto|mezzosoprano|basso \(voce\)|χορωδ|coro|choir/i;
// né cantate né suonate: direzione, arrangiamento, narrazione
const OTH=/direttor|direzione|διεύθυν|διευθ|αφήγ|απαγγ|narra|recit|διασκευ|ενορχ|arrang|orchestraz/i;
function mcounts(m){if(m._c)return m._c;let sing=0,ins=0;const S=new Set(),I=new Set(),P=new Set(),A=new Set();m.perf.forEach(t=>{P.add(t.sk);A.add(t.sk);const p=t.perfL.find(p=>norm(p.name)===m.k);const r=p&&p.role||"";if(!r||VOC.test(r)){sing++;S.add(t.sk)}else if(!OTH.test(r)){ins++;I.add(t.sk)}});const MU=new Set(m.mus.map(t=>t.sk)),LY=new Set(m.lyr.map(t=>t.sk));MU.forEach(x=>A.add(x));LY.forEach(x=>A.add(x));
  /* sing/ins/mus/lyr = canzoni diverse; i numeri con «n» davanti = incisioni */
  return m._c={sing:S.size,ins:I.size,mus:MU.size,lyr:LY.size,perf:P.size,all:A.size,nsing:sing,nins:ins,nperf:m.perf.length,nmus:m.mus.length,nlyr:m.lyr.length}}
const ROLES=[["","Tutti"],["sing","Cantanti"],["ins","Strumentisti"],["mus","Compositori"],["lyr","Parolieri"]];
const mval=m=>{const c=mcounts(m);return mrole?c[mrole]:c.all};
const mfirst=m=>{const c=norm(m.name)[0]||"#";return /\p{L}/u.test(c)?c:"#"};
function renderMus(){
  const k=norm(mq);
  let base=MLIST.filter(m=>(!k||m.k.includes(k)||(m.it&&norm(m.it).includes(k)))&&(!mrole||mcounts(m)[mrole]>0));
  const withS=base.filter(m=>m.site).length;
  const noS=base.filter(m=>!m.site&&!m.group).length;
  let list=base.filter(m=>!msite||(msite==="si"?m.site:(!m.site&&!m.group)));
  if(msort==="a"){list=list.slice().sort((a,b)=>norm(a.name).localeCompare(norm(b.name),"el"))}else{list=list.slice().sort((a,b)=>mval(b)-mval(a))}
  MPRINT=list;let az="";
  if(msort==="a"){const L=[...new Set(list.map(mfirst))].sort((a,b)=>a.localeCompare(b,"el"));if(!L.includes(mlet))mlet=L.find(l=>/[α-ω]/.test(l))||L[0]||"";az=azBar(L,mlet,"data-mlet");list=list.filter(m=>mfirst(m)===mlet)}
  const ch=(key,val,label,cur)=>`<button class="chip ${cur===val?"on":""}" data-${key}="${esc(val)}">${label}</button>`;
  $("#mus-controls").innerHTML=`<div class="chips">${ROLES.map(([v,l])=>ch("mrole",v,l,mrole)).join("")}</div>
   <div class="chips">${ch("msite","","Tutti",msite)}${ch("msite","si",`Con scheda sul sito <span>${withS}</span>`,msite)}${ch("msite","no",`Senza scheda <span>${noS}</span>`,msite)}
   <span class="sep"></span>${ch("msort","n","Per presenza",msort)}${ch("msort","a","A–Z",msort)}</div>
   ${pbar([["mus","Stampa l'elenco (solo nomi)"]])}<p class="hint">${base.length.toLocaleString("it")} ${ROLES.find(r=>r[0]===mrole)[1].toLowerCase()}${msite==="no"&&msort==="n"?" · in cima chi compare di più e non ha ancora la scheda: i primi candidati da scrivere.":""}</p>${az}`;
  $("#out-musicisti-list").innerHTML=list.slice(0,mshown).map(musRow).join("")+more("musicisti",Math.min(mshown,list.length),list.length);
}
/* ---------- mappa ---------- */
const MAP=[["C00",54,195,184,236],["C04 01",786,195,903,236],["C01",54,236,184,338],["C04",184,236,786,297],["C21",786,236,903,338,"+ DVD"],["C24",903,297,1399,359],["C05",184,297,300,419],["C08",300,297,423,359],["C11",423,297,540,419],["C14",540,297,670,359],["C18",670,297,786,419],["C02",54,338,184,440],["C09",300,359,423,419],["C15",540,359,670,419],["C22",786,338,903,440],["C25",903,359,1399,419],["C06",184,419,300,481],["C10",300,419,423,542],["C12",423,419,540,481],["C16",540,419,670,481],["C19",670,419,786,481],["C26",903,419,1399,481],["C03",54,440,184,542],["C23",786,440,903,542],["C07",184,481,300,542],["C13",423,481,540,542],["C17",540,481,670,542],["C20",670,481,786,542],["C27",903,481,1399,542],
["V01",54,563,300,706],["V02",54,706,300,848],["V03",54,848,300,1033],["V04",300,604,485,746],["V05",300,746,485,890],["V06",300,890,485,1033],["V07",485,542,732,665],["V08",485,665,732,807],["CASSETTO",485,807,732,869],["CASSETTO 2",485,869,732,931],["CASSETTO 3",485,931,732,992],["V09",732,604,903,746],["V10",732,746,903,890],["V11",732,890,903,1033],
["",54,542,300,563],["",300,542,485,604],["",732,542,903,604],["",485,992,732,1033]];
const CATCOL={"Dimotikà":"#5b8c5a","Rebetiko":"#b5543c","Rebetiko non originale":"#d08a6e","Laïká":"#c9a227","Kritikà":"#3f7cac","Asia Minore":"#8e5ea2","Asia Minore non originale":"#b391c2","Éntekhno":"#2f9e9e","Italiana":"#6c8ebf","Classica":"#7a7a7a","Rock":"#444","Rock greco":"#666","Pop":"#c07aa0","Pop greco":"#d6a3be","Jazz, blues, gospel":"#7b5e3b","Canzoni dal mondo":"#a0855b","DVD":"#999","Varie (edizione greca)":"#b8a88a"};
const shelfKey=sh=>{sh=String(sh||"").trim();if(/^cassetto/i.test(sh))return "CASSETTO";if(/^C04-1/i.test(sh))return "C04 01";const m=sh.match(/^([CV]\d\d)/i);return m?m[1].toUpperCase():sh||"—"};
function mapSVG(){
  const g={};ALLD.forEach(d=>{const k=shelfKey(d.shelf);(g[k]||(g[k]=[])).push(d)});
  const box=([k,x1,y1,x2,y2,extra])=>{const w=x2-x1,h=y2-y1;if(!k)return `<rect x="${x1}" y="${y1}" width="${w}" height="${h}" class="mx"/>`;
    const l=g[k]||[];const cats=count(l,d=>d.cat);const col=l.length?(CATCOL[cats[0][0]]||"#999"):"none";
    const fs=Math.min(34,w/3.2,h/2.2);
    return `<g class="mb${l.length?"":" empty"}" data-shelfmap="${esc(k)}"><rect x="${x1}" y="${y1}" width="${w}" height="${h}" style="fill:${col}"/><text x="${x1+w/2}" y="${y1+h/2-(l.length?fs*.15:0)}" font-size="${fs}">${esc(k)}</text>${l.length?`<text class="n" x="${x1+w/2}" y="${y1+h/2+fs*.95}" font-size="${fs*.72}">${l.length}${extra?" "+extra:""}</text>`:""}</g>`};
  const used=new Set(Object.values(CATCOL));const legend=count(ALLD,d=>d.cat).filter(([c])=>CATCOL[c]).map(([c,n])=>`<span><i style="background:${CATCOL[c]}"></i>${esc(c)}</span>`).join("");
  const other=Object.keys(g).filter(k=>!MAP.some(m=>m[0]===k));
  return `<div class="mapwrap"><div class="mapscroll"><svg viewBox="40 185 1370 880" class="map" role="img" aria-label="Mappa degli scaffali">${MAP.map(box).join("")}<text x="60" y="1055" class="mlab">CD sopra · vinili (V) sotto · tocca uno scaffale</text></svg></div><div class="legend">${legend}</div>${other.length?`<p class="hint">Altri posti: ${other.map(k=>`<a href="#" data-shelfmap="${esc(k)}">${esc(k)}</a> (${g[k].length})`).join(" · ")}</p>`:""}</div>`;
}
let NCK=null;
function openShelf(k,nc){
  NCK=nc?k:null;
  let l=ALLD.filter(d=>shelfKey(d.shelf)===k).slice().sort((a,b)=>String(a.shelf).localeCompare(String(b.shelf),"it",{numeric:true})||(!a.pos-!b.pos)||String(a.pos).localeCompare(String(b.pos),"it",{numeric:true}));
  const tot=l.length;let ncBar="";
  if(nc){const cd=l.filter(copiable);l=cd.filter(d=>!isCopied(d));
    ncBar=`<div class="listen"><button class="sec" data-ncoff="${esc(k)}">↩ Mostra tutto lo scaffale</button><button class="sec" data-ncprint="${esc(k)}">🖨 Stampa questo elenco</button><small>${l.length?`<b>${l.length}</b> dischi ancora da copiare, su ${cd.length} CD dello scaffale (vinili e cassette esclusi).`:`Tutti i ${cd.length} CD dello scaffale sono già copiati. 🎉`}</small></div>`;NCLIST=l;}
  else if(window.showDirectoryPicker)ncBar=`<div class="listen"><button class="sec" data-ncon="${esc(k)}">🎧 Mostra solo i dischi non ancora copiati</button><small id="nc-msg">Controlla le cartelle sull'hard disk.</small></div>`;
  const sub={};l.forEach(d=>(sub[d.shelf]||(sub[d.shelf]=[])).push(d));
  SHELFVIEW=true;$("#panel-body").innerHTML=`<p class="eyebrow">Scaffale</p><h2>${esc(k)}</h2><p class="by">${tot} dischi · ${esc(count(ALLD.filter(d=>shelfKey(d.shelf)===k),d=>d.cat).map(([c,n])=>c+" "+n).join(" · "))}</p>${ncBar}${Object.entries(sub).map(([s,ds])=>`${Object.keys(sub).length>1?`<h3>${esc(s)} <span class="count">${ds.length}</span></h3>`:""}<div class="list">${ds.map(discRow).join("")}</div>`).join("")||(nc?"":'<p class="empty">Vuoto.</p>')}`;SHELFVIEW=false;
  showPanel();
}
let NCLIST=[];
async function shelfNC(k){
  const msg=$("#nc-msg");const say=t=>{if(msg)msg.innerHTML=t};
  say("Controllo le cartelle…");
  const ok=await mdirEnsure(say);if(!ok)return;
  try{DIRMAP=null;DIRBASE=null;say("Leggo le cartelle…");await buildMap(say)}catch(e){MDIR_OK=false;say(`Non riesco a leggere la cartella (l'hard disk è collegato?). <button class="sec" data-ncpick="${esc(k)}">Scegli la cartella</button>`);return}
  openShelf(k,true);
}

/* ---------- scaffali ---------- */
function renderShelves(){
  SHELFVIEW=true;const m={};ALLD.forEach(d=>{(m[d.shelf||"—"]||(m[d.shelf||"—"]=[])).push(d)});
  const keys=Object.keys(m).sort((a,b)=>a.localeCompare(b,"it",{numeric:true}));
  $("#out-scaffali").innerHTML=mapSVG()+`<button type="button" class="scanbtn" data-scan>📷 Inquadra i dischi da rimettere a posto<small>passali davanti alla fotocamera: ti dico dove va ognuno</small></button>`+pbar([["shelf","Stampa tutti gli scaffali"],["map","Stampa la mappa"]])+`<p class="hint">${keys.length} spazi. Tocca uno spazio per vedere i dischi nell'ordine in cui stanno.</p>`+keys.map(s=>{const l=m[s].sort((a,b)=>(!a.pos-!b.pos)||String(a.pos).localeCompare(String(b.pos),"it",{numeric:true})||a.code.localeCompare(b.code,"it",{numeric:true}));const cats=count(l,d=>d.cat).map(([c,n])=>`${c} ${n}`).join(" · ");
    return `<details class="shelfbox"><summary><span class="shelf big">${esc(s)}</span><span class="main"><b>${l.length} dischi</b><small>${esc(cats)}</small></span></summary><div class="list">${l.map(discRow).join("")}</div></details>`}).join("");SHELFVIEW=false;
}
/* ---------- numeri ---------- */
function bars(rows,unit){const max=Math.max(...rows.map(r=>r[1]),1);return `<div class="bars">${rows.map(([l,n,act])=>`<div class="bar"${act?` ${act}`:""}><span class="bl">${esc(l)}</span><span class="bt"><span style="width:${(n/max*100).toFixed(1)}%"></span></span><span class="bn">${n}</span></div>`).join("")}</div><p class="axis">Barra piena = ${max} ${unit}</p>`}
function renderNum(){
  const cats=count(DISCS,d=>d.cat);
  const dec={};DISCS.forEach(d=>{const y=parseInt(d.year);if(y>1890&&y<2100){const k=Math.floor(y/10)*10;dec[k]=(dec[k]||0)+1}});
  const decs=Object.entries(dec).sort((a,b)=>a[0]-b[0]).map(([k,n])=>[k+"–"+(String(+k+9).slice(2)),n]);
  const labs=count(DISCS.filter(d=>d.label),d=>d.label.split("/")[0].trim()).slice(0,12);
  const tops=MLIST.slice(0,15).map(m=>[m.name,mcounts(m).all,`data-mus="${esc(m.k)}"`]);
  const vers=SONGS.slice().sort((a,b)=>b.v.length-a.v.length).slice(0,15).map(s=>[s.title,s.v.length,`data-q="${esc(s.title)}"`]);
  const noyear=DISCS.length-Object.values(dec).reduce((a,b)=>a+b,0);
  $("#out-numeri").innerHTML=`<section><h3>Dischi per categoria</h3>${bars(cats.map(([c,n])=>[c,n,`data-cat="${esc(c)}"`]),"dischi")}</section>
  <section><h3>Dischi per decennio di uscita</h3>${bars(decs,"dischi")}<p class="hint">${noyear} dischi senza anno non sono contati.</p></section>
  <section><h3>Canzoni con più versioni</h3>${bars(vers,"versioni")}</section>
  <section><h3>Musicisti più presenti</h3><p class="hint">Conta le canzoni diverse in cui compaiono come interpreti, compositori o parolieri (la stessa canzone in più dischi conta una volta).</p>${bars(tops,"canzoni")}</section>
  <section><h3>Etichette più presenti</h3>${bars(labs,"dischi")}</section>`;
}
/* ---------- panels ---------- */
function openDisc(code){
  let d=BY[code];if(!d)return;if(d.copyOf)d=d.copyOf;
  const f=(l,v)=>v?`<div><dt>${l}</dt><dd>${esc(v)}</dd></div>`:"";
  $("#panel-body").innerHTML=`<div class="dhead">${covImg(d,"lg")}<div><p class="eyebrow">${esc(d.code)} · ${esc(d.cat)}${d.sup&&d.sup!=="CD"?" · "+esc(d.sup):""}</p><h2>${esc(d.title)}</h2><p class="by">${esc(d.artist||"")}</p></div></div>
  <div class="where">${d.shelf?`<span class="shelf big">${esc(d.shelf)}</span><span>Scaffale${d.pos?", posizione "+esc(d.pos):""}${d.box?" · scatola "+esc(d.box)+(d.no?", disco "+esc(d.no):""):""}</span>`:"<span>Scaffale non indicato</span>"}</div>${d.copies.map(c=>`<div class="where">${c.shelf?`<span class="shelf big">${esc(c.shelf)}</span>`:""}<span>Doppio (${esc(c.code)})${c.pos?", posizione "+esc(c.pos):""}</span></div>`).join("")}
  <dl class="facts">${f("Anno",d.year)}${f("Etichetta",d.label)}${f("N. catalogo",d.catno)}${f("Paese",d.country)}${f("Genere",[d.genre,d.sub].filter(Boolean).join(" · "))}${f("Durata",d.dur)}</dl>
  ${d.notes?`<p class="notes">${esc(d.notes)}</p>`:""}
  <h3>Brani <span class="count">${d.tracks.length}</span></h3>
  <ol class="tracks">${d.tracks.map(t=>`<li><span class="tn">${esc(t.n)}</span><div><b><a href="#" data-q="${esc(t.title)}">${esc(t.title)}</a></b>${' '+tBadge(t)}${t.tr?`<i> ${esc(t.tr)}</i>`:""}${t.tipo?`<small class="tipo">${esc(t.tipo)}</small>`:""}
   <p class="credits">${t.mus?`Musica: ${mlinks(t.mus)}`:""}${t.lyr?` · Testo: ${mlinks(t.lyr)}`:""}${t.perfL.length?`<br>${t.perfL.map(p=>mlink(p.name)+(p.role?` <span class="role">${esc(p.role)}</span>`:"")).join(", ")}`:""}</p>${t.note?`<p class="tnote">${esc(t.note)}</p>`:""}</div><span class="td">${esc(t.dur)}</span></li>`).join("")}</ol>`;
  showPanel();attachPlayer(d);
}
function openMus(k){
  const m=MUS[k];if(!m)return;
  const discs={};const add=(t,role)=>{const x=discs[t.d.code]||(discs[t.d.code]={d:t.d,items:[]});const it=x.items.find(i=>i[0]===t);if(it){if(!it[1].includes(role))it[1].push(role)}else x.items.push([t,[role]])};
  m.perf.forEach(t=>add(t,(t.perfL.find(p=>norm(p.name)===k||p.name.split(/\s\/\s/).some(n=>norm(n)===k))||{}).role||"interprete"));m.mus.forEach(t=>add(t,"musica"));m.lyr.forEach(t=>add(t,"testo"));
  Object.values(discs).forEach(x=>x.items.sort((a,b)=>(+a[0].n||0)-(+b[0].n||0)));const list=Object.values(discs).sort((a,b)=>b.items.length-a.items.length);
  const life=[m.born&&"Nato: "+m.born,m.died&&"Morto: "+m.died].filter(Boolean).join(" · ");
  const needs=isGreek(m.name)?!m.site:!m.cz;
  $("#panel-body").innerHTML=`<p class="eyebrow">Musicista ${siteLink(m.site,'scheda sul sito')} ${czLink(m.cz,'persona')}</p><h2>${esc(m.name)}</h2>${needs?`<p class="scrivi"><button type="button" data-scrivi="${esc(k)}">✍️ Scrivi la scheda</button> <span id="scrivi-msg">Copia i dati per l'admin ${isGreek(m.name)?"del sito":"del canzoniere"}.</span></p>`:""}<p class="by">${esc([m.it,m.nick&&"«"+m.nick+"»"].filter(Boolean).join(" · "))}</p>
  ${life?`<p class="notes">${esc(life)}</p>`:""}${m.instr||m.rl?`<p class="notes">${esc([m.rl,m.instr].filter(Boolean).join(" — "))}</p>`:""}
  ${(c=>{const inc=n=>`<br>${n} ${n==1?"incisione":"incisioni"}`;const T=(v,b,l)=>`<button type="button" class="mt" data-mview="${v}"><b>${b}</b><span>${l}</span></button>`;return `<div class="tiles small mtiles">${T("discs",list.length,`dischi<br>${c.all} ${c.all==1?"canzone":"canzoni"} in tutto`)}${T("perf",c.perf,`${c.perf==1?"canzone":"canzoni"} come interprete${inc(c.nperf)}`)}${T("mus",c.mus,`${c.mus==1?"canzone":"canzoni"} come compositore${inc(c.nmus)}`)}${T("lyr",c.lyr,`${c.lyr==1?"canzone":"canzoni"} come paroliere${inc(c.nlyr)}`)}</div>`})(mcounts(m))}
  <p class="hint">Tocca un riquadro per vedere l'elenco · <a href="#" data-mview="all">tutte le ${mcounts(m).all} canzoni</a></p>
  <div id="mview"></div>`;
  MCUR={m,list};mview("discs");
  showPanel();
}
let MCUR=null;
{const st=document.createElement("style");st.textContent=`.mtiles .mt{display:block;text-align:left;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px;cursor:pointer}.mtiles .mt:hover{background:var(--cobalt-soft)}.mtiles .mt.on{border:2px solid var(--cobalt);padding:11px}.mtiles .mt b{display:block;font-family:var(--display);font-weight:400;font-size:1.3rem;color:var(--cobalt);font-variant-numeric:tabular-nums}.mtiles .mt span{font-size:.78rem;color:var(--muted)}`;document.head.appendChild(st)}
let MVIEW="discs";function mview(v){if(!MCUR)return;MVIEW=v;const {m,list}=MCUR;
  document.querySelectorAll(".mt").forEach(b=>b.classList.toggle("on",b.dataset.mview===v));
  const box=$("#mview");if(!box)return;
  if(v==="discs"){box.innerHTML=`<h3>Nei tuoi dischi <span class="count">${list.length}</span></h3>${list.map(x=>`<div class="mdisc">${discRow(x.d)}<ul>${x.items.map(([t,r])=>`<li data-pc="${esc(t.d.code)}" data-pn="${esc(t.n)}" data-pt="${esc(t.title)}"><span class="tn">${esc(t.n)}</span> ${esc(t.title)} <span class="role">${esc(r.join(", "))}</span> ${tBadge(t)}</li>`).join("")}</ul></div>`).join("")}`;addPlay(box,false);return}
  const src=v==="all"?[...m.perf,...m.mus,...m.lyr]:m[v];
  const g={};src.forEach(t=>{const x=g[t.sk]||(g[t.sk]={k:t.sk,v:[],tc:{}});if(!x.v.includes(t)){x.v.push(t);x.tc[t.title]=(x.tc[t.title]||0)+1}});
  const songs=Object.values(g).map(x=>({...x,title:Object.entries(x.tc).sort((a,b)=>b[1]-a[1])[0][0]})).sort((a,b)=>norm(a.title).localeCompare(norm(b.title),"el"));
  const lab={all:"Tutte le canzoni",perf:"Canzoni come interprete",mus:"Canzoni come compositore",lyr:"Canzoni come paroliere"}[v];
  box.innerHTML=`<h3>${lab} <span class="count">${songs.length}</span></h3><p class="hint">In ordine alfabetico. Sotto ogni canzone, i dischi in cui c'è.</p>${songs.map(songBlock).join("")}`;
  box.querySelectorAll(".song").forEach(sg=>{const tt=sg.querySelector(".songhead b")?.textContent||"";sg.querySelectorAll("li").forEach(li=>{const b=li.querySelector(".ver");li.dataset.pc=b.dataset.disc;li.dataset.pn=b.dataset.n;li.dataset.pt=tt})});addPlay(box,true);
  box.scrollIntoView({behavior:"smooth",block:"start"});
}
/* ascolto dalla scheda del musicista (solo computer, con la cartella della musica)
   ▶ sul brano = solo quell'incisione; «Ascolta tutte le canzoni» = una versione per canzone (la prima copiata) */
async function addPlay(box,songs){if(!window.showDirectoryPicker)return;
  /* niente ▶ finché la cartella della musica non è aperta: prima si sa quali CD sono copiati */
  await mdirLoad();
  if(!MDIR||!MDIR_OK){box.querySelectorAll("li[data-pc]").forEach(li=>li.removeAttribute("data-pc"));
    const bar=document.createElement("div");bar.className="listen";bar.innerHTML=`<button type="button" class="sec">🎧 Collega la cartella della musica</button><small id="mp-msg">Per vedere quali canzoni si possono ascoltare.</small>`;
    bar.querySelector("button").onclick=async()=>{const msg=bar.querySelector("small");if(await mdirEnsure(t=>{msg.innerHTML=t})&&MCUR)mview(MVIEW)};
    const h=box.querySelector("h3");h?h.after(bar):box.prepend(bar);return}
  if(!DIRMAP){const tmp=document.createElement("p");tmp.className="hint";tmp.textContent="Controllo quali CD sono copiati…";const h=box.querySelector("h3");h?h.after(tmp):box.prepend(tmp);try{await buildMap()}catch(e){}tmp.remove()}
  /* il ▶ solo per i CD (non vinili, cassette, DVD) e, se la cartella è già stata letta, solo per i dischi copiati */
  const okDisc=c=>{const d=BY[c];return d&&copiable(d)&&(!DIRMAP||isCopied(d))};
  box.querySelectorAll("li[data-pc]").forEach(li=>{if(!okDisc(li.dataset.pc))li.removeAttribute("data-pc")});
  const lis=[...box.querySelectorAll("li[data-pc]")];if(!lis.length)return;
  lis.forEach((li,i)=>{li.style.display="flex";li.style.alignItems="center";li.style.gap="6px";if(li.querySelector(".ver"))li.querySelector(".ver").style.flex="1";const b=document.createElement("button");b.className="tplay";b.type="button";b.dataset.k=li.dataset.pc+"#n"+li.dataset.pn;b.dataset.mone=i;b.title="Ascolta questa incisione";b.textContent="▶";li.appendChild(b)});
  if(!songs)return;const n=[...box.querySelectorAll(".song")].filter(sg=>sg.querySelector("li[data-pc]")).length;
  const bar=document.createElement("div");bar.className="listen";bar.innerHTML=`<button type="button" data-mplay="1">▶ Ascolta le ${n} canzoni che sono su CD</button><small id="mp-msg">una versione per canzone, dai CD copiati sull'hard disk; i doppioni non si ripetono.</small>`;const h=box.querySelector("h3");h?h.after(bar):box.prepend(bar);marks()}
async function fileFor(code,n){let f;try{f=await filesOf(code)}catch(e){return null}if(!f||!f.length)return null;const d=BY[code];const tr=d?d.tracks:[];
  if(f.length===tr.length){const i=tr.findIndex(t=>String(t.n)===String(n));return i>=0?f[i][1]:null}
  const g=f.find(([nm])=>parseInt(nm,10)===+n);return g?g[1]:null}
const liItem=li=>{const c=li.dataset.pc,n=li.dataset.pn,d=BY[c];return {k:c+"#n"+n,c,n,label:`${li.dataset.pt} — ${d?d.title:c} (${c})`,get:()=>fileFor(c,n)}};
async function mplay(one){const box=$("#mview");if(!box)return;const msg=$("#mp-msg");const say=t=>{if(msg)msg.innerHTML=t};
  if(!(await mdirEnsure(say)))return;
  const lis=[...box.querySelectorAll("li[data-pc]")];
  if(one!==undefined){QUEUE=[liItem(lis[+one])];return playAt(0)}
  QUEUE=[...box.querySelectorAll(".song")].filter(sg=>sg.querySelector("li[data-pc]")).map(sg=>{const vs=[...sg.querySelectorAll("li[data-pc]")].map(liItem);const it={k:vs[0].k,c:vs[0].c,n:vs[0].n,label:vs[0].label,get:async()=>{for(const v of vs){const h=await v.get();if(h){it.k=v.k;it.label=v.label;it.c=v.c;it.n=v.n;return h}}return null}};return it});
  say(`${QUEUE.length} canzoni in coda, una versione ciascuna.`);playAt(0)}
let lastFocus=null;
function showPanel(){lastFocus=document.activeElement;$("#panel").hidden=false;$("#panel").scrollTop=0;$("#panel-close").focus();document.body.classList.add("locked")}
function closePanel(){$("#panel").hidden=true;document.body.classList.remove("locked");lastFocus&&lastFocus.focus&&lastFocus.focus()}

/* ---------- scrivi la scheda ---------- */
const INSTR={"λυρα":"lira","λαουτο":"laouto","βιολι":"violino","κλαρινο":"clarinetto","μπουζουκι":"bouzouki","κιθαρα":"chitarra","μπαγλαμασ":"baglamàs","σαντουρι":"santouri","ουτι":"oud","κανονακι":"kanonaki","ακορντεον":"fisarmonica","πιανο":"pianoforte","κρουστα":"percussioni","μπασο":"basso","τουμπερλεκι":"toumberleki","ασκομαντουρα":"askomandoura","νταουλι":"daouli","ζουρνασ":"zurna","φλογερα":"flauto","τσαμπουνα":"tsambouna","μαντολινο":"mandolino","τζουρασ":"tzouras","μπουλγαρι":"boulgari","γκαιντα":"gaida","λαφτα":"lafta","πολιτικη λυρα":"lira di Costantinopoli","νεϊ":"ney","νει":"ney","ταμπουρασ":"tambouras","κεμεντζεσ":"kemenche","τρομπετα":"tromba","σαξοφωνο":"sassofono","ντραμσ":"batteria","πληκτρα":"tastiere"};
const isGreek=s=>/[\u0370-\u03ff\u1f00-\u1fff]/.test(s);
function schedaText(m){
  const c=mcounts(m);const roles=[];if(c.lyr)roles.push("at");if(c.mus)roles.push("am");if(c.sing||c.ins)roles.push("ar");
  const ins=new Set();m.roles.forEach(r=>r.split(/[\/,]|\s+και\s+|\s+e\s+/).forEach(x=>{const k=norm(x);if(!k||VOC.test(x))return;ins.add(INSTR[k]||x.trim().toLowerCase())}));
  const ruoli=[c.sing&&"cantante",c.ins&&"musicista",c.mus&&"compositore",c.lyr&&"paroliere"].filter(Boolean).join(", ");
  const discs={};const add=(t,r)=>{const x=discs[t.d.code]||(discs[t.d.code]={d:t.d,r:new Set(),n:0});x.r.add(r);x.n++};
  m.perf.forEach(t=>add(t,"interprete"));m.mus.forEach(t=>add(t,"musica"));m.lyr.forEach(t=>add(t,"testo"));
  const dl=Object.values(discs).sort((a,b)=>b.n-a.n).slice(0,40).map(x=>`${posOf(x.d)} — ${x.d.title}${x.d.year?" ("+x.d.year+")":""}: ${[...x.r].join(", ")}, ${x.n} ${x.n==1?"brano":"brani"}`);
  return "SCHEDA-DISCHI:"+JSON.stringify({name:m.name,nameit:m.it||"",nick:m.nick||"",born:m.born||"",died:m.died||"",roles,ruoli,instr:[...ins].join(", "),discs:dl,tot:m.cnt});
}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();return ok}}
async function scrivi(k){const m=MUS[k];if(!m)return;const ok=await copyText(schedaText(m));const where=isGreek(m.name)?"l'<b>admin del sito</b> (blog_admin), vai su «👤 Persone»":"l'<b>admin del canzoniere</b>, vai su «Schede»";
  $("#scrivi-msg").innerHTML=ok?`✓ Copiato. Ora apri ${where} e premi <b>«📋 Incolla dai dischi»</b>.`:"Copia non riuscita: riprova dal computer.";}

/* ---------- fotocamera ---------- */
let scanP=null;
function openScanner(){
  const api={alld:()=>ALLD,by:()=>BY,cidx:()=>CIDX,loadChunk,covCode,esc,idbGet,idbPut};
  if(window.Scanner)return Scanner.open(api);
  scanP=scanP||new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="scanner.js";sc.onload=res;sc.onerror=()=>{scanP=null;rej()};document.head.appendChild(sc)});
  scanP.then(()=>Scanner.open(api)).catch(()=>alert("Per aprire la fotocamera la prima volta serve internet."));
}
/* ---------- stampa ---------- */
const posOf=d=>d.shelf?d.shelf+(d.pos?" · "+d.pos:""):"—";
const byPos=(a,b)=>(!a.shelf-!b.shelf)||String(a.shelf||"").localeCompare(String(b.shelf||""),"it",{numeric:true})||(!a.pos-!b.pos)||String(a.pos).localeCompare(String(b.pos),"it",{numeric:true});
const labK=d=>norm(String(d.label||"").split("/")[0]);
const catK=d=>String(d.catno||"").replace(/[\s.\-–\/]+/g," ").trim().toUpperCase();
const byCat=(a,b)=>(!a.catno-!b.catno)||catK(a).localeCompare(catK(b),"en",{numeric:true})||labK(a).localeCompare(labK(b),"el")||a.code.localeCompare(b.code,"en",{numeric:true});
const byTit=(a,b)=>norm(a.title).localeCompare(norm(b.title),"el");
const pbar=btns=>`<div class="printbar">${btns.map(([k,l])=>`<button type="button" data-print="${k}">🖨 ${l}</button>`).join("")}</div>`;
let MPRINT=[];
function printList(title,lines,cols){
  const now=new Date().toLocaleDateString("it-IT");
  $("#print").innerHTML=`<h1>${esc(title)}</h1><p class="psub">${lines.length.toLocaleString("it")} voci · ${now}</p><ol class="pl c${cols||1}">${lines.map(l=>`<li>${l}</li>`).join("")}</ol>`;
  setTimeout(()=>window.print(),50);
}
function doPrint(k){
  const cat=[dcat,dsup].filter(Boolean).map(x=>" – "+x).join("");
  if(k==="dpos"||k==="shelf"){const l=ALLD.filter(d=>k==="shelf"||((!dcat||d.cat===dcat)&&supOk(d))).slice().sort(byPos);return printList("Dischi per posizione"+(k==="shelf"?"":cat),l.map(d=>`<b>${esc(posOf(d))}</b> ${esc(d.title)}`),2)}
  if(k==="map"){$("#print").innerHTML=`<h1>I miei scaffali</h1><p class="psub">${new Date().toLocaleDateString("it-IT")}</p>`+mapSVG();return setTimeout(()=>window.print(),50)}
  if(k==="dcatno"){const l=(dshelf?ALLD.filter(d=>shelfIn(d,dshelf)):ALLD.filter(d=>(!dcat||d.cat===dcat)&&supOk(d))).slice().sort(byCat);return printList(dshelf?"Scaffale "+(dshelf.slice(2)==="—"?"non indicato":dshelf.slice(2))+" – per numero di catalogo":"Dischi per numero di catalogo"+cat,l.map(d=>`<b>${esc(d.catno||"senza numero")}</b> ${esc(d.label||"")} – ${esc(d.title)}${d.artist?" – "+esc(d.artist):""} <i>${esc(d.code)}${d.year?" · "+esc(d.year):""} · ${esc(posOf(d))}</i>`),1)}
  if(k==="dtit"){const l=DISCS.filter(d=>(!dcat||d.cat===dcat)&&supOk(d)).slice().sort(byTit);return printList("Dischi per titolo"+cat,l.map(d=>`${esc(d.title)} <b>${esc([d,...d.copies].map(posOf).join(" + "))}</b>`),2)}
  if(k==="bsrt"){const l=bSorted();return printList((bfilt?BF[bfilt][0]:"Brani")+" – per numero di dischi"+(bcat?" – "+bcat:""),l.map(s=>`${esc(s.title)} (${nDisc(s)}) <b>${esc([...new Set(s.v.map(t=>posOf(t.d)))].join(", "))}</b>`),2)}
  if(k==="blet"||k==="ball"){const base=bList();const l=k==="ball"?base:base.filter(s=>(s.k[0]||"#")===letter);
    return printList((bfilt?BF[bfilt][0]:"Brani")+(k==="ball"?"":" – "+letter.toUpperCase()),l.map(s=>`${esc(s.title)} <b>${esc([...new Set(s.v.map(t=>posOf(t.d)))].join(", "))}</b>`),2)}
  if(k==="mus"){const l=MPRINT.slice().sort((a,b)=>norm(a.name).localeCompare(norm(b.name),"el"));const r=ROLES.find(x=>x[0]===mrole)[1];
    return printList("Musicisti – "+r+(msite==="si"?" con scheda":msite==="no"?" senza scheda":""),l.map(m=>esc(m.name)),3)}
}


/* ---------- inizio ---------- */
const GREEK_CATS=["Rebetiko","Rebetiko non originale","Asia Minore","Asia Minore non originale","Dimotikà","Kritikà","Laïká","Éntekhno","Rock greco","Pop greco","Varie (edizione greca)"];
const OTHER_CATS=["Italiana","Canzoni dal mondo","Classica","Jazz, blues, gospel","Rock","Pop","DVD"];
let rnd="";
function renderHome(){
  const n={};DISCS.forEach(d=>{n[d.cat]=(n[d.cat]||0)+1});
  const known=new Set([...GREEK_CATS,...OTHER_CATS]);
  const others=[...OTHER_CATS,...Object.keys(n).filter(c=>!known.has(c)&&c)];
  const tile=c=>n[c]?`<button class="cat" data-cat="${esc(c)}" style="--c:${CATCOL[c]||"var(--cobalt)"}"><b>${esc(c)}</b><span>${n[c]} dischi</span></button>`:"";
  if(DISCS.length&&!BY[rnd]){const g=DISCS.filter(d=>GREEK_CATS.includes(d.cat)&&covCode(d));const pool=g.length?g:DISCS;rnd=pool[Math.floor(Math.random()*pool.length)].code}
  const r=BY[rnd];
  $("#out-home").innerHTML=`<div class="hero"><img src="icona-512.png" alt=""><h2>I miei <span>dischi</span></h2><p class="gr">η δισκοθήκη μου</p><p class="tot">${DISCS.length?`${ALLD.length.toLocaleString("it")} dischi · ${TR.length.toLocaleString("it")} brani · ${MLIST.length.toLocaleString("it")} musicisti`:"Sto caricando il catalogo…"}</p></div>
  <div class="home-q"><label class="hint" for="hq">Cerca un disco, una canzone, un musicista</label><input id="hq" type="search" placeholder="Scrivi qui…" autocomplete="off"></div>
  <button type="button" class="scanbtn" data-scan>📷 Inquadra un disco<small>la fotocamera lo riconosce e ti dice dove va</small></button>
  <h3>Musica greca</h3><div class="cats">${GREEK_CATS.map(tile).join("")}</div>
  <h3>Altra musica</h3><div class="cats">${others.map(tile).join("")}</div>
  <h3>Sfoglia</h3><div class="cats"><button class="cat go" data-tab="dischi"><i>💿</i><b>Tutti i dischi</b></button><button class="cat go" data-tab="brani"><i>🎵</i><b>Canzoni</b></button><button class="cat go" data-tab="musicisti"><i>🎻</i><b>Musicisti</b></button><button class="cat go" data-tab="scaffali"><i>🗄️</i><b>Scaffali</b></button><button class="cat go" data-tab="numeri"><i>📊</i><b>Numeri</b></button></div>
  ${r?`<h3>Un disco a caso</h3><div class="random"><button class="pick" data-disc="${esc(r.code)}">${covImg(r,"rc")}<span class="t"><b>${esc(r.title)}</b><small>${esc([r.artist,r.cat].filter(Boolean).join(" · "))}</small><small>Scaffale ${esc(r.shelf||"—")}</small></span></button><button class="again" type="button" id="again">🎲 Un altro</button></div>`:""}`;
  const hq=$("#hq");hq.addEventListener("input",()=>{if(!hq.value.trim())return;$("#q").value=hq.value;done.cerca=0;tab("cerca");const q=$("#q");q.focus();q.setSelectionRange(q.value.length,q.value.length)});
  const ag=$("#again");if(ag)ag.addEventListener("click",()=>{rnd="";renderHome()});
}
/* ---------- tabs ---------- */
const views={home:renderHome,cerca:()=>search($("#q").value),dischi:renderDischi,brani:renderBrani,musicisti:renderMus,scaffali:renderShelves,numeri:renderNum};
const done={};
function tab(name){cur=name;document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===name));document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!=="v-"+name);if(!done[name]||name==="cerca"){views[name]();done[name]=1}store.set("disco-tab",name);window.scrollTo(0,0)}

document.addEventListener("click",e=>{
  const pe=e.target.closest("[data-print]");if(pe)return doPrint(pe.dataset.print);
  if(e.target.closest("[data-scan]"))return openScanner();
  const sm=e.target.closest("[data-shelfmap]");if(sm){e.preventDefault();return openShelf(sm.dataset.shelfmap)}
  const mo=e.target.closest("[data-mone]");if(mo){e.preventDefault();e.stopPropagation();return mplay(mo.dataset.mone)}
  const mp=e.target.closest("[data-mplay]");if(mp){e.preventDefault();e.stopPropagation();return mplay()}
  const mv=e.target.closest("[data-mview]");if(mv){e.preventDefault();return mview(mv.dataset.mview)}
  const se=e.target.closest("[data-scrivi]");if(se)return scrivi(se.dataset.scrivi);
  const nc=e.target.closest("[data-ncon],[data-ncoff],[data-ncpick],[data-ncprint],[data-mpick]");if(nc){e.preventDefault();
    if(nc.dataset.ncon)return shelfNC(nc.dataset.ncon);
    if(nc.dataset.ncoff)return openShelf(nc.dataset.ncoff);
    if(nc.dataset.ncpick)return mdirPick().then(ok=>ok&&shelfNC(nc.dataset.ncpick));
    if(nc.dataset.mpick)return mdirPick().then(ok=>{if(!ok)return;if(NCK!==null||$("#nc-msg"))return shelfNC($("[data-ncon]")?.dataset.ncon||NCK);});
    if(nc.dataset.ncprint)return printList("Scaffale "+nc.dataset.ncprint+" – dischi da copiare",NCLIST.slice().sort(byPos).map(d=>`<b>${esc(posOf(d))}</b> ${esc(d.title)}${d.artist?" – "+esc(d.artist):""} <i>${esc(d.code)}</i>`),1)}
  const el=e.target.closest("[data-dsup],[data-bfilt],[data-mrole],[data-msite],[data-msort],[data-mlet],[data-grid],[data-tab],[data-disc],[data-mus],[data-q],[data-cat],[data-dcat],[data-letter],[data-bsort],[data-bcat],[data-more],#panel-close");if(!el)return;
  if(el.matches("a"))e.preventDefault();
  if(el.id==="panel-close")return closePanel();
  if(el.dataset.mrole!==undefined){mrole=el.dataset.mrole;mshown=150;renderMus();return}
  if(el.dataset.msite!==undefined){msite=el.dataset.msite;mshown=150;renderMus();return}
  if(el.dataset.msort!==undefined){msort=el.dataset.msort;mshown=150;renderMus();return}
  if(el.dataset.mlet!==undefined){mlet=el.dataset.mlet;renderMus();return}
  if(el.dataset.grid!==undefined){dgrid=el.dataset.grid==="1";store.set("disco-grid",dgrid?"1":"0");renderDischi();return}
  if(el.dataset.tab)return tab(el.dataset.tab);
  if(el.dataset.disc)return openDisc(el.dataset.disc);
  if(el.dataset.mus)return openMus(el.dataset.mus);
  if(el.dataset.q!==undefined){closePanel();$("#q").value=el.dataset.q;done.cerca=0;tab("cerca");return}
  if(el.dataset.cat!==undefined){closePanel();dcat=el.dataset.cat;dshown=200;done.dischi=0;tab("dischi");return}
  if(el.dataset.dcat!==undefined){dcat=el.dataset.dcat;dshown=200;renderDischi();return}
  if(el.dataset.dsup!==undefined){dsup=el.dataset.dsup;store.set("disco-sup",dsup);dshown=200;done.dischi=0;if(cur==="cerca")search($("#q").value);else renderDischi();return}
  if(el.dataset.letter){letter=el.dataset.letter;bshown=300;renderBrani();return}
  if(el.dataset.bfilt!==undefined){bfilt=el.dataset.bfilt;bshown=300;bcat="";renderBrani();return}
  if(el.dataset.bsort!==undefined){bsort=el.dataset.bsort;store.set("brani-sort",bsort);bshown=300;renderBrani();return}
  if(el.dataset.bcat!==undefined){bcat=el.dataset.bcat;bshown=300;renderBrani();return}
  if(el.dataset.more==="dischi"){dshown+=200;renderDischi()}
  if(el.dataset.more==="brani"){bshown+=200;renderBrani()}
  if(el.dataset.more==="musicisti"){mshown+=200;renderMus()}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#panel").hidden)closePanel()});
$("#panel").addEventListener("click",e=>{if(e.target.id==="panel")closePanel()});
document.addEventListener("change",e=>{if(e.target.id==="dshelf"){dshelf=e.target.value;store.set("disco-shelf",dshelf);renderDischi()}});
let tm;$("#q").addEventListener("input",e=>{clearTimeout(tm);tm=setTimeout(()=>search(e.target.value),150)});
$("#mq").addEventListener("input",e=>{mq=e.target.value;mshown=150;renderMus()});


/* ---------- area riservata (password) ---------- */
const LOCK_HASH="f0fc23ad44c1f358b4811eb961f2ab608d23ab6f68dae8222d9681f43ac03b8a";
async function lockHash(t){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("imieidischi:"+t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function lockShow(on){$("#tools").hidden=!on;$("#lock").hidden=on;try{on?sessionStorage.setItem("aperto","1"):sessionStorage.removeItem("aperto")}catch(e){}}
try{if(sessionStorage.getItem("aperto")==="1")lockShow(true)}catch(e){}
$("#lock-open").addEventListener("click",()=>{$("#lock-form").hidden=false;$("#lock-pw").focus()});
$("#lock-form").addEventListener("submit",async e=>{e.preventDefault();const pw=$("#lock-pw");
  if(await lockHash(pw.value)===LOCK_HASH){pw.value="";$("#lock-msg").textContent="";$("#lock-form").hidden=true;lockShow(true)}
  else{$("#lock-msg").textContent="Password sbagliata.";pw.select()}});
$("#lock-close").addEventListener("click",()=>lockShow(false));

/* ---------- carica Excel ---------- */
const DB="discoteca";function idb(){return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore("d");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function saveData(d){idbPut("data",d)}
async function loadSaved(){try{const db=await idb();return await new Promise(r=>{const q=db.transaction("d").objectStore("d").get("data");q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}
const fmtDur=v=>{if(v==null||v==="")return"";if(typeof v==="number"){const s=Math.round(v*86400);return s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`:`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`}return String(v)};
$("#xl").addEventListener("change",async e=>{
  const f=e.target.files[0];if(!f)return;const msg=$("#xlmsg");
  if(!window.XLSX){msg.textContent="Per leggere l'Excel serve internet la prima volta. Riprova quando sei collegata.";return}
  msg.textContent="Sto leggendo "+f.name+"…";
  try{
    const wb=XLSX.read(await f.arrayBuffer(),{type:"array"});
    const rows=n=>{const s=wb.Sheets[n];if(!s)throw new Error("Nel file manca il foglio «"+n+"».");return XLSX.utils.sheet_to_json(s,{header:1,defval:""}).slice(1)};
    const V=x=>String(x??"").trim();
    const d=rows("Dischi").filter(r=>r[0]).map(r=>[V(r[0]),V(r[1]),V(r[2]),V(r[3]),V(r[4]),V(r[5]),V(r[6]),V(r[7]),V(r[8]),V(r[9]),V(r[10]),V(r[11]),V(r[12]),V(r[13]),V(r[14]),fmtDur(r[15]),V(r[16]),V(r[19])]);
    const t={};rows("Brani").filter(r=>r[1]).forEach(r=>(t[V(r[1])]||(t[V(r[1])]=[])).push([V(r[2]),V(r[3]),V(r[4]),V(r[5]),fmtDur(r[6]),V(r[7]),V(r[8]),V(r[9]),V(r[10])]));
    const m=rows("Musicisti").filter(r=>r[0]).map(r=>[0,1,2,3,4,5,6,7].map(i=>V(r[i])));
    const prev=(DATA.d||[]).length;
    if(prev&&d.length<prev*0.95&&!confirm(`Attenzione: questo Excel ha ${d.length} dischi, quello di prima ne aveva ${prev} (${prev-d.length} in meno).\n\nSe l'Excel è incompleto, premi «Annulla» e controllalo.\nSe hai davvero tolto dei dischi, premi «OK» per caricarlo.`)){msg.textContent=`Caricamento annullato: il catalogo resta quello di prima (${prev} dischi).`;e.target.value="";return}
    const today=new Date().toLocaleDateString("it-IT");
    DATA={d,t,m,date:today,ts:Date.now()};rerender();saveData(DATA);lastXL=DATA;
    msg.innerHTML=`Fatto: ${d.length} dischi caricati da ${esc(f.name)} su questo dispositivo.<br>Per aggiornare anche il telefono: <button type="button" id="dl">Scarica dischi.json</button> e caricalo su GitHub al posto di quello vecchio.`;
  }catch(err){msg.textContent="Non riesco a leggere il file: "+err.message+" Controlla che sia l'Excel del catalogo."}
});

let lastXL=null;
document.addEventListener("click",e=>{if(e.target.id==="dl"&&lastXL){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(lastXL)],{type:"application/json"}));a.download="dischi.json";document.body.appendChild(a);a.click();a.remove()}});
async function idbGet(k){try{const db=await idb();return await new Promise(r=>{const q=db.transaction("d").objectStore("d").get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}
async function idbPut(k,v){try{const db=await idb();db.transaction("d","readwrite").objectStore("d").put(v,k)}catch(e){}}
let cur="cerca";
function rerender(){build();Object.keys(done).forEach(k=>done[k]=0);tab(cur)}
const getJ=(u,o)=>fetch(u,o).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
function linksFrom(site,canz){
  const ss={},sp={},cs={},cp={},st={},sa={};const put=(m,k,v)=>{const l=loose(k);k=norm(k);if(k&&!m[k])m[k]=v;if(l&&!m[" "+l])m[" "+l]=v};
  const clean=x=>String(x||"").replace(/\(.*?\)/g,"");
  if(site){(site.songs||[]).forEach(x=>{st[x.id]=x.tgr+(x.alias?" ("+x.alias+")":"");sa[x.id]=[x.at,x.am].filter(Boolean).join(", ");put(ss,x.tgr,x.id);const _al=String(x.alias||"");put(ss,_al,x.id);_al.split(/\s*[\/;|,()]\s*/).forEach(a=>put(ss,a,x.id))});
    (site.persons||[]).forEach(p=>{put(sp,clean(p.name),p.id);put(sp,p.name,p.id);if(!sp[canonP(clean(p.name))])sp[canonP(clean(p.name))]=p.id;String(p.alias||p.aliases||"").split(/[,;]/).forEach(a=>put(sp,a,p.id))})}
  if(canz){(canz.canzoni||[]).forEach(x=>{if(x.id)put(cs,x.titolo,x.id)});
    (canz.persone||[]).forEach(p=>{put(cp,p.nome,p.id);String(p.alias||"").split(",").forEach(a=>put(cp,a,p.id))})}
  return {ss,sp,cs,cp,st,sa};
}
(async()=>{
  cur="home";
  const [saved,lk,ci]=await Promise.all([idbGet("data"),idbGet("links"),idbGet("covidx")]);
  if(lk)LK=lk;if(ci)CIDX=ci;
  if(saved&&saved.d&&saved.d.length){DATA=saved}
  build();tab(cur);
  if(!DISCS.length)$("#out-home").querySelector(".tot").textContent='Sto caricando il catalogo… la prima volta serve internet.';
  getJ("copertine/idx.json").then(j=>{CIDX=j;idbPut("covidx",j);rerender()}).catch(()=>{});
  setTimeout(()=>{const c=navigator.connection;if(c&&(c.saveData||/cellular/.test(c.type||"")))return;const ids=[...new Set(Object.values(CIDX))];(async()=>{for(const i of ids){await loadChunk(i)}})()},15000);
  try{const j=await getJ("dischi.json",{cache:"no-cache"});if(j&&j.d&&(!DATA.ts||(j.ts||0)>DATA.ts)){DATA=j;idbPut("data",j);rerender()}}
  catch(e){if(!DISCS.length)$("#out-home").innerHTML='<p class="hint">Non riesco a caricare il catalogo: controlla la connessione e riapri.</p>'}
  const [site,canz]=await Promise.all([getJ(SITE+"dati.json",{cache:"no-cache"}).catch(()=>null),getJ(CANZ+"dati.json",{cache:"no-cache"}).catch(()=>null)]);
  if(site||canz){const n=linksFrom(site,canz);if(!site){n.ss=LK.ss;n.sp=LK.sp;n.st=LK.st;n.sa=LK.sa}if(!canz){n.cs=LK.cs;n.cp=LK.cp}
    if(JSON.stringify(n)!==JSON.stringify(LK)){LK=n;idbPut("links",n);rerender()}}
})();

/* ---------- ascolto dei CD copiati (solo computer, Chrome/Edge) ---------- */
let MDIR=null,MDIR_OK=false,DIRMAP=null;const AUD=new Audio();let QUEUE=[],QI=-1;
const PCSS=document.createElement("style");PCSS.textContent=`.listen{margin:10px 0 4px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.listen button,.tplay{font:inherit;font-weight:600;border:0;border-radius:999px;background:var(--cobalt);color:#fff;cursor:pointer}.listen button{padding:8px 16px}.listen button.sec{background:var(--cobalt-soft);color:var(--cobalt)}.listen small{color:var(--muted)}.tplay{width:30px;height:30px;padding:0;flex:none;margin-left:6px;font-size:13px}.tplay.on{background:var(--ochre)}#player{position:fixed;left:0;right:0;bottom:0;z-index:99;background:var(--card);border-top:1px solid var(--line);padding:10px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 -4px 16px rgba(0,0,0,.12)}#player b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#player button{font:inherit;border:0;background:var(--cobalt-soft);color:var(--cobalt);border-radius:8px;padding:6px 10px;cursor:pointer}#player audio{max-width:340px;width:40%}`;document.head.appendChild(PCSS);
async function mdirLoad(){if(MDIR||!window.showDirectoryPicker)return;MDIR=await idbGet("musicDir");if(MDIR){try{MDIR_OK=(await within(MDIR.queryPermission({mode:"read"}),5000))==="granted"}catch(e){MDIR=null}}}
async function mdirPick(){try{MDIR=await showDirectoryPicker({mode:"read"});MDIR_OK=true;DIRMAP=null;idbPut("musicDir",MDIR);return true}catch(e){return false}}
const within=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r("timeout"),ms))]);
async function mdirRegrant(){try{MDIR_OK=(await within(MDIR.requestPermission({mode:"read"}),10000))==="granted"}catch(e){MDIR_OK=false}
  if(MDIR_OK){try{const it=MDIR.entries();if((await within(it.next(),8000))==="timeout")MDIR_OK=false}catch(e){MDIR_OK=false}} /* la cartella c'è ancora? (hard disk staccato) */
  return MDIR_OK}
/* chiede il permesso; se il browser dice di no, offre di scegliere di nuovo la cartella (serve un altro clic) */
async function mdirEnsure(say){say&&say("Cerco la cartella della musica…");await mdirLoad();
  if(!MDIR){if(await mdirPick())return true;say&&say("Cartella non scelta.");return false}
  if(MDIR_OK)return true;
  say&&say("Chiedo il permesso: se compare una finestrella, rispondi «Consenti»…");
  if(await mdirRegrant())return true;
  say&&say(`Il permesso non è arrivato, oppure l'hard disk non è collegato. Controlla l'hard disk e <button class="sec" data-mpick="1">scegli di nuovo la cartella</button> (quella dell'Archivio Renata).`);
  return false}
let DIRBASE=null;
const dirHas=c=>{if(!DIRMAP)return false;if(!DIRBASE){DIRBASE=new Set();Object.keys(DIRMAP).forEach(x=>DIRBASE.add(x.replace(/_\d{2}$/,"")))}return !!DIRMAP[c]||DIRBASE.has(c)};
const isCopied=d=>[d.code,noB(d.code)].some(dirHas);
/* solo i CD si copiano: vinili, cassette, DVD no */
const copiable=d=>{const s=String(d.sup||"").toLowerCase();return !s||/\bcd\b|cd/.test(s)&&!/dvd/.test(s)};
const codeOfDir=n=>(n.match(/^([A-Z]{1,8}\d{2,4}[A-Z]?(?:_\d{2})?)(?:\s|$)/)||[])[1];
async function buildMap(say){DIRMAP={};let n0=0;const walk=async(dir,depth)=>{for await(const [n,h] of dir.entries()){if(h.kind!=="directory")continue;const c=codeOfDir(n);if(c){if(!DIRMAP[c])DIRMAP[c]=h;if(say&&++n0%200===0)say(`Leggo le cartelle… ${n0}`)}else if(depth<2&&!/^(\$|System Volume Information|\.)/i.test(n)){try{await walk(h,depth+1)}catch(e){}}}};await walk(MDIR,0)}
async function filesOf(code){if(!DIRMAP)await buildMap();const h=DIRMAP[code];if(!h)return null;const f=[];for await(const [n,x] of h.entries())if(x.kind==="file"&&/\.(flac|mp3|m4a|wav|ogg)$/i.test(n))f.push([n,x]);f.sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true}));return f}
function playerBar(){let p=$("#player");if(!p){p=document.createElement("div");p.id="player";p.innerHTML=`<button id="pl-prev" title="Brano precedente">⏮</button><b id="pl-t" title="Clicca per le notizie sulla canzone"></b><button id="pl-next" title="Brano successivo">⏭</button><button id="pl-x" title="Chiudi">✕</button>`;document.body.appendChild(p);p.insertBefore(AUD,$("#pl-next"));AUD.controls=true;$("#pl-prev").onclick=()=>playAt(QI-1);$("#pl-next").onclick=()=>playAt(QI+1);$("#pl-x").onclick=()=>{AUD.pause();p.remove();$("#pl-info")?.remove();marks()};$("#pl-t").onclick=()=>nowInfo()}return p}
let CUR_URL=null;
async function playAt(i){if(i<0||i>=QUEUE.length)return;QI=i;const q=QUEUE[i];playerBar();nowSet(q);let h=q.h;if(!h&&q.get){h=await q.get();nowSet(q);if(!h){$("#pl-t").textContent=`Non copiato: ${q.label}`;marks();if(i+1<QUEUE.length)setTimeout(()=>{if(QI===i)playAt(i+1)},1200);return}}if(CUR_URL)URL.revokeObjectURL(CUR_URL);CUR_URL=URL.createObjectURL(await h.getFile());AUD.src=CUR_URL;AUD.play().catch(()=>{});marks()}
AUD.onended=()=>{if(QI+1<QUEUE.length)playAt(QI+1)};
/* che cosa sta suonando: titolo, chi canta, disco; clic sul titolo = scheda della canzone */
function nowTrack(q){if(!q||!q.c||q.n==null)return null;let d=BY[q.c];if(!d)return null;const dd=d.copyOf||d;const t=dd.tracks.find(x=>String(x.n)===String(q.n));return t?{d:dd,t}:null}
function nowSet(q){const el=$("#pl-t");if(!el)return;const x=nowTrack(q);
  if(!x){el.textContent=q.label;el.style.cursor="";return}
  const {d,t}=x;const sing=t.perfL.filter(p=>/τραγο|φωνή|απαγγ/i.test(p.role||"")).map(p=>p.name);const who=(sing.length?sing:t.perfL.map(p=>p.name)).slice(0,2).join(", ")||d.artist||"";
  el.textContent=`${t.title}${who?" — "+who:""} · ${d.title}`;el.style.cursor="pointer";if($("#pl-info"))nowInfo(true)}
function nowInfo(refresh){let box=$("#pl-info");if(box&&!refresh){box.remove();return}
  const x=nowTrack(QUEUE[QI]);if(!x){box&&box.remove();return}
  const {d,t}=x;const n=TR.filter(y=>y.sk===t.sk&&!y.d.copyOf).length;
  if(!box){box=document.createElement("div");box.id="pl-info";document.body.appendChild(box)}
  box.innerHTML=`<button type="button" class="plx" title="Chiudi">✕</button><b class="plt">${esc(t.title)}</b>${t.tr?` <i>${esc(t.tr)}</i>`:""} ${tBadge(t)}
  <p><a href="#" data-disc="${esc(d.code)}">${esc(d.title)}</a> <small>(${esc(d.code)}${d.year?" · "+esc(d.year):""})</small>${d.artist?`<br><small>${esc(d.artist)}</small>`:""}</p>
  ${t.perfL.length?`<p>${t.perfL.map(p=>mlink(p.name)+(p.role?` <span class="role">${esc(p.role)}</span>`:"")).join(", ")}</p>`:""}
  ${t.mus||t.lyr?`<p>${t.mus?`Musica: ${mlinks(t.mus)}`:""}${t.lyr?`${t.mus?" · ":""}Testo: ${mlinks(t.lyr)}`:""}</p>`:""}
  ${t.tipo?`<p><small>${esc(t.tipo)}</small></p>`:""}${t.note?`<p class="tnote">${esc(t.note)}</p>`:""}
  <p><small>${n>1?`${n} versioni nei tuoi dischi · <a href="#" data-q="${esc(t.title)}">vedile tutte</a>`:"Solo questa versione nei tuoi dischi"}</small></p>`;
  box.querySelector(".plx").onclick=()=>box.remove()}
{const st=document.createElement("style");st.textContent=`#pl-info{position:fixed;right:14px;bottom:64px;z-index:100;width:min(440px,calc(100vw - 28px));max-height:55vh;overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;box-shadow:0 8px 28px rgba(0,0,0,.18);font-size:.92rem}#pl-info p{margin:8px 0}#pl-info .plt{font-size:1.05rem}#pl-info .plx{float:right;border:0;background:var(--cobalt-soft);color:var(--cobalt);border-radius:8px;padding:2px 8px;cursor:pointer;font:inherit}#pl-t[style*=pointer]:hover{text-decoration:underline}`;document.head.appendChild(st)}
function marks(){document.querySelectorAll(".tplay").forEach(b=>{const on=$("#player")&&QUEUE[QI]&&b.dataset.k===QUEUE[QI].k;b.classList.toggle("on",!!on);b.textContent=on?"♪":"▶"})}
async function attachPlayer(d){
  if(!window.showDirectoryPicker||!copiable(d))return;
  const body=$("#panel-body"),ol=body.querySelector("ol.tracks");if(!ol)return;
  const box=document.createElement("div");box.className="listen";ol.parentNode.insertBefore(box,ol.previousElementSibling);
  await mdirLoad();
  if(!MDIR){box.innerHTML=`<button class="sec">🎧 Collega la cartella della musica</button><small>Per ascoltare i CD che hai copiato su questo computer.</small>`;box.querySelector("button").onclick=async()=>{if(await mdirPick())openDisc(d.code)};return}
  if(!MDIR_OK){box.innerHTML=`<button class="sec">🎧 Riapri la cartella della musica</button><small>Il browser chiede di nuovo il permesso: rispondi «Consenti» (meglio «Consenti a ogni visita», se c'è).</small>`;
    box.querySelector("button").onclick=async()=>{const sm=box.querySelector("small");sm.textContent="Aspetto il permesso…";
      if(await mdirRegrant()){DIRMAP=null;DIRBASE=null;openDisc(d.code);return}
      sm.innerHTML="Il permesso non è arrivato, oppure l'hard disk non è collegato. ";const b=document.createElement("button");b.className="sec";b.style.padding="4px 10px";b.textContent="Scegli di nuovo la cartella";
      b.onclick=async()=>{if(await mdirPick())openDisc(d.code)};sm.appendChild(b)};return}
  let files;try{files=await filesOf(d.code)}catch(e){files=null}
  if(!files||!files.length){box.innerHTML=`<small>Questo CD non è ancora stato copiato.</small> <button class="sec" style="padding:4px 10px">Cambia cartella</button>`;box.querySelector("button").onclick=async()=>{if(await mdirPick())openDisc(d.code)};return}
  const lab=(n,i)=>n.replace(/\.[^.]+$/,"").replace(/^\d+\s*/,"")||`Traccia ${i+1}`;
  const same=files.length===d.tracks.length;const q=files.map(([n,h],i)=>({h,k:d.code+"#"+i,c:d.code,n:same?d.tracks[i].n:null,label:`${lab(n,i)} — ${d.title}`}));
  box.innerHTML=`<button>▶ Ascolta il disco</button><small>${files.length} brani copiati</small>`;
  box.querySelector("button").onclick=()=>{QUEUE=q;playAt(0)};
  const lis=[...ol.children];
  if(files.length===lis.length){lis.forEach((li,i)=>{const b=document.createElement("button");b.className="tplay";b.dataset.k=q[i].k;b.title="Ascolta";b.textContent="▶";b.onclick=e=>{e.stopPropagation();QUEUE=q;playAt(i)};li.insertBefore(b,li.querySelector(".td"))})}
  else{const ul=document.createElement("ol");ul.className="tracks";ul.innerHTML=files.map(([n],i)=>`<li><span class="tn">${i+1}</span><div><b>${esc(lab(n,i))}</b></div></li>`).join("");[...ul.children].forEach((li,i)=>{const b=document.createElement("button");b.className="tplay";b.dataset.k=q[i].k;b.textContent="▶";b.onclick=()=>{QUEUE=q;playAt(i)};li.appendChild(b)});box.after(ul);box.insertAdjacentHTML("beforeend",`<small> · sul CD le tracce sono ${files.length}, nel catalogo i brani ${lis.length}</small>`)}
  marks();
}
})();