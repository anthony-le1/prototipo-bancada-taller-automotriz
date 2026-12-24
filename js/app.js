(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var IVA=0.15;

/* ───────── datos ficticios ───────── */
var ETAPAS=['Recepción','Diagnóstico','Reparación','Control','Entrega'];
var TEC=['J. Quishpe','M. Toapanta','D. Cevallos','A. Pilataxi'];

var OTS=[
 {id:'OT-2284',pl:'PBX-1042',v:'Chevrolet Sail 2019',s:'Mantenimiento 40.000 km',e:4,t:'J. Quishpe',h:3.5,urg:0,cli:'María Jaramillo'},
 {id:'OT-2288',pl:'GSA-7781',v:'Kia Rio 2021',     s:'Frenos delanteros',       e:2,t:'M. Toapanta',h:2,  urg:0,cli:'Luis Cedeño'},
 {id:'OT-2291',pl:'TBC-4410',v:'Hyundai Tucson 2017',s:'Distribución y bomba',  e:2,t:'D. Cevallos',h:8,  urg:1,cli:'Jorge Chiriboga'},
 {id:'OT-2293',pl:'PCO-9902',v:'Mazda 3 2020',     s:'Diagnóstico electrónico', e:1,t:'A. Pilataxi',h:1.5,urg:0,cli:'Andrea Pérez'},
 {id:'OT-2295',pl:'IBA-3321',v:'Toyota Hilux 2016',s:'Suspensión completa',     e:0,t:'—',          h:6,  urg:1,cli:'Verónica Loor'},
 {id:'OT-2296',pl:'ABC-1188',v:'Nissan Versa 2022',s:'Alineación y balanceo',   e:3,t:'J. Quishpe', h:1,  urg:0,cli:'Diego Salazar'},
 {id:'OT-2297',pl:'XBA-5567',v:'Chevrolet D-Max 2018',s:'Aire acondicionado',   e:0,t:'—',          h:2.5,urg:0,cli:'Pablo Andrade'}
];

var BAHIAS=[
 {b:'Bahía 1',ot:'OT-2288',v:'Kia Rio 2021',e:2,t:'M. Toapanta'},
 {b:'Bahía 2',ot:'OT-2291',v:'Hyundai Tucson 2017',e:2,t:'D. Cevallos'},
 {b:'Bahía 3',ot:'OT-2296',v:'Nissan Versa 2022',e:3,t:'J. Quishpe'},
 {b:'Bahía 4',ot:'—',v:'libre',e:-1,t:'—'}
];

var REP=[
 {n:'Pastillas de freno delanteras',c:'FR-2201',l:'LT-7781',s:4, m:24,p:38,  u:'juegos'},
 {n:'Filtro de aceite',            c:'FL-1102',l:'LT-2291',s:36,m:48,p:7.5, u:'unidades'},
 {n:'Aceite sintético 5W-30',      c:'AC-5530',l:'LT-3344',s:62,m:80,p:9.2, u:'litros'},
 {n:'Amortiguador trasero',        c:'SU-8810',l:'LT-5512',s:2, m:12,p:86,  u:'unidades'},
 {n:'Kit de distribución',         c:'DT-4402',l:'LT-9031',s:5, m:10,p:168, u:'kits'},
 {n:'Refrigerante R-134a',         c:'AA-1341',l:'LT-6620',s:11,m:20,p:22,  u:'cilindros'}
];

var MANO=[
 {n:'Mano de obra · diagnóstico',p:18},
 {n:'Mano de obra · mecánica general',p:22},
 {n:'Mano de obra · especializada',p:30}
];

/* 12 puntos de inspección sobre la vista superior */
var ZONAS=[
 {k:'cap', n:'Capó y motor',        x:160,y:150,lb:'1'},
 {k:'par', n:'Parabrisas',          x:160,y:168,lb:'2'},
 {k:'tec', n:'Techo',               x:160,y:240,lb:'3'},
 {k:'pui', n:'Puertas izquierdas',  x:104,y:246,lb:'4'},
 {k:'pud', n:'Puertas derechas',    x:216,y:246,lb:'5'},
 {k:'mal', n:'Maletero',            x:160,y:356,lb:'6'},
 {k:'lfi', n:'Llanta delantera izq.',x:52, y:178,lb:'7'},
 {k:'lfd', n:'Llanta delantera der.',x:268,y:178,lb:'8'},
 {k:'lri', n:'Llanta trasera izq.',  x:52, y:338,lb:'9'},
 {k:'lrd', n:'Llanta trasera der.',  x:268,y:338,lb:'10'},
 {k:'lud', n:'Luces delanteras',     x:160,y:62, lb:'11'},
 {k:'lut', n:'Luces traseras',       x:160,y:424,lb:'12'}
];
var CICLO=['na','ok','obs','falla'];
var GL={na:'·',ok:'✓',obs:'●',falla:'✕'};
var NB={na:'Sin revisar',ok:'Conforme',obs:'Observación',falla:'Falla'};
/* costo estimado de atender cada hallazgo */
var COSTO={obs:28,falla:76};

var SINT=[
 {k:'s1',n:'Chirrido al frenar',       d:'Posible desgaste de pastillas o disco rayado',min:48, max:135},
 {k:'s2',n:'Vibración sobre 80 km/h',  d:'Balanceo, rodamiento o neumático deformado',  min:25, max:180},
 {k:'s3',n:'Testigo de motor encendido',d:'Lectura OBD obligatoria antes de cotizar',   min:18, max:320},
 {k:'s4',n:'Humo azul al acelerar',    d:'Consumo de aceite, sellos o anillos',         min:120,max:860},
 {k:'s5',n:'El auto se va a un lado',  d:'Alineación, suspensión o presión desigual',    min:22, max:210},
 {k:'s6',n:'Aire acondicionado tibio', d:'Carga de refrigerante o fuga en el sistema',   min:35, max:260}
];

var VEHS=[
 {id:'PBX-1042',n:'Chevrolet Sail 2019 · PBX-1042',cli:'María Jaramillo',km:'82.400 km'},
 {id:'TBC-4410',n:'Hyundai Tucson 2017 · TBC-4410',cli:'Jorge Chiriboga',km:'146.900 km'},
 {id:'IBA-3321',n:'Toyota Hilux 2016 · IBA-3321',  cli:'Verónica Loor', km:'201.300 km'}
];

var S={veh:'PBX-1042', insp:{}, items:[], sint:{}};
VEHS.forEach(function(v){S.insp[v.id]={};});
S.insp['TBC-4410']={cap:'falla',par:'ok',lfi:'obs',lri:'obs',tec:'ok'};

/* ───────── utilidades ───────── */
function money(n){return '$'+(Math.round(n*100)/100).toLocaleString('es-EC',{minimumFractionDigits:2,maximumFractionDigits:2});}
function m0(n){return '$'+Math.round(n).toLocaleString('es-EC');}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ini(n){return n.split(' ').map(function(w){return w[0];}).slice(0,2).join('');}
function note(m){
  var e=document.createElement('div');e.className='note';e.textContent=m;$('#notes').appendChild(e);
  setTimeout(function(){e.style.transition='opacity .4s';e.style.opacity='0';setTimeout(function(){e.remove();},420);},3400);
}
function ot(id){for(var i=0;i<OTS.length;i++)if(OTS[i].id===id)return OTS[i];return null;}
function veh(id){for(var i=0;i<VEHS.length;i++)if(VEHS[i].id===id)return VEHS[i];return VEHS[0];}
function zona(k){for(var i=0;i<ZONAS.length;i++)if(ZONAS[i].k===k)return ZONAS[i];return null;}

/* ───────── nav ───────── */
window.addEventListener('scroll',function(){ $('#nav').classList.toggle('stuck', window.scrollY>24 || $('#v-app').classList.contains('active')); },{passive:true});
function view(v){
  var site=v==='site';
  $('#v-site').classList.toggle('active',site);
  $('#v-app').classList.toggle('active',!site);
  $('#t-site').setAttribute('aria-selected',site?'true':'false');
  $('#t-app').setAttribute('aria-selected',site?'false':'true');
  $('#navl').style.display=site?'':'none';
  $('#nav').classList.toggle('stuck',!site);
  window.scrollTo(0,0);
}
$('#t-site').addEventListener('click',function(){view('site');});
$('#t-app').addEventListener('click',function(){view('app');});
function mod(m){
  $$('.mod').forEach(function(x){x.classList.toggle('active',x.id==='m-'+m);});
  $$('.mi').forEach(function(b){ if(b.getAttribute('data-m')===m) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
}
$$('.mi').forEach(function(b){b.addEventListener('click',function(){mod(b.getAttribute('data-m'));});});
$$('[data-goto]').forEach(function(b){b.addEventListener('click',function(){mod(b.getAttribute('data-goto'));});});
$$('[data-go]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();view('app');mod(b.getAttribute('data-go'));});});
$$('[data-note]').forEach(function(b){b.addEventListener('click',function(){note(b.getAttribute('data-note'));});});

if('IntersectionObserver' in window && !RM){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
  $$('.rv').forEach(function(el){io.observe(el);});
}else{$$('.rv').forEach(function(el){el.classList.add('in');});}

/* ───────── axonometría ───────── */
(function(){
  var box=$('#axo'), sc=$('#axoScene'); if(!box||!sc) return;
  var rx=60,rz=-36,drag=false,px=0,py=0;
  function apply(){sc.style.transform='rotateX('+rx+'deg) rotateZ('+rz+'deg)';}
  box.addEventListener('pointerdown',function(e){drag=true;px=e.clientX;py=e.clientY;box.setPointerCapture(e.pointerId);});
  box.addEventListener('pointermove',function(e){
    if(!drag)return;
    rz+=(e.clientX-px)*.4; rx+=(py-e.clientY)*.25;
    rx=Math.max(42,Math.min(78,rx)); rz=Math.max(-68,Math.min(-6,rz));
    px=e.clientX;py=e.clientY;apply();
  });
  ['pointerup','pointercancel','pointerleave'].forEach(function(t){box.addEventListener(t,function(){drag=false;});});
  box.addEventListener('keydown',function(e){
    var k=e.key;
    if(k==='ArrowLeft')rz=Math.max(-68,rz-6); else if(k==='ArrowRight')rz=Math.min(-6,rz+6);
    else if(k==='ArrowUp')rx=Math.min(78,rx+4); else if(k==='ArrowDown')rx=Math.max(42,rx-4); else return;
    e.preventDefault();apply();
  });
})();

/* ───────── diagnóstico en línea (sitio) ───────── */
function syms(){
  $('#syms').innerHTML=SINT.map(function(s){
    return '<button class="chk" data-k="'+s.k+'" aria-pressed="'+(S.sint[s.k]?'true':'false')+'">'+
      '<span class="bx"></span><span><span class="t">'+s.n+'</span><span class="d">'+s.d+'</span></span></button>';
  }).join('');
  $$('#syms .chk').forEach(function(b){
    b.addEventListener('click',function(){
      var k=b.getAttribute('data-k');
      if(S.sint[k])delete S.sint[k]; else S.sint[k]=1;
      syms();
    });
  });
  var sel=SINT.filter(function(s){return S.sint[s.k];});
  $('#symCount').textContent=sel.length+(sel.length===1?' marcado':' marcados');
  var h='';
  if(!sel.length){
    h='<p class="small soft">Marque uno o más síntomas para ver las causas probables y el rango de referencia.</p>';
  }else{
    var mn=0,mx=0; sel.forEach(function(s){mn+=s.min;mx+=s.max;});
    h+='<p class="eyebrow">Rango de referencia</p>'+
       '<div class="row between" style="align-items:baseline;margin-top:10px">'+
       '<span style="font-family:var(--serif);font-size:clamp(1.75rem,3vw,2.5rem);letter-spacing:-.02em">'+m0(mn)+' – '+m0(mx)+'</span>'+
       '<span class="xs soft">incluye IVA 15%</span></div>'+
       '<ul style="margin:22px 0 0;padding:0;list-style:none">'+
       sel.map(function(s){
         return '<li style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);font-size:.875rem">'+
           '<span class="soft" style="width:18px">·</span><span>'+esc(s.d)+'</span>'+
           '<span class="mono soft" style="margin-left:auto;white-space:nowrap">'+m0(s.min)+' – '+m0(s.max)+'</span></li>';
       }).join('')+'</ul>'+
       '<button class="btn btn-1 btn-s" style="margin-top:24px" id="bAsk">Pedir cita con este diagnóstico</button>';
  }
  $('#out').innerHTML=h;
  var a=$('#bAsk'); if(a) a.addEventListener('click',function(){note('Solicitud enviada: el taller confirma la bahía por WhatsApp');});
}

/* ───────── drawer ───────── */
function open(t,b,f){
  $('#dwT').textContent=t;$('#dwB').innerHTML=b;$('#dwF').innerHTML=f||'';
  $('#dw').classList.add('on');$('#scrim').classList.add('on');
  $$('#dwF [data-act]').forEach(function(btn){btn.addEventListener('click',function(){close();note(btn.getAttribute('data-act'));});});
  $$('#dwF [data-adv]').forEach(function(btn){btn.addEventListener('click',function(){
    var o=ot(btn.getAttribute('data-adv'));
    if(o && o.e<ETAPAS.length-1){o.e++;kanban();dash();close();note(o.id+' avanzó a '+ETAPAS[o.e]);}
    else {close();note(o.id+' ya está en la última etapa');}
  });});
}
function close(){$('#dw').classList.remove('on');$('#scrim').classList.remove('on');}
$('#dwX').addEventListener('click',close);$('#scrim').addEventListener('click',close);
document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});

function showOt(id){
  var o=ot(id); if(!o)return;
  open(o.id,
   '<div class="row" style="gap:14px;margin-bottom:24px"><span class="ini" style="width:44px;height:44px">'+ini(o.cli)+'</span>'+
   '<div><h4>'+esc(o.v)+'</h4><div class="xs soft" style="margin-top:2px">'+o.pl+' · '+esc(o.cli)+'</div></div></div>'+
   '<div class="dl"><dt>Servicio</dt><dd>'+esc(o.s)+'</dd></div>'+
   '<div class="dl"><dt>Etapa</dt><dd>'+ETAPAS[o.e]+' ('+(o.e+1)+' de '+ETAPAS.length+')</dd></div>'+
   '<div class="dl"><dt>Técnico</dt><dd>'+o.t+'</dd></div>'+
   '<div class="dl"><dt>Horas estimadas</dt><dd>'+o.h+' h</dd></div>'+
   '<div class="dl"><dt>Prioridad</dt><dd>'+(o.urg?'Alta':'Normal')+'</dd></div>'+
   '<div class="dl" style="border-bottom:0"><dt>Mano de obra</dt><dd>'+money(o.h*22)+' a tarifa general</dd></div>'+
   '<p class="xs soft" style="margin-top:20px">Al avanzar de etapa se notifica al cliente y se registra la hora y el responsable del cambio.</p>',
   '<button class="btn btn-2 btn-s" data-act="Expediente impreso">Imprimir acta</button>'+
   '<button class="btn btn-1 btn-s" data-adv="'+o.id+'">Avanzar etapa</button>');
}

function newOt(){
  var o=function(a){return a.map(function(x){return '<option>'+x+'</option>';}).join('');};
  open('Nueva orden de trabajo',
   '<div class="fld" style="margin-bottom:20px"><label>Placa</label><input class="srch" style="width:100%" placeholder="ABC-1234"></div>'+
   '<div class="fld" style="margin-bottom:20px"><label>Vehículo</label><input class="srch" style="width:100%" placeholder="Marca, modelo y año"></div>'+
   '<div class="fld" style="margin-bottom:20px"><label>Cliente</label><input class="srch" style="width:100%" placeholder="Nombre y teléfono"></div>'+
   '<div class="fld" style="margin-bottom:20px"><label>Servicio</label><select class="sel" style="width:100%">'+o(['Mantenimiento preventivo','Diagnóstico electrónico','Frenos y suspensión','Motor y distribución','Alineación y balanceo','Aire acondicionado'])+'</select></div>'+
   '<div class="fld" style="margin-bottom:20px"><label>Técnico asignado</label><select class="sel" style="width:100%">'+o(TEC)+'</select></div>'+
   '<p class="xs soft">La orden entra en Recepción y exige el acta de inspección antes de pasar a Diagnóstico.</p>',
   '<button class="btn btn-2 btn-s" data-act="Orden descartada">Cancelar</button>'+
   '<button class="btn btn-1 btn-s" data-act="Orden creada en etapa Recepción">Crear orden</button>');
}
$('#bNewOt').addEventListener('click',newOt);
$('#bNewOt2').addEventListener('click',newOt);

/* ───────── resumen ───────── */
function dash(){
  var abiertas=OTS.filter(function(o){return o.e<ETAPAS.length-1;}).length;
  $('#kOt').textContent=abiertas; $('#cOt').textContent=OTS.length; $('#cRep').textContent=REP.length;
  var ocup=BAHIAS.filter(function(b){return b.e>=0;}).length;
  var pc=Math.round(ocup/BAHIAS.length*100);
  $('#kBay').textContent=pc+'%'; $('#kBayBar').style.width=pc+'%';
  $('#tbBay').innerHTML=BAHIAS.map(function(b){
    return '<tr'+(b.e>=0?' class="cl" data-o="'+b.ot+'"':'')+'><td>'+b.b+'</td>'+
      '<td>'+esc(b.v)+'</td><td class="mono">'+b.ot+'</td>'+
      '<td>'+(b.e>=0?'<span class="tag '+(b.e>=3?'sq':'on')+'">'+ETAPAS[b.e]+'</span>':'<span class="tag ring">Libre</span>')+'</td>'+
      '<td class="soft">'+b.t+'</td></tr>';
  }).join('');
  $$('#tbBay tr.cl').forEach(function(tr){tr.addEventListener('click',function(){showOt(tr.getAttribute('data-o'));});});
}

/* ───────── kanban ───────── */
function kanban(f){
  f=(f||'').toLowerCase();
  var list=OTS.filter(function(o){return !f||o.pl.toLowerCase().indexOf(f)>-1||o.id.toLowerCase().indexOf(f)>-1;});
  $('#kb').innerHTML=ETAPAS.map(function(e,i){
    var items=list.filter(function(o){return o.e===i;});
    return '<div class="col"><h3>'+e+'<span>'+items.length+'</span></h3><div class="list">'+
      (items.length?items.map(function(o){
        return '<button class="ot '+(o.urg?'urg':'')+'" data-o="'+o.id+'">'+
          '<span class="p">'+o.id+' · '+o.pl+'</span>'+
          '<span class="v">'+esc(o.s)+'</span>'+
          '<span class="m">'+esc(o.v)+'</span>'+
          '<span class="f"><span class="tag '+(o.urg?'on':'ring')+'">'+(o.urg?'Alta':'Normal')+'</span>'+
          '<span class="xs soft" style="margin-left:auto">'+o.h+' h</span></span></button>';
      }).join(''):'<p class="xs soft" style="padding:8px 4px">Sin órdenes</p>')+
      '</div></div>';
  }).join('');
  $$('#kb .ot').forEach(function(b){b.addEventListener('click',function(){showOt(b.getAttribute('data-o'));});});
}
$('#qOt').addEventListener('input',function(e){kanban(e.target.value);});

/* ───────── inspección ───────── */
function hots(){
  var cur=S.insp[S.veh]||{};
  $('#hots').innerHTML=ZONAS.map(function(z){
    var st=cur[z.k]||'na';
    return '<g class="hot" data-k="'+z.k+'" data-s="'+st+'" role="button" tabindex="0" '+
      'aria-label="'+z.n+': '+NB[st]+'">'+
      '<circle cx="'+z.x+'" cy="'+z.y+'" r="13"/>'+
      '<text x="'+z.x+'" y="'+z.y+'">'+(st==='na'?z.lb:GL[st])+'</text></g>';
  }).join('');
  $$('#hots .hot').forEach(function(g){
    function next(){
      var k=g.getAttribute('data-k');
      if(!S.insp[S.veh])S.insp[S.veh]={};
      var cu=S.insp[S.veh][k]||'na';
      var i=(CICLO.indexOf(cu)+1)%CICLO.length;
      if(CICLO[i]==='na')delete S.insp[S.veh][k]; else S.insp[S.veh][k]=CICLO[i];
      hots(); finds();
    }
    g.addEventListener('click',next);
    g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();next();}});
  });
}
function finds(){
  var cur=S.insp[S.veh]||{};
  var ok=0,obs=0,fal=0,rows=[];
  ZONAS.forEach(function(z){
    var st=cur[z.k]||'na';
    if(st==='ok')ok++; else if(st==='obs'){obs++;rows.push({z:z,st:st});} else if(st==='falla'){fal++;rows.push({z:z,st:st});}
  });
  $('#nOk').textContent=ok; $('#nObs').textContent=obs; $('#nFal').textContent=fal;
  $('#nNa').textContent=ZONAS.length-ok-obs-fal;
  $('#finds').innerHTML=rows.length?rows.map(function(r){
    return '<li><span class="g" style="'+(r.st==='falla'?'color:var(--accent)':'')+'">'+GL[r.st]+'</span>'+
      '<span>'+esc(r.z.n)+'<br><span class="xs soft">'+NB[r.st]+'</span></span>'+
      '<span class="mono soft" style="margin-left:auto">'+money(COSTO[r.st])+'</span></li>';
  }).join(''):'<li style="border-bottom:0"><span class="small soft">Sin hallazgos. Haga clic sobre una zona del vehículo para registrar su estado.</span></li>';
  var v=veh(S.veh);
  $('#vehName').textContent=v.n;
}
$('#selVeh').innerHTML=VEHS.map(function(v){return '<option value="'+v.id+'">'+v.n+'</option>';}).join('');
$('#selVeh').addEventListener('change',function(e){S.veh=e.target.value;hots();finds();});
$('#bClearInsp').addEventListener('click',function(){S.insp[S.veh]={};hots();finds();note('Acta reiniciada');});
$('#bSignInsp').addEventListener('click',function(){
  var cur=S.insp[S.veh]||{};
  if(!Object.keys(cur).length){note('Registre al menos una zona antes de firmar el acta');return;}
  note('Acta firmada por el cliente y adjunta a la orden');
});
$('#b3d').addEventListener('click',function(){note('Vista 3D: el contenedor data-3d-slot está listo para el modelo del vehículo en glTF');});
$('#bToQuote').addEventListener('click',function(){
  var cur=S.insp[S.veh]||{},n=0;
  ZONAS.forEach(function(z){
    var st=cur[z.k];
    if(st==='obs'||st==='falla'){
      S.items.push({n:'Atención · '+z.n,t:'Mano de obra',p:COSTO[st],q:1});
      n++;
    }
  });
  if(!n){note('No hay hallazgos que pasar al cotizador');return;}
  quote(); mod('cot'); note(n+(n===1?' hallazgo':' hallazgos')+' agregados a la cotización');
});

/* ───────── cotizador ───────── */
function fillItems(){
  var o='';
  o+='<optgroup label="Mano de obra">'+MANO.map(function(m,i){return '<option value="L'+i+'">'+m.n+' — '+money(m.p)+'/h</option>';}).join('')+'</optgroup>';
  o+='<optgroup label="Repuestos">'+REP.map(function(r,i){return '<option value="R'+i+'">'+r.n+' — '+money(r.p)+'</option>';}).join('')+'</optgroup>';
  $('#qItem').innerHTML=o;
}
$('#bAdd').addEventListener('click',function(){
  var v=$('#qItem').value, q=parseInt($('#qQty').value,10)||1;
  if(v.charAt(0)==='L'){var m=MANO[parseInt(v.slice(1),10)];S.items.push({n:m.n,t:'Mano de obra',p:m.p,q:q});}
  else {var r=REP[parseInt(v.slice(1),10)];S.items.push({n:r.n,t:'Repuesto',p:r.p,q:q});}
  quote();
});
function quote(){
  var lab=0,par=0;
  $('#tbQ').innerHTML=S.items.length?S.items.map(function(it,i){
    var sub=it.p*it.q;
    if(it.t==='Mano de obra')lab+=sub; else par+=sub;
    return '<tr><td>'+esc(it.n)+'</td><td><span class="tag '+(it.t==='Repuesto'?'ring':'on')+'">'+it.t+'</span></td>'+
      '<td class="mono">'+money(it.p)+'</td><td class="mono">'+it.q+'</td><td class="mono">'+money(sub)+'</td>'+
      '<td style="text-align:right"><button class="del" data-d="'+i+'">Quitar</button></td></tr>';
  }).join(''):'<tr><td colspan="6"><span class="small soft">Sin ítems. Agregue mano de obra o repuestos, o traiga los hallazgos desde la inspección.</span></td></tr>';
  $$('#tbQ [data-d]').forEach(function(b){b.addEventListener('click',function(){S.items.splice(parseInt(b.getAttribute('data-d'),10),1);quote();});});
  var sub=lab+par, iva=sub*IVA;
  $('#qCount').textContent=S.items.length+(S.items.length===1?' ítem':' ítems');
  $('#sLab').textContent=money(lab); $('#sPar').textContent=money(par);
  $('#sSub').textContent=money(sub); $('#sIva').textContent=money(iva); $('#sTot').textContent=money(sub+iva);
}
$('#bSendQ').addEventListener('click',function(){
  if(!S.items.length){note('Agregue al menos un ítem antes de enviar');return;}
  note('Cotización enviada: el cliente aprueba desde el enlace y queda registrado');
});

/* ───────── repuestos ───────── */
function rep(){
  $('#tbRep').innerHTML=REP.map(function(r){
    var pc=Math.round(r.s/r.m*100), low=pc<45;
    return '<tr><td>'+esc(r.n)+'</td><td class="mono soft">'+r.c+'</td><td class="mono soft">'+r.l+'</td>'+
      '<td class="mono">'+r.s+' '+r.u+'</td>'+
      '<td><span class="lvl '+(low?'low':'')+'"><span class="tr"><i style="width:'+pc+'%"></i></span><span class="xs soft">'+pc+'%</span></span></td>'+
      '<td class="mono">'+money(r.p)+'</td>'+
      '<td><span class="tag '+(pc<20?'on':(low?'ring':'sq'))+'">'+(pc<20?'Reponer':(low?'Bajo':'Óptimo'))+'</span></td></tr>';
  }).join('');
}

/* ───────── configuración ───────── */
function cfg(){
  var t=[['--bg','#0F0C0A'],['--surface','#1C1613'],['--surface-2','#241C18'],['--ink','#F2EBE1'],['--ink-soft','#A89880'],['--line','#322821'],['--line-ui','#6B5B4A'],['--accent','#A8532F'],['--accent-2','#C2663A']];
  $('#tok').innerHTML=t.map(function(x){return '<div><div class="sw" style="background:'+x[1]+'"></div><div class="m">'+x[0]+'<br>'+x[1]+'</div></div>';}).join('');
  var sw=[['Aviso de etapa por WhatsApp',1],['Facturación electrónica (SRI)',1],['Aprobación de cotización en línea',1],['Lectura OBD anexada a la orden',0],['Modelo 3D del vehículo en glTF',0],['Control de garantías por lote',1]];
  $('#sws').innerHTML=sw.map(function(s){
    return '<div class="sw-row"><span>'+s[0]+'</span><span class="tgl" role="switch" tabindex="0" aria-checked="'+(s[1]?'true':'false')+'" aria-label="'+s[0]+'"></span></div>';
  }).join('');
  $$('#sws .tgl').forEach(function(el){
    function t2(){el.setAttribute('aria-checked', el.getAttribute('aria-checked')==='true'?'false':'true');}
    el.addEventListener('click',t2);
    el.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();t2();}});
  });
}

syms();dash();kanban();fillItems();hots();finds();quote();rep();cfg();

/* ───────── recorrido con scroll: la orden de trabajo de principio a fin ───────── */
(function(){
  var acts=document.getElementById('recorrido');
  if(!acts) return;
  var FASES=[['Recepción',0],['Inspección',1.5],['Diagnóstico',3],['Reparación',6],['Entrega',8]];
  var HOTS=[
    {x:470,y:500,l:'1'},{x:540,y:452,l:'2'},{x:640,y:444,l:'3'},{x:726,y:470,l:'4'},
    {x:820,y:504,l:'5'},{x:452,y:556,l:'6'},{x:742,y:556,l:'7'},{x:404,y:512,l:'8'}
  ];
  var PARTS=[
    {dx:-430,dy:-230,n:'Pastillas de freno',c:'FR-2201'},
    {dx:-80, dy:-310,n:'Filtro de aceite', c:'FL-1102'},
    {dx:350, dy:-250,n:'Kit distribución', c:'DT-4402'},
    {dx:470, dy:70,  n:'Amortiguador',     c:'SU-8810'},
    {dx:-480,dy:95,  n:'Aceite 5W-30',     c:'AC-5530'}
  ];

  document.getElementById('scFloor').innerHTML=
    '<path d="M60 648h1080" stroke="#6B5B4A" stroke-width="1.4" opacity=".7"/>'
   +'<g stroke="#4A3B31" opacity=".5"><path d="M120 688h260M420 688h200M660 688h300M1000 688h120"/></g>'
   +'<g stroke="#3E322A" opacity=".55"><path d="M150 648V520h90v128M980 648V540h110v108"/></g>';

  document.getElementById('scCar').innerHTML=
    '<g id="carMove"><g transform="translate(315,-95) scale(1.25)">'
     +'<g stroke="#8A7462" stroke-width="1.4" stroke-linejoin="round">'
      +'<path d="M18 474 L30 428 C46 400 74 384 118 380 L206 374 C244 372 272 380 296 398 L330 424 L408 436'
      +' C428 440 438 450 438 466 L438 480 C438 488 432 492 422 492 L28 492 C21 492 18 486 18 474 Z"/>'
      +'<path d="M104 384 L84 424 L196 424 L196 378 Z" opacity=".75"/>'
      +'<path d="M212 378 L212 424 L318 424 L288 396 Z" opacity=".75"/>'
      +'<path d="M424 440 L436 440" stroke="#A8532F" stroke-width="3"/>'
      +'<path d="M24 468 L34 468" stroke="#C2663A" stroke-width="3"/>'
     +'</g>'
     +'<g stroke="#8A7462" stroke-width="1.4">'
      +'<g class="wh"><circle cx="126" cy="492" r="40"/><circle cx="126" cy="492" r="15" stroke="#A8532F"/>'
      +'<path d="M126 452v25M126 507v25M86 492h25M141 492h25" opacity=".8"/></g>'
      +'<g class="wh"><circle cx="352" cy="492" r="40"/><circle cx="352" cy="492" r="15" stroke="#A8532F"/>'
      +'<path d="M352 452v25M352 507v25M312 492h25M367 492h25" opacity=".8"/></g>'
     +'</g>'
    +'</g></g>';

  document.getElementById('scHots').innerHTML=HOTS.map(function(h,i){
    return '<g class="ht" data-i="'+i+'" opacity="0">'
      +'<circle cx="'+h.x+'" cy="'+h.y+'" r="15" fill="#1C1613" stroke="#A8532F" stroke-width="1.2"/>'
      +'<text x="'+h.x+'" y="'+h.y+'" text-anchor="middle" dominant-baseline="central" '
      +'style="font:400 11px Inter,sans-serif;fill:#A8532F">'+h.l+'</text></g>';
  }).join('');

  document.getElementById('scParts').innerHTML=PARTS.map(function(pt,i){
    return '<g class="pt" data-i="'+i+'" opacity="0">'
      +'<path class="ln" d="M600 480L600 480" stroke="#6B5B4A" stroke-width="1" opacity=".7"/>'
      +'<g class="bd"><circle cx="0" cy="0" r="26" fill="#1C1613" stroke="#C2663A" stroke-width="1.3"/>'
      +'<circle cx="0" cy="0" r="11" fill="none" stroke="#A8532F" stroke-width="1"/>'
      +'<text x="0" y="46" text-anchor="middle" style="font:400 12px Inter,sans-serif;fill:#F2EBE1">'+pt.n+'</text>'
      +'<text x="0" y="64" text-anchor="middle" style="font:400 10px Inter,sans-serif;fill:#A89880;letter-spacing:.06em">'+pt.c+'</text>'
      +'</g></g>';
  }).join('');

  var carMove=document.getElementById('carMove');
  var wheels=Array.prototype.slice.call(document.querySelectorAll('#scCar .wh'));
  var hots=Array.prototype.slice.call(document.querySelectorAll('#scHots .ht'));
  var parts=Array.prototype.slice.call(document.querySelectorAll('#scParts .pt'));
  var hEl=document.getElementById('scH'), progEl=document.getElementById('actProg');
  var dusk=document.getElementById('skyDusk'), far=document.getElementById('bgFar'), near=document.getElementById('bgNear');

  document.getElementById('scFases').innerHTML=FASES.map(function(f){
    return '<div class="fase" data-h="'+f[1]+'"><span class="bx"></span><span>'+f[0]+'</span><span class="dd">'+String(f[1]).replace('.',',')+' h</span></div>';
  }).join('');
  var fases=Array.prototype.slice.call(document.querySelectorAll('#scFases .fase'));

  var lastP=-1;
  function draw(p){
    if(Math.abs(p-lastP)<0.0015) return;
    lastP=p;
    /* entrada 0-18% · salida 88-100% */
    var inP=Math.max(0,Math.min(1,p/.18));
    var outP=Math.max(0,Math.min(1,(p-.88)/.12));
    var x=(1-inP)*(-760)+outP*980;
    carMove.setAttribute('transform','translate('+x.toFixed(0)+',0)');
    var moving=(p<.18||p>.88);
    wheels.forEach(function(w){
      w.style.transformBox='fill-box'; w.style.transformOrigin='center';
      w.style.transform='rotate('+((p*3600)%360).toFixed(0)+'deg)';
      w.style.opacity=moving?'1':'1';
    });
    /* inspección 20-40% */
    var insp=Math.max(0,Math.min(1,(p-.2)/.2));
    hots.forEach(function(g,i){ g.setAttribute('opacity', insp*hots.length>i ? '1':'0'); });
    /* despiece 42-62%, vuelve 64-84% */
    var ex=Math.max(0,Math.min(1,(p-.42)/.2))-Math.max(0,Math.min(1,(p-.64)/.2));
    parts.forEach(function(g,i){
      var pt=PARTS[i];
      var ax=600+pt.dx*ex, ay=470+pt.dy*ex;
      g.setAttribute('opacity', ex>.12 ? String(Math.min(1,(ex-.12)*2.4)) : '0');
      g.querySelector('.bd').setAttribute('transform','translate('+ax.toFixed(0)+','+ay.toFixed(0)+')');
      g.querySelector('.ln').setAttribute('d','M600 478L'+ax.toFixed(0)+' '+ay.toFixed(0));
    });
    var h=(p*8);
    hEl.textContent=h.toFixed(1).replace('.',',');
    fases.forEach(function(f){ f.classList.toggle('on', h>=parseFloat(f.getAttribute('data-h'))); });
    progEl.style.width=(p*100).toFixed(1)+'%';
  }
  function drawBg(p,after){
    dusk.style.opacity=(Math.sin(p*Math.PI)*0.95*(1-after)).toFixed(3);
    var g=(window.scrollY||0)/600;
    far.style.transform='translate3d('+(-g*40).toFixed(1)+'px,0,0)';
    near.style.transform='translate3d('+(g*72).toFixed(1)+'px,0,0)';
  }
  var ticking=false;
  function onScroll(){
    if(ticking) return; ticking=true;
    window.requestAnimationFrame(function(){
      var r=acts.getBoundingClientRect();
      var total=acts.offsetHeight-window.innerHeight;
      var pr=total>0 ? (-r.top)/total : 0;
      var cl=Math.max(0,Math.min(1,pr));
      var after=Math.max(0,Math.min(1,(-r.top-total)/(window.innerHeight*0.9)));
      draw(cl); drawBg(cl,after);
      ticking=false;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  draw(0); onScroll();
})();

})();
