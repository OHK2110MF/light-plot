/* Light plot app. Loaded by index.html; the Content-Security-Policy there only allows scripts from this site. */
/* refuse to run inside someone else's frame (protects buttons like Delete from clickjacking) */
if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location=window.location.href}catch(e){}throw new Error('Light plot cannot run inside a frame')}
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const r2=v=>Math.round(v*100)/100;
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- fixture types ---------- */
const TYPES=[
 {id:'s4-19',name:'ETC S4 19°',kind:'ell',F:-1.35,B:.8},
 {id:'s4-26',name:'ETC S4 26°',kind:'ell',F:-1.15,B:.8},
 {id:'s4-36',name:'ETC S4 36°',kind:'ell',F:-.95,B:.8},
 {id:'s4-50',name:'ETC S4 50°',kind:'ell',F:-.75,B:.8},
 {id:'fres6',name:'6" Fresnel',kind:'fres',F:-.55,B:.55},
 {id:'par',name:'PAR 64',kind:'par',F:-.62,B:.62},
 {id:'led',name:'LED wash',kind:'led',F:-.5,B:.5},
 {id:'cyc',name:'Altman cyc',kind:'cyc',F:-.5,B:.5},
 {id:'mover',name:'Moving light',kind:'mover',F:-.6,B:.6}];
const TT=Object.fromEntries(TYPES.map(t=>[t.id,t]));
const KINDS={ell:'Ellipsoidal / spot',fres:'Fresnel',par:'PAR can',led:'LED wash',cyc:'Cyc / strip light',flood:'Flood / scoop',mover:'Moving light',follow:'Followspot',
 mhwash:'Moving head wash',mhspot:'Moving head spot / profile',mhbeam:'Moving head beam',ledpar:'LED PAR',strip:'LED strip / batten',blinder:'Blinder',strobe:'Strobe',practical:'Practical / lamp',haze:'Hazer / fog machine'};
const allTypes=()=>[...TYPES,...(plot?.customTypes||[])];
const getT=id=>TT[id]||plot?.customTypes?.find(t=>t.id===id)||TT['s4-36'];
const tName=id=>(plot.typeNames&&plot.typeNames[id])||getT(id).name;
function typeGeom(kind,deg){if(kind==='ell'){const d=Math.max(5,Math.min(70,+deg||36));return{F:-r2(.6+(70-d)/65*.8),B:.8}}return({fres:{F:-.55,B:.55},par:{F:-.62,B:.62},led:{F:-.5,B:.5},cyc:{F:-.5,B:.5},flood:{F:-.65,B:.65},mover:{F:-.6,B:.6},follow:{F:-1.5,B:.7},
 mhwash:{F:-.65,B:.8},mhspot:{F:-.65,B:.8},mhbeam:{F:-.6,B:.75},ledpar:{F:-.62,B:.62},strip:{F:-.3,B:.3},blinder:{F:-.5,B:.5},strobe:{F:-.45,B:.45},practical:{F:-.55,B:.55},haze:{F:-.5,B:.5}})[kind]||{F:-.6,B:.6}}
const YOKE='<path d="M-.5 .38H.5V.8H-.5Z"/>',DOT='style="fill:currentColor;stroke:none"';
function sym(id){const k=getT(id);
 switch(k.kind){
  case 'ell':return `<path d="M-.3 ${N(k.F)}H.3L.38 0H-.38Z"/><path d="M-.45 0H.45V${N(k.B)-.3}Q.45 ${N(k.B)} 0 ${N(k.B)}Q-.45 ${N(k.B)} -.45 ${N(k.B)-.3}Z"/>`;
  case 'fres':return `<rect x="-.5" y="-.55" width="1" height="1.1" rx=".12"/><path d="M-.5 -.3H.5"/>`;
  case 'par':return `<rect x="-.42" y="-.62" width=".84" height="1.24" rx=".42"/>`;
  case 'led':return `<rect x="-.55" y="-.5" width="1.1" height="1" rx=".18"/><path d="M-.55 -.2H.55"/>`;
  case 'cyc':return `<path d="M-.75 -.5H.75L.5 .5H-.5Z"/>`;
  case 'mover':return `<circle class="b" r=".6"/><circle class="b" r=".3"/>`;
  case 'flood':return `<circle class="b" r=".65"/><path d="M-.45 -.45L.45 .45M.45 -.45L-.45 .45"/>`;
  case 'follow':return `<path d="M-.32 ${N(k.F)}H.32V${N(k.B)}H-.32Z"/><path d="M-.5 -.2H.5V.4H-.5Z"/>`;
  case 'mhwash':return `${YOKE}<circle class="b" r=".62"/>${[[0,0],...[0,1,2,3,4,5].map(i=>[.34*Math.cos(i*Math.PI/3),.34*Math.sin(i*Math.PI/3)])].map(([x,y])=>`<circle r=".1" cx="${r2(x)}" cy="${r2(y)}" ${DOT}/>`).join('')}`;
  case 'mhspot':return `${YOKE}<circle class="b" r=".62"/><circle class="b" r=".32"/><path d="M0 -.32V.32M-.32 0H.32" style="fill:none"/>`;
  case 'mhbeam':return `${YOKE}<circle class="b" r=".56"/><circle r=".2" ${DOT}/>`;
  case 'ledpar':return `<rect x="-.42" y="-.62" width=".84" height="1.24" rx=".42"/>${[-.42,.42].map(y=>`<circle r=".09" cy="${y}" ${DOT}/>`).join('')}`;
  case 'strip':return `<rect x="-1.2" y="-.3" width="2.4" height=".6" rx=".06"/><path d="M-.72 -.3V.3M-.24 -.3V.3M.24 -.3V.3M.72 -.3V.3"/>`;
  case 'blinder':return `<rect x="-.95" y="-.5" width="1.9" height="1" rx=".1"/><circle class="b" cx="-.45" r=".3"/><circle class="b" cx=".45" r=".3"/>`;
  case 'strobe':return `<rect x="-.65" y="-.45" width="1.3" height=".9" rx=".08"/><path d="M.12 -.34L-.18 .04H.1L-.12 .34" style="fill:none"/>`;
  case 'practical':return `<circle class="b" r=".32"/><path d="M0 -.55V-.42M0 .42V.55M-.55 0H-.42M.42 0H.55M-.39 -.39L-.3 -.3M.3 .3L.39 .39M.39 -.39L.3 -.3M-.3 .3L-.39 .39" style="fill:none"/>`;
  case 'haze':return `<rect x="-.7" y="-.5" width="1.4" height="1" rx=".12"/><path d="M-.45 -.1q.15 -.2 .3 0t.3 0t.3 0M-.45 .2q.15 -.2 .3 0t.3 0t.3 0" style="fill:none"/>`;
  default:return `<rect x="-.5" y="-.5" width="1" height="1"/>`;
 }}
const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI'];

/* ---------- plot model ---------- */
function blank(){return{id:uid(),v:1,updated:Date.now(),
 meta:{show:'Untitled plot',venue:'',designer:'',me:'',ald:'',director:'',date:'',scale:'1/2" = 1\'-0"',notes:''},
 stage:{type:'pros',pw:32,depth:24,apron:6,apronShape:'angled',thrustW:20,wing:8},
 house:{show:true,depth:40,wFront:52,wBack:60,rows:12,firstRow:10,rowSp:3,aisles:'both',aisleW:4,curved:false,curve:2,seats:false,seatW:1.75,rowLabels:true,pit:0,balcony:0,booth:true,boothW:10,boothD:6},
 positions:[],fixtures:[],areas:[],shapes:[],customTypes:[],
 opts:{ch:true,unit:true,color:true,focus:true,purpose:false,autoUnits:true,unitsFrom:'SL',snap:true},
 typeNames:{}}}
function seed(){
 const p=blank();
 p.meta={...p.meta,show:'Sample plot',venue:'',designer:'',date:'',scale:'1/2" = 1\'-0"',notes:'A sample plot to explore. Start your own from Plots › New blank plot.'};
 let ch=1;
 const pos=(name,y,x1,x2)=>{const q={id:uid(),name,y,x1,x2};p.positions.push(q);return q};
 const hang=(q,items)=>{const n=items.length,span=q.x2-q.x1-3;
  items.forEach(([type,color,focus],i)=>p.fixtures.push({id:uid(),pos:q.id,x:r2(q.x2-1.5-(n===1?span/2:span*i/(n-1))),y:q.y,rot:q.y<0?0:180,type,ch:String(ch++),unit:'',color,focus,purpose:'',notes:''}))};
 const A=ROMAN;
 hang(pos('FOH 3',-24,-14,14),[0,1,2,3,4,5].map(i=>['led','',i<3?'Wash SL':'Wash SR']));
 hang(pos('FOH 2',-17,-18,18),[0,1,2,3,4,5,6,7,8].map(i=>['s4-26','R33',A[i]]));
 hang(pos('FOH 1',-10,-18,18),[['led','','Wash'],...[0,1,2,3,4,5,6,7].map(i=>['s4-36','R60',A[i%9]]),['led','','Wash']]);
 hang(pos('1st Electric',3,-20,20),Array.from({length:14},(_,i)=>i%2?['s4-36','R60',A[(i>>1)%9]]:['fres6','R02',A[(i>>1)%9]]));
 hang(pos('2nd Electric',11,-20,20),Array.from({length:12},(_,i)=>i%2?['s4-36','L201',A[3+((i>>1)%6)]]:['fres6','R02',A[3+((i>>1)%6)]]));
 hang(pos('Cyc Electric',19,-16,16),[0,1,2,3].map(()=>['cyc','R80','Cyc']));
 [[-10,5.5],[0,5.5],[10,5.5],[-10,13.5],[0,13.5],[10,13.5],[-10,21.5],[0,21.5],[10,21.5]].forEach(([x,y],i)=>p.areas.push({id:uid(),x,y,label:A[i]}));
 renumberAll(p);
 return p}
/* ---------- loading data safely ----------
   Every plot that comes in (opened file, this browser's storage, version history,
   the account) goes through fix(). It keeps only known fields, forces each one to
   the right type and a sensible range, and replaces anything else, so nothing in a
   plot can become HTML or script when it is drawn. */
const ID_RE=/^[A-Za-z0-9_-]{1,40}$/;
const N=v=>{v=+v;return isFinite(v)?v:0};
const LIM={fixtures:3000,positions:300,areas:300,shapes:300,customTypes:100,fileBytes:5e6};
function fix(p){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const list=(x,max)=>Array.isArray(x)?x.filter(e=>e&&typeof e==='object'&&!Array.isArray(e)).slice(0,max):[];
 const num=(v,d,lo,hi)=>{if(typeof v==='string'&&v.trim()!=='')v=+v;return typeof v==='number'&&isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
 const str=(v,d,max)=>v==null?d:(typeof v==='string'||typeof v==='number'?String(v):d).slice(0,max);
 const bool=(v,d)=>typeof v==='boolean'?v:d;
 const pick=(v,ok,d)=>ok.includes(v)?v:d;
 const ids=()=>{const seen=new Set();return v=>{let id=typeof v==='string'&&ID_RE.test(v)&&!seen.has(v)?v:uid();while(seen.has(id))id=uid();seen.add(id);return id}};
 p=obj(p);const b=blank(),C=2000;
 const m=obj(p.meta),meta={};for(const k in b.meta)meta[k]=str(m[k],b.meta[k],k==='notes'?5000:200);
 const s=obj(p.stage),bs=b.stage,stage={type:pick(s.type,['pros','thrust','blackbox'],bs.type),pw:num(s.pw,bs.pw,1,300),depth:num(s.depth,bs.depth,1,300),
  apron:num(s.apron,bs.apron,0,100),apronShape:pick(s.apronShape,['angled','straight','curved'],bs.apronShape),thrustW:num(s.thrustW,bs.thrustW,1,300),wing:num(s.wing,bs.wing,0,100)};
 const h=obj(p.house),bh=b.house,house={show:bool(h.show,bh.show),depth:num(h.depth,bh.depth,1,300),wFront:num(h.wFront,bh.wFront,1,300),wBack:num(h.wBack,bh.wBack,1,300),
  rows:Math.round(num(h.rows,bh.rows,0,200)),firstRow:num(h.firstRow,bh.firstRow,0,300),rowSp:num(h.rowSp,bh.rowSp,1,20),aisles:pick(h.aisles,['none','center','sides','both'],bh.aisles),
  aisleW:num(h.aisleW,bh.aisleW,0,50),curved:bool(h.curved,bh.curved),curve:num(h.curve,bh.curve,-50,50),seats:bool(h.seats,bh.seats),seatW:num(h.seatW,bh.seatW,.75,10),
  rowLabels:bool(h.rowLabels,bh.rowLabels),pit:num(h.pit,bh.pit,0,50),balcony:num(h.balcony,bh.balcony,0,300),booth:bool(h.booth,bh.booth),boothW:num(h.boothW,bh.boothW,1,100),boothD:num(h.boothD,bh.boothD,1,100)};
 const o=obj(p.opts),bo=b.opts,opts={};for(const k in bo)opts[k]=k==='unitsFrom'?pick(o[k],['SL','SR'],bo[k]):bool(o[k],bo[k]);
 const tn=obj(p.typeNames),typeNames={};Object.keys(tn).slice(0,300).forEach(k=>{if(ID_RE.test(k)&&typeof tn[k]==='string'&&tn[k])typeNames[k]=tn[k].slice(0,80)});
 const ctId=ids(),ctMap=new Map(),customTypes=list(p.customTypes,LIM.customTypes).map(t=>{const id=ctId(t.id),kind=pick(t.kind,Object.keys(KINDS),'ell'),deg=Math.round(num(t.deg,36,5,70));
  ctMap.set(String(t.id),id);return{id,name:str(t.name,'Custom light',80)||'Custom light',kind,deg,tag:str(t.tag,'',8),...typeGeom(kind,deg),custom:true}});
 const pId=ids(),posMap=new Map(),positions=list(p.positions,LIM.positions).map(q=>{const id=pId(q.id);posMap.set(String(q.id),id);
  return{id,name:str(q.name,'Pipe',80),y:num(q.y,0,-C,C),x1:num(q.x1,-10,-C,C),x2:num(q.x2,10,-C,C),rot:num(q.rot,0,-3600,3600)}});
 const fId=ids(),fixtures=list(p.fixtures,LIM.fixtures).map(f=>({id:fId(f.id),pos:posMap.get(String(f.pos))??null,x:num(f.x,0,-C,C),y:num(f.y,0,-C,C),rot:num(f.rot,0,-3600,3600),
  type:Object.hasOwn(TT,f.type)?f.type:ctMap.get(String(f.type))??'s4-36',ch:str(f.ch,'',20),unit:str(f.unit,'',20),color:str(f.color,'',60),focus:str(f.focus,'',80),purpose:str(f.purpose,'',200),notes:str(f.notes,'',1000)}));
 const aId=ids(),areas=list(p.areas,LIM.areas).map(a=>({id:aId(a.id),x:num(a.x,0,-C,C),y:num(a.y,0,-C,C),label:str(a.label,'',40)}));
 const sId=ids(),shapes=list(p.shapes,LIM.shapes).map(o=>({id:sId(o.id),x:num(o.x,0,-C,C),y:num(o.y,0,-C,C),w:num(o.w,8,.5,500),h:num(o.h,4,.5,500),rot:num(o.rot,0,-3600,3600),
  label:str(o.label,'',80),style:pick(o.style,['solid','dashed'],'solid')}));
 return{id:typeof p.id==='string'&&ID_RE.test(p.id)?p.id:uid(),v:1,updated:Math.round(num(p.updated,Date.now(),0,8.64e15)),meta,stage,house,positions,fixtures,areas,shapes,customTypes,opts,typeNames}}
function renumberAll(p=plot){if(!p.opts.autoUnits)return;p.positions.forEach(q=>renumberPipe(q.id,p))}
function pGeom(q){const a=(q.rot||0)*Math.PI/180,cx=(q.x1+q.x2)/2,cy=q.y,h=(q.x2-q.x1)/2,ux=Math.cos(a),uy=Math.sin(a);return{cx,cy,h,ux,uy,ax:cx-ux*h,ay:cy-uy*h,bx:cx+ux*h,by:cy+uy*h}}
const along=(g,f)=>(f.x-g.cx)*g.ux+(f.y-g.cy)*g.uy;
function pipeAim(q){const r=q.rot||0;if(Math.abs(Math.sin(r*Math.PI/180))>.7)return (q.x1+q.x2)/2<0?90:270;return(((q.y<0?0:180)-r)%360+360)%360}
function renumberPipe(pid,p=plot){const sl=p.opts.unitsFrom!=='SR',q=p.positions.find(q=>q.id===pid);if(!q)return;const g=pGeom(q);
 p.fixtures.filter(f=>f.pos===pid).sort((a,b)=>sl?along(g,b)-along(g,a):along(g,a)-along(g,b)).forEach((f,i)=>f.unit=String(i+1))}
const posOf=id=>plot.positions.find(q=>q.id===id);
const maxCh=()=>plot.fixtures.reduce((m,f)=>Math.max(m,parseInt(f.ch)||0),0);
function fmtFt(v){const s=v<0?'-':'';v=Math.abs(v);let ft=Math.floor(v),inch=Math.round((v-ft)*12);if(inch===12){ft++;inch=0}return `${s}${ft}'-${inch}"`}

/* ---------- state ---------- */
let plot, sel={k:null,ids:new Set()}, stamp=null, view={s:14,tx:0,ty:0}, undoS=[], redoS=[], tab='plot', armed=false, lastUR=0;
const W=$('#stageWrap'), S=$('#plot');

function commit(){undoS.push(JSON.stringify(plot));if(undoS.length>200)undoS.shift();redoS=[];}
function changed(opts={}){plot.updated=Date.now();renumberAll();if(!opts.quiet)renderPlot();if(opts.insp)renderInsp();if(tab==='hook'&&!opts.noHook)renderHook();queueSave();updUR()}
function undo(){if(performance.now()-lastUR<80||!undoS.length)return;lastUR=performance.now();redoS.push(JSON.stringify(plot));plot=fix(JSON.parse(undoS.pop()));cleanSel();changed({insp:true});renderInfo();toast('Undone')}
function redo(){if(performance.now()-lastUR<80||!redoS.length)return;lastUR=performance.now();undoS.push(JSON.stringify(plot));plot=fix(JSON.parse(redoS.pop()));cleanSel();changed({insp:true});renderInfo()}
function updUR(){$('#bUndo').disabled=!undoS.length;$('#bRedo').disabled=!redoS.length}
function cleanSel(){const has=sel.k==='f'?plot.fixtures:sel.k==='p'?plot.positions:sel.k==='a'?plot.areas:sel.k==='s'?plot.shapes:[];const ok=new Set(has.map(o=>o.id));sel.ids=new Set([...sel.ids].filter(i=>ok.has(i)));if(!sel.ids.size)sel.k=null}
function select(k,ids){sel={k:ids.length?k:null,ids:new Set(ids)};renderPlot();renderInsp();if(tab==='hook')renderHook()}

/* ---------- drawing ---------- */
function toWorld(cx,cy){const r=S.getBoundingClientRect();return{x:(cx-r.left-view.tx)/view.s,y:-(cy-r.top-view.ty)/view.s}}
function fxMarkup(f,isSel){
 const k=getT(f.type),o=plot.opts,a=(f.rot||0)*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a),X=N(f.x),Y=-N(f.y);
 const at=d=>[r2(X+dx*d),r2(Y+dy*d)];
 let s=`<g class="fx${isSel?' sel':''}" data-f="${esc(f.id)}"><circle class="hitc" cx="${X}" cy="${Y}" r=".6"/><g transform="translate(${X} ${Y}) rotate(${N(f.rot)})">${sym(f.type)}</g>`;
 if(o.unit&&f.unit){const[ux,uy]=at(k.kind==='ell'?-k.B*.45:/^mh/.test(k.kind)?-.59:0);s+=`<text class="tu" x="${ux}" y="${uy}">${esc(f.unit)}</text>`}
 if(k.tag){s+=`<text class="ts" x="${r2(X-dy*.95)}" y="${r2(Y+dx*.95)}">${esc(k.tag)}</text>`}
 let d=-k.F+.55;
 if(o.ch&&f.ch!==''){const[cx,cy]=at(d);s+=`<circle class="ch" cx="${cx}" cy="${cy}" r=".42"/><text class="tc" x="${cx}" y="${cy}">${esc(f.ch)}</text>`;d+=.75}
 if(o.focus&&f.focus){const[cx,cy]=at(d);s+=`<text class="ts" x="${cx}" y="${cy}">${esc(f.focus)}</text>`;d+=.45}
 if(o.purpose&&f.purpose){const[cx,cy]=at(d);s+=`<text class="ts" x="${cx}" y="${cy}">${esc(f.purpose)}</text>`}
 if(o.color&&f.color){const[cx,cy]=at(-k.B-.35);s+=`<text class="ts" x="${cx}" y="${cy}">${esc(f.color)}</text>`}
 return s+'</g>'}
function stageMarkup(){
 const st=plot.stage,pw=N(st.pw),depth=N(st.depth),apron=N(st.apron),wing=N(st.wing),L=-pw/2,R=pw/2,Wd=pw/2+wing,c=Math.min(3,pw/6),bb=st.type==='blackbox';
 let s=`<path class="stg" d="M${-Wd} 0V${-depth}H${Wd}V0"/>`;
 if(!bb)s+=`<path class="stg thick" d="M${-Wd} 0H${L}M${R} 0H${Wd}"/>`;
 s+=`<path class="stg dash" d="M${L} 0H${R}M0 ${Math.max(apron,0)+1.5}V${-depth}"/>`;
 if(st.type==='thrust'){const t=N(st.thrustW)/2;s+=`<path class="stg" d="M${-t} 0V${apron}H${t}V0"/>`}
 else if(apron>0){
  if(st.apronShape==='straight')s+=`<path class="stg" d="M${L} 0V${apron}H${R}V0"/>`;
  else if(st.apronShape==='curved')s+=`<path class="stg" d="M${L} 0Q0 ${apron*2} ${R} 0"/>`;
  else s+=`<path class="stg" d="M${L} 0L${L+c} ${apron}H${R-c}L${R} 0"/>`}
 s+=`<text class="stgl" x="0" y="${-depth-.5}" text-anchor="middle">CL</text>
 <text class="stgl" x="${-Wd-.6}" y="${-depth/2}" text-anchor="end">SR</text>
 <text class="stgl" x="${Wd+.6}" y="${-depth/2}">SL</text>`;
 if(!bb)s+=`<text class="stgl" x="${L-.4}" y="-.3" text-anchor="end">PL</text>`;
 return s+houseMarkup()}
const rowName=i=>{let s='';i++;while(i>0){i--;s=String.fromCharCode(65+i%26)+s;i=Math.floor(i/26)}return s};
function houseMarkup(){const h=plot.house,st=plot.stage;if(!h.show)return'';
 const D=Math.max(1,h.depth),wf=h.wFront/2,wb=h.wBack/2,half=y=>wf+(wb-wf)*Math.min(1,y/D);
 let s=`<path class="hs wall" d="M${-wf} 0L${-wb} ${D}H${wb}L${wf} 0"/>`;
 if(h.pit>0){const e=Math.max(0,st.apron),pw=(st.type==='thrust'?st.thrustW:st.pw)-2;s+=`<rect class="hs dash" x="${-pw/2}" y="${e}" width="${pw}" height="${N(h.pit)}"/><text class="hsl" x="0" y="${e+h.pit/2+.25}" text-anchor="middle">Orchestra pit</text>`}
 let seatsLeft=8000;const aw=h.aisleW,ctr=h.aisles==='center'||h.aisles==='both',sides=h.aisles==='sides'||h.aisles==='both',sag=h.curved?h.curve:0,sw0=Math.max(.75,h.seatW||1.75),rs=Math.max(1,h.rowSp||3);
 const r0=Math.max(h.firstRow,h.pit>0?Math.max(0,st.apron)+h.pit+1.5:0);
 for(let i=0;i<Math.min(h.rows,200);i++){const y=r0+i*rs;if(y+Math.max(0,sag)+1.5>D)break;
  const w=half(y)-(sides?aw:.75);if(w<=1)continue;
  const gap=h.booth&&y+Math.max(0,sag)+1.5>D-h.boothD?h.boothW/2+.5:ctr?aw/2:0,segs=gap?[[-w,-gap],[gap,w]]:[[-w,w]],yy=x=>r2(y+sag*(x/w)**2);
  segs.forEach(([a,b])=>{if(b-a<1)return;
   if(h.seats&&seatsLeft>0){const n=Math.min(seatsLeft,Math.max(1,Math.floor((b-a)/sw0))),sw=(b-a)/n;seatsLeft-=n;for(let j=0;j<n;j++){const x=a+sw*(j+.5);s+=`<rect class="hs seat" x="${r2(x-sw*.42)}" y="${r2(yy(x)-.1)}" width="${r2(sw*.84)}" height="1.3" rx=".2"/>`}}
   else{let d=`M${r2(a)} ${yy(a)}`;for(let x=Math.ceil(a);x<b;x++)d+=`L${x} ${yy(x)}`;d+=`L${r2(b)} ${yy(b)}`;s+=`<path class="hs row" d="${d}"/>`}});
  if(h.rowLabels)s+=`<text class="hsl" x="${r2(-w-.5)}" y="${r2(yy(-w)+.5)}" text-anchor="end">${rowName(i)}</text>`}
 if(h.balcony>0){const y=h.balcony,w=half(y);s+=`<path class="hs dash" d="M${-w} ${y}H${w}"/><text class="hsl" x="${-w+1}" y="${y-.35}">Balcony rail (above)</text>`}
 if(h.booth){const bw=h.boothW,bd=h.boothD;s+=`<rect class="hs" x="${-bw/2}" y="${D-bd}" width="${bw}" height="${bd}"/><text class="hsl" x="0" y="${D-bd/2+.25}" text-anchor="middle">Control booth</text>`}
 return s+`<text class="stgl" x="${-wb-.6}" y="${D/2}" text-anchor="end">House</text>`}
function tbBox(){const{pw,depth,wing}=plot.stage,h=plot.house;const used=allTypes().filter(t=>plot.fixtures.some(f=>f.type===t.id));return{x:Math.max(pw/2+wing,h.show?h.wBack/2:0)+4,y:-depth,w:16,used}}
function titleMarkup(){
 const b=tbBox(),m=plot.meta;let y=b.y,s='<g class="tb">';
 const kh=1.8*b.used.length+2;
 s+=`<rect x="${b.x}" y="${y}" width="${b.w}" height="${kh}"/><text class="h" x="${b.x+.6}" y="${y+1.2}">Key</text>`;
 b.used.forEach((t,i)=>{const yy=y+2.4+i*1.8,n=plot.fixtures.filter(f=>f.type===t.id).length;
  s+=`<g class="k" transform="translate(${b.x+1.4} ${yy}) scale(.85)">${sym(t.id)}</g><text x="${b.x+3}" y="${yy+.2}">${esc(tName(t.id))} (${n})</text>`});
 y+=kh+1;const rows=[[m.venue],[m.show],['Lighting designer: '+(m.designer||'')],m.ald?['Assistant LD: '+m.ald]:null,['Master electrician: '+(m.me||'')],m.director?['Director: '+m.director]:null,['Date: '+(m.date||'')],['Scale: '+(m.scale||'')]].filter(Boolean);
 const th=rows.length*1.2+1;
 s+=`<rect x="${b.x}" y="${y}" width="${b.w}" height="${th}"/>`;
 rows.forEach(([t],i)=>{s+=`<text class="${i<2?'h':''}" x="${b.x+.6}" y="${y+1.3+i*1.2}" ${i<2?'style="font-size:.7px"':''}>${esc(t)}</text>`});
 return s+'</g>'}
function plotMarkup(forExport){
 let s='';
 if(!forExport){
  const r=S.getBoundingClientRect(),x0=Math.floor(-view.tx/view.s),x1=Math.ceil((r.width-view.tx)/view.s),y0=Math.floor(-view.ty/view.s),y1=Math.ceil((r.height-view.ty)/view.s);
  if(view.s>6&&(x1-x0)<600){let g='',g5='';for(let x=x0;x<=x1;x++)(x%5?(g+=`M${x} ${y0}V${y1}`):(g5+=`M${x} ${y0}V${y1}`));for(let y=y0;y<=y1;y++)(y%5?(g+=`M${x0} ${y}H${x1}`):(g5+=`M${x0} ${y}H${x1}`));s+=`<path class="g1" d="${g}"/><path class="g5" d="${g5}"/>`}
 }
 s+=stageMarkup();
 plot.shapes.forEach(o=>{s+=`<g class="sh${o.style==='dashed'?' dash':''}${sel.k==='s'&&sel.ids.has(o.id)?' sel':''}" data-s="${esc(o.id)}" transform="translate(${N(o.x)} ${-N(o.y)}) rotate(${-N(o.rot)})"><rect x="${-N(o.w)/2}" y="${-N(o.h)/2}" width="${N(o.w)}" height="${N(o.h)}"/><text>${esc(o.label)}</text></g>`});
 plot.areas.forEach(a=>{s+=`<g class="ar${sel.k==='a'&&sel.ids.has(a.id)?' sel':''}" data-a="${esc(a.id)}"><circle cx="${N(a.x)}" cy="${-N(a.y)}" r=".85"/><text x="${N(a.x)}" y="${-N(a.y)}">${esc(a.label)}</text></g>`});
 plot.positions.forEach(q=>{const on=sel.k==='p'&&sel.ids.has(q.id),g=pGeom(q),ln=`x1="${r2(g.ax)}" y1="${r2(-g.ay)}" x2="${r2(g.bx)}" y2="${r2(-g.by)}"`;
  const lx=r2(g.ax-g.ux*.7),ly=r2(-(g.ay-g.uy*.7)),anc=g.ux>.4?'end':g.ux<-.4?'start':'middle',oy=Math.abs(g.ux)<=.4?(g.uy>0?.9:-.9):.25;
  s+=`<g data-p="${esc(q.id)}"><line class="pipe${on?' sel':''}" ${ln}/><line class="hit" ${ln}/>
  <text class="pn" x="${lx}" y="${r2(ly+oy)}" text-anchor="${anc}">${esc(q.name)}</text><text class="pd" x="${lx}" y="${r2(ly+oy+.7)}" text-anchor="${anc}">${fmtFt(q.y)}${q.rot?` · ${N(q.rot)}°`:''}</text></g>`});
 plot.fixtures.forEach(f=>{s+=fxMarkup(f,!forExport&&sel.k==='f'&&sel.ids.has(f.id))});
 s+=titleMarkup();
 return s}
let ghost=null, marq=null;
function renderPlot(){
 let s=`<g transform="translate(${view.tx} ${view.ty}) scale(${view.s})">`+plotMarkup(false);
 if(ghost&&stamp){s+=`<g class="ghost" transform="translate(${ghost.x} ${-ghost.y}) rotate(${ghost.r})">${sym(stamp)}</g>`}
 if(marq){const x=Math.min(marq.a.x,marq.b.x),y=-Math.max(marq.a.y,marq.b.y);s+=`<rect class="marq" x="${x}" y="${y}" width="${Math.abs(marq.a.x-marq.b.x)}" height="${Math.abs(marq.a.y-marq.b.y)}"/>`}
 S.innerHTML=s+'</g>'}
function bounds(){const{pw,depth,apron,wing}=plot.stage,h=plot.house,b=tbBox();let x0=-Math.max(pw/2+wing,h.show?h.wBack/2:0)-8,x1=b.x+b.w+1,y0=-apron-4,y1=depth+2;
 if(h.show)y0=Math.min(y0,-h.depth-2);
 plot.positions.forEach(q=>{const g=pGeom(q);x0=Math.min(x0,g.ax-8,g.bx-8);x1=Math.max(x1,g.ax+2,g.bx+2);y0=Math.min(y0,g.ay-3,g.by-3);y1=Math.max(y1,g.ay+3,g.by+3)});
 plot.shapes.forEach(o=>{const r=Math.hypot(o.w,o.h)/2;x0=Math.min(x0,o.x-r);x1=Math.max(x1,o.x+r);y0=Math.min(y0,o.y-r);y1=Math.max(y1,o.y+r)});
 plot.fixtures.forEach(f=>{x0=Math.min(x0,f.x-3);x1=Math.max(x1,f.x+3);y0=Math.min(y0,f.y-3);y1=Math.max(y1,f.y+3)});
 return{x0,x1,y0,y1}}
function fit(){const r=S.getBoundingClientRect();if(!r.width)return;const b=bounds();view.s=Math.min(r.width/(b.x1-b.x0),r.height/(b.y1-b.y0));view.tx=-b.x0*view.s+(r.width-(b.x1-b.x0)*view.s)/2;view.ty=b.y1*view.s+(r.height-(b.y1-b.y0)*view.s)/2;renderPlot()}
function zoomAt(f,cx,cy){const r=S.getBoundingClientRect();cx??=r.width/2;cy??=r.height/2;const ns=Math.max(2,Math.min(200,view.s*f));view.tx=cx-(cx-view.tx)*ns/view.s;view.ty=cy-(cy-view.ty)*ns/view.s;view.s=ns;renderPlot()}
function centerOn(x,y){const r=S.getBoundingClientRect();view.s=Math.max(view.s,22);view.tx=r.width/2-x*view.s;view.ty=r.height/2+y*view.s;renderPlot()}

/* ---------- palette ---------- */
function renderPal(){$('#palList').innerHTML=allTypes().map(t=>`<button data-t="${esc(t.id)}" aria-pressed="${stamp===t.id}"><svg viewBox="-1 -1.6 2 3.2"><g>${sym(t.id)}</g></svg>${esc(tName(t.id))}</button>`).join('')+'<button data-custom style="justify-content:center;border-style:dashed">+ Custom light…</button>'}
$('#palList').addEventListener('click',e=>{if(e.target.closest('[data-custom]'))return customDlg();const b=e.target.closest('[data-t]');if(!b)return;setStamp(stamp===b.dataset.t?null:b.dataset.t)});
function setStamp(t){stamp=t;ghost=null;renderPal();S.classList.toggle('stamping',!!t);hint(t?`Click on a pipe to hang a ${tName(t)}. Keep clicking for more · Esc to stop`:'');renderPlot()}
function hint(t){$('#hint').textContent=t}

/* ---------- snapping ---------- */
const snapV=(v,e)=>plot.opts.snap&&!e?.altKey?Math.round(v*4)/4:r2(v);
function nearPipe(x,y,e){let best=null,bd=1.1;plot.positions.forEach(q=>{const g=pGeom(q),t=(x-g.cx)*g.ux+(y-g.cy)*g.uy;if(Math.abs(t)>g.h+1)return;const d=Math.abs(-(x-g.cx)*g.uy+(y-g.cy)*g.ux);if(d<bd){bd=d;const tt=plot.opts.snap&&!e?.altKey?Math.round(t*4)/4:t;best={q,x:r2(g.cx+g.ux*tt),y:r2(g.cy+g.uy*tt)}}});return best}

/* ---------- pointer ---------- */
let drag=null;
S.addEventListener('pointerdown',e=>{
 if(e.button===1||e.button===2)return startPan(e);
 const w=toWorld(e.clientX,e.clientY);
 if(stamp){placeFixture(w,e);return}
 const fEl=e.target.closest('[data-f]'),pEl=e.target.closest('[data-p]'),aEl=e.target.closest('[data-a]');
 S.setPointerCapture(e.pointerId);
 if(fEl){const id=fEl.dataset.f;
  if(e.shiftKey||e.metaKey){const ids=sel.k==='f'?new Set(sel.ids):new Set();ids.has(id)?ids.delete(id):ids.add(id);select('f',[...ids]);return}
  if(!(sel.k==='f'&&sel.ids.has(id)))select('f',[id]);
  drag={k:'f',w,lead:id,orig:plot.fixtures.filter(f=>sel.ids.has(f.id)).map(f=>({id:f.id,x:f.x,y:f.y,pos:f.pos,rot:f.rot})),moved:false};return}
 if(aEl){const id=aEl.dataset.a;select('a',[id]);const a=plot.areas.find(a=>a.id===id);drag={k:'a',w,id,ox:a.x,oy:a.y,moved:false};return}
 if(pEl){const id=pEl.dataset.p;select('p',[id]);const q=posOf(id);drag={k:'p',w,id,o:{...q},fx:plot.fixtures.filter(f=>f.pos===id).map(f=>({id:f.id,x:f.x,y:f.y})),moved:false};return}
 const sEl=e.target.closest('[data-s]');if(sEl){const id=sEl.dataset.s;select('s',[id]);const o=plot.shapes.find(o=>o.id===id);drag={k:'s',w,id,ox:o.x,oy:o.y,moved:false};return}
 if(e.shiftKey){marq={a:w,b:w};drag={k:'m'};return}
 startPan(e,true)});
function startPan(e,clearOnClick){S.setPointerCapture(e.pointerId);drag={k:'pan',sx:e.clientX,sy:e.clientY,tx:view.tx,ty:view.ty,moved:false,clear:clearOnClick};S.classList.add('panning');e.preventDefault()}
S.addEventListener('pointermove',e=>{
 if(stamp&&!drag){const w=toWorld(e.clientX,e.clientY),sp=nearPipe(w.x,w.y,e);ghost=sp?{x:sp.x,y:sp.y,r:pipeAim(sp.q)}:{x:snapV(w.x,e),y:snapV(w.y,e),r:w.y<0?0:180};renderPlot();return}
 if(!drag)return;
 if(drag.k==='pan'){const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;view.tx=drag.tx+dx;view.ty=drag.ty+dy;renderPlot();return}
 const w=toWorld(e.clientX,e.clientY),dx=w.x-drag.w.x,dy=w.y-drag.w.y;
 if(drag.k==='m'){marq.b=w;renderPlot();return}
 if(!drag.moved){if(Math.hypot(dx,dy)*view.s<4)return;drag.moved=true;commit()}
 if(drag.k==='f'){drag.orig.forEach(o=>{const f=plot.fixtures.find(f=>f.id===o.id);if(!f)return;const sp=nearPipe(o.x+dx,o.y+dy,e);if(sp){f.x=sp.x;f.y=sp.y;f.pos=sp.q.id;f.rot=sp.q.id===o.pos?o.rot:pipeAim(sp.q)}else{f.x=snapV(o.x+dx,e);f.y=snapV(o.y+dy,e);f.pos=null}});renderPlot()}
 else if(drag.k==='a'){const a=plot.areas.find(a=>a.id===drag.id);a.x=snapV(drag.ox+dx,e);a.y=snapV(drag.oy+dy,e);renderPlot()}
 else if(drag.k==='s'){const o=plot.shapes.find(o=>o.id===drag.id);o.x=snapV(drag.ox+dx,e);o.y=snapV(drag.oy+dy,e);renderPlot()}
 else if(drag.k==='p'){const q=posOf(drag.id),ddx=snapV(dx,e),ddy=snapV(dy,e);q.x1=r2(drag.o.x1+ddx);q.x2=r2(drag.o.x2+ddx);q.y=r2(drag.o.y+ddy);drag.fx.forEach(o=>{const f=plot.fixtures.find(f=>f.id===o.id);if(f){f.x=r2(o.x+ddx);f.y=r2(o.y+ddy)}});renderPlot()}});
S.addEventListener('pointerup',e=>{
 if(!drag)return;const d=drag;drag=null;S.classList.remove('panning');
 if(d.k==='pan'){if(!d.moved&&d.clear&&sel.k)select(null,[]);return}
 if(d.k==='m'){const x0=Math.min(marq.a.x,marq.b.x),x1=Math.max(marq.a.x,marq.b.x),y0=Math.min(marq.a.y,marq.b.y),y1=Math.max(marq.a.y,marq.b.y);marq=null;select('f',plot.fixtures.filter(f=>f.x>=x0&&f.x<=x1&&f.y>=y0&&f.y<=y1).map(f=>f.id));return}
 if(d.moved){changed({insp:true})}});
S.addEventListener('pointerleave',()=>{if(stamp&&ghost&&!drag){ghost=null;renderPlot()}});
S.addEventListener('contextmenu',e=>e.preventDefault());
S.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey){const r=S.getBoundingClientRect();zoomAt(Math.exp(-Math.max(-40,Math.min(40,e.deltaY))*.01),e.clientX-r.left,e.clientY-r.top)}else{view.tx-=e.deltaX;view.ty-=e.deltaY;renderPlot()}},{passive:false});
$('#zIn').onclick=()=>zoomAt(1.3);$('#zOut').onclick=()=>zoomAt(1/1.3);$('#zFit').onclick=fit;
new ResizeObserver(()=>renderPlot()).observe(W);

function placeFixture(w,e){
 const sp=nearPipe(w.x,w.y,e),q=sp?.q,x=sp?sp.x:snapV(w.x,e),y=sp?sp.y:snapV(w.y,e);
 commit();const mc=maxCh();
 const prev=plot.fixtures.filter(f=>f.type===stamp).slice(-1)[0];
 const f={id:uid(),pos:q?q.id:null,x,y,rot:q?pipeAim(q):(y<0?0:180),type:stamp,ch:String(mc+1),unit:'',color:prev?.color||'',focus:'',purpose:'',notes:''};
 if(q&&!plot.opts.autoUnits)f.unit=String(plot.fixtures.filter(g=>g.pos===q.id).length+1);
 plot.fixtures.push(f);sel={k:'f',ids:new Set([f.id])};changed({insp:true});
 if(!q)toast('Placed off a pipe. Drag it onto a pipe to hang it.')}
function addPipe(){commit();const ys=plot.positions.map(q=>q.y);let y=ys.length?Math.max(...ys)+4:4;if(y>plot.stage.depth-1)y=-(Math.abs(Math.min(0,...ys))+6);
 const n=plot.positions.filter(q=>q.y>0).length+1,q={id:uid(),name:y>0?`${n}${['st','nd','rd'][n-1]||'th'} Electric`:'FOH',y,x1:-plot.stage.pw/2-2,x2:plot.stage.pw/2+2,rot:0};
 plot.positions.push(q);sel={k:'p',ids:new Set([q.id])};changed({insp:true});toast('Pipe added. Drag it into place, or set its distance on the right.')}
function addArea(){commit();const used=new Set(plot.areas.map(a=>a.label));const label=ROMAN.find(r=>!used.has(r))||String(plot.areas.length+1);
 const a={id:uid(),x:0,y:Math.min(plot.stage.depth/2,6),label};plot.areas.push(a);sel={k:'a',ids:new Set([a.id])};changed({insp:true})}
function addShape(){commit();const o={id:uid(),x:0,y:Math.min(plot.stage.depth/2,8),w:8,h:4,rot:0,label:'Platform',style:'solid'};plot.shapes.push(o);sel={k:'s',ids:new Set([o.id])};changed({insp:true});toast('Shape added. Set its size and label on the right.')}
$('#addShape').onclick=addShape;
$('#addPipe').onclick=addPipe;$('#addArea').onclick=addArea;

/* ---------- actions on selection ---------- */
function selFx(){return plot.fixtures.filter(f=>sel.k==='f'&&sel.ids.has(f.id))}
function delSel(){if(!sel.k)return;commit();let msg;
 if(sel.k==='f'){const n=sel.ids.size;plot.fixtures=plot.fixtures.filter(f=>!sel.ids.has(f.id));msg=`Deleted ${n} light${n>1?'s':''}`}
 if(sel.k==='a'){plot.areas=plot.areas.filter(a=>!sel.ids.has(a.id));msg='Deleted focus area'}
 if(sel.k==='s'){plot.shapes=plot.shapes.filter(o=>!sel.ids.has(o.id));msg='Deleted shape'}
 if(sel.k==='p'){const q=posOf([...sel.ids][0]),n=plot.fixtures.filter(f=>f.pos===q.id).length;plot.positions=plot.positions.filter(p=>p.id!==q.id);plot.fixtures=plot.fixtures.filter(f=>f.pos!==q.id);msg=`Deleted ${q.name}${n?` and its ${n} lights`:''}`}
 sel={k:null,ids:new Set()};changed({insp:true});toast(msg,'Undo',undo)}
function dupSel(){const fx=selFx();if(!fx.length)return;commit();let c=maxCh();const ids=[];
 fx.forEach(f=>{const n={...clone(f),id:uid(),x:r2(f.x-1.5),ch:f.ch===''?'':String(++c)};plot.fixtures.push(n);ids.push(n.id)});sel={k:'f',ids:new Set(ids)};changed({insp:true})}
function nudge(dx,dy){if(!sel.k)return;commit();
 if(sel.k==='f')selFx().forEach(f=>{const sp=nearPipe(f.x+dx,f.y+dy);if(sp){f.x=sp.x;f.y=sp.y;f.pos=sp.q.id}else{f.x=r2(f.x+dx);f.y=r2(f.y+dy);f.pos=null}});
 if(sel.k==='s')plot.shapes.filter(o=>sel.ids.has(o.id)).forEach(o=>{o.x=r2(o.x+dx);o.y=r2(o.y+dy)});
 if(sel.k==='a')plot.areas.filter(a=>sel.ids.has(a.id)).forEach(a=>{a.x=r2(a.x+dx);a.y=r2(a.y+dy)});
 if(sel.k==='p'){const q=posOf([...sel.ids][0]);q.x1=r2(q.x1+dx);q.x2=r2(q.x2+dx);q.y=r2(q.y+dy);plot.fixtures.filter(f=>f.pos===q.id).forEach(f=>{f.x=r2(f.x+dx);f.y=r2(f.y+dy)})}
 changed({insp:true})}
function rotSel(d){commit();selFx().forEach(f=>f.rot=((f.rot||0)+d+360)%360);changed({insp:true})}
function spaceEven(){const fx=selFx();if(fx.length<3)return;const q=fx.every(f=>f.pos&&f.pos===fx[0].pos)&&posOf(fx[0].pos);commit();
 if(q){const g=pGeom(q);fx.sort((a,b)=>along(g,a)-along(g,b));const t0=along(g,fx[0]),t1=along(g,fx[fx.length-1]);fx.forEach((f,i)=>{const t=t0+(t1-t0)*i/(fx.length-1);f.x=r2(g.cx+g.ux*t);f.y=r2(g.cy+g.uy*t)})}
 else{fx.sort((a,b)=>a.x-b.x);const x0=fx[0].x,x1=fx[fx.length-1].x;fx.forEach((f,i)=>f.x=r2(x0+(x1-x0)*i/(fx.length-1)))}
 changed({insp:true})}
function numberCh(start){const sl=plot.opts.unitsFrom!=='SR';const fx=selFx().sort((a,b)=>(a.y-b.y)||(sl?b.x-a.x:a.x-b.x));commit();fx.forEach((f,i)=>f.ch=String(start+i));changed({insp:true})}
function spreadPipe(pid){const q=posOf(pid),g=pGeom(q),fx=plot.fixtures.filter(f=>f.pos===pid).sort((a,b)=>along(g,a)-along(g,b));if(!fx.length)return;commit();const n=fx.length,span=Math.max(0,2*g.h-3);fx.forEach((f,i)=>{const t=n===1?0:-span/2+span*i/(n-1);f.x=r2(g.cx+g.ux*t);f.y=r2(g.cy+g.uy*t)});changed({insp:true})}
function rotatePipe(q,d,fromField){if(!fromField)commit();const a=d*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),cx=(q.x1+q.x2)/2;
 plot.fixtures.filter(f=>f.pos===q.id).forEach(f=>{const x=f.x-cx,y=f.y-q.y;f.x=r2(cx+x*c-y*sn);f.y=r2(q.y+x*sn+y*c);f.rot=r2((((f.rot||0)-d)%360+360)%360)});
 q.rot=r2(((((q.rot||0)+d)%360)+540)%360-180);changed({insp:!fromField})}

/* ---------- inspector ---------- */
const I=$('#insp');
function field(lbl,key,val,type='text',extra=''){return `<label for="i_${key}">${lbl}</label><input id="i_${key}" data-k="${key}" type="${type}" value="${esc(val)}" ${extra}>`}
function renderInsp(){
 if(sel.k==='f'){const fx=selFx(),one=fx.length===1,f=fx[0];
  const same=k=>fx.every(g=>g[k]===f[k])?f[k]:'';const ph=k=>fx.every(g=>g[k]===f[k])?'':'placeholder="Mixed"';
  const q=one&&posOf(f.pos);
  I.innerHTML=`<h3>${one?`${esc(tName(f.type))}`:`${fx.length} lights selected`}</h3>
  <p class="note">${one?(q?`${esc(q.name)}, unit ${esc(f.unit)}`:'Not on a pipe: drag it onto one'):'Changes apply to all selected lights.'}</p>
  <label for="i_type">Type</label><select id="i_type" data-k="type">${fx.every(g=>g.type===f.type)?'':'<option value="">Mixed</option>'}${allTypes().map(t=>`<option value="${esc(t.id)}" ${fx.every(g=>g.type===f.type)&&f.type===t.id?'selected':''}>${esc(tName(t.id))}</option>`).join('')}</select>
  <div class="grid2">${field('Channel','ch',same('ch'),'text',ph('ch')+' inputmode="numeric"')}${field('Unit #','unit',same('unit'),'text',ph('unit')+(plot.opts.autoUnits?' disabled title="Units number themselves. Turn this off in Show & stage."':''))}</div>
  <div class="grid2">${field('Color','color',same('color'),'text',ph('color')+' placeholder="R02, L201…"')}${field('Focus area','focus',same('focus'),'text',ph('focus'))}</div>
  ${field('Purpose','purpose',same('purpose'),'text',ph('purpose')+' placeholder="Front light, side, special…"')}
  ${field('Notes','notes',same('notes'),'text',ph('notes'))}
  <label>Aim</label><div class="row"><button data-a="rotL">⟲ 45°</button><button data-a="flip">Flip</button><button data-a="rotR">45° ⟳</button></div>
  ${one?'':`<label>Arrange</label><div class="row"><button data-a="even">Space evenly</button></div>
  <label for="i_start">Number channels in order, starting at</label><div class="row"><input id="i_start" type="number" value="${(parseInt(f.ch)||maxCh()+1)}"><button data-a="numch">Apply</button></div>`}
  <hr><div class="row"><button data-a="dup">Duplicate</button><button data-a="del" class="danger">Delete</button></div>
  <p class="note"><kbd>⌘D</kbd> duplicate · <kbd>⌫</kbd> delete · arrows nudge 3"</p>`;
 }else if(sel.k==='p'){const q=posOf([...sel.ids][0]),n=plot.fixtures.filter(f=>f.pos===q.id).length;
  I.innerHTML=`<h3>Pipe / position</h3><p class="note">${n} light${n===1?'':'s'} hung here.</p>
  ${field('Name','name',q.name)}
  ${field('Distance from plaster line (ft)','y',q.y,'number','step="0.25"')}<p class="note">Upstage is positive. Negative numbers are out in the house (FOH).</p>
  <div class="grid2">${field('Length (ft)','len',r2(q.x2-q.x1),'number','step="0.5" min="1"')}${field('Center, left/right (ft)','cx',r2((q.x1+q.x2)/2),'number','step="0.5"')}</div>
  ${field('Rotation (°)','rot',q.rot||0,'number','step="5"')}
  <div class="row" style="margin-top:6px"><button data-a="prL">⟲ 15°</button><button data-a="pr90">90°</button><button data-a="prR">15° ⟳</button></div>
  <p class="note">For booms and ladders, rotate 90°. Lights on the pipe turn with it. <kbd>R</kbd> also rotates.</p>
  <label>Lights on this pipe</label><div class="row"><button data-a="spread">Space evenly</button><button data-a="selpipe">Select all</button></div>
  <hr><button data-a="del" class="danger">Delete pipe and its lights</button>`;
 }else if(sel.k==='s'){const o=plot.shapes.find(o=>sel.ids.has(o.id));
  I.innerHTML=`<h3>Shape / set piece</h3>${field('Label','label',o.label,'text','list="shapeNames"')}
  <div class="grid2">${field('Width (ft)','w',o.w,'number','step="0.5" min="0.5"')}${field('Depth (ft)','h',o.h,'number','step="0.5" min="0.5"')}</div>
  ${field('Rotation (°)','rot',o.rot||0,'number','step="5"')}
  <label for="i_style">Outline</label><select id="i_style" data-k="style"><option value="solid" ${o.style!=='dashed'?'selected':''}>Solid (on the floor)</option><option value="dashed" ${o.style==='dashed'?'selected':''}>Dashed (overhead or above)</option></select>
  <hr><div class="row"><button data-a="dupS">Duplicate</button><button data-a="del" class="danger">Delete</button></div>`;
 }else if(sel.k==='a'){const a=plot.areas.find(a=>sel.ids.has(a.id));
  I.innerHTML=`<h3>Focus area</h3>${field('Label','label',a.label)}<hr><button data-a="del" class="danger">Delete area</button>`;
 }else{
  const by=allTypes().map(t=>[t,plot.fixtures.filter(f=>f.type===t.id).length]).filter(x=>x[1]);
  const chs=plot.fixtures.map(f=>parseInt(f.ch)).filter(Boolean),dupes=new Set(chs.filter((c,i)=>chs.indexOf(c)!==i));
  I.innerHTML=`<h3>${plot.fixtures.length} lights on ${plot.positions.length} positions</h3>
  <div class="list">${by.map(([t,n])=>`<div class="item" style="padding:4px 10px"><b>${esc(tName(t.id))}</b><span>${n}</span></div>`).join('')||'<p class="note">No lights yet.</p>'}</div>
  <p class="note">Channels used: ${new Set(chs).size}${dupes.size?` · <span style="color:var(--warn)">shared: ${[...dupes].slice(0,8).join(', ')}</span>`:''}</p>
  <hr><h3>How to</h3>
  <div class="keys"><span>Select a pipe</span><span>Click its name or a bare stretch of pipe</span><span>Hang a light</span><span>Pick a type at left, click a pipe</span><span>Select</span><span>Click · <kbd>⇧</kbd> click adds · <kbd>⇧</kbd> drag a box</span><span>Move</span><span>Drag · arrows nudge</span><span>Pan</span><span>Drag empty space · two-finger scroll</span><span>Zoom</span><span>Pinch · <kbd>⌘</kbd> scroll · + −</span><span>Free move</span><span>Hold <kbd>⌥</kbd> while dragging</span><span>Undo</span><span><kbd>⌘Z</kbd> · redo <kbd>⇧⌘Z</kbd></span></div>
  <p class="note">Everything saves itself as you work.</p>`}}
let pending=false;
I.addEventListener('focusin',e=>{if(e.target.matches('[data-k]'))pending=true});
I.addEventListener('input',e=>{const el=e.target,k=el.dataset.k;if(!k)return;
 if(pending){commit();pending=false}
 let v=el.value;
 if(sel.k==='f'){if(k==='type'&&!v)return;selFx().forEach(f=>f[k]=v);changed({noHook:false});if(k==='type'){renderInsp()}}
 else if(sel.k==='p'){const q=posOf([...sel.ids][0]);if(k==='name'){q.name=v;changed();return}const n=parseFloat(v);if(isNaN(n))return;const on=plot.fixtures.filter(f=>f.pos===q.id);
  if(k==='y'){const d=n-q.y;q.y=n;on.forEach(f=>f.y=r2(f.y+d))}
  else if(k==='cx'){const d=n-(q.x1+q.x2)/2;q.x1=r2(q.x1+d);q.x2=r2(q.x2+d);on.forEach(f=>f.x=r2(f.x+d))}
  else if(k==='len'){if(n<1)return;const c=(q.x1+q.x2)/2;q.x1=r2(c-n/2);q.x2=r2(c+n/2)}
  else if(k==='rot'){rotatePipe(q,n-(q.rot||0),true);return}
  changed()}
 else if(sel.k==='s'){const o=plot.shapes.find(o=>sel.ids.has(o.id));if(k==='label'||k==='style')o[k]=v;else{const n=parseFloat(v);if(isNaN(n)||((k==='w'||k==='h')&&n<=0))return;o[k]=n}changed()}
 else if(sel.k==='a'){plot.areas.find(a=>sel.ids.has(a.id)).label=v;changed()}});
I.addEventListener('change',()=>{if(sel.k)renderInsp()});
I.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
 ({rotL:()=>rotSel(-45),rotR:()=>rotSel(45),flip:()=>rotSel(180),dup:dupSel,del:delSel,even:spaceEven,
  numch:()=>numberCh(parseInt($('#i_start').value)||1),spread:()=>spreadPipe([...sel.ids][0]),
  prL:()=>rotatePipe(posOf([...sel.ids][0]),15),prR:()=>rotatePipe(posOf([...sel.ids][0]),-15),pr90:()=>rotatePipe(posOf([...sel.ids][0]),90),
  dupS:()=>{const o=plot.shapes.find(o=>sel.ids.has(o.id));commit();const n={...o,id:uid(),x:r2(o.x+1),y:r2(o.y-1)};plot.shapes.push(n);sel={k:'s',ids:new Set([n.id])};changed({insp:true})},
  selpipe:()=>select('f',plot.fixtures.filter(f=>f.pos===[...sel.ids][0]).map(f=>f.id))})[a]?.()});

/* ---------- keyboard ---------- */
addEventListener('keydown',e=>{
 const inField=e.target.matches('input,textarea,select'),m=e.metaKey||e.ctrlKey,k=e.key.toLowerCase();
 if(m&&k==='s'){e.preventDefault();flushAll(true);return}
 if(m&&k==='z'&&!inField){e.preventDefault();e.shiftKey?redo():undo();return}
 if(m&&k==='y'&&!inField){e.preventDefault();redo();return}
 if(inField||!$('#modal').hidden)return;
 if(tab!=='plot')return;
 if(e.key==='Escape'){if(stamp)setStamp(null);else select(null,[]);return}
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel();return}
 if(m&&k==='d'){e.preventDefault();dupSel();return}
 if(m&&k==='a'){e.preventDefault();select('f',plot.fixtures.map(f=>f.id));return}
 const st=e.shiftKey?1:.25,ar={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,st],ArrowDown:[0,-st]}[e.key];
 if(ar&&sel.k){e.preventDefault();nudge(...ar);return}
 if(k==='r'&&sel.k==='f'){rotSel(e.shiftKey?-45:45);return}
 if(k==='r'&&sel.k==='p'){rotatePipe(posOf([...sel.ids][0]),e.shiftKey?15:-15);return}
 if(k==='f'&&!m){fit();return}
 if(k==='='||k==='+'){zoomAt(1.3)}else if(k==='-'){zoomAt(1/1.3)}});

/* ---------- tabs ---------- */
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
function showTab(t){tab=t;document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));
 $('#vPlot').hidden=t!=='plot';$('#vHook').hidden=t!=='hook';$('#vInfo').hidden=t!=='info';
 if(t==='hook')renderHook();if(t==='info')renderInfo();if(t==='plot')requestAnimationFrame(renderPlot)}

/* ---------- hookup ---------- */
const chNum=f=>parseInt(f.ch)||Infinity;
function hookRows(){const byPos=$('#hkByPos').checked,pidx=id=>{const q=posOf(id);return q?q.y:1e9};
 return [...plot.fixtures].sort((a,b)=>byPos?(pidx(a.pos)-pidx(b.pos))||((parseInt(a.unit)||0)-(parseInt(b.unit)||0)):(chNum(a)-chNum(b))||(pidx(a.pos)-pidx(b.pos))||((parseInt(a.unit)||0)-(parseInt(b.unit)||0)))}
function renderHook(){
 const rows=hookRows(),c=(f,k,cls='')=>`<td class="${cls}"><input data-id="${esc(f.id)}" data-k="${k}" value="${esc(f[k])}" aria-label="${k}"></td>`;
 $('#hkTable').innerHTML=`<thead><tr><th>Ch</th><th>Position</th><th>Unit</th><th>Type</th><th>Color</th><th>Focus</th><th>Purpose</th><th>Notes</th><th></th></tr></thead><tbody>`+
 rows.map(f=>`<tr class="${sel.k==='f'&&sel.ids.has(f.id)?'sel':''}">${c(f,'ch','n')}<td>${esc(posOf(f.pos)?.name||'(not hung)')}</td><td>${esc(f.unit)}</td>
 <td><select data-id="${esc(f.id)}" data-k="type" aria-label="type">${allTypes().map(t=>`<option value="${esc(t.id)}" ${t.id===f.type?'selected':''}>${esc(tName(t.id))}</option>`).join('')}</select></td>
 ${c(f,'color')}${c(f,'focus')}${c(f,'purpose')}${c(f,'notes')}<td><button data-show="${esc(f.id)}">Show</button></td></tr>`).join('')+'</tbody>'}
let hkPending=false;
$('#hkTable').addEventListener('focusin',e=>{if(e.target.dataset.k)hkPending=true});
$('#hkTable').addEventListener('input',e=>{const el=e.target,f=plot.fixtures.find(f=>f.id===el.dataset.id);if(!f)return;if(hkPending){commit();hkPending=false}f[el.dataset.k]=el.value;changed({quiet:true,noHook:true})});
$('#hkTable').addEventListener('change',e=>{if(e.target.dataset.k==='ch'||e.target.dataset.k==='type')renderHook()});
$('#hkTable').addEventListener('click',e=>{const id=e.target.closest('[data-show]')?.dataset.show;if(!id)return;const f=plot.fixtures.find(f=>f.id===id);showTab('plot');select('f',[id]);requestAnimationFrame(()=>centerOn(f.x,f.y))});
$('#hkByPos').onchange=renderHook;
/* A cell that starts with = + - @ (or a tab or line break) would run as a formula in Excel, Sheets or Numbers,
   so it gets a leading apostrophe, which spreadsheets show as plain text. */
function hookCSV(){const q=v=>{let s=String(v??'');if(/^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`};return['Channel,Position,Unit,Type,Color,Focus,Purpose,Notes',...hookRows().map(f=>[f.ch,posOf(f.pos)?.name||'',f.unit,tName(f.type),f.color,f.focus,f.purpose,f.notes].map(q).join(','))].join('\n')}
$('#hkCsv').onclick=()=>saveFile(safe()+' hookup.csv',hookCSV());

/* ---------- show info ---------- */
function renderInfo(){const m=plot.meta,s=plot.stage,o=plot.opts,h=plot.house;
 $('#infoCard').innerHTML=`<h2>Show &amp; stage</h2><p class="note">These fill in the title block and draw the stage and house on the plot.</p>
 <section><h3>Show and crew</h3><div class="grid2">${inf('Show','m.show',m.show)}${inf('Venue','m.venue',m.venue)}${inf('Lighting designer','m.designer',m.designer)}${inf('Master electrician','m.me',m.me)}${inf('Assistant lighting designer','m.ald',m.ald)}${inf('Director','m.director',m.director)}${inf('Date','m.date',m.date,'date')}${inf('Scale note','m.scale',m.scale)}</div>
 <label for="n_m.notes">Notes</label><textarea id="n_m.notes" data-n="m.notes">${esc(m.notes)}</textarea></section>
 <section><h3>Stage</h3><div class="grid2">
 ${sel2('Stage type','s.type',s.type,[['pros','Proscenium'],['thrust','Thrust'],['blackbox','Black box / flexible']])}
 ${inf(s.type==='blackbox'?'Playing area width':'Proscenium opening','s.pw',s.pw,'number')}
 ${inf('Depth (plaster line to back wall)','s.depth',s.depth,'number')}
 ${inf('Wing space each side','s.wing',s.wing,'number')}
 ${inf(s.type==='thrust'?'Thrust depth':'Apron depth (0 = none)','s.apron',s.apron,'number','step="0.5" min="0"')}
 ${s.type==='thrust'?inf('Thrust width','s.thrustW',s.thrustW,'number'):sel2('Apron edge','s.apronShape',s.apronShape,[['angled','Angled corners'],['straight','Straight'],['curved','Curved']])}
 </div></section>
 <section><h3>House</h3>${chk('Draw the house','h.show',h.show)}
 ${h.show?`<div class="grid2">
 ${inf('House depth (plaster line to back wall)','h.depth',h.depth,'number')}
 ${inf('Width at the front','h.wFront',h.wFront,'number')}
 ${inf('Width at the back','h.wBack',h.wBack,'number')}
 ${inf('Number of seat rows','h.rows',h.rows,'number','min="0" step="1"')}
 ${inf('First row, distance from plaster line','h.firstRow',h.firstRow,'number','step="0.5"')}
 ${inf('Row spacing','h.rowSp',h.rowSp,'number','step="0.25" min="1"')}
 ${sel2('Aisles','h.aisles',h.aisles,[['none','None'],['center','Center aisle'],['sides','Side aisles'],['both','Center and side aisles']])}
 ${inf('Aisle width','h.aisleW',h.aisleW,'number','step="0.5" min="0"')}
 </div>
 ${chk('Curved rows','h.curved',h.curved)}${h.curved?inf('How far the row ends sweep back (ft)','h.curve',h.curve,'number','step="0.5"'):''}
 ${chk('Draw individual seats','h.seats',h.seats)}${h.seats?inf('Seat width (ft)','h.seatW',h.seatW,'number','step="0.25" min="1"'):''}
 ${chk('Label rows A, B, C…','h.rowLabels',h.rowLabels)}
 <div class="grid2">${inf('Orchestra pit depth (0 = none)','h.pit',h.pit,'number','step="0.5" min="0"')}
 ${inf('Balcony rail from plaster line (0 = none)','h.balcony',h.balcony,'number','step="0.5" min="0"')}</div>
 ${chk('Control booth at the back','h.booth',h.booth)}
 ${h.booth?`<div class="grid2">${inf('Booth width','h.boothW',h.boothW,'number')}${inf('Booth depth','h.boothD',h.boothD,'number')}</div>`:''}
 <p class="note">For columns, speakers, platforms or anything else, use <b>Shape / set piece</b> on the Plot tab.</p>`:''}
 </section>
 <section><h3>Show on the plot</h3>${chk('Channel numbers','o.ch',o.ch)}${chk('Unit numbers','o.unit',o.unit)}${chk('Color','o.color',o.color)}${chk('Focus area','o.focus',o.focus)}${chk('Purpose','o.purpose',o.purpose)}</section>
 <section><h3>Numbering</h3>${chk('Number units on each pipe automatically','o.autoUnits',o.autoUnits)}
 ${sel2('Count units from','o.unitsFrom',o.unitsFrom==='SR'?'SR':'SL',[['SL','Stage left'],['SR','Stage right']])}
 ${chk('Snap to 3" grid when dragging','o.snap',o.snap)}</section>
 <section><h3>Custom lights</h3><p class="note">Add instruments that aren't in the list, like your own LED fixtures, strip lights or followspots.</p>
 <div class="list">${plot.customTypes.map(t=>{const n=plot.fixtures.filter(f=>f.type===t.id).length;return `<div class="item"><svg viewBox="-1 -1.6 2 3.2" style="width:28px;height:28px"><g style="fill:var(--paper);stroke:currentColor;stroke-width:.08">${sym(t.id)}</g></svg><b>${esc(t.name)}</b><small>${esc(KINDS[t.kind]||'')}${t.kind==='ell'?` · ${N(t.deg)}°`:''} · ${n} on plot</small><button data-ct-edit="${esc(t.id)}">Edit</button><button class="danger" data-ct-del="${esc(t.id)}" ${n?'disabled title="Remove it from the plot first"':''}>Delete</button></div>`}).join('')||'<p class="note">None yet.</p>'}</div>
 <button class="pri" data-ct-new>+ Add a custom light</button></section>
 <section><h3>Rename built-in instruments</h3><p class="note">Match your inventory, e.g. "Source Four 36°".</p><div class="grid2">${TYPES.map(t=>inf(t.name,'t.'+t.id,plot.typeNames[t.id]||'','text',`placeholder="${esc(t.name)}"`)).join('')}</div></section>`}
function inf(l,k,v,type='text',extra=''){return `<div><label for="n_${k}">${esc(l)}</label><input id="n_${k}" data-n="${k}" type="${type}" value="${esc(v)}" ${extra}></div>`}
function sel2(l,k,v,opts){return `<div><label for="n_${k}">${esc(l)}</label><select id="n_${k}" data-n="${k}">${opts.map(([a,b])=>`<option value="${a}" ${a===v?'selected':''}>${esc(b)}</option>`).join('')}</select></div>`}
function chk(l,k,v){return `<label class="chk"><input type="checkbox" id="n_${k}" data-n="${k}" ${v?'checked':''}>${esc(l)}</label>`}
let infPending=false;
$('#infoCard').addEventListener('focusin',e=>{if(e.target.dataset.n)infPending=true});
$('#infoCard').addEventListener('input',e=>{const el=e.target,n=el.dataset.n;if(!n)return;
 const isC=el.type==='checkbox',isS=el.tagName==='SELECT';
 if(infPending||isC||isS){commit();infPending=false}
 const[g,k]=n.split('.');
 if(g==='t'){if(el.value.trim())plot.typeNames[k]=el.value;else delete plot.typeNames[k];renderPal();changed();return}
 const v=isC?el.checked:el.type==='number'?parseFloat(el.value):el.value;
 if(el.type==='number'&&!(v>=-500&&v<=500))return;
 ({m:plot.meta,o:plot.opts,s:plot.stage,h:plot.house})[g][k]=v;
 if(g==='m'&&k==='show')$('#showName').value=v;
 changed();
 if(isC||isS){const y=$('#vInfo').scrollTop;renderInfo();$('#vInfo').scrollTop=y}});
$('#infoCard').addEventListener('click',e=>{
 if(e.target.closest('[data-ct-new]'))return customDlg();
 const ed=e.target.closest('[data-ct-edit]');if(ed)return customDlg(ed.dataset.ctEdit);
 const del=e.target.closest('[data-ct-del]');if(del&&!del.disabled){commit();plot.customTypes=plot.customTypes.filter(t=>t.id!==del.dataset.ctDel);renderPal();renderInfo();changed();toast('Custom light deleted','Undo',undo)}});
function customDlg(id){const t=id?plot.customTypes.find(t=>t.id===id):{name:'',kind:'ell',deg:36,tag:''};
 openDlg('custom',`<h2>${id?'Edit custom light':'Add a custom light'}</h2><p class="note">It shows in the list on the left, in the hookup and in the key on the plot.</p>
 <label for="ct_name">Name</label><input id="ct_name" value="${esc(t.name)}" placeholder="e.g. Chauvet Ovation E-910FC">
 <div class="grid2"><div><label for="ct_kind">Drawn as</label><select id="ct_kind">${Object.entries(KINDS).map(([k,l])=>`<option value="${k}" ${k===t.kind?'selected':''}>${l}</option>`).join('')}</select></div>
 <div id="ct_degw"><label for="ct_deg">Beam angle (°)</label><input id="ct_deg" type="number" min="5" max="70" value="${esc(t.deg||36)}"></div></div>
 <label for="ct_tag">Short tag drawn beside it (optional)</label><input id="ct_tag" maxlength="6" value="${esc(t.tag||'')}" placeholder="e.g. LED, 575W, FS">
 <div style="display:flex;gap:16px;align-items:center;margin:14px 0"><svg id="ct_prev" viewBox="-1.2 -1.9 2.4 3.2" style="width:64px;height:84px"></svg><p class="note" style="margin:0">Preview of the symbol</p></div>
 <div class="row"><button class="pri" id="ct_save">${id?'Save changes':'Add light'}</button><button data-close>Cancel</button></div>`);
 const upd=()=>{const k=$('#ct_kind').value;$('#ct_degw').style.visibility=k==='ell'?'visible':'hidden';TT._prev={id:'_prev',kind:k,...typeGeom(k,$('#ct_deg').value)};$('#ct_prev').innerHTML=`<g style="fill:var(--paper);stroke:currentColor;stroke-width:.06">${sym('_prev')}</g>`;delete TT._prev};
 $('#ct_kind').onchange=upd;$('#ct_deg').oninput=upd;upd();$('#ct_name').focus();
 $('#ct_save').onclick=()=>{const name=$('#ct_name').value.trim();if(!name){$('#ct_name').placeholder='Give it a name first';$('#ct_name').focus();return}
  const kind=$('#ct_kind').value,deg=Math.max(5,Math.min(70,parseFloat($('#ct_deg').value)||36)),tag=$('#ct_tag').value.trim(),g=typeGeom(kind,deg);
  commit();closeDlg();
  if(id){Object.assign(plot.customTypes.find(t=>t.id===id),{name,kind,deg,tag,...g});renderPal();toast('Saved')}
  else{const nt={id:'c_'+uid(),name,kind,deg,tag,...g,custom:true};plot.customTypes.push(nt);showTab('plot');setStamp(nt.id);toast(`${name} added. Click a pipe to hang one.`)}
  renderInfo();changed({insp:true})}}
$('#showName').addEventListener('focus',()=>{infPending=false;pendingName=true});
let pendingName=false;
$('#showName').addEventListener('input',e=>{if(pendingName){commit();pendingName=false}plot.meta.show=e.target.value;changed()});

/* ======================================================
   SAVING: device (instant) · cloud (account) · folder (Mac app) · versions
   ====================================================== */
const LS={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}},del(k){try{localStorage.removeItem(k)}catch{}}};
const idx=()=>{try{return JSON.parse(LS.get('lp.index')||'{}')}catch{return{}}};
let local={ok:null,at:0}, cloud={st:'wait',at:0,msg:''}, folder={on:false,st:'off',at:0,dir:LS.get('lp.folderDir')||'~/Documents/Light Plots',msg:''};
let db=null, me=null, desk=null, dl=null, cloudIdx={}, saveT=null, cloudT=null, folderT=null, lastBackup=0;
function safe(){return(plot.meta.show||'Untitled plot').replace(/[\/\\:*?"<>|]+/g,'-').trim().slice(0,80)||'Untitled plot'}

function queueSave(){clearTimeout(saveT);saveT=setTimeout(saveLocal,250);clearTimeout(cloudT);cloudT=setTimeout(saveCloud,2500);clearTimeout(folderT);folderT=setTimeout(saveFolder,2500);setStatus()}
function saveLocal(){
 const j=JSON.stringify(plot),ok=LS.set('lp.plot.'+plot.id,j);
 const ix=idx();ix[plot.id]={...ix[plot.id],name:plot.meta.show||'Untitled plot',updated:plot.updated,n:plot.fixtures.length,owner:ix[plot.id]?.owner||(me&&!unclaimed?.has(plot.id)?me:null)};LS.set('lp.index',JSON.stringify(ix));LS.set('lp.last',plot.id);
 local={ok,at:Date.now()};
 /* version history: one snapshot every 5 minutes of work, keep 30 */
 let h;try{h=JSON.parse(LS.get('lp.hist.'+plot.id)||'[]')}catch{h=[]}
 if(!h.length||Date.now()-h[h.length-1].at>5*60e3){h.push({at:Date.now(),n:plot.fixtures.length,j});if(h.length>30)h.shift();if(!LS.set('lp.hist.'+plot.id,JSON.stringify(h))){h=h.slice(-5);LS.set('lp.hist.'+plot.id,JSON.stringify(h))}}
 setStatus()}
const ACCOUNT_MAX_CHARS=1e6; /* matches plots_data_size in supabase-limits.sql, with room to spare */
async function upsertPlot(p){if(JSON.stringify(p).length>ACCOUNT_MAX_CHARS)throw{code:'too_big'};const{error}=await sb.from('plots').upsert({user_id:me,id:p.id,name:String(p.meta?.show||'Untitled plot').slice(0,200),n:p.fixtures?.length||0,updated:p.updated,data:p});if(error)throw error;cloudIdx[p.id]={name:p.meta?.show,updated:p.updated,n:p.fixtures?.length||0}}
let cloudChain=Promise.resolve();
function saveCloud(){if(!sb||!me)return cloudChain;{const ow=idx()[plot.id]?.owner;if(ow?ow!==me:unclaimed?.has(plot.id))return cloudChain}const snap=clone(plot);if(cloudIdx[snap.id]?.updated===snap.updated)return cloudChain;cloud.st='saving';setStatus();
 return cloudChain=cloudChain.then(()=>upsertPlot(snap)).then(()=>{cloud={st:'ok',at:Date.now(),msg:''}},e=>{cloud={st:'err',at:cloud.at,msg:navigator.onLine?cloudErrText(e):'You are offline. Work is saved on this computer and will upload when you reconnect.'}}).then(setStatus)}
async function saveFolder(){
 if(!folder.on||!desk?.fs)return;folder.st='saving';setStatus();
 try{await desk.fs.mkdir(folder.dir,{recursive:true});const j=JSON.stringify(plot,null,1);
  await desk.fs.writeFile(`${folder.dir}/${safe()}.lightplot.json`,j,'utf8');
  if(Date.now()-lastBackup>10*60e3){lastBackup=Date.now();const d=new Date(),p=n=>String(n).padStart(2,'0');
   await desk.fs.mkdir(folder.dir+'/Backups',{recursive:true});
   await desk.fs.writeFile(`${folder.dir}/Backups/${safe()} ${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}.lightplot.json`,j,'utf8')}
  folder.st='ok';folder.at=Date.now();folder.msg=''}
 catch(e){folder.st='err';folder.msg=String(e?.message||e)}
 setStatus()}
function flushAll(say){clearTimeout(saveT);saveLocal();clearTimeout(cloudT);saveCloud();clearTimeout(folderT);saveFolder();if(say)toast('Saved'+(me?' to this device and your account':' to this device')+(folder.on?' and your folder':''))}
addEventListener('pagehide',()=>{if(plot){saveLocal();saveCloud();saveFolder()}});
addEventListener('beforeunload',()=>{if(plot)saveLocal()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&plot)flushAll()});

const tm=t=>t?new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'';
function setStatus(){const el=$('#status'),busy=cloud.st==='saving'||folder.st==='saving',bad=local.ok===false||cloud.st==='err'||folder.st==='err';
 el.className=busy?'busy':bad?'bad':'';
 const where=[local.ok!==false?'device':null,cloud.st==='ok'&&me?'account':null,folder.on&&folder.st==='ok'?'folder':null].filter(Boolean);
 $('#statusTxt').textContent=bad?'Save problem: click':busy?'Saving…':`Saved ${tm(Math.max(local.at,cloud.at,folder.at))} · ${where.join(' + ')}`;
 if(!$('#modal').hidden&&$('#dlg').dataset.v==='save')saveDlg()}

/* ---------- sign-in and account sync (Supabase) ---------- */
const CFG=window.LIGHTPLOT_CONFIG||{};
/* Plain-language messages for account problems. The full error goes to the browser console for whoever runs the site;
   people using it see what happened and what to do, never database or server wording. */
function cloudErrText(e){const c=String(e?.code||''),m=String(e?.message||'');console.warn('Light plot: account save problem',e);
 const ref=/^[A-Za-z0-9_]{1,12}$/.test(c)?` (code ${c})`:'';
 if(c==='too_big'||/plots_data_size/.test(m))return 'This plot is too big to save to your account (the limit is about 1 MB). It is still saved on this computer.';
 if(c==='P0001'&&/plot_limit/.test(m))return 'Your account already holds 100 plots, the most it can keep. Delete some under Plots and this one will upload.';
 if(c==='23514')return "Your account couldn't store this plot. It is still saved on this computer."+ref;
 if(c==='42501'||c==='PGRST301'||c==='PGRST303'||/jwt|token/i.test(m))return 'Your account did not accept the save. Sign out and sign in again. Your work is safe on this computer.'+ref;
 return "Couldn't reach your account just now. Your work is safe on this computer, and it will try again."+ref}
const sb=(CFG.supabaseUrl&&CFG.supabaseAnonKey&&window.supabase)?window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{flowType:'pkce'}}):null;
let unclaimed=null,meEmail='',freshSeedId=null,lastSync=0,syncing=false;const nagged=new Set();
cloud.st='off';
const domainOk=e=>!CFG.allowedDomain||String(e||'').toLowerCase().endsWith('@'+CFG.allowedDomain.toLowerCase());
async function fetchPlot(id){const{data,error}=await sb.from('plots').select('data').eq('id',id).maybeSingle();return error||!data?null:fix(clone(data.data))}
function forgetLocal(id){LS.del('lp.plot.'+id);LS.del('lp.hist.'+id);const ix=idx();delete ix[id];LS.set('lp.index',JSON.stringify(ix))}
async function openFromCloud(id){flushAll();const p=await fetchPlot(id);if(p){openPlot(p);toast(`Opened “${p.meta.show||'Untitled plot'}”`)}else toast('Could not load it from your account')}
async function loadNewerCopy(){const p=await fetchPlot(plot.id);if(!p)return toast('Could not load it from your account');commit();plot=p;saveLocal();afterLoad();toast('Loaded the newer copy. Undo goes back.','Undo',undo)}
async function syncCloud(){
 if(!sb||!me||syncing)return;syncing=true;lastSync=Date.now();cloud.st='saving';setStatus();
 try{
  const{data,error}=await sb.from('plots').select('id,name,n,updated');if(error)throw error;
  cloudIdx={};data.forEach(r=>cloudIdx[r.id]={name:r.name,updated:+r.updated,n:r.n});
  const newest=data.map(r=>({...r,updated:+r.updated})).sort((a,b)=>b.updated-a.updated)[0];
  const ix=idx(),curOwner=ix[plot.id]?.owner;
  if(plot.id===freshSeedId&&!undoS.length&&newest){
   /* new computer: swap the untouched starter for the latest plot in the account */
   const sid=plot.id,p=await fetchPlot(newest.id);if(p){forgetLocal(sid);freshSeedId=null;plot=p;saveLocal();afterLoad();toast(`Opened your latest plot, “${p.meta.show||'Untitled plot'}”`)}}
  else if(curOwner&&curOwner!==me){
   /* the open plot belongs to someone else who used this computer */
   if(newest)await openFromCloud(newest.id);else{openPlot(seed());freshSeedId=plot.id}}
  else{const c=cloudIdx[plot.id];
   if(c&&c.updated>plot.updated){if(!undoS.length){const p=await fetchPlot(plot.id);if(p){plot=p;saveLocal();afterLoad();toast('Loaded the newer copy from your account')}}
    else if(!nagged.has('cur'+c.updated)){nagged.add('cur'+c.updated);toast('A newer copy of this plot is in your account','Load it',loadNewerCopy,15000)}}
   else if(newest&&newest.id!==plot.id&&newest.updated>plot.updated&&!nagged.has(newest.id+newest.updated)){nagged.add(newest.id+newest.updated);toast(`“${newest.name||'Untitled plot'}” was saved more recently on another computer`,'Open it',()=>openFromCloud(newest.id),15000)}}
  /* upload anything on this computer that is newer than the account copy */
  let up=0;for(const[id,v]of Object.entries(idx())){if(v.owner?v.owner!==me:unclaimed?.has(id))continue;if(id===freshSeedId&&!undoS.length&&data.length)continue;const c=cloudIdx[id];
   if(!c||v.updated>c.updated){let p=null;try{p=JSON.parse(LS.get('lp.plot.'+id))}catch{}if(p){await upsertPlot(p);up++}}}
  if(up)saveLocal();
  cloud={st:'ok',at:Date.now(),msg:''}}
 catch(e){cloud={st:'err',at:cloud.at,msg:navigator.onLine?cloudErrText(e):'You are offline. Work is saved on this computer and will upload when you reconnect.'}}
 syncing=false;setStatus()}
async function onSession(session){const u=session?.user||null;
 if(!u){me=null;unclaimed=null;cloudIdx={};meEmail='';cloud={st:'off',at:0,msg:''};renderAcct();setStatus();return}
 if(!domainOk(u.email)){await sb.auth.signOut();toast(`Please sign in with your @${CFG.allowedDomain} email`);return}
 if(me===u.id)return;
 me=u.id;meEmail=u.email||'';renderAcct();
 unclaimed=new Set(Object.entries(idx()).filter(([id,v])=>!v.owner&&!(id===freshSeedId&&!undoS.length)).map(([id])=>id));
 if(/access_token|refresh_token|error_description|[?&]code=/.test(location.hash+location.search))history.replaceState(null,'',location.pathname);
 await whenReady;await syncCloud();offerClaim()}
function offerClaim(){if(!me||!unclaimed?.size)return;const n=unclaimed.size;
 toast(`${n} plot${n===1?' was':'s were'} made on this computer while signed out. Add ${n===1?'it':'them'} to ${meEmail}?`,'Add to account',claimLocal,20000)}
function claimLocal(){if(!me||!unclaimed)return;const ix=idx();unclaimed.forEach(id=>{if(ix[id]&&!ix[id].owner)ix[id].owner=me});LS.set('lp.index',JSON.stringify(ix));
 const n=unclaimed.size;unclaimed=new Set();syncCloud().then(()=>toast(`Added ${n} plot${n===1?'':'s'} to your account`))}
if(sb)sb.auth.onAuthStateChange((ev,session)=>setTimeout(()=>onSession(session),0));
/* once supabase-js has read the address bar, remove any sign-in values left in it (also rejected or expired ones) */
if(sb)sb.auth.getSession().finally(()=>{if(/access_token|refresh_token|error_description|[?&]code=/.test(location.hash+location.search))history.replaceState(null,'',location.pathname)});
addEventListener('online',()=>{if(me)syncCloud()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&me&&Date.now()-lastSync>20000)syncCloud()});
function renderAcct(){$('#acctTxt').textContent=me?(meEmail.split('@')[0]||'Account'):'Sign in'}
/* Cloudflare Turnstile check on the sign-in form. Only used when config.js has a turnstileSiteKey;
   Supabase checks the token (Authentication › Attack Protection), so a script can't skip it. */
const captcha={id:null,token:'',failed:false};
function loadTurnstile(){return window.turnstile?Promise.resolve(window.turnstile):(loadTurnstile.p??=new Promise((ok,no)=>{
 const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;
 s.onload=()=>window.turnstile?ok(window.turnstile):no(new Error('Turnstile missing'));s.onerror=()=>{loadTurnstile.p=null;no(new Error('Turnstile did not load'))};document.head.appendChild(s)}))}
async function showCaptcha(){captcha.token='';captcha.failed=false;const el=$('#aCaptcha');if(!el||!CFG.turnstileSiteKey)return;
 try{const ts=await loadTurnstile();if(!document.body.contains(el))return;if(captcha.id!=null)try{ts.remove(captcha.id)}catch(e){}
  captcha.id=ts.render(el,{sitekey:CFG.turnstileSiteKey,theme:'auto',size:'flexible',action:'sign-in',
   callback:t=>{captcha.token=t},'expired-callback':()=>{captcha.token=''},'error-callback':()=>{captcha.token='';captcha.failed=true}})}
 catch(e){captcha.failed=true;console.warn('Light plot: sign-in check problem',e)}}
function resetCaptcha(){captcha.token='';try{if(captcha.id!=null)window.turnstile?.reset(captcha.id)}catch(e){}}
function acctDlg(){
 if(!sb&&CFG.dev){openDlg('acct',`<h2>Sign in</h2><p>This copy is running on your computer, so it never uses the real database. To test sign-in here, set up a separate test project in <code>config.dev.js</code>. SETUP.md explains how.</p><p class="note">Your work still saves on this computer.</p>`);return}
 if(!sb){openDlg('acct',`<h2>Sign in</h2><p>Sign-in isn't set up on this copy of the site yet. Whoever runs the site needs to add the Supabase settings to <code>config.js</code>. The README explains how.</p><p class="note">Your work still saves on this computer.</p>`);return}
 if(me){openDlg('acct',`<h2>Your account</h2><p>Signed in as <b>${esc(meEmail)}</b>. Your plots save to your account, so the latest one opens on any computer you sign in on.</p>
  <div class="row"><button class="pri" id="aOutClear">Sign out and remove my plots from this computer</button></div>
  <div class="row"><button id="aOut">Sign out, but keep my plots here</button></div>
  <p class="note">Removing is safest, and the right choice on a shared computer. Your plots stay in your account either way. Anything not uploaded yet stays on this computer, hidden, until you sign in again.</p>`);
  $('#aOut').onclick=()=>signOut(false);$('#aOutClear').onclick=()=>signOut(true);return}
 openDlg('acct',`<h2>Sign in</h2><p class="note">Sign in to keep your plots in your account and open the latest one on any computer.</p>
 ${CFG.google?'<button class="pri" id="aGoogle" style="width:100%;justify-content:center">Continue with Google</button><p class="note" style="text-align:center">or</p>':''}
 <form id="aForm"><label for="aEmail">Email</label><input id="aEmail" type="email" autocomplete="email" required placeholder="${CFG.allowedDomain?'you@'+esc(CFG.allowedDomain):'you@example.com'}">
 ${CFG.turnstileSiteKey?'<div id="aCaptcha" style="margin-top:10px;min-height:65px"></div>':''}
 <div class="row" style="margin-top:10px"><button class="${CFG.google?'':'pri'}" type="submit">Email me a sign-in link</button></div></form><p class="note" id="aMsg" aria-live="polite"></p>`);
 showCaptcha();
 const back=location.origin+location.pathname;
 if($('#aGoogle'))$('#aGoogle').onclick=()=>{flushAll();sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:back}})};
 $('#aForm').onsubmit=async e=>{e.preventDefault();const em=$('#aEmail').value.trim(),msg=$('#aMsg');
  if(!domainOk(em)){msg.textContent=`Use your @${CFG.allowedDomain} email.`;return}
  if(CFG.turnstileSiteKey&&!captcha.token){msg.textContent=captcha.failed?"The check above couldn't load. Reload the page and try again.":'Please wait for the check above to finish, then try again.';return}
  flushAll();msg.textContent='Sending…';
  const opts={emailRedirectTo:back};if(captcha.token)opts.captchaToken=captcha.token;
  const{error}=await sb.auth.signInWithOtp({email:em,options:opts});
  resetCaptcha(); /* each check can only be used once */
  if(error)console.warn('Light plot: sign-in link problem',error);
  const ec=String(error?.code||'')+' '+String(error?.message||'');
  msg.textContent=/captcha/i.test(ec)?"The check didn't go through. Wait for it to finish again, then resend.":!error||/signup|otp_disabled|not allowed|not found/i.test(ec)?`Check ${em} for a sign-in link and open it in this browser on this computer. If nothing arrives in a few minutes, check your spam folder. You can close this box.`
   :error.status===429||/rate.?limit/i.test(ec)?'Too many sign-in emails have been sent recently. Try again in a few minutes.'
   :/email_address_invalid|validation|invalid.*email/i.test(ec)?'Check the email address and try again.'
   :navigator.onLine?"Couldn't send a link just now. Try again in a minute.":'You are offline. Connect to the internet to get a sign-in link.'}}
/* Sign out. The session is always removed from this browser, even when the sign-in server can't be reached.
   clear=true (the default button) removes this person's plots from this computer, but only those already safe in
   their account; anything not uploaded yet stays, hidden from others, until they sign in again or pick "Remove anyway". */
async function endSession(){let ok=true;
 try{const{error}=await sb.auth.signOut({scope:'local'});if(error){ok=false;console.warn('Light plot: sign-out could not reach the server',error)}}
 catch(e){ok=false;console.warn('Light plot: sign-out could not reach the server',e)}
 if(!ok){try{await sb.auth._removeSession?.();await sb.auth._notifyAllSubscribers?.('SIGNED_OUT',null)}catch(e){}} /* supabase-js 2.45.4 keeps the session when the server call fails */
 const key=sb.auth.storageKey||('sb-'+new URL(CFG.supabaseUrl).hostname.split('.')[0]+'-auth-token');
 Object.keys(localStorage).filter(k=>k===key||k.startsWith(key+'-')).forEach(k=>LS.del(k));
 let still=false;try{still=!!(await sb.auth.getSession()).data?.session}catch(e){}
 return{ok,still}}
async function signOut(clear){const uid=me;if(!uid)return;
 D.querySelectorAll('#aOut,#aOutClear').forEach(b=>{b.disabled=true});
 flushAll();await cloudChain.catch(()=>{});
 if(clear&&navigator.onLine)await syncCloud().catch(()=>{});
 const mine=Object.entries(idx()).filter(([id,v])=>v.owner===uid).map(([id,v])=>({id,v}));
 const safe=mine.filter(({id,v})=>cloudIdx[id]&&cloudIdx[id].updated>=v.updated).map(x=>x.id);
 const unsafe=mine.map(x=>x.id).filter(id=>!safe.includes(id));
 const openWasMine=idx()[plot.id]?.owner===uid;
 const{ok,still}=await endSession();
 await onSession(null);closeDlg();
 if(clear){safe.forEach(forgetLocal);if(openWasMine){openPlot(seed());freshSeedId=plot.id}}
 else{const ix=idx();mine.forEach(({id})=>{if(ix[id])ix[id].kept=true});LS.set('lp.index',JSON.stringify(ix))}
 const note=ok?'':" The sign-in server couldn't be reached, but this computer is signed out.";
 let text,btn=null,fn=null;
 if(!clear)text='Signed out. Your plots are still on this computer.'+note;
 else if(unsafe.length){const n=unsafe.length;
  text=`Signed out. ${n} of your plots ${n===1?"isn't":"aren't"} in your account yet, so ${n===1?'it is':'they are'} still on this computer, hidden until you sign in again.`+note;
  btn='Remove anyway';fn=()=>{unsafe.forEach(forgetLocal);toast(`Removed. ${n===1?'That plot is':'Those plots are'} gone for good.`)}}
 else text='Signed out. Your plots were removed from this computer and are safe in your account.'+note;
 if(still){sessionStorage.setItem('lp.signedOutNote',text);location.reload();return} /* last resort: a fresh page has no session in memory */
 toast(text,btn,fn,btn?20000:5000)}
$('#bAcct').onclick=acctDlg;
let hintFolder=false;
async function enableFolder(){if(!desk?.fs)return;
 try{const r=await desk.permissions.request(['full-access']);if(r['full-access']!=='granted'){folder.st='err';folder.msg='Access to files was not allowed.';setStatus();return}
  folder.on=true;LS.set('lp.folderOn','1');await saveFolder();toast(`Autosaving to ${folder.dir}`)}
 catch(e){folder.st='err';folder.msg=String(e?.message||e);setStatus()}}
function drawIcon(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 g.fillStyle='#1240e0';g.beginPath();g.roundRect(16,16,224,224,48);g.fill();
 g.fillStyle='rgba(255,204,0,.9)';g.beginPath();g.moveTo(110,120);g.lineTo(146,120);g.lineTo(196,222);g.lineTo(60,222);g.closePath();g.fill();
 g.fillStyle='#fff';g.fillRect(96,44,64,52);g.beginPath();g.moveTo(104,96);g.lineTo(152,96);g.lineTo(146,128);g.lineTo(110,128);g.closePath();g.fill();
 g.strokeStyle='#fff';g.lineWidth=10;g.beginPath();g.moveTo(60,40);g.lineTo(196,40);g.stroke();return c.toDataURL('image/png')}

/* ---------- files out ---------- */
async function saveFile(name,data){
 const blob=data instanceof Blob?data:new Blob([data],{type:name.endsWith('.csv')?'text/csv':name.endsWith('.svg')?'image/svg+xml':'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Downloaded '+name);return true}
function exportSVG(){const b=bounds(),m=1,w=b.x1-b.x0+2*m,h=b.y1-b.y0+2*m;
 const css=[...document.styleSheets].flatMap(s=>{try{return[...s.cssRules]}catch{return[]}}).map(r=>r.cssText).filter(t=>/^\.(g1|g5|stg|pipe|hit|pn|pd|fx|ch|tc|tu|ts|ar|tb|marq|ghost|hs|sh)/.test(t)).join('\n');
 const vars=':root{--paper:#fff;--ink:#0b0d14;--mute:#5a6072;--acc2:#1240e0;--grid:#eef1fa;--grid2:#dfe4f3;--seat:#b9c1d9}';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x0-m} ${-b.y1-m} ${w} ${h}" width="${Math.round(w*40)}" height="${Math.round(h*40)}"><style>${vars}\n${css.replace(/var\(--(\w+)\)/g,(x,n)=>({paper:'#fff',ink:'#0b0d14',mute:'#5a6072',acc2:'#1240e0',grid:'#eef1fa',grid2:'#dfe4f3',seat:'#b9c1d9'})[n]||x)}</style><rect x="${b.x0-m}" y="${-b.y1-m}" width="${w}" height="${h}" fill="#fff"/>${plotMarkup(true)}</svg>`}
function exportPNG(){return new Promise(res=>{const svg=exportSVG(),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),img=new Image();
 img.onload=()=>{const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0);URL.revokeObjectURL(url);c.toBlob(b=>res(b),'image/png')};
 img.onerror=()=>{URL.revokeObjectURL(url);res(null)};img.src=url})}
async function printPlot(){const v={...view};showTab('plot');fit();await new Promise(r=>requestAnimationFrame(r));try{window.print()}catch(e){toast(e.message)}view=v;renderPlot()}

/* ---------- dialogs ---------- */
const M=$('#modal'),D=$('#dlg');
function openDlg(v,html){D.dataset.v=v;D.innerHTML=`<button class="x" data-close aria-label="Close">✕</button>`+html;M.hidden=false;D.querySelector('button:not(.x),input')?.focus()}
function closeDlg(){M.hidden=true;D.dataset.v=''}
M.addEventListener('click',e=>{if(e.target===M||e.target.closest('[data-close]'))closeDlg()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!M.hidden)closeDlg()});

function saveDlg(){const sv=(on,err,t,p)=>`<div class="sv"><span class="s ${err?'err':on?'on':''}"></span><div><b>${t}</b><p>${p}</p></div>`;
 const hist=(()=>{try{return JSON.parse(LS.get('lp.hist.'+plot.id)||'[]')}catch{return[]}})();
 openDlg('save',`<h2>Autosave</h2><p class="note">Every change is saved as you make it. Reloading or closing the page won't lose your work.</p>
 ${sv(local.ok!==false,local.ok===false,'This device',local.ok===false?'This browser blocked local storage. Rely on your account or the Mac app.':`Saved instantly to this browser. Last: ${tm(local.at)||'just now'}.`)}<span></span></div>
 ${sv(cloud.st==='ok'&&me,cloud.st==='err','Your account',!sb?'Sign-in is not set up on this copy of the site.':!me?'Sign in to save to your account and open your latest plot on any computer.':cloud.st==='err'?esc(cloud.msg):`Signed in as ${esc(meEmail)}. Saved to your account a few seconds after each change. Last: ${tm(cloud.at)||'…'}.`)}${sb&&!me?'<button class="pri" id="sSignIn">Sign in</button>':'<span></span>'}</div>
 <hr><h3>Earlier versions of this plot</h3><p class="note">A snapshot is kept every 5 minutes while you work (last 30).</p>
 <div class="list">${hist.slice().reverse().map((h,i)=>`<div class="item"><b>${new Date(h.at).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit',month:'short',day:'numeric'})}</b><small>${esc(h.n)} lights</small><button data-restore="${hist.length-1-i}">Restore</button></div>`).join('')||'<p class="note">None yet.</p>'}</div>`);
 $('#fOn')&&($('#fOn').onclick=enableFolder);$('#sSignIn')&&($('#sSignIn').onclick=acctDlg);
 $('#fShow')&&($('#fShow').onclick=()=>desk.shell.showItemInFolder(`${folder.dir}/${safe()}.lightplot.json`).catch(e=>toast(e.message)));
 $('#fOff')&&($('#fOff').onclick=()=>{folder.on=false;folder.st='off';LS.set('lp.folderOn','0');setStatus();saveDlg()});
 $('#fSet')&&($('#fSet').onclick=()=>{const v=$('#fDir').value.trim();if(!v)return;folder.dir=v;LS.set('lp.folderDir',v);saveFolder();saveDlg()});
 D.querySelectorAll('[data-restore]').forEach(b=>b.onclick=()=>{const h=hist[+b.dataset.restore];commit();const keep=plot.id;plot=fix(JSON.parse(h.j));plot.id=keep;plot.updated=Date.now();afterLoad();queueSave();closeDlg();toast('Restored. Undo puts it back.','Undo',undo)})}
$('#status').onclick=saveDlg;

async function plotsDlg(){
 const ix=idx(),all={};
 Object.entries(ix).filter(([id,v])=>me?(!v.owner||v.owner===me):(!v.owner||v.kept)).forEach(([id,v])=>all[id]={...v,where:'device'});
 if(me)Object.entries(cloudIdx).forEach(([id,v])=>all[id]={...(all[id]||{}),...(!all[id]||v.updated>all[id].updated?v:{}),where:all[id]?'both':'cloud'});
 let files=[];if(folder.on&&desk?.fs){try{files=(await desk.fs.readdir(folder.dir)).filter(f=>f.isFile&&f.name.endsWith('.lightplot.json')).map(f=>f.name)}catch{}}
 const list=Object.entries(all).sort((a,b)=>b[1].updated-a[1].updated);
 openDlg('plots',`<h2>Plots</h2><div class="row" style="margin:8px 0"><button class="pri" id="pNew">New blank plot</button><button id="pDup">Duplicate this plot</button><button id="pImp">Open a file…</button></div>
 <div class="list">${list.map(([id,v])=>`<div class="item ${id===plot.id?'cur':''}"><b>${esc(v.name||'Untitled plot')}</b><small>${esc(v.n??'')} lights · ${new Date(v.updated).toLocaleDateString()} · ${v.where==='cloud'?'account':v.where==='both'?'device + account':'device'}</small>${id===plot.id?'<small>open now</small>':`<button data-open="${esc(id)}">Open</button><button class="danger" data-del="${esc(id)}">Delete</button>`}</div>`).join('')}</div>
 ${files.length?`<h3>In your folder</h3><div class="list">${files.map(n=>`<div class="item"><b>${esc(n.replace('.lightplot.json',''))}</b><button data-file="${esc(n)}">Open</button></div>`).join('')}</div>`:''}
 <p class="note">Need a fresh copy of the school's draft? <button id="pSeed">Add the starter plot</button></p>`);
 $('#pNew').onclick=()=>{newPlot();closeDlg()};
 $('#pDup').onclick=()=>{flushAll();const p=clone(plot);p.id=uid();p.meta.show+=' (copy)';p.updated=Date.now();openPlot(p);closeDlg();toast('Made a copy')};
 $('#pImp').onclick=()=>$('#fileIn').click();
 $('#pSeed').onclick=()=>{flushAll();openPlot(seed());closeDlg()};
 D.querySelectorAll('[data-open]').forEach(b=>b.onclick=async()=>{flushAll();const id=b.dataset.open;let p=null;
  const lj=LS.get('lp.plot.'+id);if(lj)try{p=JSON.parse(lj)}catch{}
  if(sb&&me&&cloudIdx[id]&&(!p||cloudIdx[id].updated>p.updated)){b.textContent='Loading…';const c=await fetchPlot(id);if(c)p=c;else toast('Could not load it from your account')}
  if(p){openPlot(fix(p));closeDlg()}});
 D.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Delete for good?';return}
  const id=b.dataset.del;LS.del('lp.plot.'+id);LS.del('lp.hist.'+id);const ix=idx();delete ix[id];LS.set('lp.index',JSON.stringify(ix));
  if(sb&&me&&cloudIdx[id]){const{error}=await sb.from('plots').delete().eq('id',id);if(error)toast('Could not delete the account copy');else delete cloudIdx[id]}plotsDlg()});
 D.querySelectorAll('[data-file]').forEach(b=>b.onclick=async()=>{try{const j=await desk.fs.readFile(`${folder.dir}/${b.dataset.file}`,'utf8');flushAll();openPlot(fix(JSON.parse(j)));closeDlg()}catch(e){toast('Could not open: '+e.message)}})}
$('#bPlots').onclick=plotsDlg;
$('#fileIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>LIM.fileBytes){toast('That file is too big to be a light plot');return}
 try{const p=JSON.parse(await f.text());if(!Array.isArray(p.fixtures))throw 0;flushAll();if(idx()[p.id]||cloudIdx[p.id]){p.id=uid()}openPlot(fix(p));closeDlg();toast('Opened '+f.name)}catch{toast("That file isn't a light plot")}};

function exportDlg(){openDlg('export',`<h2>Export</h2><p class="note">Your work already saves itself. Use these to share or print.</p>
 <div class="list">
 <div class="item"><b>Plot image (PNG)</b><small>White paper, for printing or sending</small><button data-x="png">Save PNG</button></div>
 <div class="item"><b>Plot drawing (SVG)</b><small>Sharp at any size; opens in Illustrator or a browser to print to PDF</small><button data-x="svg">Save SVG</button></div>
 <div class="item"><b>Channel hookup (CSV)</b><small>Opens in Excel, Numbers, Google Sheets, Lightwright</small><button data-x="csv">Save CSV</button></div>
 <div class="item"><b>Plot file (.lightplot.json)</b><small>A full backup you can reopen with Plots › Open a file</small><button data-x="json">Save file</button></div>
 <div class="item"><b>Print</b><small>Print the plot, or choose Save as PDF</small><button data-x="print">Print…</button></div></div>`);
 D.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{const x=b.dataset.x;
  if(x==='png'){b.textContent='Drawing…';const blob=await exportPNG();b.textContent='Save PNG';if(blob)saveFile(safe()+' plot.png',blob);else toast('Could not draw the image')}
  if(x==='svg')saveFile(safe()+' plot.svg',exportSVG());
  if(x==='csv')saveFile(safe()+' hookup.csv',hookCSV());
  if(x==='json')saveFile(safe()+'.lightplot.json',JSON.stringify(plot,null,1));
  if(x==='print'){closeDlg();printPlot()}})}
$('#bExport').onclick=exportDlg;
$('#bUndo').onclick=undo;$('#bRedo').onclick=redo;

/* ---------- toast ---------- */
let toastT;
function toast(t,btn,fn,ms=4000){$('#toastTxt').textContent=t;const b=$('#toastBtn');b.hidden=!btn;if(btn){b.textContent=btn;b.onclick=()=>{$('#toast').hidden=true;fn()}}$('#toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').hidden=true,ms)}

/* ---------- open / boot ---------- */
function afterLoad(){cleanSel();$('#showName').value=plot.meta.show||'';renderPal();renderInsp();renderInfo();if(tab==='hook')renderHook();requestAnimationFrame(fit);updUR();setStatus()}
function openPlot(p){plot=p;undoS=[];redoS=[];sel={k:null,ids:new Set()};setStamp(null);afterLoad();queueSave()}
function newPlot(){flushAll();const p=blank();p.positions.push({id:uid(),name:'1st Electric',y:4,x1:-18,x2:18},{id:uid(),name:'FOH 1',y:-10,x1:-18,x2:18});openPlot(p);toast('New plot started. Your other plots are under Plots.')}
let readyRes;const whenReady=new Promise(r=>readyRes=r);
function start(d){
 let p=null;
 if(d?.plot)p=d.plot;
 if(!p){const last=LS.get('lp.last');if(last){try{p=JSON.parse(LS.get('lp.plot.'+last))}catch{}}}
 if(!p){const ix=Object.entries(idx()).filter(([id,v])=>!v.owner||v.kept).sort((a,b)=>b[1].updated-a[1].updated)[0];if(ix)try{p=JSON.parse(LS.get('lp.plot.'+ix[0]))}catch{}}
 {const n=sessionStorage.getItem('lp.signedOutNote');if(n){sessionStorage.removeItem('lp.signedOutNote');setTimeout(()=>toast(n),300)}}
 const fresh=!p;plot=fix(p||seed());if(fresh)freshSeedId=plot.id;
 if(d?.view)view=d.view;
 afterLoad();if(d?.view)requestAnimationFrame(renderPlot);
 saveLocal();readyRes();
 if(fresh)toast(sb?'This is a sample plot. Sign in to open your saved plots.':'This is a sample plot. Your work saves on this computer as you go.',sb?'Sign in':null,acctDlg,9000);
 window.claude?.hot?.snapshot?.(()=>({plot,view}))}
const hot=window.claude?.hot;
hot?.ready?hot.ready(start):start(hot?.data??{});
}
