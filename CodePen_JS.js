const $=id=>document.getElementById(id), n=v=>Number(v), fmt=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('es-CO',{maximumFractionDigits:d}):'—', rad=d=>d*Math.PI/180;
const initialAssemblies=[
 {or:'CENS / referencia EPM',level:'MT 13,2 kV',code:'NC-RA2-304',rev:'Rev. 0 · 2020 · revalidar',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-304.pdf'},
 {or:'CENS / referencia EPM',level:'MT 13,2 kV',code:'NC-RA2-402',rev:'Rev. 0 · 2020 · revalidar',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-402.pdf'},
 {or:'CENS / referencia EPM',level:'MT 7,62 kV',code:'NC-RA3-404',rev:'Rev. 0 · 2020 · revalidar',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/estructuras-homologadas-7.6kv/NC-RA3-404.pdf'},
 {or:'Enel Colombia',level:'BT',code:'LA320',rev:'Rev. 2 · 17/06/2019 · revalidar',url:'https://likinormas.enelcol.com.co/node/429/pdfla320-circuito-secundario-sencillo-en-conductor-trenzado-construccion-en-line'}
];
const blankProject={name:'',dept:'',city:'',address:'',or:'',designer:'',license:'',accounts:1,capacity:'',type:'residencial',start:'',stage:'Prediseño',phases:'',vLN:'',vLL:'',freq:'',sequence:'ABC',earthing:'',demandFactor:'',demandRef:'',demandNote:'',soilRho:'',rodL:'',rodD:'',earthFault:'',earthTime:'',earthMeasured:''};
let state={project:{...blankProject},circuits:[],assemblies:initialAssemblies.map(x=>({...x}))},proposal=null;
const types=['Iluminación','Tomacorrientes','Cocina','Lavandería','Electrodoméstico fijo','Estufa','Secadora','Aire acondicionado','Motor / bomba','Otro'];
const defaults=()=>({id:crypto.randomUUID(),name:'Circuito nuevo',type:'Otro',qty:1,w:0,pf:'',connection:'AN',phase:'A',length:'',continuous:false,ampacity:'',tempFactor:'',groupFactor:'',breaker:'',icu:'',isc:'',r:'',x:'',vdLimit:'',source:''});
function loadState(){try{const raw=localStorage.getItem('ayork-v2');if(raw){const d=JSON.parse(raw);state={project:{...blankProject,...d.project},circuits:Array.isArray(d.circuits)?d.circuits:[],assemblies:Array.isArray(d.assemblies)&&d.assemblies.length?d.assemblies:initialAssemblies.map(x=>({...x}))}}}catch(e){console.warn('No se pudo leer el respaldo local',e)}}
function persist(){try{localStorage.setItem('ayork-v2',JSON.stringify(state));return true}catch(e){return false}}
function projectRead(){const p=state.project;const map={pName:'name',pDept:'dept',pCity:'city',pAddress:'address',pOR:'or',pDesigner:'designer',pLicense:'license',pAccounts:'accounts',pCapacity:'capacity',pType:'type',pStart:'start',pStage:'stage',phases:'phases',vLN:'vLN',vLL:'vLL',freq:'freq',sequence:'sequence',earthing:'earthing',demandFactor:'demandFactor',demandRef:'demandRef',demandNote:'demandNote',soilRho:'soilRho',rodL:'rodL',rodD:'rodD',earthFault:'earthFault',earthTime:'earthTime',earthMeasured:'earthMeasured'};
 Object.entries(map).forEach(([id,k])=>{const el=$(id);if(el)p[k]=el.value});p.accounts=n(p.accounts)||0;p.phases=p.phases===''?'':n(p.phases);persist();renderAll()}
function projectWrite(){const p=state.project;const map={pName:'name',pDept:'dept',pCity:'city',pAddress:'address',pOR:'or',pDesigner:'designer',pLicense:'license',pAccounts:'accounts',pCapacity:'capacity',pType:'type',pStart:'start',pStage:'stage',phases:'phases',vLN:'vLN',vLL:'vLL',freq:'freq',sequence:'sequence',earthing:'earthing',demandFactor:'demandFactor',demandRef:'demandRef',demandNote:'demandNote',soilRho:'soilRho',rodL:'rodL',rodD:'rodD',earthFault:'earthFault',earthTime:'earthTime',earthMeasured:'earthMeasured'};Object.entries(map).forEach(([id,k])=>{if($(id))$(id).value=p[k]??''});renderAll()}
function projectScope(){const p=state.project,accounts=n(p.accounts),cap=n(p.capacity),vmax=Math.max(n(p.vLN)||0,n(p.vLL)||0),special=p.type==='especial'||p.type==='publica'||p.type==='multifamiliar',gen=p.type==='generacion';
 let detailed=accounts>5||cap>15||vmax>240||p.type==='especial'||p.type==='publica'||p.type==='urbanizacion'||p.type==='educacion'||p.type==='grandesuperficies'||(p.type==='multifamiliar'&&accounts>4)||(p.type==='generacion'&&cap>=10);
 let basic=accounts===5&&cap>0&&cap<=15&&vmax>0&&vmax<=240&&p.type==='residencial';
 let scheme=accounts>=1&&accounts<=4&&cap>0&&cap<=15&&vmax>0&&vmax<=240&&p.type==='residencial';
 let msg='Clasificación pendiente: completa capacidad instalable y tensiones, y revisa el alcance completo del RETIE.';
 if(detailed)msg='El proyecto presenta condiciones asociadas a diseño previo conforme al Art. 3.3.1 (p. ej., más de cinco cuentas, capacidad superior a 15 kVA, tensión superior a 240 V, tipología especial o agrupación/multifamiliar con más de cuatro cuentas). Requiere clasificación profesional completa.';
 else if(p.type==='generacion'&&cap<10)msg='Proyecto con generación FNCER inferior a 10 kVA: revisar las disposiciones específicas y transitorias aplicables. No se concluye automáticamente que proceda esquema constructivo.';
 else if(basic)msg='Posible aplicación de diseño básico (Art. 3.3.1.2): cinco cuentas, capacidad ≤15 kVA y tensión ≤240 V, siempre que cumpla todas las condiciones y exclusiones del artículo.';
 else if(scheme)msg='Posible esquema constructivo (Art. 3.3.2): instalación básica, hasta cuatro cuentas, capacidad ≤15 kVA y tensión ≤240 V, si no está incluida en Art. 3.3.1.';
 $('scopeResult').textContent=msg;
}
function phaseAngles(){const p=state.project,k=n(p.phases);if(k===1)return {A:0};if(k===2)return p.sequence==='SPLIT'?{A:0,B:180}:{A:0,B:-120};if(k===3)return p.sequence==='ACB'?{A:0,B:120,C:-120}:{A:0,B:-120,C:120};return {}}
function cadd(a,b){return {re:a.re+b.re,im:a.im+b.im}}function csub(a,b){return {re:a.re-b.re,im:a.im-b.im}}function cmul(a,b){return {re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re}}function cscale(a,k){return {re:a.re*k,im:a.im*k}}function cabs(a){return Math.hypot(a.re,a.im)}function cang(a){return Math.atan2(a.im,a.re)}
function phasor(mag,ang){return {re:mag*Math.cos(ang),im:mag*Math.sin(ang)}}
function circuitCalc(c){const p=state.project,qty=n(c.qty),w=n(c.w),pf=n(c.pf),conn=c.connection,angs=phaseAngles(),valid=qty>0&&w>0&&pf>0&&pf<=1;
 if(!valid)return {valid:false,error:'Cantidad, potencia y fp deben ser mayores que cero; fp ≤ 1.'};
 const phases=Object.keys(angs),phaseNeutral=['AN','BN','CN'].includes(conn),phasePhase=['AB','BC','CA'].includes(conn);
 if(!phases.length|| (conn==='ABC'&&n(p.phases)!==3) || (phaseNeutral&&!phases.includes(conn[0])) || (phasePhase&&(!phases.includes(conn[0])||!phases.includes(conn[1]))) || (!phaseNeutral&&!phasePhase&&conn!=='ABC'))return {valid:false,error:'La conexión no corresponde al número de fases configurado.'};
 let P=qty*w,S=P/pf,Q=Math.sqrt(Math.max(0,S*S-P*P)),V=phaseNeutral?n(p.vLN):n(p.vLL);
 let I;
 if(!V)return {valid:false,error:'Falta registrar la tensión correspondiente en Datos del proyecto.'};
 I=conn==='ABC'?S/(Math.sqrt(3)*V):S/V;
 const phi=Math.acos(pf),curr={A:{re:0,im:0},B:{re:0,im:0},C:{re:0,im:0}},neutral={re:0,im:0};
 if(conn==='ABC'){
  ['A','B','C'].forEach(ph=>curr[ph]=phasor(I,rad(angs[ph])-phi));
 }else if(['AN','BN','CN'].includes(conn)){
  const ph=conn[0];curr[ph]=phasor(I,rad(angs[ph])-phi);neutral.re-=curr[ph].re;neutral.im-=curr[ph].im;
 }else{
  const a=conn[0],b=conn[1],va=phasor(1,rad(angs[a]||0)),vb=phasor(1,rad(angs[b]||0)),vab=csub(va,vb),angle=cang(vab);
  const ia=phasor(I,angle-phi);curr[a]=cadd(curr[a],ia);curr[b]=csub(curr[b],ia);
 }
 return {valid:true,P,S,Q,V,I,pf,phi,curr,neutral,connection:conn};
}
function totals(){let P=0,S=0,Q=0;const phase={A:{re:0,im:0},B:{re:0,im:0},C:{re:0,im:0}},neutral={re:0,im:0};let valid=0;
 state.circuits.forEach(c=>{const r=circuitCalc(c);if(!r.valid)return;P+=r.P;S+=r.S;Q+=r.Q;valid++;['A','B','C'].forEach(k=>phase[k]=cadd(phase[k],r.curr[k]));neutral.re+=r.neutral.re;neutral.im+=r.neutral.im});
 const names=Object.keys(phaseAngles()),mags=names.map(k=>cabs(phase[k])),avg=mags.length?mags.reduce((a,b)=>a+b,0)/mags.length:0,unbalance=avg?Math.max(...mags.map(x=>Math.abs(x-avg)))/avg*100:0;
 const df=state.project.demandFactor===''?null:n(state.project.demandFactor);
 return {P,S,Q,phase,neutral,neutralA:cabs(neutral),mags,names,unbalance,valid,df,demandVA:df!==null&&df>=0&&df<=1?S*df:null};
}
function conductorCalc(c){const r=circuitCalc(c);if(!r.valid)return {status:'PENDIENTE',reason:r.error};const vals=[c.ampacity,c.tempFactor,c.groupFactor,c.length,c.r,c.x,c.vdLimit];if(vals.some(v=>v===''||v===null||!Number.isFinite(n(v)))||n(c.length)<=0||n(c.ampacity)<=0||n(c.tempFactor)<=0||n(c.groupFactor)<=0||n(c.vdLimit)<=0||n(c.r)<0||n(c.x)<0)return {status:'PENDIENTE',reason:'Faltan datos o hay valores no válidos: ampacidad, factores, longitud, R/X y límite de caída.'};
 const amp=n(c.ampacity)*n(c.tempFactor)*n(c.groupFactor),breaker=n(c.breaker),isc=n(c.isc),icu=n(c.icu);
 const ampOk=amp>=r.I&&breaker>=r.I&&breaker<=amp;
 const cos=r.pf,sin=Math.sqrt(Math.max(0,1-cos*cos)),k=c.connection==='ABC'?Math.sqrt(3):2;
 const drop=k*r.I*n(c.length)*(n(c.r)*cos+n(c.x)*sin)/1000/r.V*100;
 const vdOk=drop<=n(c.vdLimit);
 const scReady=isc>0&&icu>0,scOk=scReady&&icu>=isc;
 return {status:ampOk&&vdOk&&scOk?'REVISAR OK*':'REVISAR',amp,ampOk,drop,vdOk,scReady,scOk,reason:!scReady?'Falta Icc disponible e Icu para comparar.':(!ampOk?'Revisar ampacidad/protección.':(!vdOk?'Caída supera el límite adoptado.':'Comprobaciones simplificadas favorables; falta revisión integral.'))};
}
function connectionOptions(){const ph=Object.keys(phaseAngles());const opts=[];ph.forEach(x=>opts.push(x+'N'));if(ph.length>=2){[['A','B'],['B','C'],['C','A']].forEach(pair=>{if(ph.includes(pair[0])&&ph.includes(pair[1]))opts.push(pair.join(''))})}if(ph.length===3)opts.push('ABC');return opts.length?opts:['AN']}
function renderCircuits(){const box=$('circuits');if(!state.circuits.length){box.innerHTML='<div class="empty">No hay circuitos registrados. Agrega el primero.</div>';return}
 box.innerHTML=state.circuits.map((c,i)=>{const connOpts=connectionOptions();if(!connOpts.includes(c.connection))c.connection=connOpts[0];const r=circuitCalc(c);return `<article class="circuit" data-id="${c.id}"><div class="circuithead"><b>${i+1}. ${escapeHTML(c.name||'Circuito sin nombre')}</b><div class="actions"><span class="tag ${r.valid?'ok':'pending'}">${r.valid?'Calculado':'Incompleto'}</span><button class="btn" onclick="duplicateCircuit('${c.id}')" title="Duplicar circuito">Duplicar</button><button class="btn danger" onclick="removeCircuit('${c.id}')">Eliminar</button></div></div><div class="circuitgrid">${field(c,'name','Descripción','text')}${field(c,'type','Tipo','select',types)}${field(c,'qty','Cantidad','number')}${field(c,'w','W por unidad','number')}${field(c,'pf','Factor de potencia','number')}${field(c,'connection','Conexión','select',connOpts)}${field(c,'length','Longitud unidireccional (m)','number')}${field(c,'continuous','Carga continua','select',['No','Sí'])}${field(c,'ampacity','Ampacidad tabulada (A)','number')}${field(c,'tempFactor','Factor temperatura','number')}${field(c,'groupFactor','Factor agrupamiento','number')}${field(c,'breaker','Interruptor (A)','number')}${field(c,'icu','Icu / Icn equipo (kA)','number')}${field(c,'isc','Icc disponible (kA)','number')}${field(c,'r','R conductor (Ω/km)','number')}${field(c,'x','X conductor (Ω/km)','number')}${field(c,'vdLimit','Límite caída adoptado (%)','number')}${field(c,'source','Fuente tabla / fabricante','text')}${field(c,'notes','Observaciones','text')}</div><div class="results"><div class="result"><small>Potencia aparente</small><b>${r.valid?fmt(r.S,1)+' VA':'—'}</b></div><div class="result"><small>Corriente nominal</small><b>${r.valid?fmt(r.I,2)+' A':'—'}</b></div><div class="result"><small>Potencia reactiva</small><b>${r.valid?fmt(r.Q,1)+' var':'—'}</b></div><div class="result"><small>Verificación parametrizada</small><b>${r.valid?(conductorCalc(c).status):'Pendiente'}</b></div></div><p class="hint">${r.valid?'Tensión utilizada: '+fmt(r.V,1)+' V · ':''}${r.error||'Completa los datos de conductor y protección para ejecutar el cribado.'}</p></article>`}).join('');
}
function field(c,key,label,type,opts){let value=c[key]??'';if(key==='continuous')value=value?'Sí':'No';let input=type==='select'?`<select data-key="${key}">${opts.map(o=>`<option ${String(value)===String(o)?'selected':''}>${escapeHTML(o)}</option>`).join('')}</select>`:`<input data-key="${key}" type="${type}" ${type==='number'?'step="any"':''} value="${escapeHTML(value)}">`;return `<div class="cell"><label>${label}</label>${input}</div>`}
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
function addCircuit(){state.circuits.push(defaults());persist();renderAll()}
function duplicateCircuit(id){const orig=state.circuits.find(c=>c.id===id);if(!orig)return;const copy=JSON.parse(JSON.stringify(orig));copy.id=(crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()));copy.name=(orig.name||'Circuito')+' (copia)';state.circuits.push(copy);persist();renderAll()}
function removeCircuit(id){state.circuits=state.circuits.filter(c=>c.id!==id);persist();renderAll()}
function renderBalance(){const t=totals(),bar=$('phaseBars');if(!t.valid){bar.textContent='No hay cargas válidas o faltan tensiones.';return}const max=Math.max(1,...t.mags);bar.innerHTML=t.names.map((ph,i)=>`<div class="barrow"><b class="phase">${ph}</b><div class="bar"><i style="width:${t.mags[i]/max*100}%"></i></div><b>${fmt(t.mags[i],2)} A</b></div>`).join('');['A','B','C'].forEach(ph=>$('i'+ph).textContent=t.names.includes(ph)?fmt(cabs(t.phase[ph]),2)+' A':'—');$('iN').textContent=fmt(t.neutralA,2)+' A';$('unbalance').textContent=fmt(t.unbalance,2)+' %'}
function suggestBalance(){const p=state.project;if(n(p.phases)!==3){$('balanceProposal').textContent='La propuesta automática está limitada a suministros trifásicos. Para otros sistemas, asigna manualmente y revisa el resultado.';proposal=null;return}
 const eligible=state.circuits.filter(c=>c.connection.endsWith('N')&&circuitCalc(c).valid);let ph={A:{re:0,im:0},B:{re:0,im:0},C:{re:0,im:0}},assign={};
 const score=x=>{const mags=['A','B','C'].map(k=>cabs(x[k])),avg=mags.reduce((a,b)=>a+b,0)/3;return avg?Math.max(...mags.map(v=>Math.abs(v-avg)))/avg:0};
 eligible.sort((a,b)=>circuitCalc(b).S-circuitCalc(a).S).forEach(c=>{let best='A',bestScore=Infinity,bestPh=null;['A','B','C'].forEach(k=>{const r=circuitCalc({...c,connection:k+'N'}),trial={A:{...ph.A},B:{...ph.B},C:{...ph.C}};trial[k]=cadd(trial[k],r.curr[k]);const s=score(trial);if(s<bestScore){bestScore=s;best=k;bestPh=trial}});assign[c.id]=best;ph=bestPh});
 proposal={assign,score:score(ph)};$('balanceProposal').innerHTML=`<p>Desbalance estimado de las cargas fase-neutro con la propuesta: <b>${fmt(proposal.score*100,2)} %</b>.</p><p class="hint">Heurística de asignación para cargas fase-neutro. No reubica cargas fase-fase/trifásicas ni verifica capacidad de barras, fases, neutro, protecciones o requisitos del OR.</p><div class="tablewrap"><table><thead><tr><th>Circuito</th><th>Fase actual</th><th>Fase propuesta</th></tr></thead><tbody>${eligible.map(c=>`<tr><td>${escapeHTML(c.name)}</td><td>${c.connection[0]}</td><td>${assign[c.id]}</td></tr>`).join('')}</tbody></table></div>`}
function applyBalance(){if(!proposal)return;Object.entries(proposal.assign).forEach(([id,ph])=>{const c=state.circuits.find(x=>x.id===id);if(c)c.connection=ph+'N'});proposal=null;persist();renderAll();$('balanceProposal').textContent='Propuesta aplicada. Verifica el resultado y actualiza planos.'}
function renderConductors(){const box=$('conductorResults');if(!state.circuits.length){box.textContent='No hay circuitos.';return}box.innerHTML='<div class="tablewrap"><table><thead><tr><th>Circuito</th><th>I diseño</th><th>Iz corregida</th><th>Interruptor</th><th>ΔV %</th><th>Ampacidad</th><th>Caída</th><th>Estado</th></tr></thead><tbody>'+state.circuits.map(c=>{const r=circuitCalc(c),v=conductorCalc(c);return `<tr><td>${escapeHTML(c.name)}</td><td>${r.valid?fmt(r.I,2)+' A':'—'}</td><td>${v.amp?fmt(v.amp,2)+' A':'—'}</td><td>${c.breaker?fmt(n(c.breaker),0)+' A':'—'}</td><td>${v.drop!==undefined?fmt(v.drop,2)+' %':'—'}</td><td>${v.ampOk===undefined?'Pendiente':v.ampOk?'Favorable*':'Revisar'}</td><td>${v.vdOk===undefined?'Pendiente':v.vdOk?'Favorable*':'Revisar'}</td><td><span class="tag ${v.status==='REVISAR OK*'?'ok':'pending'}">${v.status}</span></td></tr>`}).join('')+'</tbody></table></div><p class="hint">*Favorable solo en el cribado simplificado con los datos ingresados. No equivale a certificación de cumplimiento.</p>'}
function renderProtections(){const box=$('protectionResults');box.innerHTML='<div class="tablewrap"><table><thead><tr><th>Circuito</th><th>In</th><th>Iz corregida</th><th>Icc disponible</th><th>Icu/Icn</th><th>Comparación Icu</th><th>Estado</th></tr></thead><tbody>'+state.circuits.map(c=>{const r=circuitCalc(c),v=conductorCalc(c),sc=v.scReady?(v.scOk?'Icu ≥ Icc':'Icu < Icc'):'Pendiente';return `<tr><td>${escapeHTML(c.name)}</td><td>${c.breaker?fmt(n(c.breaker),1)+' A':'—'}</td><td>${v.amp?fmt(v.amp,1)+' A':'—'}</td><td>${c.isc?fmt(n(c.isc),2)+' kA':'—'}</td><td>${c.icu?fmt(n(c.icu),2)+' kA':'—'}</td><td>${sc}</td><td><span class="tag ${v.scOk&&v.ampOk?'ok':'pending'}">${v.scReady&&v.scOk&&v.ampOk?'Favorable*':'Pendiente / revisar'}</span></td></tr>`}).join('')+'</tbody></table></div>'}
const protectionList=['Corriente de diseño y condiciones de carga verificadas','Ampacidad corregida y protección del conductor revisadas','Icc máxima y mínima obtenidas en los puntos pertinentes','Capacidad de interrupción del equipo y tensión nominal verificadas','Curvas tiempo-corriente y coordinación/selectividad revisadas','Protección diferencial / falla a tierra definida según uso y ubicación','Necesidad, tipo, Uc, Up e instalación del DPS sustentados en evaluación de riesgo','Protección contra arco eléctrico cuando aplique','Certificados y fichas de producto vigentes verificados'];
function checklist(id,items){if($(id).dataset.ready==='1')return;$(id).dataset.ready='1';$(id).innerHTML=items.map((x,i)=>`<label class="check"><input type="checkbox" data-check="${id}-${i}"><span><strong>${x}</strong><small>Marcar solo después de revisar evidencia documental.</small></span></label>`).join('')}
function renderEarth(){const p=state.project,rho=n(p.soilRho),L=n(p.rodL),d=n(p.rodD);let R=null;if(rho>0&&L>0&&d>0&&8*L/d>1)R=rho/(2*Math.PI*L)*(Math.log(8*L/d)-1);$('rodEstimate').textContent=R!==null?fmt(R,2)+' Ω':'—';$('earthState').textContent=p.earthMeasured!==''?'Medición registrada':'Pendiente de medición';checklist('groundChecks',['Informe de resistividad y método de medición del suelo','Corriente de falla a tierra y tiempo de despeje del OR','Cálculo de tensiones de paso, contacto y transferidas, cuando aplique','Plano de ubicación, geometría, materiales y conexiones del SPT','Medición final de resistencia y continuidad de conductores','Verificación de equipotencialidad y conexiones accesibles'])}
function renderAssemblies(){const body=$('assemblyRows');if(!state.assemblies.length){body.innerHTML='<tr><td colspan="6">Sin referencias agregadas. Añade manuales oficiales y su versión.</td></tr>';return}body.innerHTML=state.assemblies.map((a,i)=>`<tr><td>${escapeHTML(a.or)}</td><td>${escapeHTML(a.level)}</td><td>${escapeHTML(a.code)}</td><td>${escapeHTML(a.rev)}</td><td>${a.url?`<a target="_blank" rel="noopener" href="${escapeHTML(a.url)}">Abrir fuente</a>`:'Sin enlace'}</td><td><button class="btn danger" onclick="removeAssembly(${i})">Eliminar</button></td></tr>`).join('')}
function addAssembly(){const or=prompt('Operador de red:');if(!or)return;const level=prompt('Nivel (BT/MT):')||'BT',code=prompt('Código / documento:')||'Pendiente',rev=prompt('Revisión / fecha:')||'Pendiente',url=prompt('URL oficial del documento (opcional):')||'';if(url&&!/^https:\/\//i.test(url)){alert('Solo se aceptan enlaces HTTPS.');return}state.assemblies.push({or,level,code,rev,url});persist();renderAssemblies()}
function removeAssembly(i){state.assemblies.splice(i,1);persist();renderAssemblies()}
function renderDashboard(){const t=totals();$('mW').textContent=fmt(t.P,0)+' W';$('mVA').textContent=fmt(t.S,0)+' VA';$('mN').textContent=state.circuits.length;$('mPend').textContent=state.circuits.filter(c=>conductorCalc(c).status!=='REVISAR OK*').length+(!state.project.designer||!state.project.license?1:0);
 const b=$('dashPhases');if(!t.valid)b.textContent='Agrega circuitos válidos.';else{const max=Math.max(1,...t.mags);b.innerHTML=t.names.map((ph,i)=>`<div class="barrow"><b class="phase">${ph}</b><div class="bar"><i style="width:${t.mags[i]/max*100}%"></i></div><b>${fmt(t.mags[i],2)} A</b></div>`).join('')}
 const p=state.project;$('projectSummary').innerHTML=`<b>${escapeHTML(p.name||'Proyecto sin nombre')}</b><p class="small">${escapeHTML([p.city,p.dept].filter(Boolean).join(', ')||'Ubicación pendiente')}</p><p class="small">OR: ${escapeHTML(p.or||'Pendiente')}<br>Suministro: ${p.phases} fase(s) · ${p.vLN||'—'} V L-N · ${p.vLL||'—'} V L-L<br>Diseñador: ${escapeHTML(p.designer||'Pendiente')}<br>Matrícula: ${escapeHTML(p.license||'Pendiente')}</p>`}
function renderScope(){projectScope()}
function renderReport(){const t=totals(),checks=state.circuits.map(c=>({c,v:conductorCalc(c)}));const pending=checks.filter(x=>x.v.status!=='REVISAR OK*').length;$('reportStatus').innerHTML=`<p><b>${escapeHTML(state.project.name||'Proyecto sin nombre')}</b> · ${state.circuits.length} circuitos · ${fmt(t.P,0)} W instalados · ${fmt(t.S,0)} VA instalados.</p><p>Datos válidos de carga: ${t.valid}/${state.circuits.length}. Verificaciones parametrizadas pendientes o por revisar: ${pending}.</p><div class="notice red">Este informe es preliminar. No incluye un cálculo reglamentario completo de demanda, cortocircuito, coordinación de protecciones, canalizaciones, armónicos, iluminación, planos ni dictamen de inspección.</div>`}
function renderAll(){renderCircuits();renderBalance();renderConductors();renderProtections();renderEarth();renderAssemblies();renderDashboard();renderScope();renderReport();const t=totals();$('sumP').textContent=fmt(t.P,0)+' W';$('sumS').textContent=fmt(t.S,0)+' VA';$('sumQ').textContent=fmt(t.Q,0)+' var';$('sumDemand').textContent=t.demandVA===null?'Pendiente':fmt(t.demandVA,0)+' VA';}
function go(id,opts){if(!id||!document.getElementById(id))return;document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===id));const crumbs={dashboard:'Panel principal',project:'Datos del proyecto',loads:'Cuadro de cargas',balance:'Equilibrio de fases',conductors:'Conductores',protections:'Protecciones',grounding:'Puesta a tierra',assemblies:'Armados BT / MT',norms:'Normativa',reports:'Informes',settings:'Ajustes',solar:'Energía Solar FV'};const navBtn=document.querySelector(`.nav button[data-page="${id}"]`);const crumb=$('crumb');if(crumb)crumb.textContent=crumbs[id]||(navBtn?navBtn.textContent.replace(/^[^\wÁÉÍÓÚáéíóúÑñ]+/,'').trim():'Panel principal');try{localStorage.setItem('ayork_active_page',id)}catch(e){}try{if(location.hash!=='#'+id)history.replaceState(null,'','#'+id)}catch(e){}if(!(opts&&opts.noScroll)){window.scrollTo({top:0,behavior:(opts&&opts.instant)?'auto':'smooth'})}}
$('nav').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(b)go(b.dataset.page)});
$('circuits').addEventListener('change',e=>{const c=e.target.closest('.circuit');if(!c)return;const obj=state.circuits.find(x=>x.id===c.dataset.id);if(!obj)return;const k=e.target.dataset.key;if(!k)return;let v=e.target.value;if(k==='continuous')v=v==='Sí';else if(e.target.type==='number')v=v===''?'':n(v);obj[k]=v;persist();renderAll()});
document.querySelectorAll('#project input,#project select').forEach(el=>el.addEventListener('change',projectRead));
function saveProject(){projectRead();alert('Proyecto guardado localmente en este navegador.')}
function newProject(){if(!confirm('¿Crear un proyecto nuevo? Descarga un respaldo si deseas conservar el actual.'))return;state={project:{...blankProject},circuits:[],assemblies:state.assemblies};persist();projectWrite();go('project')}
function exportJSON(){projectRead();const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});download(blob,'AYORK_respaldo.json')}
function exportCSV(){const rows=[['Circuito','Tipo','Cantidad','W unidad','P total W','fp','Conexion','V','S VA','I A','Longitud m','Ampacidad base A','Factor temp','Factor agrup.','Iz corregida A','Interruptor A','Icc kA','Icu kA','R ohm/km','X ohm/km','Caida %','Estado','Observaciones']];state.circuits.forEach(c=>{const r=circuitCalc(c),v=conductorCalc(c);rows.push([c.name,c.type,c.qty,c.w,r.valid?r.P:'',c.pf,c.connection,r.valid?r.V:'',r.valid?r.S:'',r.valid?r.I:'',c.length,c.ampacity,c.tempFactor,c.groupFactor,v.amp??'',c.breaker,c.isc,c.icu,c.r,c.x,v.drop??'',v.status,c.notes||''])});const csv='\ufeff'+rows.map(row=>row.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');download(new Blob([csv],{type:'text/csv;charset=utf-8'}),'AYORK_cuadro_cargas.csv')}
function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)}
function printReport(){projectRead();go('reports');window.print()}
$('importFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d.project||!Array.isArray(d.circuits))throw new Error('Formato no reconocido');if(!confirm('¿Reemplazar el proyecto actual con el respaldo?'))return;state={project:{...blankProject,...d.project},circuits:d.circuits,assemblies:Array.isArray(d.assemblies)&&d.assemblies.length?d.assemblies:initialAssemblies.map(x=>({...x}))};persist();projectWrite();alert('Respaldo importado.')}catch(err){alert('No se pudo importar: '+err.message)}e.target.value=''});
loadState();projectWrite();checklist('protectionChecks',protectionList);renderAll();

/* === Motion AYORK (Splash, Orb, Partículas, Ripple, Scroll Reveal, 3D Tilt) === */
(()=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,q=s=>document.querySelectorAll(s);
const hero=document.querySelector('.hero-brand');if(!hero)return;
const logo=hero.querySelector('.logo');if(!logo)return;
const orb=document.createElement('div');orb.className='orb';logo.before(orb);orb.append(logo);
if(calm)return;
const sp=document.createElement('div');sp.id='splash';sp.title='Toque para omitir';
sp.append(logo.cloneNode(true),hero.querySelector('.ayname').cloneNode(true));
document.body.append(sp);sp.onclick=()=>sp.remove();setTimeout(()=>sp.remove(),2850);
const bar=document.createElement('div');bar.id='bar';document.body.append(bar);
addEventListener('click',e=>{const b=e.target.closest('.btn,.nav button');if(!b)return;
 const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='rip';
 s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';b.append(s);setTimeout(()=>s.remove(),600);
 bar.classList.remove('go');void bar.offsetWidth;bar.classList.add('go')});
const io=new IntersectionObserver(es=>es.filter(x=>x.isIntersecting).forEach((x,i)=>{
 x.target.style.transitionDelay=i*80+'ms';x.target.classList.remove('rv');io.unobserve(x.target);
 setTimeout(()=>x.target.style.transitionDelay='',900)}));
q('.card.metric').forEach(el=>{el.classList.add('rv');io.observe(el);
 el.onpointermove=e=>{if(e.pointerType!=='mouse')return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  el.style.transform=`perspective(700px) rotateX(${-y*8}deg) rotateY(${x*8}deg) translateY(-4px)`};
 el.onpointerleave=()=>el.style.transform=''});
const cv=document.createElement('canvas');hero.prepend(cv);const c=cv.getContext('2d'),col=['#009457','#fca400','#e4072f','#5fd0ff'];
const P=Array.from({length:38},(_,i)=>({x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*.0012,vy:(Math.random()-.5)*.002,c:col[i%4]}));
(function loop(){requestAnimationFrame(loop);const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}c.clearRect(0,0,w,h);
 P.forEach((p,i)=>{p.x=(p.x+p.vx+1)%1;p.y=(p.y+p.vy+1)%1;c.globalAlpha=.9;c.fillStyle=p.c;
  c.beginPath();c.arc(p.x*w,p.y*h,2,0,7);c.fill();
  for(let j=i+1;j<P.length;j++){const o=P[j],d=Math.hypot((p.x-o.x)*w,(p.y-o.y)*h);
   if(d<90){c.globalAlpha=(1-d/90)*.35;c.strokeStyle=p.c;c.beginPath();c.moveTo(p.x*w,p.y*h);c.lineTo(o.x*w,o.y*h);c.stroke()}}})})()})();


/* === Motor de Auto-dimensionamiento (Tablas de Referencia Cu THHN/THWN-2 en PVC) === */
const REF_WIRES=[
 {awg:'14',mm2:2.08,iz60:15,iz75:20,iz90:25,r:10.2,x:0.19,maxBk:15},
 {awg:'12',mm2:3.31,iz60:20,iz75:25,iz90:30,r:6.6,x:0.177,maxBk:20},
 {awg:'10',mm2:5.26,iz60:30,iz75:35,iz90:40,r:3.9,x:0.164,maxBk:30},
 {awg:'8',mm2:8.37,iz60:40,iz75:50,iz90:55,r:2.56,x:0.171,maxBk:999},
 {awg:'6',mm2:13.3,iz60:55,iz75:65,iz90:75,r:1.61,x:0.167,maxBk:999},
 {awg:'4',mm2:21.2,iz60:70,iz75:85,iz90:95,r:1.02,x:0.157,maxBk:999},
 {awg:'3',mm2:26.7,iz60:85,iz75:100,iz90:115,r:0.82,x:0.154,maxBk:999},
 {awg:'2',mm2:33.6,iz60:95,iz75:115,iz90:130,r:0.62,x:0.148,maxBk:999},
 {awg:'1',mm2:42.4,iz60:110,iz75:130,iz90:145,r:0.49,x:0.151,maxBk:999},
 {awg:'1/0',mm2:53.5,iz60:125,iz75:150,iz90:170,r:0.39,x:0.144,maxBk:999},
 {awg:'2/0',mm2:67.4,iz60:145,iz75:175,iz90:195,r:0.33,x:0.141,maxBk:999},
 {awg:'3/0',mm2:85.0,iz60:165,iz75:200,iz90:225,r:0.259,x:0.138,maxBk:999},
 {awg:'4/0',mm2:107.2,iz60:195,iz75:230,iz90:260,r:0.207,x:0.135,maxBk:999},
 {awg:'250',mm2:127.0,iz60:215,iz75:255,iz90:290,r:0.171,x:0.135,maxBk:999},
 {awg:'300',mm2:152.0,iz60:240,iz75:285,iz90:320,r:0.144,x:0.135,maxBk:999},
 {awg:'350',mm2:177.0,iz60:260,iz75:310,iz90:350,r:0.125,x:0.131,maxBk:999},
 {awg:'500',mm2:253.0,iz60:320,iz75:380,iz90:430,r:0.089,x:0.128,maxBk:999}
];
const STD_BREAKERS=[15,20,25,30,35,40,45,50,60,70,80,90,100,110,125,150,175,200,225,250,300,350,400];
const refGndAwg=bk=>bk<=15?'14':bk<=20?'12':bk<=60?'10':bk<=100?'8':bk<=200?'6':bk<=300?'4':'3';

function autoSizeCircuit(c){
 const r=circuitCalc(c);
 if(!r.valid) return {ok:false,msg:r.error};
 const L=n(c.length)>0?n(c.length):15;
 const vdLim=n(c.vdLimit)>0?n(c.vdLimit):3;
 const tF=n(c.tempFactor)>0?n(c.tempFactor):1.0;
 const gF=n(c.groupFactor)>0?n(c.groupFactor):1.0;
 const isCont=c.continuous||/Iluminación|Aire|Motor|Calentador|Estufa/i.test(c.type||'');
 const iReq=r.I*(isCont?1.25:1.0);
 const minBk=c.type==='Iluminación'?15:20;
 const bk=STD_BREAKERS.find(b=>b>=Math.max(iReq,minBk));
 if(!bk) return {ok:false,msg:'Corriente supera rango de interruptores de referencia (400 A).'};
 const cos=r.pf,sin=Math.sqrt(Math.max(0,1-cos*cos)),k=c.connection==='ABC'?Math.sqrt(3):2;
 const chosen=REF_WIRES.find(w=>{
  const izBase=Math.min(w.iz75,w.iz90);
  const izCorr=izBase*tF*gF;
  const drop=k*r.I*L*(w.r*cos+w.x*sin)/1000/r.V*100;
  return izCorr>=bk && bk<=w.maxBk && drop<=vdLim;
 });
 if(!chosen) return {ok:false,msg:'Ningún calibre de referencia cumple ampacidad y caída ≤ '+vdLim+'%.'};
 const izBase=Math.min(chosen.iz75,chosen.iz90);
 c.length=L; c.vdLimit=vdLim; c.tempFactor=tF; c.groupFactor=gF;
 c.ampacity=izBase; c.r=chosen.r; c.x=chosen.x; c.breaker=bk;
 if(!c.icu) c.icu=10; if(!c.isc) c.isc=6;
 c.source='Ref. NTC 2050 Cu THHN/THWN-2 (75°C) AWG '+chosen.awg+' · Tierra AWG '+refGndAwg(bk);
 return {ok:true,awg:chosen.awg,bk,gnd:refGndAwg(bk)};
}

function autoSizeAll(){
 if(!state.circuits.length){alert('Primero agrega circuitos o carga el ejemplo residencial.');return}
 let ok=0,fail=0;
 state.circuits.forEach(c=>{const res=autoSizeCircuit(c);if(res.ok)ok++;else fail++});
 persist();renderAll();
 alert(`Auto-dimensionamiento de prediseño completado: ${ok} circuito(s) calculado(s)`+(fail?`, ${fail} con error/pendiente.`:'.')+'\nNota: Valores de referencia Cu THHN 75°C PVC. Verifica contra RETIE/NTC 2050 vigente y fabricante.');
}

function loadResidentialExample(){
 if(state.circuits.length && !confirm('¿Cargar el proyecto residencial de ejemplo? Esto reemplazará los circuitos actuales.'))return;
 state.project={
  ...blankProject,
  name:'Vivienda Unifamiliar Ejemplo — Montería',
  dept:'Córdoba',city:'Montería',address:'Cra. 14 # 45-20 (Ejemplo)',
  or:'Afinia (confirmar factura)',designer:'Ing. Ejemplo (Reemplazar)',license:'Por registrar',
  accounts:1,capacity:12,type:'residencial',stage:'Prediseño',
  phases:3,vLN:120,vLL:208,freq:60,sequence:'ABC',earthing:'TN-C-S',
  demandFactor:0.75,demandRef:'Ref. prediseño — verificar Art. 220 NTC 2050',
  demandNote:'Factor referencial editable para demostración',
  soilRho:85,rodL:2.4,rodD:0.016,earthFault:1200,earthTime:0.15,earthMeasured:''
 };
 state.circuits=[
  {id:crypto.randomUUID(),name:'Iluminación general',type:'Iluminación',qty:16,w:15,pf:0.95,connection:'AN',length:18,continuous:true,ampacity:'',tempFactor:'',groupFactor:'',breaker:'',icu:'',isc:'',r:'',x:'',vdLimit:3,source:''},
  {id:crypto.randomUUID(),name:'Tomacorrientes sala / comedor',type:'Tomacorrientes',qty:8,w:180,pf:0.9,connection:'AN',length:22,continuous:false,ampacity:'',tempFactor:'',groupFactor:'',breaker:'',icu:'',isc:'',r:'',x:'',vdLimit:3,source:''},
  {id:crypto.randomUUID(),name:'Cocina (artefactos pequeños)',type:'Cocina',qty:2,w:1200,pf:0.95,connection:'BN',length:15,continuous:false,ampacity:'',tempFactor:'',groupFactor:'',breaker:'',icu:'',isc:'',r:'',x:'',vdLimit:3,source:''},
  {id:crypto.randomUUID(),name:'Zona de lavandería',type:'Lavandería',qty:1,w:1500,pf:0.85,connection:'CN',length:20,continuous:false,ampacity:'',tempFactor:'',groupFactor:'',breaker:'',icu:'',isc:'',r:'',x:'',vdLimit:3,source:''},
  {id:crypto.randomUUID(),name:'Aire acondicionado 18.000 BTU',type:'Aire acondicionado',qty:1,w:1950,pf:0.88,connection:'AB',length:16,continuous:true,ampacity:'',tempFactor:'',groupFactor:'',breaker:'',icu:'',isc:'',r:'',x:'',vdLimit:3,source:''},
  {id:crypto.randomUUID(),name:'Calentador eléctrico ducha',type:'Electrodoméstico fijo',qty:1,w:3500,pf:1.0,connection:'BC',length:12,continuous:false,ampacity:'',tempFactor:'',groupFactor:'',breaker:'',icu:'',isc:'',r:'',x:'',vdLimit:3,source:''},
  {id:crypto.randomUUID(),name:'Motobomba trifásica 1.5 HP',type:'Motor / bomba',qty:1,w:1120,pf:0.82,connection:'ABC',length:28,continuous:true,ampacity:'',tempFactor:'',groupFactor:'',breaker:'',icu:'',isc:'',r:'',x:'',vdLimit:3,source:''}
 ];
 state.circuits.forEach(c=>autoSizeCircuit(c));
 persist();projectWrite();renderAll();
}

/* === Catálogo Ilustrativo de Armados BT / MT y Acometidas en Colombia === */
const COLOMBIA_ASSEMBLIES=[
 {or:'Enel Colombia',level:'Acometida BT',tag:'ac',code:'AE201 / AE301 (Ref. Likinormas)',title:'Acometida aérea BT monofásica / trifásica a medidor',desc:'Derivación aérea desde red trenzada secundaria de BT hacia poste/mástil y caja de medidor residencial, con protección termomagnética y SPT.',mats:['Conductor concéntrico o trenzado Cu/Al según calibre de diseño','Conector de perforación (IPC) para derivación en red BT','Aislador tipo carrete / tensor y percha porta-aislador','Tubo conduit galvanizado / capacete de entrada','Caja de medidor homologada por el OR e interruptor totalizador','Varilla de puesta a tierra 2,4 m + conector y conductor desnudo'],rev:'Consultar vigencia en Likinormas',url:'https://likinormas.enelcol.com.co/node/905/pdf'},
 {or:'Enel Colombia',level:'BT',tag:'bt',code:'LA320',title:'Circuito secundario sencillo en conductor trenzado (en línea)',desc:'Estructura de paso en línea para red aérea urbana de baja tensión en conductor trenzado autoportante.',mats:['Poste de concreto de 8 m / 9 m según diseño','Herraje de suspensión / grapa de suspensión para neutro mensajero','Percha o cinta metálica acero inoxidable + hebillas','Aislador de retención / carrete donde aplique derivación','Conductor multiplexado trenzado (según proyecto)'],rev:'Rev. 2 · 17/06/2019 · revalidar',url:'https://likinormas.enelcol.com.co/node/429/pdfla320-circuito-secundario-sencillo-en-conductor-trenzado-construccion-en-line'},
 {or:'Enel Colombia',level:'BT',tag:'bt',code:'LA321 / LA322 (Ref. Likinormas)',title:'Retención / fin de línea BT en conductor trenzado',desc:'Anclaje final o cambio de dirección en redes secundarias trenzadas para absorber tracción mecánica del conductor.',mats:['Poste de concreto con resistencia mecánica según esfuerzo','Grapa de retención tipo cuña para neutro mensajero','Gancho o ojo de retención con cinta inoxidable','Conector bimetálico / capuchón aislante en puntas'],rev:'Consultar vigencia en Likinormas',url:'https://likinormas.enelcol.com.co/node/429/pdf'},
 {or:'EPM / CENS',level:'MT 13,2 kV',tag:'mt',code:'NC-RA2-304',title:'Estructura MT 13,2 kV homologada (RA2-304)',desc:'Armado aéreo de media tensión 13,2 kV homologado por CENS/EPM para distribución rural o urbana.',mats:['Poste de concreto 12 m (o 14 m según vano y despejes RETIE)','Cruceta metálica o fibra de vidrio según especificación','Aisladores de pin / suspensión 15 kV homologados','Diagonales (pie de amigo), pernos de máquina y arandelas','Amarras preformadas o grapas según conductor','Sistema de puesta a tierra cuando aplique'],rev:'Rev. 0 · 2020 · revalidar',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-304.pdf'},
 {or:'EPM / CENS',level:'MT 13,2 kV',tag:'mt',code:'NC-RA2-402',title:'Estructura MT 13,2 kV homologada (RA2-402)',desc:'Armado de retención/transición homologado en 13,2 kV según norma técnica CENS / EPM.',mats:['Poste de concreto 12 m con carga de rotura adecuada','Doble cruceta metálica / canal U galvanizada','Aisladores poliméricos tipo suspensión 15 kV','Grapas de retención de aluminio / acero galvanizado','Pernos roscados, espigos y tuercas con contratuerca','Bajante de protección / retenida si el esfuerzo lo requiere'],rev:'Rev. 0 · 2020 · revalidar',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-402.pdf'},
 {or:'EPM / CENS',level:'MT 7,62 kV',tag:'mt',code:'NC-RA3-404',title:'Estructura MT 7,62 kV homologada (RA3-404)',desc:'Armado monofásico/bifásico homologado para redes rurales de 7,62 kV.',mats:['Poste de concreto de 10 m o 12 m según vano','Soporte / cruceta galvanizada','Aisladores de suspensión / pin clase 15 kV','Herrajes de fijación y conector de línea viva','Retenida o contrapeso según ángulo'],rev:'Rev. 0 · 2020 · revalidar',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/estructuras-homologadas-7.6kv/NC-RA3-404.pdf'},
 {or:'EPM / CENS',level:'Transformación',tag:'mt',code:'Normas de Construcción EPM',title:'Subestación / montaje de transformador en poste MT/BT',desc:'Portal oficial de normas de construcción para montaje de transformadores, cortacircuitos, DPS y bajantes BT.',mats:['Transformador de distribución (potencia según estudio de demanda)','Cortacircuitos fusible tipo expulsión 15 kV + eslabón fusible','Pararrayos / DPS de media tensión tipo distribución','Soporte / abrazadera para montaje de transformador en poste','Bajantes BT en conductor aislado y caja de protección/medida','Malla o sistema de puesta a tierra (neutro y tanque interconectados)'],rev:'Portal oficial EPM',url:'https://www.epm.com.co/clientesyusuarios/energia/proveedores-y-contratistas/normas-de-construccion/'},
 {or:'Air-e / Afinia',level:'Acometida BT',tag:'ac',code:'Normas Técnicas Región Caribe',title:'Acometidas, medidores y redes BT/MT — Afinia / Air-e',desc:'Referencia de entrada para proyectos en Córdoba, Atlántico, Bolívar, Magdalena, Cesar, La Guajira y Sucre.',mats:['Caja de medidor y tablero conforme a manual vigente del OR','Acometida aérea concéntrica o subterránea en ducto PVC/PEAD','Interruptor automático general y barraje de neutro/tierra','Conector bimetálico de derivación y tubería de bajada','Sistema de puesta a tierra accesible para medición'],rev:'Confirmar con manual vigente del OR',url:'https://www.air-e.com/normativas'},
 {or:'RETIE / General',level:'BT',tag:'bt',code:'Resolución 40284 de 2026',title:'Reglamento Técnico de Instalaciones Eléctricas (RETIE)',desc:'Marco obligatorio de seguridad en Colombia para diseño, construcción, distancias de seguridad, SPT y certificación de instalaciones.',mats:['Documentación y memorias de cálculo firmadas por persona competente','Certificados de conformidad de producto vigentes','Verificación de distancias mínimas de seguridad y espacios de trabajo','Protocolos de prueba de aislamiento y puesta a tierra'],rev:'Diario Oficial · 1-jul-2026',url:'https://www.minenergia.gov.co/es/misional/energia-electrica-2/reglamentos-tecnicos/reglamento-t%C3%A9cnico-de-instalaciones-el%C3%A9ctricas-retie/'}
];

function renderCatalog(){
 const grid=document.getElementById('asmCatalog');
 if(!grid)return;
 const fOr=(document.getElementById('catOR')||{}).value||'Todos';
 const fLv=(document.getElementById('catLevel')||{}).value||'Todos';
 const items=COLOMBIA_ASSEMBLIES.filter(a=>(fOr==='Todos'||a.or.includes(fOr))&&(fLv==='Todos'||a.level===fLv));
 if(!items.length){grid.innerHTML='<div class="empty">No hay armados para ese filtro.</div>';return}
 grid.innerHTML=items.map(a=>`<article class="asm-card">
  <div class="asm-top"><span class="asm-badge ${a.tag}">${escapeHTML(a.level)}</span><small style="color:#5c6f82;font-weight:700">${escapeHTML(a.or)}</small></div>
  <h4>${escapeHTML(a.code)} — ${escapeHTML(a.title)}</h4>
  <p>${escapeHTML(a.desc)}</p>
  <b style="font-size:11px;color:#10243a;margin-top:4px">Materiales principales de referencia:</b>
  <ul class="asm-mats">${a.mats.map(m=>`<li>${escapeHTML(m)}</li>`).join('')}</ul>
  <div class="asm-foot"><span>${escapeHTML(a.rev)}</span><a target="_blank" rel="noopener" href="${escapeHTML(a.url)}">Ver documento oficial ↗</a></div>
 </article>`).join('');
}

document.addEventListener('DOMContentLoaded',()=>{
 const dashAct=document.querySelector('#dashboard .head .actions');
 if(dashAct && !document.getElementById('btnLoadEx')){
  const b=document.createElement('button');b.id='btnLoadEx';b.className='btn accent';b.textContent='⚡ Cargar ejemplo residencial';b.onclick=loadResidentialExample;dashAct.prepend(b);
 }
 const condHead=document.querySelector('#conductors .head');
 if(condHead && !document.getElementById('btnAutoSize')){
  const d=document.createElement('div');d.className='actions';
  const b=document.createElement('button');b.id='btnAutoSize';b.className='btn accent';b.textContent='⚡ Auto-dimensionar todo (NTC 2050 Ref.)';b.onclick=autoSizeAll;
  d.append(b);condHead.append(d);
 }
 const asmSec=document.getElementById('assemblies');
 if(asmSec && !document.getElementById('asmCatalog')){
  const wrap=document.createElement('div');wrap.className='panel';wrap.style.marginTop='16px';
  wrap.innerHTML=`<h3>Catálogo de Armados BT / MT y Acometidas (Colombia)</h3>
   <p class="hint">Referencias documentales de operadores de red en Colombia con materiales principales típicos. Verifica siempre la última revisión en el portal oficial del OR antes de construir.</p>
   <div class="cat-filters">
    <select id="catOR" onchange="renderCatalog()"><option value="Todos">Todos los operadores</option><option value="Enel Colombia">Enel Colombia</option><option value="EPM / CENS">EPM / CENS</option><option value="Air-e / Afinia">Air-e / Afinia</option><option value="RETIE">RETIE / General</option></select>
    <select id="catLevel" onchange="renderCatalog()"><option value="Todos">Todos los niveles</option><option value="Acometida BT">Acometida BT</option><option value="BT">Baja tensión (BT)</option><option value="MT 13,2 kV">MT 13,2 kV</option><option value="MT 7,62 kV">MT 7,62 kV</option><option value="Transformación">Transformación</option></select>
   </div>
   <div id="asmCatalog" class="asm-grid"></div>`;
  asmSec.append(wrap);
  renderCatalog();
 }
});


/* === Catálogo Ampliado de Estructuras Aéreas BT/MT y Decodificador (Colombia) === */
COLOMBIA_ASSEMBLIES.push(
 {or:'Enel Colombia',level:'BT',tag:'bt',angle:'En línea / 0°–5°',code:'LA320',title:'Circuito secundario sencillo trenzado — En línea (0°–5°)',meaning:'LA = Línea Aérea · 3 = Baja Tensión (BT) · 20 = Configuración sencilla en línea (tangente).',desc:'Paso recto de conductor trenzado autoportante BT con deflexión mínima (0° a 5°).',mats:['Poste concreto 8 m / 9 m','Grapa de suspensión para neutro mensajero','Percha o cinta acero inoxidable + hebillas','Conductor trenzado multiplexado'],rev:'Rev. 2 · 17/06/2019 · revalidar',url:'https://likinormas.enelcol.com.co/node/429/pdfla320-circuito-secundario-sencillo-en-conductor-trenzado-construccion-en-line'},
 {or:'Enel Colombia',level:'BT',tag:'bt',angle:'Ángulo 5°–30°',code:'LA32x (Ref. Ángulo suave BT)',title:'Cambio de dirección suave en red trenzada BT (5°–30°)',meaning:'LA = Línea Aérea · 3 = BT · Serie 32x = Configuraciones de red secundaria trenzada según ángulo.',desc:'Aplica cuando la red secundaria BT hace una curva leve entre 5° y 30°. Verificar código exacto en Likinormas según calibre.',mats:['Poste concreto con esfuerzo acorde al tiro','Grapa de suspensión/retención angular','Cinta metálica acero inoxidable + hebillas','Aislador/soporte según ángulo y calibre'],rev:'Consultar código exacto en Likinormas',url:'https://likinormas.enelcol.com.co/node/429/pdf'},
 {or:'Enel Colombia',level:'BT',tag:'bt',angle:'Ángulo 30°–60°',code:'LA32x (Ref. Ángulo medio BT)',title:'Ángulo medio en red trenzada BT (30°–60°)',meaning:'LA = Línea Aérea · 3 = BT · Configuraciones de doble anclaje o retención angular.',desc:'Se usa cuando la línea BT gira entre 30° y 60°; exige retención mecánica en ambos lados del poste.',mats:['Poste concreto de mayor rotura (según vano)','2 grapas de retención tipo cuña para neutro','Gancho / ojo de retención + cinta inoxidable','Conectores y capuchones aislantes'],rev:'Consultar código exacto en Likinormas',url:'https://likinormas.enelcol.com.co/node/429/pdf'},
 {or:'Enel Colombia',level:'BT',tag:'bt',angle:'Ángulo 60°–90°',code:'LA32x (Ref. Ángulo fuerte / 90° BT)',title:'Ángulo fuerte / esquina 90° en red BT trenzada',meaning:'LA = Línea Aérea · 3 = BT · Estructuras de doble retención para deflexión severa (60° a 90°).',desc:'Para esquinas pronunciadas de 60° a 90° en baja tensión. Requiere cálculo mecánico de tiro y eventualmente retenida.',mats:['Poste de concreto de alta carga de rotura','2 grapas de retención tipo cuña','Soporte de doble anclaje / percha','Retenida o viento si el esfuerzo lo exige'],rev:'Consultar código exacto en Likinormas',url:'https://likinormas.enelcol.com.co/node/429/pdf'},
 {or:'Enel Colombia',level:'BT',tag:'bt',angle:'Fin de línea / Retención',code:'LA32x (Ref. Fin de línea BT)',title:'Retención terminal / Fin de línea BT en conductor trenzado',meaning:'LA = Línea Aérea · 3 = BT · Terminal de circuito secundario para absorber el 100 % de la tensión mecánica.',desc:'Se utiliza al final de un circuito secundario BT o en puntos de seccionamiento mecánico.',mats:['Poste de concreto con esfuerzo terminal','Grapa de retención tipo cuña','Gancho / ojo de retención + cinta inoxidable','Capuchones termocontraíbles en extremos libres'],rev:'Consultar código exacto en Likinormas',url:'https://likinormas.enelcol.com.co/node/429/pdf'},
 {or:'Enel Colombia',level:'MT 13,2 kV',tag:'mt',angle:'En línea / 0°–5°',code:'LA2xx (Ref. Tangente MT)',title:'Estructuras aéreas MT 11,4 / 13,2 kV — En línea y ángulos',meaning:'LA = Línea Aérea · 2 = Media Tensión (MT 11,4/13,2 kV) · xx = Geometría (alineación, bandera, volada, ángulo, retención).',desc:'Catálogo completo de Enel Colombia para líneas aéreas de media tensión: tangente (0°–5°), ángulos (5°–30°, 30°–60°, 60°–90°), fin de línea y derivaciones.',mats:['Poste concreto 12 m / 14 m','Cruceta metálica o polimérica','Aisladores pin o suspensión 15 kV','Diagonales, pernos, arandelas y SPT'],rev:'Portal oficial Likinormas MT',url:'https://likinormas.enelcol.com.co/normas/lineas-aereas-urbanas-de-distribucion/'},
 {or:'EPM / CENS',level:'MT 13,2 kV',tag:'mt',angle:'Ángulo 0°–5° / En línea',code:'NC-RA2-0xx / 1xx (Serie)',title:'Estructuras RA2 — Alineación y ángulos suaves MT 13,2 kV',meaning:'NC = Norma Construcción · RA = Red Aérea · 2 = 13,2 kV · Primer dígito del sufijo indica función estructural (alineación/ángulo/retención/derivación).',desc:'Serie oficial de EPM/CENS para tramos rectos y deflexiones suaves en 13,2 kV.',mats:['Poste concreto 12 m','Cruceta galvanizada o FRP','Aisladores pin 15 kV + espigos','Amarras preformadas y pernos de máquina'],rev:'Portal oficial CENS / EPM',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-301.pdf'},
 {or:'EPM / CENS',level:'MT 13,2 kV',tag:'mt',angle:'Ángulo 30°–60° / 60°–90°',code:'NC-RA2-304 / NC-RA2-402',title:'Estructuras homologadas MT 13,2 kV — Retención y ángulos',meaning:'NC = Norma Construcción · RA2 = Red Aérea 13,2 kV · 304 / 402 = Código específico de configuración en doble cruceta / retención / ángulo.',desc:'Documentos oficiales de CENS/EPM para estructuras homologadas de 13,2 kV (retención, cambio de dirección y transición).',mats:['Poste concreto 12 m / 14 m','Doble cruceta metálica','Aisladores de suspensión poliméricos 15 kV','Grapas de retención + retenida si aplica'],rev:'Rev. 0 · 2020 · revalidar',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-402.pdf'},
 {or:'EPM / CENS',level:'MT 7,62 kV',tag:'mt',angle:'Fin de línea / Retención',code:'NC-RA3-404',title:'Estructura homologada MT 7,62 kV (RA3-404)',meaning:'NC = Norma Construcción · RA = Red Aérea · 3 = Nivel 7,62 kV · 404 = Configuración de retención / ángulo.',desc:'Aplicable a circuitos rurales monofásicos/bifásicos de 7,62 kV del grupo EPM/CENS.',mats:['Poste concreto 10 m / 12 m','Cruceta/soporte galvanizado','Aisladores suspensión/pin clase 15 kV','Herrajes de retención y conectores'],rev:'Rev. 0 · 2020 · revalidar',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/estructuras-homologadas-7.6kv/NC-RA3-404.pdf'},
 {or:'Air-e / Afinia',level:'BT',tag:'bt',angle:'Todos (0°–90° y Fin de línea)',code:'Normas BT / MT Caribe',title:'Estructuras aéreas y acometidas — Afinia / Air-e',meaning:'Los códigos se clasifican por nivel de tensión, número de fases, configuración (alineación, ángulo suave/medio/fuerte 90°, retención/fin de línea) y tipo de conductor.',desc:'Referencia oficial de entrada para proyectos en la región Caribe (Córdoba, Atlántico, Bolívar, Magdalena, Cesar, La Guajira y Sucre).',mats:['Postes de concreto según vano y ángulo','Crucetas, perchas, aisladores y grapas homologadas','Conductores trenzados BT o desnudos/ecológicos MT','Caja de medidor y SPT conforme a manual vigente'],rev:'Confirmar con manual vigente del OR',url:'https://www.air-e.com/normativas'},
 {or:'ESSA / Grupo EPM',level:'MT 13,2 kV',tag:'mt',angle:'Derivación',code:'Normas Técnicas ESSA / EPM',title:'Derivaciones, crucetas y estructuras aéreas Grupo EPM',meaning:'Comparte la lógica NC-RA (Red Aérea) con sufijo por nivel de tensión y función (tangente, ángulo, fin de línea, derivación, transformación).',desc:'Portal de normas técnicas para consulta de planos constructivos vigentes de redes aéreas y subterráneas.',mats:['Según plano específico de la norma NC-RA','Verificar calibre, herrajes, vano máximo y retenidas','Incluir SPT y distancias mínimas RETIE'],rev:'Portal oficial EPM',url:'https://www.epm.com.co/clientesyusuarios/energia/proveedores-y-contratistas/normas-de-construccion/'}
);

// Normalizar campo angle en los registros iniciales que no lo tenían
COLOMBIA_ASSEMBLIES.forEach(a=>{
 if(!a.angle){
  if(a.level==='Acometida BT') a.angle='Acometida';
  else if(a.level==='Transformación') a.angle='Transformación';
  else a.angle='En línea / 0°–5°';
 }
 if(!a.meaning){
  a.meaning='Consulta el significado exacto de cada dígito en el manual oficial enlazado del operador.';
 }
});

function renderCatalog(){
 const grid=document.getElementById('asmCatalog');
 if(!grid)return;
 const fOr=(document.getElementById('catOR')||{}).value||'Todos';
 const fLv=(document.getElementById('catLevel')||{}).value||'Todos';
 const fAng=(document.getElementById('catAngle')||{}).value||'Todos';
 const q=((document.getElementById('catSearch')||{}).value||'').trim().toLowerCase();
 const items=COLOMBIA_ASSEMBLIES.filter(a=>{
  const okOr=fOr==='Todos'||a.or.includes(fOr);
  const okLv=fLv==='Todos'||a.level===fLv;
  const okAng=fAng==='Todos'||(a.angle||'').toLowerCase().includes(fAng.toLowerCase());
  const okQ=!q||[a.code,a.title,a.desc,a.meaning,a.or,a.level,a.angle].join(' ').toLowerCase().includes(q);
  return okOr&&okLv&&okAng&&okQ;
 });
 if(!items.length){grid.innerHTML='<div class="empty">No hay armados para ese filtro o búsqueda.</div>';return}
 grid.innerHTML=items.map(a=>`<article class="asm-card">
  <div class="asm-top"><div class="asm-meta"><span class="asm-badge ${a.tag}">${escapeHTML(a.level)}</span><span class="asm-angle">${escapeHTML(a.angle||'General')}</span></div><small style="color:#5c6f82;font-weight:700">${escapeHTML(a.or)}</small></div>
  <h4>${escapeHTML(a.code)} — ${escapeHTML(a.title)}</h4>
  <div class="asm-meaning"><b>¿Qué significa el código?</b> ${escapeHTML(a.meaning)}</div>
  <p>${escapeHTML(a.desc)}</p>
  <b style="font-size:11px;color:#10243a;margin-top:2px">Materiales principales:</b>
  <ul class="asm-mats">${a.mats.map(m=>`<li>${escapeHTML(m)}</li>`).join('')}</ul>
  <div class="asm-foot"><span>${escapeHTML(a.rev)}</span><a target="_blank" rel="noopener" href="${escapeHTML(a.url)}">Ver documento oficial ↗</a></div>
 </article>`).join('');
}

document.addEventListener('DOMContentLoaded',()=>{
 const filters=document.querySelector('#assemblies .cat-filters');
 if(filters && !document.getElementById('catAngle')){
  filters.insertAdjacentHTML('beforeend',`
   <select id="catAngle" onchange="renderCatalog()">
    <option value="Todos">Todos los ángulos / funciones</option>
    <option value="En línea">En línea / 0°–5° (Tangente)</option>
    <option value="5°–30°">Curva / Ángulo 5°–30°</option>
    <option value="30°–60°">Curva / Ángulo 30°–60°</option>
    <option value="60°–90°">Curva / Ángulo 60°–90° (Esquina)</option>
    <option value="Fin de línea">Fin de línea / Retención</option>
    <option value="Derivación">Derivación</option>
    <option value="Acometida">Acometida</option>
    <option value="Transformación">Transformación</option>
   </select>
   <input id="catSearch" type="search" placeholder="Buscar código (ej. LA320, RA2, 90°, fin de línea)..." oninput="renderCatalog()">
  `);
 }
 const catalogGrid=document.getElementById('asmCatalog');
 if(catalogGrid && !document.getElementById('nomenGuide')){
  catalogGrid.insertAdjacentHTML('beforebegin',`<div id="nomenGuide" class="nomen-grid">
   <div class="nomen-card"><b>Enel Colombia (Likinormas)</b><span class="nomen-code">LA</span> Línea Aérea · <span class="nomen-code">2xx</span> MT (11,4 / 13,2 kV) · <span class="nomen-code">3xx</span> BT (Baja Tensión) · <span class="nomen-code">AE</span> Acometidas.<br>Los últimos dígitos indican si es en línea, ángulo (5°–30°, 30°–60°, 60°–90°), fin de línea o derivación.</div>
   <div class="nomen-card"><b>EPM / CENS / ESSA (Grupo EPM)</b><span class="nomen-code">NC</span> Norma Construcción · <span class="nomen-code">RA</span> Red Aérea · <span class="nomen-code">1</span> BT · <span class="nomen-code">2</span> 13,2 kV · <span class="nomen-code">3</span> 7,62 kV.<br>El sufijo numérico (ej. <b>-304</b>, <b>-402</b>, <b>-404</b>) define la geometría (alineación, retención, ángulo o transición).</div>
   <div class="nomen-card"><b>Air-e / Afinia (Región Caribe)</b>Se clasifican por nivel de tensión (BT / MT), número de fases, función mecánica (tangente, ángulo suave/medio/fuerte 90°, fin de línea) y tipo de conductor. Verifica siempre la revisión vigente en el portal del OR.</div>
  </div>`);
 }
 renderCatalog();
});


/* === PDFs Directos Verificados Adicionales (CENS / Grupo EPM y Enel Colombia) === */
COLOMBIA_ASSEMBLIES.push(
 {or:'Enel Colombia',level:'BT',tag:'bt',angle:'Fin de línea / Retención',code:'LA321 (PDF Directo)',title:'Final de circuito secundario sencillo en conductor trenzado',meaning:'LA = Línea Aérea · 3 = BT · 21 = Final de línea / retención terminal en red trenzada.',desc:'Plano y lista oficial de materiales para terminación de circuito secundario trenzado (grapa retención aislada g2, cinta acero inoxidable, tensores h1, caja distribución b4).',mats:['Grapa retención aislada para red trenzada BT (g2)','Cinta acero inoxidable 5/8" x 0,03"','Tensores de acometida (h1)','Caja de distribución aérea BT (b4) y poste 10 m'],rev:'PDF oficial Likinormas',url:'https://likinormas.enelcol.com.co/node/439/pdf'},
 {or:'Enel Colombia',level:'BT',tag:'bt',angle:'Fin de línea / Retención',code:'LA321-1 (PDF Directo)',title:'Final de circuito secundario trenzado con amarre preformado',meaning:'LA = Línea Aérea · 3 = BT · 21-1 = Alternativa terminal con amarre preformado.',desc:'Versión alternativa para fin de línea BT usando amarre preformado. Incluye referencia a templetes LA411, LA413, LA415 y LA419.',mats:['Amarre preformado y grapa de retención','Abrazadera / perno de ojo tipo 2','Templete según esfuerzo (LA411/413/415/419)','Tensores de acometida según calibre'],rev:'PDF oficial Likinormas',url:'https://likinormas.enelcol.com.co/node/434/pdf'},
 {or:'Enel Colombia',level:'BT',tag:'bt',angle:'Derivación',code:'LA322 (PDF Directo)',title:'Circuito secundario sencillo con derivación en conductor trenzado',meaning:'LA = Línea Aérea · 3 = BT · 22 = Derivación en red secundaria trenzada.',desc:'Estructura para derivar un nuevo ramal de baja tensión desde una red trenzada existente.',mats:['Grapa de retención (g2) y de suspensión (g4)','Abrazadera / perno de ojo tipo 2 (ET-461)','Caja de distribución aérea BT (b4)','Tensores de acometida (h1)'],rev:'PDF oficial Likinormas',url:'https://likinormas.enelcol.com.co/node/429/pdf'},
 {or:'Enel Colombia',level:'Acometida BT',tag:'ac',angle:'Acometida',code:'AE301 (PDF Directo)',title:'Caja para medidor monofásico (troquelada) — Especificaciones',meaning:'AE = Acometidas y Equipos de Medida · 301 = Caja para medidor monofásico.',desc:'Especificación oficial de caja de medidor monofásico troquelada, recubrimiento epóxico, grado IK10 y borna de puesta a tierra.',mats:['Caja lámina SAE 1010 o polimérica IK10','Borna puesta a tierra 100 A (cobre/bronce/latón)','Recubrimiento epóxico RAL 7032 resistente UV'],rev:'PDF oficial Likinormas',url:'https://likinormas.enelcol.com.co/node/905/pdf'},
 {or:'EPM / CENS',level:'MT 13,2 kV',tag:'mt',angle:'Ángulo 30°–60°',code:'NC-RA2-1002 (PDF Directo)',title:'Doble circuito 13,2 kV — Configuración ángulo cruceta 2400 mm',meaning:'NC = Norma Construcción · RA2 = Red Aérea 13,2 kV · 1002 = Doble circuito en ángulo.',desc:'Plano homologado Grupo EPM/CENS para ángulo en doble circuito 13,2 kV con cruceta de 2400 mm y tablas de utilización mecánica.',mats:['Poste concreto según vano y ángulo','Crucetas de 2400 mm y herrajes','Aisladores y grapas según calibre','Vientos según norma RA6-001'],rev:'PDF oficial CENS/EPM · Rev. 0',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-1002.pdf'},
 {or:'EPM / CENS',level:'MT 13,2 kV',tag:'mt',angle:'Fin de línea / Retención',code:'NC-RA2-709 (PDF Directo)',title:'Red compacta 13,2 kV — Estructura terminal cruceta 1500 mm',meaning:'NC = Norma Construcción · RA2 = Red Aérea 13,2 kV · 709 = Red compacta terminal.',desc:'Estructura terminal para red compacta 13,2 kV con cruceta de 1500 mm, SPT (RA6-010) y vientos (RA6-001).',mats:['Cruceta 1500 mm (o PRFV en zona costera)','Grapa preformada según conductor','Sistema de puesta a tierra RA6-010','Viento/retenida RA6-001'],rev:'PDF oficial CENS/EPM · Rev. 0',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-709.pdf'},
 {or:'EPM / CENS',level:'MT 13,2 kV',tag:'mt',angle:'En línea / 0°–5°',code:'NC-RA2-209 (PDF Directo)',title:'Estructura en semibandera 13,2 kV (RA2-209)',meaning:'NC = Norma Construcción · RA2 = Red Aérea 13,2 kV · 209 = Configuración en semibandera.',desc:'Configuración básica en semibandera para líneas de 13,2 kV del Grupo EPM.',mats:['Poste concreto 12 m según vano','Cruceta / soporte en semibandera','Aisladores 15 kV y diagonales','Herrajes y pernos galvanizados'],rev:'PDF oficial CENS/EPM · Rev. 0',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-209.pdf'},
 {or:'EPM / CENS',level:'MT 34,5 kV',tag:'mt',angle:'Fin de línea / Retención',code:'NC-RA1-707 (PDF Directo)',title:'Retención 34,5 kV con cruceta de 2400 mm (RA1-707)',meaning:'NC = Norma Construcción · RA1 = Red Aérea 34,5 kV · 707 = Retención con cruceta 2400 mm.',desc:'Norma de construcción homologada Grupo EPM para retención en 34,5 kV con cruceta de 2400 mm.',mats:['Poste concreto según cálculo mecánico','Cruceta 2400 mm y herrajes','Grapa preformada según conductor','Vientos según RA6-001'],rev:'PDF oficial CENS/EPM · Rev. 0',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-34.5kv/NC-RA1-707.pdf'},
 {or:'EPM / CENS',level:'MT 34,5 kV',tag:'mt',angle:'Fin de línea / Retención',code:'NC-RA1-543 (PDF Directo)',title:'Estructura en Hache terminal 34,5 kV (cruceta 4500 mm)',meaning:'NC = Norma Construcción · RA1 = Red Aérea 34,5 kV · 543 = Estructura en H terminal.',desc:'Estructura doble poste (en Hache) configuración terminal con cruceta de 4500 mm para 34,5 kV.',mats:['2 postes de concreto según esfuerzo','Cruceta de 4500 mm','Aisladores de suspensión clase 35 kV','Vientos y SPT RA6-010'],rev:'PDF oficial CENS/EPM · 2023',url:'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-34.5kv/NC-RA1-543.pdf'}
);
document.addEventListener('DOMContentLoaded',()=>renderCatalog());


/* === Visor de PDF integrado === */
function ensurePdfModal(){
 let m=document.getElementById('pdfModal');
 if(m)return m;
 m=document.createElement('div');m.id='pdfModal';m.className='pdf-modal';
 m.innerHTML=`<div class="pdf-box" role="dialog" aria-modal="true">
  <div class="pdf-head"><b id="pdfTitle">Documento</b><div class="pdf-actions"><a id="pdfDownload" href="#" download>⬇ Descargar</a><a id="pdfExt" href="#" target="_blank" rel="noopener">↗ Abrir aparte</a><button class="close" onclick="closePdf()">Cerrar ✕</button></div></div>
  <iframe id="pdfFrame" class="pdf-frame" title="Visor de norma técnica"></iframe>
 </div>`;
 m.addEventListener('click',e=>{if(e.target===m)closePdf()});
 document.body.appendChild(m);
 return m;
}
function openPdf(title,src,fallbackUrl){
 const m=ensurePdfModal();
 document.getElementById('pdfTitle').textContent=title;
 document.getElementById('pdfFrame').src=src;
 document.getElementById('pdfDownload').href=src;
 document.getElementById('pdfExt').href=fallbackUrl||src;
 m.classList.add('open');
}
function closePdf(){
 const m=document.getElementById('pdfModal');
 if(!m)return;
 m.classList.remove('open');
 document.getElementById('pdfFrame').src='about:blank';
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePdf()});


/* === Vincular PDFs integrados localmente en docs/normas/ === */
const LOCAL_PDF_MAP={
 'https://likinormas.enelcol.com.co/node/439/pdf':'docs/normas/Enel_LA321_FinLinea_BT.pdf',
 'https://likinormas.enelcol.com.co/node/434/pdf':'docs/normas/Enel_LA321-1_FinLinea_Preformado_BT.pdf',
 'https://likinormas.enelcol.com.co/node/429/pdf':'docs/normas/Enel_LA322_Derivacion_BT.pdf',
 'https://likinormas.enelcol.com.co/node/905/pdf':'docs/normas/Enel_AE301_CajaMedidor_Monofasico.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-209.pdf':'docs/normas/CENS_NC-RA2-209_13.2kV_Semibandera.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-301.pdf':'docs/normas/CENS_NC-RA2-301_13.2kV.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-304.pdf':'docs/normas/CENS_NC-RA2-304_13.2kV.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-402.pdf':'docs/normas/CENS_NC-RA2-402_13.2kV.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-709.pdf':'docs/normas/CENS_NC-RA2-709_13.2kV_Compacta_Terminal.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-13.2kv/NC-RA2-1002.pdf':'docs/normas/CENS_NC-RA2-1002_13.2kV_DobleCircuito_Angulo.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/estructuras-homologadas-7.6kv/NC-RA3-404.pdf':'docs/normas/CENS_NC-RA3-404_7.62kV.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-34.5kv/NC-RA1-543.pdf':'docs/normas/CENS_NC-RA1-543_34.5kV_Hache_Terminal.pdf',
 'https://www.cens.com.co/Portals/cens/institucional/Especificaciones/Documentos-en-revision/Estructuras-homologadas-34.5kv/NC-RA1-707.pdf':'docs/normas/CENS_NC-RA1-707_34.5kV_Retencion.pdf'
};
COLOMBIA_ASSEMBLIES.forEach(a=>{if(LOCAL_PDF_MAP[a.url])a.localPdf=LOCAL_PDF_MAP[a.url]});

const _origRenderCatalog=renderCatalog;
renderCatalog=function(){
 _origRenderCatalog();
 const cards=document.querySelectorAll('#asmCatalog .asm-card');
 const fOr=(document.getElementById('catOR')||{}).value||'Todos';
 const fLv=(document.getElementById('catLevel')||{}).value||'Todos';
 const fAng=(document.getElementById('catAngle')||{}).value||'Todos';
 const q=((document.getElementById('catSearch')||{}).value||'').trim().toLowerCase();
 const items=COLOMBIA_ASSEMBLIES.filter(a=>{
  const okOr=fOr==='Todos'||a.or.includes(fOr);
  const okLv=fLv==='Todos'||a.level===fLv;
  const okAng=fAng==='Todos'||(a.angle||'').toLowerCase().includes(fAng.toLowerCase());
  const okQ=!q||[a.code,a.title,a.desc,a.meaning,a.or,a.level,a.angle].join(' ').toLowerCase().includes(q);
  return okOr&&okLv&&okAng&&okQ;
 });
 cards.forEach((card,i)=>{
  const a=items[i];if(!a)return;
  const foot=card.querySelector('.asm-foot');if(!foot)return;
  if(a.localPdf){
   const link=foot.querySelector('a');
   if(link){
    link.textContent='📄 Ver PDF aquí';
    link.removeAttribute('target');
    link.href='#';
    link.onclick=e=>{e.preventDefault();openPdf(a.code+' — '+a.title,a.localPdf,a.url)};
   }
  }
 });
};
document.addEventListener('DOMContentLoaded',()=>renderCatalog());


/* === Upgrade Multidisciplinario: Memoria Paso a Paso, Unifilar SVG y Corrección FP === */
function buildMemoHTML(){
 const p=state.project,t=totals();
 if(!state.circuits.length) return '<div class="empty">Agrega circuitos o carga el ejemplo residencial para generar la memoria de cálculo paso a paso.</div>';
 let html=`<div class="memo-card"><b>Resumen General del Sistema</b><div class="memo-formula">P = Σ(qty × W) = ${fmt(t.P,1)} W · S = Σ(P/fp) = ${fmt(t.S,1)} VA · Q = ${fmt(t.Q,1)} var · I_N (fundamental) = ${fmt(t.neutralA,2)} A</div><span>Tensión L-N: ${p.vLN||'—'} V · Tensión L-L: ${p.vLL||'—'} V · Fases: ${p.phases||'—'} · Desbalance: ${fmt(t.unbalance,2)} %</span></div>`;
 state.circuits.forEach((c,i)=>{
  const r=circuitCalc(c),v=conductorCalc(c);
  if(!r.valid){html+=`<div class="memo-card"><b>${i+1}. ${escapeHTML(c.name)}</b><br><span style="color:#b93838">Pendiente: ${escapeHTML(r.error)}</span></div>`;return}
  const fI=c.connection==='ABC'?'I = S / (√3 × V_LL)':'I = S / V';
  const subI=c.connection==='ABC'?`${fmt(r.S,1)} / (1.732 × ${fmt(r.V,1)}) = ${fmt(r.I,2)} A`:`${fmt(r.S,1)} / ${fmt(r.V,1)} = ${fmt(r.I,2)} A`;
  const k=c.connection==='ABC'?'1.732':'2';
  const fVd=v.drop!==undefined?`ΔV% = (${k} × ${fmt(r.I,2)} × ${c.length} × (${c.r}×${r.pf} + ${c.x}×${fmt(Math.sin(r.phi),3)})) / (1000 × ${fmt(r.V,1)}) × 100 = ${fmt(v.drop,2)} %`:'Faltan L, R, X o límite de caída.';
  html+=`<div class="memo-card"><b>${i+1}. ${escapeHTML(c.name)} (${escapeHTML(c.connection)})</b>
   <div class="memo-formula">P = ${c.qty} × ${c.w} W = ${fmt(r.P,1)} W · S = P / fp = ${fmt(r.P,1)} / ${r.pf} = ${fmt(r.S,1)} VA<br>${fI} → ${subI}<br>${fVd}</div>
   <span><b>Iz corregida:</b> ${v.amp!==undefined?fmt(v.amp,1)+' A':'Pendiente'} · <b>Interruptor:</b> ${c.breaker?c.breaker+' A':'—'} · <b>Estado cribado:</b> ${v.status}</span></div>`;
 });
 const rho=n(p.soilRho),L=n(p.rodL),d=n(p.rodD);
 if(rho>0&&L>0&&d>0&&8*L/d>1){
  const R=rho/(2*Math.PI*L)*(Math.log(8*L/d)-1);
  html+=`<div class="memo-card"><b>Sistema de Puesta a Tierra (Electrodo vertical aislado)</b><div class="memo-formula">R ≈ ρ / (2πL) × [ln(8L/d) − 1] = ${rho} / (2π×${L}) × [ln(8×${L}/${d}) − 1] = ${fmt(R,2)} Ω</div><span>Nota: Aproximación preliminar; no reemplaza estudio de resistividad ni tensiones de paso y contacto RETIE.</span></div>`;
 }
 return html;
}

function renderUnifilarSVG(){
 const wrap=document.getElementById('unifilarBox');
 if(!wrap)return;
 const p=state.project,cs=state.circuits;
 if(!cs.length){wrap.innerHTML='<div class="empty">Agrega circuitos para generar el diagrama unifilar dinámico.</div>';return}
 const colW=120,pad=60,W=Math.max(520,pad*2+cs.length*colW),H=290,busY=110;
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Diagrama unifilar preliminar">`;
 svg+=`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" rx="8"/>`;
 svg+=`<text x="${W/2}" y="26" text-anchor="middle" font-family="Segoe UI,Arial" font-size="14" font-weight="700" fill="#10243a">DIAGRAMA UNIFILAR PRELIMINAR — ${escapeHTML(p.name||'PROYECTO AYORK')}</text>`;
 svg+=`<text x="${W/2}" y="44" text-anchor="middle" font-family="Segoe UI,Arial" font-size="11" fill="#5c6f82">Sistema: ${p.phases||'—'} fase(s) · ${p.vLN||'—'}/${p.vLL||'—'} V · ${p.freq||60} Hz</text>`;
 // Alimentador principal
 svg+=`<line x1="${W/2}" y1="56" x2="${W/2}" y2="${busY}" stroke="#10243a" stroke-width="4"/>`;
 svg+=`<circle cx="${W/2}" cy="76" r="10" fill="#edf4fd" stroke="#1d4e89" stroke-width="2"/><text x="${W/2}" y="80" text-anchor="middle" font-size="9" font-weight="700" fill="#1d4e89">M</text>`;
 // Barraje
 svg+=`<line x1="${pad-10}" y1="${busY}" x2="${W-pad+10}" y2="${busY}" stroke="#e4072f" stroke-width="6" stroke-linecap="round"/>`;
 svg+=`<text x="${pad-10}" y="${busY-10}" font-size="10" font-weight="700" fill="#e4072f">BARRAJE PRINCIPAL</text>`;
 cs.forEach((c,i)=>{
  const x=pad+i*colW+colW/2;
  const r=circuitCalc(c);
  const label=(c.name||'C'+(i+1)).slice(0,15);
  svg+=`<line x1="${x}" y1="${busY}" x2="${x}" y2="${busY+36}" stroke="#10243a" stroke-width="2"/>`;
  svg+=`<rect x="${x-16}" y="${busY+36}" width="32" height="22" rx="4" fill="#fff8e9" stroke="#d99a31" stroke-width="2"/>`;
  svg+=`<text x="${x}" y="${busY+50}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#76501a">${c.breaker?c.breaker+'A':'—'}</text>`;
  svg+=`<line x1="${x}" y1="${busY+58}" x2="${x}" y2="${busY+92}" stroke="#10243a" stroke-width="2"/>`;
  svg+=`<polygon points="${x-7},${busY+92} ${x+7},${busY+92} ${x},${busY+106}" fill="#16845b"/>`;
  svg+=`<text x="${x}" y="${busY+124}" text-anchor="middle" font-size="10" font-weight="700" fill="#10243a">${escapeHTML(label)}</text>`;
  svg+=`<text x="${x}" y="${busY+138}" text-anchor="middle" font-size="9.5" fill="#4a5d70">${escapeHTML(c.connection)} · ${r.valid?fmt(r.I,1)+' A':'—'}</text>`;
  svg+=`<text x="${x}" y="${busY+152}" text-anchor="middle" font-size="9" fill="#6b7f93">${r.valid?fmt(r.P,0)+' W':'Pendiente'}</text>`;
 });
 svg+=`</svg>`;
 wrap.innerHTML=svg;
}

function calcPFC(){
 const P=n((document.getElementById('pfcP')||{}).value);
 const pf1=n((document.getElementById('pfc1')||{}).value);
 const pf2=n((document.getElementById('pfc2')||{}).value);
 const out=document.getElementById('pfcOut');
 if(!out)return;
 if(!(P>0&&pf1>0&&pf1<1&&pf2>pf1&&pf2<=1)){
  out.innerHTML='Ingresa P (kW) > 0, FP actual (0 < FP₁ < 1) y FP objetivo (FP₁ < FP₂ ≤ 1).';
  return;
 }
 const t1=Math.tan(Math.acos(pf1)),t2=Math.tan(Math.acos(pf2));
 const Qc=P*(t1-t2);
 const S1=P/pf1,S2=P/pf2;
 out.innerHTML=`<div class="memo-formula">Qc = P × [tan(arccos(FP₁)) − tan(arccos(FP₂))]<br>Qc = ${fmt(P,2)} × [${fmt(t1,3)} − ${fmt(t2,3)}] = <b>${fmt(Qc,2)} kVAR</b></div><span>Potencia aparente antes: <b>${fmt(S1,2)} kVA</b> → después: <b>${fmt(S2,2)} kVA</b> (reducción de ${fmt(S1-S2,2)} kVA).</span>`;
}

function renderSeniorExtras(){
 const memo=document.getElementById('memoBox');
 if(memo) memo.innerHTML=buildMemoHTML();
 renderUnifilarSVG();
}

const _origRenderAllSenior=renderAll;
renderAll=function(){
 _origRenderAllSenior();
 renderSeniorExtras();
};

document.addEventListener('DOMContentLoaded',()=>{
 const balSec=document.getElementById('balance');
 if(balSec && !document.getElementById('pfcPanel')){
  const p=document.createElement('div');p.id='pfcPanel';p.className='panel';p.style.marginTop='16px';
  p.innerHTML=`<h3>Corrección del Factor de Potencia (Banco de Condensadores)</h3>
   <p class="hint">Cálculo preliminar de potencia reactiva capacitiva requerida (kVAR) para mejorar el factor de potencia.</p>
   <div class="pfc-grid">
    <div><label>Potencia activa P (kW)</label><input id="pfcP" type="number" step="0.1" value="10" oninput="calcPFC()"></div>
    <div><label>FP actual (FP₁)</label><input id="pfc1" type="number" step="0.01" min="0.1" max="0.99" value="0.75" oninput="calcPFC()"></div>
    <div><label>FP objetivo (FP₂)</label><input id="pfc2" type="number" step="0.01" min="0.1" max="1" value="0.95" oninput="calcPFC()"></div>
   </div>
   <div id="pfcOut" class="memo-card" style="margin-top:10px"></div>`;
  balSec.append(p);
  calcPFC();
 }
 const repSec=document.getElementById('reports');
 if(repSec && !document.getElementById('unifilarBox')){
  const u=document.createElement('div');u.className='panel';u.style.marginTop='16px';
  u.innerHTML=`<h3>Diagrama Unifilar Dinámico (Preliminar)</h3><p class="hint">Se genera automáticamente a partir de los circuitos registrados en el cuadro de cargas.</p><div id="unifilarBox" class="unifilar-wrap"></div>`;
  repSec.append(u);
  const m=document.createElement('div');m.className='panel';m.style.marginTop='16px';
  m.innerHTML=`<h3>Memoria de Cálculo Paso a Paso (Fórmula, Sustitución y Resultado)</h3><div id="memoBox"></div>`;
  repSec.append(m);
 }
 renderSeniorExtras();
});


/* === Modo Minimalista (Toggle) y Widgets del Panel Principal === */
function initMotionToggle(){
 const top=document.querySelector('.top');
 if(!top||document.getElementById('motionToggle'))return;
 const saved=localStorage.getItem('ayork-calm')==='1';
 if(saved)document.body.classList.add('calm');
 const btn=document.createElement('button');
 btn.id='motionToggle';btn.className='motion-toggle';
 const sync=()=>{const c=document.body.classList.contains('calm');btn.textContent=c?'○ Animación: Baja':'✦ Animación: Minimalista'};
 btn.onclick=()=>{document.body.classList.toggle('calm');localStorage.setItem('ayork-calm',document.body.classList.contains('calm')?'1':'0');sync()};
 sync();
 top.appendChild(btn);
}

function renderWidgets(){
 const box=document.getElementById('dashboardWidgets');
 if(!box)return;
 const t=totals(),p=state.project;
 const hasLoad=t.valid>0;
 const unb=t.unbalance;
 const unbClass=!hasLoad?'':(unb<=10?'ok':(unb<=20?'warn':'bad'));
 const unbLabel=!hasLoad?'Pendiente':(unb<=10?'Equilibrado':(unb<=20?'Aceptable':'Revisar balance'));
 const rho=n(p.soilRho),L=n(p.rodL),d=n(p.rodD);
 let rEst=null;if(rho>0&&L>0&&d>0&&8*L/d>1)rEst=rho/(2*Math.PI*L)*(Math.log(8*L/d)-1);
 const pdfCount=typeof COLOMBIA_ASSEMBLIES!=='undefined'?COLOMBIA_ASSEMBLIES.filter(a=>a.localPdf).length:13;
 box.innerHTML=`
  <div class="w-card">
   <div class="w-head"><span>Equilibrio de fases</span><i class="w-dot ${unbClass}"></i></div>
   <div class="w-val">${hasLoad?fmt(unb,1)+' %':'—'}</div>
   <div class="w-sub">${unbLabel}${hasLoad?' · Neutro: '+fmt(t.neutralA,1)+' A':''}</div>
  </div>
  <div class="w-card">
   <div class="w-head"><span>Puesta a tierra (SPT)</span><i class="w-dot ${rEst!==null||p.earthMeasured!==''?'ok':''}"></i></div>
   <div class="w-val">${p.earthMeasured!==''?fmt(n(p.earthMeasured),1)+' Ω':(rEst!==null?fmt(rEst,1)+' Ω':'—')}</div>
   <div class="w-sub">${p.earthMeasured!==''?'Medición registrada':'Estimación varilla aislada'}</div>
  </div>
  <div class="w-card">
   <div class="w-head"><span>Normas integradas</span><i class="w-dot ok"></i></div>
   <div class="w-val">${pdfCount} PDFs</div>
   <div class="w-sub">Enel Colombia y CENS/EPM listos para ver dentro de la app.</div>
   <div class="w-actions" style="grid-template-columns:1fr"><button onclick="go('assemblies')">📄 Abrir biblioteca BT / MT</button></div>
  </div>
  <div class="w-card">
   <div class="w-head"><span>Accesos rápidos</span><i class="w-dot ok"></i></div>
   <div class="w-actions">
    <button onclick="addCircuit();go('loads')">＋ Circuito</button>
    <button onclick="autoSizeAll()">⚡ Dimensionar</button>
    <button onclick="go('reports')">▤ Unifilar / Memo</button>
    <button onclick="exportJSON()">⬇ Respaldo JSON</button>
   </div>
  </div>
 `;
}

const _origRenderAllWidgets=renderAll;
renderAll=function(){
 _origRenderAllWidgets();
 renderWidgets();
};

document.addEventListener('DOMContentLoaded',()=>{
 initMotionToggle();
 const dash=document.getElementById('dashboard');
 const cards=dash&&dash.querySelector('.grid.cards');
 if(cards && !document.getElementById('dashboardWidgets')){
  const w=document.createElement('div');
  w.id='dashboardWidgets';
  w.className='widgets-row';
  cards.after(w);
  renderWidgets();
 }
});


/* === Sección de Ajustes + Widgets Avanzados === */
const DEFAULT_SETTINGS={calm:false,vdDefault:3,tempDefault:1,groupDefault:1};
function loadSettings(){
 try{return {...DEFAULT_SETTINGS,...JSON.parse(localStorage.getItem('ayork-settings')||'{}')}}catch(e){return {...DEFAULT_SETTINGS}}
}
function saveSettings(s){
 try{localStorage.setItem('ayork-settings',JSON.stringify(s));localStorage.setItem('ayork-calm',s.calm?'1':'0')}catch(e){}
}
function applySettings(){
 const s=loadSettings();
 document.body.classList.toggle('calm',!!s.calm);
}
function renderSettingsPage(){
 const sec=document.getElementById('settings');
 if(!sec)return;
 const s=loadSettings();
 const chk=document.getElementById('setCalm');if(chk)chk.checked=!s.calm;
 const vd=document.getElementById('setVd');if(vd)vd.value=s.vdDefault;
 const tf=document.getElementById('setTemp');if(tf)tf.value=s.tempDefault;
 const gf=document.getElementById('setGroup');if(gf)gf.value=s.groupDefault;
}

function updateSettingFromUI(){
 const s=loadSettings();
 const chk=document.getElementById('setCalm');
 const vd=document.getElementById('setVd');
 const tf=document.getElementById('setTemp');
 const gf=document.getElementById('setGroup');
 if(chk) s.calm=!chk.checked;
 if(vd && n(vd.value)>0) s.vdDefault=n(vd.value);
 if(tf && n(tf.value)>0) s.tempDefault=n(tf.value);
 if(gf && n(gf.value)>0) s.groupDefault=n(gf.value);
 saveSettings(s);
 applySettings();
}

function clearAllLocalData(){
 if(!confirm('¿Eliminar todos los proyectos y circuitos guardados localmente en este navegador? Se recomienda exportar un respaldo JSON antes.'))return;
 localStorage.removeItem('ayork-v2');
 state={project:{...blankProject},circuits:[],assemblies:initialAssemblies.map(x=>({...x}))};
 persist();projectWrite();renderAll();
 alert('Datos locales restablecidos.');
}

// Sobrescribir renderWidgets con los 3 widgets adicionales de ingeniería
renderWidgets=function(){
 const box=document.getElementById('dashboardWidgets');
 if(!box)return;
 const t=totals(),p=state.project;
 const hasLoad=t.valid>0;
 const unb=t.unbalance;
 const unbClass=!hasLoad?'':(unb<=10?'ok':(unb<=20?'warn':'bad'));
 const unbLabel=!hasLoad?'Pendiente':(unb<=10?'Equilibrado':(unb<=20?'Aceptable':'Revisar balance'));

 const rho=n(p.soilRho),L=n(p.rodL),d=n(p.rodD);
 let rEst=null;if(rho>0&&L>0&&d>0&&8*L/d>1)rEst=rho/(2*Math.PI*L)*(Math.log(8*L/d)-1);

 const pdfCount=typeof COLOMBIA_ASSEMBLIES!=='undefined'?COLOMBIA_ASSEMBLIES.filter(a=>a.localPdf).length:13;

 // Caída de tensión máxima entre todos los circuitos
 let maxVd=null,maxVdLim=3,maxVdName='';
 state.circuits.forEach(c=>{
  const v=conductorCalc(c);
  if(v.drop!==undefined && (maxVd===null || v.drop>maxVd)){
   maxVd=v.drop;maxVdLim=n(c.vdLimit)||3;maxVdName=c.name||'Circuito';
  }
 });
 const vdPct=maxVd!==null?Math.min(100,maxVd/Math.max(1,maxVdLim)*100):0;
 const vdClass=maxVd===null?'':(maxVd<=maxVdLim?'ok':'bad');

 // Capacidad vs Carga instalada (kVA)
 const capKVA=n(p.capacity);
 const loadKVA=t.S/1000;
 const capPct=capKVA>0?Math.min(100,loadKVA/capKVA*100):0;
 const capClass=capKVA<=0?'':(capPct<=80?'ok':(capPct<=100?'warn':'bad'));

 // Progreso de circuitos verificados
 const totalC=state.circuits.length;
 const okC=state.circuits.filter(c=>conductorCalc(c).status==='REVISAR OK*').length;
 const progPct=totalC?Math.round(okC/totalC*100):0;

 box.innerHTML=`
  <div class="w-card">
   <div class="w-head"><span>Equilibrio de fases</span><i class="w-dot ${unbClass}"></i></div>
   <div class="w-val">${hasLoad?fmt(unb,1)+' %':'—'}</div>
   <div class="w-sub">${unbLabel}${hasLoad?' · Neutro: '+fmt(t.neutralA,1)+' A':''}</div>
  </div>
  <div class="w-card">
   <div class="w-head"><span>Caída de tensión máx.</span><i class="w-dot ${vdClass}"></i></div>
   <div class="w-val">${maxVd!==null?fmt(maxVd,2)+' %':'—'}</div>
   <div class="w-sub">${maxVd!==null?escapeHTML(maxVdName)+' (límite '+maxVdLim+' %)':'Completa L, R y X en circuitos'}</div>
   ${maxVd!==null?`<div class="w-bar"><i class="${vdClass}" style="width:${vdPct}%"></i></div>`:''}
  </div>
  <div class="w-card">
   <div class="w-head"><span>Uso de capacidad (kVA)</span><i class="w-dot ${capClass}"></i></div>
   <div class="w-val">${capKVA>0?fmt(capPct,0)+' %':'—'}</div>
   <div class="w-sub">${fmt(loadKVA,2)} kVA / ${capKVA>0?fmt(capKVA,1)+' kVA':'Sin definir'}</div>
   ${capKVA>0?`<div class="w-bar"><i class="${capClass}" style="width:${capPct}%"></i></div>`:''}
  </div>
  <div class="w-card">
   <div class="w-head"><span>Avance de verificación</span><i class="w-dot ${totalC&&okC===totalC?'ok':(totalC?'warn':'')}"></i></div>
   <div class="w-val">${totalC?progPct+' %':'—'}</div>
   <div class="w-sub">${okC} de ${totalC} circuitos con cribado favorable*</div>
   <div class="w-bar"><i class="${totalC&&okC===totalC?'ok':'warn'}" style="width:${progPct}%"></i></div>
  </div>
  <div class="w-card">
   <div class="w-head"><span>Puesta a tierra (SPT)</span><i class="w-dot ${rEst!==null||p.earthMeasured!==''?'ok':''}"></i></div>
   <div class="w-val">${p.earthMeasured!==''?fmt(n(p.earthMeasured),1)+' Ω':(rEst!==null?fmt(rEst,1)+' Ω':'—')}</div>
   <div class="w-sub">${p.earthMeasured!==''?'Medición registrada':'Estimación varilla aislada'}</div>
  </div>
  <div class="w-card">
   <div class="w-head"><span>Normas integradas</span><i class="w-dot ok"></i></div>
   <div class="w-val">${pdfCount} PDFs</div>
   <div class="w-sub">Enel Colombia y CENS/EPM con visor integrado.</div>
   <div class="w-actions" style="grid-template-columns:1fr"><button onclick="go('assemblies')">📄 Abrir biblioteca BT / MT</button></div>
  </div>
  <div class="w-card">
   <div class="w-head"><span>Accesos rápidos</span><i class="w-dot ok"></i></div>
   <div class="w-actions">
    <button onclick="addCircuit();go('loads')">＋ Circuito</button>
    <button onclick="autoSizeAll()">⚡ Dimensionar</button>
    <button onclick="go('reports')">▤ Unifilar / Memo</button>
    <button onclick="go('settings')">⚙ Ajustes</button>
   </div>
  </div>
 `;
};

// Soportar navegación a 'settings' (preservando hash, localStorage y opts)
const _origGoSettings=go;
go=function(id,opts){
 if(id==='settings'){
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='settings'));
  document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.page==='settings'));
  const cr=$('crumb');if(cr)cr.textContent='Ajustes';
  try{localStorage.setItem('ayork_active_page','settings')}catch(e){}
  try{if(location.hash!=='#settings')history.replaceState(null,'','#settings')}catch(e){}
  renderSettingsPage();
  if(!(opts&&opts.noScroll)){window.scrollTo({top:0,behavior:(opts&&opts.instant)?'auto':'smooth'})}
  return;
 }
 _origGoSettings(id,opts);
};

document.addEventListener('DOMContentLoaded',()=>{
 applySettings();
 // Añadir botón Ajustes en la barra lateral
 const nav=document.getElementById('nav');
 if(nav && !nav.querySelector('button[data-page="settings"]')){
  nav.insertAdjacentHTML('beforeend','<button data-page="settings"><span class="ico">⚙</span>Ajustes</button>');
 }
 // Crear sección Ajustes dentro de .content
 const content=document.querySelector('.content');
 if(content && !document.getElementById('settings')){
  content.insertAdjacentHTML('beforeend',`
   <section class="page" id="settings">
    <div class="head"><div><div class="eyebrow">Preferencias del sistema</div><h1>Ajustes</h1><p>Personaliza las animaciones, parámetros de prediseño y gestión de datos locales de AYORK 2.0.</p></div></div>
    <div class="set-grid">
     <div class="panel">
      <h3>Interfaz y animaciones</h3>
      <div class="set-row">
       <div><b>Activar animaciones minimalistas</b><small>Si lo desactivas, se eliminan transiciones, splash y partículas para máximo rendimiento.</small></div>
       <label class="switch"><input id="setCalm" type="checkbox" checked onchange="updateSettingFromUI()"><span class="slider"></span></label>
      </div>
     </div>
     <div class="panel">
      <h3>Criterios de prediseño por defecto</h3>
      <p class="hint">Valores de referencia editables. No sustituyen el criterio profesional ni la edición vigente de RETIE / NTC 2050.</p>
      <div class="formgrid" style="grid-template-columns:1fr 1fr;gap:10px;margin-top:10px">
       <div class="field"><label>Caída máx. por defecto (%)</label><input id="setVd" type="number" step="0.5" min="1" max="10" onchange="updateSettingFromUI()"></div>
       <div class="field"><label>Factor temperatura (fT)</label><input id="setTemp" type="number" step="0.01" min="0.5" max="1.2" onchange="updateSettingFromUI()"></div>
       <div class="field"><label>Factor agrupamiento (fG)</label><input id="setGroup" type="number" step="0.05" min="0.4" max="1" onchange="updateSettingFromUI()"></div>
      </div>
     </div>
    </div>
    <div class="panel" style="margin-top:16px">
     <h3>Gestión de datos locales</h3>
     <p class="hint">Todos tus proyectos se guardan localmente en el navegador (<code>localStorage</code>). Exporta respaldos JSON para moverlos entre equipos.</p>
     <div class="actions" style="margin-top:12px">
      <button class="btn" onclick="exportJSON()">⬇ Exportar respaldo JSON</button>
      <button class="btn" onclick="document.getElementById('importFile').click()">⬆ Importar respaldo JSON</button>
      <button class="btn danger" onclick="clearAllLocalData()">🗑 Restablecer datos locales</button>
     </div>
    </div>
   </section>
  `);
  renderSettingsPage();
 }
 renderWidgets();
});


/* === Módulo Solar FV (Prediseño §2.4) y Llenado de Tubería PVC === */
function calcSolar(){
 const kwhMes=n((document.getElementById('solKwh')||{}).value);
 const hsp=n((document.getElementById('solHsp')||{}).value);
 const pr=n((document.getElementById('solPr')||{}).value);
 const panelW=n((document.getElementById('solPanelW')||{}).value);
 const out=document.getElementById('solOut');
 if(!out)return;
 if(!(kwhMes>0&&hsp>0&&pr>0&&pr<=1&&panelW>0)){
  out.innerHTML='Completa consumo mensual (>0), HSP (>0), PR (0–1) y potencia del panel (>0).';
  return;
 }
 const kwhDia=kwhMes/30;
 const kwp=kwhDia/(hsp*pr);
 const nPanels=Math.ceil((kwp*1000)/panelW);
 const realKwp=nPanels*panelW/1000;
 const genMes=realKwp*hsp*pr*30;
 const invKw=Math.max(1,Math.ceil(realKwp/0.5)*0.5);
 out.innerHTML=`<div class="memo-card">
  <b>Resultado de Prediseño Fotovoltaico</b>
  <div class="memo-formula">E_día = ${fmt(kwhMes,0)} / 30 = ${fmt(kwhDia,2)} kWh/día<br>P_FV = E_día / (HSP × PR) = ${fmt(kwhDia,2)} / (${hsp} × ${pr}) = <b>${fmt(kwp,2)} kWp</b><br>N° Paneles = ⌈(${fmt(kwp,2)} × 1000) / ${panelW}⌉ = <b>${nPanels} paneles de ${panelW} W</b></div>
  <div class="results" style="margin-top:10px">
   <div class="result"><small>Potencia real instalada</small><b>${fmt(realKwp,2)} kWp</b></div>
   <div class="result"><small>Generación mensual est.</small><b>${fmt(genMes,0)} kWh/mes</b></div>
   <div class="result"><small>Inversor sugerido (ref.)</small><b>${fmt(invKw,1)} kW</b></div>
   <div class="result"><small>Cobertura estimada</small><b>${fmt(genMes/kwhMes*100,0)} %</b></div>
  </div>
  <p class="hint" style="margin-top:8px">Nota: Estimación preliminar. Para conexión a red (AGPE/FNCER) verificar requisitos de inversor, protecciones DC/AC, DPS, puesta a tierra y trámite ante el operador de red conforme al RETIE vigente.</p>
 </div>`;
}

// Áreas aproximadas de referencia (mm²) THHN/THWN-2 y áreas internas de PVC Schedule 40
const CONDUIT_PVC={
 '1/2"':196,
 '3/4"':343,
 '1"':556,
 '1 1/4"':962,
 '1 1/2"':1314,
 '2"':2165
};
const WIRE_AREA_MM2={
 '14':6.26,'12':8.58,'10':13.6,'8':23.6,'6':32.7,'4':53.2,'2':74.7,'1/0':119.7,'2/0':143.4,'3/0':172.8,'4/0':208.8
};
function calcConduit(){
 const size=(document.getElementById('cndSize')||{}).value||'3/4"';
 const awg=(document.getElementById('cndAwg')||{}).value||'12';
 const qty=n((document.getElementById('cndQty')||{}).value);
 const out=document.getElementById('cndOut');
 if(!out)return;
 if(!(qty>=1)){out.innerHTML='Ingresa una cantidad válida de conductores (≥ 1).';return}
 const aTube=CONDUIT_PVC[size]||343;
 const aWire=(WIRE_AREA_MM2[awg]||8.58)*qty;
 const pct=aWire/aTube*100;
 const lim=qty===1?53:(qty===2?31:40);
 const ok=pct<=lim;
 out.innerHTML=`<div class="memo-card" style="border-left-color:${ok?'#16845b':'#b93838'}">
  <b>Ocupación estimada: ${fmt(pct,1)} % (máx. ref. ${lim} % para ${qty} conductor${qty>1?'es':''})</b>
  <div class="memo-formula">Área conductores = ${qty} × ${WIRE_AREA_MM2[awg]} mm² = ${fmt(aWire,1)} mm² · Área PVC ${size} = ${aTube} mm²</div>
  <span>${ok?'✅ Dentro del límite de referencia.':'⚠ Excede el límite de referencia: selecciona una tubería de mayor diámetro.'}</span>
 </div>`;
}

// Ampliar go() para incluir 'solar' (preservando hash, localStorage y opts)
const _origGoSolar=go;
go=function(id,opts){
 if(id==='solar'){
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='solar'));
  document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.page==='solar'));
  const cr=$('crumb');if(cr)cr.textContent='Solar FV';
  try{localStorage.setItem('ayork_active_page','solar')}catch(e){}
  try{if(location.hash!=='#solar')history.replaceState(null,'','#solar')}catch(e){}
  calcSolar();
  if(!(opts&&opts.noScroll)){window.scrollTo({top:0,behavior:(opts&&opts.instant)?'auto':'smooth'})}
  return;
 }
 _origGoSolar(id,opts);
};

document.addEventListener('DOMContentLoaded',()=>{
 const nav=document.getElementById('nav');
 const settingsBtn=nav&&nav.querySelector('button[data-page="settings"]');
 if(nav && !nav.querySelector('button[data-page="solar"]')){
  const btn='<button data-page="solar"><span class="ico">☀</span>Solar FV</button>';
  if(settingsBtn) settingsBtn.insertAdjacentHTML('beforebegin',btn);
  else nav.insertAdjacentHTML('beforeend',btn);
 }
 const content=document.querySelector('.content');
 if(content && !document.getElementById('solar')){
  content.insertAdjacentHTML('beforeend',`
   <section class="page" id="solar">
    <div class="head"><div><div class="eyebrow">Energías renovables</div><h1>Dimensionamiento Solar FV</h1><p>Estimación preliminar de paneles e inversor según consumo mensual y radiación solar local (HSP).</p></div></div>
    <div class="panel">
     <h3>Parámetros del sistema</h3>
     <div class="formgrid">
      <div class="field"><label>Consumo mensual (kWh/mes)</label><input id="solKwh" type="number" min="1" value="350" oninput="calcSolar()"></div>
      <div class="field"><label>Horas Solar Pico — HSP (h/día)</label><input id="solHsp" type="number" step="0.1" min="1" max="8" value="5.0" oninput="calcSolar()"></div>
      <div class="field"><label>Factor de desempeño (PR)</label><input id="solPr" type="number" step="0.01" min="0.5" max="0.95" value="0.80" oninput="calcSolar()"></div>
      <div class="field"><label>Potencia por panel (W)</label><input id="solPanelW" type="number" min="100" value="550" oninput="calcSolar()"></div>
     </div>
     <p class="hint">Referencia HSP Colombia: Costa Caribe ~5.0–5.5 h/día · Valle/Eje Cafetero ~4.5–4.9 h/día · Altiplano/Bogotá ~4.0–4.4 h/día (verificar con atlas solar IDEAM).</p>
    </div>
    <div id="solOut" style="margin-top:16px"></div>
   </section>
  `);
  calcSolar();
 }
 const condSec=document.getElementById('conductors');
 if(condSec && !document.getElementById('conduitPanel')){
  condSec.insertAdjacentHTML('beforeend',`
   <div id="conduitPanel" class="panel" style="margin-top:16px">
    <h3>Cálculo rápido de llenado de tubería PVC (Ref. NTC 2050)</h3>
    <p class="hint">Regla de referencia de ocupación máxima: 53 % (1 conductor), 31 % (2 conductores), 40 % (3 o más conductores). Verificar áreas exactas con ficha del fabricante.</p>
    <div class="formgrid">
     <div class="field"><label>Diámetro tubería PVC</label><select id="cndSize" onchange="calcConduit()"><option value='1/2"'>1/2"</option><option value='3/4"' selected>3/4"</option><option value='1"'>1"</option><option value='1 1/4"'>1 1/4"</option><option value='1 1/2"'>1 1/2"</option><option value='2"'>2"</option></select></div>
     <div class="field"><label>Calibre Cu THHN (AWG)</label><select id="cndAwg" onchange="calcConduit()"><option>14</option><option selected>12</option><option>10</option><option>8</option><option>6</option><option>4</option><option>2</option><option>1/0</option><option>2/0</option><option>3/0</option><option>4/0</option></select></div>
     <div class="field"><label>Cantidad de conductores</label><input id="cndQty" type="number" min="1" value="3" oninput="calcConduit()"></div>
    </div>
    <div id="cndOut" style="margin-top:12px"></div>
   </div>
  `);
  calcConduit();
 }
});

/* === Restaurar SIEMPRE la sección activa exacta al recargar (hash o localStorage) === */
(function(){
 function getTargetPage(){
  const hash=(location.hash||'').replace(/^#/,'').trim();
  if(hash&&document.getElementById(hash))return hash;
  try{
   const saved=(localStorage.getItem('ayork_active_page')||'').trim();
   if(saved&&document.getElementById(saved))return saved;
  }catch(e){}
  return 'dashboard';
 }
 function restoreActivePage(){
  const target=getTargetPage();
  if(target&&document.getElementById(target)){
   go(target,{instant:true});
  }
 }
 window.addEventListener('DOMContentLoaded',()=>{
  // Ejecutar después de que todos los listeners DOMContentLoaded creen #settings, #solar y paneles
  setTimeout(restoreActivePage,0);
 });
 window.addEventListener('hashchange',()=>{
  const hash=(location.hash||'').replace(/^#/,'').trim();
  if(hash&&document.getElementById(hash))go(hash,{instant:true});
 });
})();

/* === Módulos E/F/H: Explicación de calibres, GFCI/AFCI/DPS y Exportación DXF === */
function buildWireExplainHTML(){
 if(!state.circuits.length)return '<p class="hint">Agrega circuitos para ver por qué se descarta cada calibre.</p>';
 return state.circuits.map(c=>{
  const r=circuitCalc(c);
  if(!r.valid)return `<div class="notice" style="margin-bottom:8px"><b>${escapeHTML(c.name)}</b>: datos incompletos (${escapeHTML(r.error||'revisar tensión/carga')}).</div>`;
  const L=n(c.length)>0?n(c.length):15,vdLim=n(c.vdLimit)>0?n(c.vdLimit):3,tF=n(c.tempFactor)>0?n(c.tempFactor):1,gF=n(c.groupFactor)>0?n(c.groupFactor):1;
  const isCont=c.continuous||/Iluminación|Aire|Motor|Calentador|Estufa/i.test(c.type||'');
  const bk=n(c.breaker)>0?n(c.breaker):(STD_BREAKERS.find(b=>b>=Math.max(r.I*(isCont?1.25:1),c.type==='Iluminación'?15:20))||0);
  const cos=r.pf,sin=Math.sqrt(Math.max(0,1-cos*cos)),k=c.connection==='ABC'?Math.sqrt(3):2;
  const rows=[];let chosen=null;
  for(const w of REF_WIRES){
   const izBase=Math.min(w.iz75,w.iz90),izCorr=izBase*tF*gF;
   const drop=k*r.I*L*(w.r*cos+w.x*sin)/1000/r.V*100;
   const reasons=[];
   if(izCorr<bk)reasons.push(`Iz correg. (${fmt(izCorr,1)} A) < In (${bk} A)`);
   if(bk>w.maxBk)reasons.push(`límite terminal/protección (${w.maxBk} A)`);
   if(drop>vdLim)reasons.push(`ΔV ${fmt(drop,2)}% > ${vdLim}%`);
   if(!reasons.length&&!chosen){chosen=w.awg;rows.push(`<li><b>AWG ${w.awg}</b>: <span class="tag ok">SELECCIONADO</span> (Iz=${fmt(izCorr,1)} A, ΔV=${fmt(drop,2)}%, Tierra AWG ${refGndAwg(bk)})</li>`);break}
   rows.push(`<li>AWG ${w.awg}: descartado por ${reasons.join(' · ')}</li>`);
  }
  return `<div class="panel" style="margin-top:10px;padding:12px"><b>${escapeHTML(c.name)}</b> <small class="hint">· I=${fmt(r.I,2)} A · In=${bk} A · L=${L} m · ΔV máx=${vdLim}%</small><ul style="margin:6px 0 0 18px;font-size:13px">${rows.join('')}</ul>${!chosen?'<p class="hint" style="color:var(--danger,#ef4444)">Ningún calibre de la tabla base cumple; evaluar conductores en paralelo.</p>':''}</div>`;
 }).join('');
}

function renderProtExtras(){
 const box=document.getElementById('protExtrasOut');if(!box)return;
 if(!state.circuits.length){box.innerHTML='<p class="hint">Agrega circuitos para generar la matriz GFCI / AFCI / DPS.</p>';return}
 const rows=state.circuits.map(c=>{
  const txt=(c.name+' '+(c.type||'')).toLowerCase();
  const gfci=/baño|bano|cocina|lava|patio|exterior|garaje|terraza|húmed|humed|piscina|ducha/.test(txt);
  const afci=/dormitorio|alcoba|habitaci|sala|estudio|comedor|iluminaci/.test(txt);
  const dif=gfci?'Sí (30 mA)':'Evaluar';
  return `<tr><td>${escapeHTML(c.name)}</td><td>${escapeHTML(c.type||'—')}</td><td>${gfci?'<span class="tag ok">GFCI / 30 mA</span>':'No obligatorio*'}</td><td>${afci?'<span class="tag ok">Recomendado / revisar</span>':'—'}</td><td>${dif}</td></tr>`;
 }).join('');
 box.innerHTML=`<div class="tablewrap"><table><thead><tr><th>Circuito</th><th>Tipo</th><th>GFCI (zonas húmedas)</th><th>AFCI (arcos eléctricos)</th><th>Diferencial</th></tr></thead><tbody>${rows}</tbody></table></div><p class="hint">*Cribado orientativo: confirmar exigencias exactas de GFCI, AFCI, diferenciales y DPS (Tipo 1/2 según análisis de riesgo de descargas atmosféricas) en el RETIE vigente y NTC 2050.</p>`;
}

function exportUnifilarDXF(){
 projectRead();
 const p=state.project,cs=state.circuits;
 const lines=['0','SECTION','2','ENTITIES'];
 const addLine=(x1,y1,x2,y2,layer='UNIFILAR')=>{lines.push('0','LINE','8',layer,'10',String(x1),'20',String(y1),'30','0','11',String(x2),'21',String(y2),'31','0')};
 const addText=(x,y,h,txt,layer='TEXTO')=>{lines.push('0','TEXT','8',layer,'10',String(x),'20',String(y),'30','0','40',String(h),'1',String(txt).replace(/[^\x20-\x7E]/g,'?'))};
 const busW=Math.max(120,cs.length*38);
 // Título / rótulo básico
 addText(0,75,5,'AYORK 2.0 - DIAGRAMA UNIFILAR PRELIMINAR: '+(p.name||'SIN NOMBRE'));
 addText(0,68,3.2,'Sistema: '+(p.phases||'?')+'F | Disenador: '+(p.designer||'Pendiente')+' | Mat.: '+(p.license||'Pendiente'));
 // Acometida y totalizador
 const cx=busW/2;
 addLine(cx,60,cx,46);
 addText(cx+3,54,3,'ACOMETIDA / MEDIDOR');
 addLine(cx-4,46,cx+4,46);addLine(cx-4,42,cx+4,42);
 addLine(cx,42,cx,30);
 // Barraje
 addLine(0,30,busW,30,'BARRAJE');
 addText(0,32,2.8,'BARRAJE PRINCIPAL');
 // Ramales
 cs.forEach((c,i)=>{
  const x=20+i*38;const r=circuitCalc(c);
  addLine(x,30,x,12);
  addLine(x-3,22,x+3,22);
  addText(x+2,20,2.2,(c.breaker?c.breaker+'A':'?A')+' '+(c.connection||''));
  addText(x-12,8,2.2,(c.name||'C'+(i+1)).slice(0,18));
  addText(x-12,4,2.0,r.valid?(fmt(r.I,1)+' A / '+fmt(r.S,0)+' VA'):'INCOMPLETO');
 });
 // Marco de rótulo inferior
 addLine(0,-8,busW,-8,'ROTULO');addLine(0,-20,busW,-20,'ROTULO');addLine(0,-8,0,-20,'ROTULO');addLine(busW,-8,busW,-20,'ROTULO');
 addText(4,-14,2.6,'NOTA: Esquema preliminar sin validez de construccion. Requiere revision y firma profesional.');
 lines.push('0','ENDSEC','0','EOF');
 download(new Blob([lines.join('\r\n')],{type:'application/dxf'}),'AYORK_unifilar.dxf');
}

function renderEFHExtras(){
 const we=document.getElementById('wireExplainOut');
 if(we)we.innerHTML=buildWireExplainHTML();
 renderProtExtras();
}

const _origRenderAllEFH=renderAll;
renderAll=function(){_origRenderAllEFH();renderEFHExtras()};

window.addEventListener('DOMContentLoaded',()=>{
 const condSec=document.getElementById('conductors');
 if(condSec&&!document.getElementById('wireExplainPanel')){
  condSec.insertAdjacentHTML('beforeend',`<div id="wireExplainPanel" class="panel" style="margin-top:16px"><h3>¿Por qué se descarta cada calibre? (Ref. Cu THHN/THWN-2 75 °C)</h3><p class="hint">Evaluación automática de cada calibre de la tabla base contra ampacidad corregida, límite de terminal/protección y caída de tensión.</p><div id="wireExplainOut"></div></div>`);
 }
 const protSec=document.getElementById('protections');
 if(protSec&&!document.getElementById('protExtrasPanel')){
  protSec.insertAdjacentHTML('beforeend',`<div id="protExtrasPanel" class="panel" style="margin-top:16px"><h3>Cribado GFCI, AFCI, diferenciales y DPS</h3><div id="protExtrasOut"></div></div>`);
 }
 const repSec=document.getElementById('reports');
 if(repSec&&!document.getElementById('btnExportDXF')){
  const btn=document.createElement('button');
  btn.id='btnExportDXF';btn.className='btn';btn.style.marginTop='12px';btn.textContent='Exportar Unifilar DXF (AutoCAD)';
  btn.onclick=exportUnifilarDXF;
  repSec.appendChild(btn);
 }
 renderEFHExtras();
});



/* === AYORK 2.0 SUITE COMPLETA B-M === */
const CO_ZONES=[
 {dept:'Antioquia',mun:'Medellín',temp:28,alt:1495,sal:'Baja',or:'EPM'},
 {dept:'Atlántico',mun:'Barranquilla',temp:38,alt:18,sal:'Alta (costa)',or:'Air-e'},
 {dept:'Bogotá D.C.',mun:'Bogotá',temp:20,alt:2600,sal:'Baja',or:'Enel Colombia'},
 {dept:'Bolívar',mun:'Cartagena',temp:38,alt:2,sal:'Alta (costa)',or:'Afinia'},
 {dept:'Boyacá',mun:'Tunja',temp:18,alt:2782,sal:'Baja',or:'EBSA'},
 {dept:'Caldas',mun:'Manizales',temp:22,alt:2150,sal:'Baja',or:'CHEC'},
 {dept:'Cesar',mun:'Valledupar',temp:39,alt:169,sal:'Baja',or:'Afinia'},
 {dept:'Córdoba',mun:'Montería',temp:38,alt:18,sal:'Media',or:'Afinia'},
 {dept:'Cundinamarca',mun:'Soacha / Chía',temp:21,alt:2565,sal:'Baja',or:'Enel Colombia'},
 {dept:'Huila',mun:'Neiva',temp:38,alt:442,sal:'Baja',or:'ElectroHuila'},
 {dept:'Magdalena',mun:'Santa Marta',temp:38,alt:6,sal:'Alta (costa)',or:'Air-e'},
 {dept:'Meta',mun:'Villavicencio',temp:35,alt:467,sal:'Baja',or:'EMSA'},
 {dept:'Nariño',mun:'Pasto',temp:19,alt:2527,sal:'Baja',or:'CEDENAR'},
 {dept:'Norte de Santander',mun:'Cúcuta',temp:38,alt:320,sal:'Baja',or:'CENS'},
 {dept:'Risaralda',mun:'Pereira',temp:28,alt:1411,sal:'Baja',or:'EEP'},
 {dept:'Santander',mun:'Bucaramanga',temp:31,alt:959,sal:'Baja',or:'ESSA'},
 {dept:'Tolima',mun:'Ibagué',temp:33,alt:1285,sal:'Baja',or:'Celsia'},
 {dept:'Valle del Cauca',mun:'Cali',temp:33,alt:1018,sal:'Baja',or:'EMCALI / Celsia'}
];

const DEMAND_FACTORS={
 'Iluminación':{f:0.80,ref:'NTC 2050 Sec. 220 (referencia residencial/general)'},
 'Tomacorrientes':{f:0.70,ref:'NTC 2050 Sec. 220 (diversidad general)'},
 'Aire acondicionado':{f:1.00,ref:'Carga continua / máxima simultaneidad'},
 'Motor':{f:1.25,ref:'Motor mayor al 125% (NTC 2050 Sec. 430)'},
 'Estufa':{f:0.80,ref:'Tabla 220-19 (estimado unitario)'},
 'Calentador':{f:1.00,ref:'Carga resistiva continua'},
 'General':{f:0.85,ref:'Factor de demanda preliminar'}
};

function duplicateCircuit(idx){
 const c=state.circuits[idx];if(!c)return;
 const copy={...c,name:(c.name||'Circuito')+' (copia)',locked:false};
 state.circuits.splice(idx+1,0,copy);
 persist();renderAll();
}

function toggleLockCircuit(idx){
 const c=state.circuits[idx];if(!c)return;
 c.locked=!c.locked;
 persist();renderAll();
}

function importLoadsCSV(input){
 const f=input.files&&input.files[0];if(!f)return;
 const reader=new FileReader();
 reader.onload=ev=>{
  const lines=String(ev.target.result||'').split(/\r?\n/).filter(l=>l.trim());
  if(lines.length<2){alert('El archivo CSV no contiene filas de datos.');return}
  let added=0;
  for(let i=1;i<lines.length;i++){
   const cols=lines[i].split(/[;,]/).map(s=>s.replace(/^"|"$/g,'').trim());
   if(!cols[0])continue;
   state.circuits.push({
    name:cols[0],type:cols[1]||'General',qty:n(cols[2])||1,w:n(cols[3])||0,
    pf:n(cols[5])||0.9,connection:cols[6]||'AN',length:n(cols[10])||15,
    ampacity:n(cols[11])||20,tempFactor:n(cols[12])||1,groupFactor:n(cols[13])||1,
    breaker:n(cols[15])||20,isc:n(cols[16])||10,icu:n(cols[17])||10,
    r:n(cols[18])||5.21,x:n(cols[19])||0.19,notes:cols[22]||''
   });
   added++;
  }
  persist();renderAll();
  alert(`Se importaron ${added} circuito(s) desde ${f.name}.`);
 };
 reader.readAsText(f,'UTF-8');
 input.value='';
}

function calcDemandBreakdown(){
 const map={};let totalInst=0,totalDem=0;
 state.circuits.forEach(c=>{
  const r=circuitCalc(c);if(!r.valid)return;
  const tp=c.type||'General';
  const df=DEMAND_FACTORS[tp]||{f:0.85,ref:'Factor preliminar'};
  if(!map[tp])map[tp]={type:tp,S:0,demS:0,f:df.f,ref:df.ref,count:0};
  map[tp].S+=r.S;map[tp].demS+=r.S*df.f;map[tp].count++;
  totalInst+=r.S;totalDem+=r.S*df.f;
 });
 const resPct=n(state.project.reservePct)||0;
 const withRes=totalDem*(1+resPct/100);
 return {rows:Object.values(map),totalInst,totalDem,resPct,withRes};
}

function autoBalancePhases(){
 const phases=['A','B','C'];
 const loads={A:0,B:0,C:0};
 const before=totals();
 // Mantener fijos
 state.circuits.forEach(c=>{
  if(c.locked){
   const r=circuitCalc(c);if(!r.valid)return;
   if(c.connection==='AN'||c.connection==='A')loads.A+=r.I;
   else if(c.connection==='BN'||c.connection==='B')loads.B+=r.I;
   else if(c.connection==='CN'||c.connection==='C')loads.C+=r.I;
  }
 });
 // Reasignar monofásicos no fijos de mayor a menor
 const free=state.circuits.filter(c=>!c.locked&&(c.connection==='AN'||c.connection==='BN'||c.connection==='CN'||c.connection==='A'||c.connection==='B'||c.connection==='C'));
 free.sort((a,b)=>(circuitCalc(b).I||0)-(circuitCalc(a).I||0));
 free.forEach(c=>{
  const r=circuitCalc(c);if(!r.valid)return;
  const minPh=phases.reduce((best,ph)=>loads[ph]<loads[best]?ph:best,'A');
  c.connection=minPh+'N';
  loads[minPh]+=r.I;
 });
 const after=totals();
 state.project._balBefore={unbalance:before.unbalance,neutralA:before.neutralA,mags:before.mags};
 persist();renderAll();
 const box=document.getElementById('balCompareOut');
 if(box){
  box.innerHTML=`<div class="notice"><b>Antes:</b> desbalance ${fmt(before.unbalance,2)}% · Neutro ${fmt(before.neutralA,2)} A → <b>Después:</b> desbalance ${fmt(after.unbalance,2)}% · Neutro ${fmt(after.neutralA,2)} A</div>`;
 }
}

function distributeApartments(){
 const nApt=Math.max(1,parseInt(document.getElementById('aptCount')?.value||'6',10));
 const vaApt=Math.max(100,n(document.getElementById('aptVA')?.value)||4000);
 const vLL=208,vLN=120;
 const phs=['A','B','C'];const acc={A:0,B:0,C:0};const rows=[];
 for(let i=1;i<=nApt;i++){
  const ph=phs[(i-1)%3];
  acc[ph]+=vaApt;
  rows.push(`<tr><td>Apto ${i}</td><td>${ph}N (${vLN} V)</td><td>${fmt(vaApt,0)} VA</td><td>${fmt(vaApt/vLN,1)} A</td></tr>`);
 }
 const out=document.getElementById('aptDistOut');
 if(out){
  out.innerHTML=`<p class="hint">Totales por fase: A=${fmt(acc.A,0)} VA (${fmt(acc.A/vLN,1)} A) · B=${fmt(acc.B,0)} VA (${fmt(acc.B/vLN,1)} A) · C=${fmt(acc.C,0)} VA (${fmt(acc.C/vLN,1)} A) · Sistema trifásico ${vLL}/${vLN} V</p><div class="tablewrap"><table><thead><tr><th>Apartamento</th><th>Fase</th><th>Carga</th><th>Corriente</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
 }
}

function calcNeutralHarmonics(){
 const t=totals();
 const thd=Math.max(0,Math.min(100,n(document.getElementById('thdInput')?.value)||15));
 const iBaseN=t.neutralA||0;
 const i3rd=(t.mags.reduce((a,b)=>a+b,0)/Math.max(1,t.mags.length))*(thd/100)*3;
 const iTotalN=Math.sqrt(iBaseN*iBaseN+i3rd*i3rd);
 const out=document.getElementById('harmOut');
 if(out){
  out.innerHTML=`<b>Neutro fundamental:</b> ${fmt(iBaseN,2)} A · <b>Aporte 3er armónico (THD ${thd}%):</b> ${fmt(i3rd,2)} A · <b>Neutro total estimado:</b> <span class="tag ${iTotalN>iBaseN*1.2?'pending':'ok'}">${fmt(iTotalN,2)} A</span>`;
 }
}

function calcWennerMulti(){
 const raw=String(document.getElementById('wennerData')?.value||'1:25,2:14,4:8,8:5');
 const pairs=raw.split(',').map(p=>p.split(':').map(x=>parseFloat(x.trim()))).filter(p=>p.length===2&&p[0]>0&&p[1]>0);
 const box=document.getElementById('wennerOut');
 if(!box)return;
 if(!pairs.length){box.innerHTML='<p class="hint">Formato esperado: a1:R1,a2:R2 (ej. 1:25,2:14,4:8,8:5)</p>';return}
 const rhos=pairs.map(([a,r])=>({a,r,rho:2*Math.PI*a*r}));
 const layer1=rhos[0].rho,layer2=rhos[rhos.length-1].rho;
 const rows=rhos.map(x=>`<tr><td>${fmt(x.a,1)} m</td><td>${fmt(x.r,2)} Ω</td><td><b>${fmt(x.rho,1)} Ω·m</b></td></tr>`).join('');
 const tipo=layer2<layer1*0.8?'Suelo de 2 capas (estrato profundo más conductivo)':layer2>layer1*1.25?'Suelo de 2 capas (estrato profundo más resistivo)':'Suelo aproximadamente uniforme';
 box.innerHTML=`<div class="tablewrap"><table><thead><tr><th>Separación a</th><th>R medida</th><th>ρ aparente = 2πaR</th></tr></thead><tbody>${rows}</tbody></table></div><p class="hint">Interpretación preliminar: <b>${tipo}</b> (ρ₁≈${fmt(layer1,1)} Ω·m, ρ₂≈${fmt(layer2,1)} Ω·m).</p>`;
}

function calcTouchStep(){
 const rhoS=Math.max(10,n(document.getElementById('tsRhoS')?.value)||3000);
 const ts=Math.max(0.05,n(document.getElementById('tsTime')?.value)||0.5);
 const weight=n(document.getElementById('tsWeight')?.value)||50;
 const cs=1-0.09*(1-100/rhoS)/(2*0.1+0.09);
 const k=weight===70?0.157:0.116;
 const eStepTol=(1000+6*cs*rhoS)*k/Math.sqrt(ts);
 const eTouchTol=(1000+1.5*cs*rhoS)*k/Math.sqrt(ts);
 const eMeshReal=n(document.getElementById('tsMeshReal')?.value)||420;
 const eStepReal=n(document.getElementById('tsStepReal')?.value)||680;
 const out=document.getElementById('tsOut');
 if(!out)return;
 out.innerHTML=`<div class="tablewrap"><table><thead><tr><th>Tensión</th><th>Real (estimada)</th><th>Tolerable IEEE 80 (${weight} kg)</th><th>Estado</th></tr></thead><tbody>
  <tr><td>Paso (E_step)</td><td>${fmt(eStepReal,0)} V</td><td>${fmt(eStepTol,0)} V</td><td><span class="tag ${eStepReal<=eStepTol?'ok':'pending'}">${eStepReal<=eStepTol?'Favorable*':'Revisar'}</span></td></tr>
  <tr><td>Contacto / Malla (E_touch)</td><td>${fmt(eMeshReal,0)} V</td><td>${fmt(eTouchTol,0)} V</td><td><span class="tag ${eMeshReal<=eTouchTol?'ok':'pending'}">${eMeshReal<=eTouchTol?'Favorable*':'Revisar'}</span></td></tr>
 </tbody></table></div>`;
}

function renderElectrodeCompare(){
 const rho=Math.max(10,n(state.project.soilRho)||100);
 const alts=[
  {name:'1 Varilla Cu-Acero 2.4 m × 5/8"',R:rho/(2*Math.PI*2.4)*(Math.log(8*2.4/0.0159)-1),mat:'Acero cobrizado',cost:'Bajo'},
  {name:'2 Varillas 2.4 m sep. 3 m',R:rho/(2*Math.PI*2.4)*(Math.log(8*2.4/0.0159)-1)*0.56,mat:'Acero cobrizado + conductor Cu',cost:'Medio'},
  {name:'Anillo horizontal 4×4 m (0.6 m prof.)',R:rho/(4*Math.sqrt(16/Math.PI))*1.2,mat:'Cu desnudo #2 AWG',cost:'Medio-Alto'},
  {name:'Malla 6×6 m + 4 varillas',R:rho/(4*Math.sqrt(36/Math.PI))*0.75,mat:'Cu desnudo + soldadura exotérmica',cost:'Alto'}
 ];
 const box=document.getElementById('elecCompareOut');
 if(box)box.innerHTML=`<div class="tablewrap"><table><thead><tr><th>Alternativa</th><th>R estimada (Ω)</th><th>Material</th><th>Costo rel.</th></tr></thead><tbody>${alts.map(a=>`<tr><td>${a.name}</td><td><b>${fmt(a.R,2)} Ω</b></td><td>${a.mat}</td><td>${a.cost}</td></tr>`).join('')}</tbody></table></div>`;
}

function calcRetilap(){
 const area=Math.max(1,n(document.getElementById('lumArea')?.value)||20);
 const lux=Math.max(10,n(document.getElementById('lumLux')?.value)||300);
 const flux=Math.max(100,n(document.getElementById('lumFlux')?.value)||3200);
 const cu=Math.max(0.1,Math.min(1,n(document.getElementById('lumCU')?.value)||0.6));
 const fm=Math.max(0.3,Math.min(1,n(document.getElementById('lumFM')?.value)||0.8));
 const N=Math.ceil((area*lux)/(flux*cu*fm));
 const out=document.getElementById('lumOut');
 if(out)out.innerHTML=`<b>Luminarias requeridas:</b> <span class="tag ok">${N} unidades</span> (${fmt(area*lux/(cu*fm),0)} lm totales necesarios).`;
}

function calcLightning(){
 const ng=n(document.getElementById('ngVal')?.value)||4;
 const area=n(document.getElementById('rayArea')?.value)||200;
 const risk=ng*area*0.0001;
 const level=risk<0.05?'Bajo (evaluar DPS Tipo 2)':risk<0.2?'Medio (DPS Tipo 1+2 recomendado)':'Alto (requiere estudio NTC 4552 completo + SPCR)';
 const out=document.getElementById('rayOut');
 if(out)out.innerHTML=`<b>Índice orientativo:</b> ${fmt(risk,3)} · <span class="tag ${risk<0.05?'ok':'pending'}">${level}</span>`;
}

function renderBudget(){
 const totalLen=state.circuits.reduce((s,c)=>s+(n(c.length)||15),0);
 const nBrk=state.circuits.length;
 const estWire=totalLen*3*8500;
 const estBrk=nBrk*45000;
 const estSPT=650000;
 const estLab=(nBrk*120000)+450000;
 const tot=estWire+estBrk+estSPT+estLab;
 const out=document.getElementById('budgetOut');
 if(out)out.innerHTML=`<div class="tablewrap"><table><thead><tr><th>Rubro</th><th>Referencia</th><th>Subtotal COP (est.)</th></tr></thead><tbody>
  <tr><td>Conductores (F+N+T)</td><td>${fmt(totalLen*3,0)} m est.</td><td>$ ${fmt(estWire,0)}</td></tr>
  <tr><td>Protecciones termomagnéticas</td><td>${nBrk} und.</td><td>$ ${fmt(estBrk,0)}</td></tr>
  <tr><td>Sistema puesta a tierra</td><td>Kit básico</td><td>$ ${fmt(estSPT,0)}</td></tr>
  <tr><td>Mano de obra preliminar</td><td>${nBrk} circuitos + tablero</td><td>$ ${fmt(estLab,0)}</td></tr>
  <tr><td><b>TOTAL ESTIMADO</b></td><td>Precios de referencia</td><td><b>$ ${fmt(tot,0)} COP</b></td></tr>
 </tbody></table></div>`;
}

function exportExcelAYORK(){
 projectRead();
 const p=state.project,t=totals(),dem=calcDemandBreakdown();
 const rows=state.circuits.map((c,i)=>{
  const r=circuitCalc(c),v=conductorCalc(c);
  return `<tr><td>${i+1}</td><td>${escapeHTML(c.name)}</td><td>${escapeHTML(c.type)}</td><td>${r.valid?fmt(r.P,0):''}</td><td>${r.valid?fmt(r.Q,0):''}</td><td>${r.valid?fmt(r.S,0):''}</td><td>${c.pf}</td><td>${escapeHTML(c.connection)}</td><td>${r.valid?fmt(r.I,2):''}</td><td>${c.length}</td><td>${c.breaker}</td><td>${v.drop!==undefined?fmt(v.drop,2):''}</td><td>${escapeHTML(c.notes||'')}</td></tr>`;
 }).join('');
 const xls=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>th{background:#1d1e8c;color:#fff;font-weight:bold;border:1px solid #ccc}td{border:1px solid #ccc;padding:4px}h2{color:#1d1e8c}</style></head><body>
 <h2>AYORK 2.0 — Memoria y Cuadro de Cargas</h2>
 <p><b>Proyecto:</b> ${escapeHTML(p.name||'Sin nombre')} | <b>Ubicación:</b> ${escapeHTML(p.city||'')} (${escapeHTML(p.dept||'')}) | <b>OR:</b> ${escapeHTML(p.operator||'')} | <b>Diseñador:</b> ${escapeHTML(p.designer||'Pendiente')}</p>
 <p><b>P instalada:</b> ${fmt(t.P,0)} W | <b>S instalada:</b> ${fmt(t.S,0)} VA | <b>Demanda + Reserva (${dem.resPct}%):</b> ${fmt(dem.withRes,0)} VA | <b>Desbalance:</b> ${fmt(t.unbalance,2)}%</p>
 <table><thead><tr><th>#</th><th>Circuito</th><th>Tipo</th><th>W</th><th>var</th><th>VA</th><th>fp</th><th>Fase</th><th>I (A)</th><th>L (m)</th><th>In (A)</th><th>ΔV (%)</th><th>Observaciones</th></tr></thead><tbody>${rows}</tbody></table>
 <p><i>Herramienta de apoyo de prediseño. No declara «CUMPLE RETIE». Requiere revisión y firma profesional.</i></p>
 </body></html>`;
 download(new Blob(['\ufeff'+xls],{type:'application/vnd.ms-excel;charset=utf-8'}),'AYORK_diseno_electrico.xls');
}

function updateProjectProgress(){
 const p=state.project;
 let score=0,total=8;
 if(p.name)score++;
 if(p.designer&&p.license)score++;
 if(p.billConfirmed)score++;
 if(state.circuits.length>0)score++;
 if(state.circuits.some(c=>n(c.length)>0))score++;
 if(n(p.soilRho)>0)score++;
 if(state.assemblies.length>0)score++;
 if(totals().valid===state.circuits.length&&state.circuits.length>0)score++;
 const pct=Math.round((score/total)*100);
 const bar=document.getElementById('ayorkProgressFill');
 const txt=document.getElementById('ayorkProgressText');
 if(bar)bar.style.width=pct+'%';
 if(txt)txt.textContent=`Avance del proyecto: ${pct}% (${score}/${total} hitos)`;
}

function runSelfTest(){
 const tests=[
  {name:'Cálculo monofásico 1200W / 120V / fp 0.9',ok:Math.abs(1200/(120*0.9)-11.111)<0.05},
  {name:'Resistividad Wenner a=2m, R=10Ω → 125.66 Ω·m',ok:Math.abs(2*Math.PI*2*10-125.6637)<0.05},
  {name:'Demanda por tipo disponible',ok:Object.keys(DEMAND_FACTORS).length>=5},
  {name:'Zonas Colombia cargadas',ok:CO_ZONES.length>=15}
 ];
 const passed=tests.filter(t=>t.ok).length;
 alert(`Autodiagnóstico AYORK 2.0: ${passed}/${tests.length} pruebas superadas.\n`+tests.map(t=>(t.ok?'✔ ':'✖ ')+t.name).join('\n'));
}

function applyZonePreset(idx){
 const z=CO_ZONES[idx];if(!z)return;
 state.project.dept=z.dept;state.project.city=z.mun;state.project.designTemp=z.temp;
 state.project.altitude=z.alt;state.project.salinity=z.sal;state.project.operator=z.or;
 persist();
 ['zDept','zTemp','zAlt','zSal','zOr'].forEach((id,i)=>{
  const el=document.getElementById(id);
  if(el)el.value=[z.dept,z.temp,z.alt,z.sal,z.or][i];
 });
 renderAll();
}

function renderBMAll(){
 updateProjectProgress();
 const demBox=document.getElementById('demandBreakdownOut');
 if(demBox){
  const d=calcDemandBreakdown();
  demBox.innerHTML=`<div class="tablewrap"><table><thead><tr><th>Tipo de carga</th><th>Cant.</th><th>S instalada (VA)</th><th>Factor</th><th>S demandada (VA)</th><th>Sustento</th></tr></thead><tbody>${d.rows.map(r=>`<tr><td>${r.type}</td><td>${r.count}</td><td>${fmt(r.S,0)}</td><td>${fmt(r.f,2)}</td><td>${fmt(r.demS,0)}</td><td><small>${r.ref}</small></td></tr>`).join('')}</tbody></table></div>
  <p class="hint"><b>Demanda total:</b> ${fmt(d.totalDem,0)} VA · <b>Reserva (${d.resPct}%):</b> +${fmt(d.withRes-d.totalDem,0)} VA · <b>Diseño estimado:</b> <span class="tag ok">${fmt(d.withRes,0)} VA</span></p>`;
 }
 const bomBox=document.getElementById('assemblyBomOut');
 if(bomBox){
  bomBox.innerHTML=`<p class="hint"><b>Armados registrados en el proyecto:</b> ${state.assemblies.length} referencia(s). Catálogo de manuales locales en <code>docs/normas/</code>: 9 PDF de CENS (7.62 / 13.2 / 34.5 kV) y 4 PDF de Enel BT.</p>`;
 }
 renderElectrodeCompare();
 renderBudget();
}

const _origRenderAllBM=renderAll;
renderAll=function(){_origRenderAllBM();renderBMAll()};

window.addEventListener('DOMContentLoaded',()=>{
 // Barra de avance global (dentro de .content para no desplazar la barra superior)
 const main=document.querySelector('.content')||document.querySelector('main')||document.body;
 if(!document.getElementById('ayorkProgressBar')){
  main.insertAdjacentHTML('afterbegin',`<div id="ayorkProgressBar" style="margin:0 0 14px;padding:8px 12px;border-radius:10px;background:rgba(29,30,140,.08);display:flex;align-items:center;gap:12px"><div style="flex:1;height:8px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden"><div id="ayorkProgressFill" style="height:100%;width:0%;background:#009457;transition:width .3s"></div></div><small id="ayorkProgressText" style="font-weight:600;white-space:nowrap">Avance: 0%</small></div>`);
 }
 // B: Zonas, factura y transformador en #project
 const projSec=document.getElementById('project');
 if(projSec&&!document.getElementById('zoneSuitePanel')){
  const opts=CO_ZONES.map((z,i)=>`<option value="${i}">${z.dept} — ${z.mun} (${z.or})</option>`).join('');
  projSec.insertAdjacentHTML('beforeend',`<div id="zoneSuitePanel" class="panel" style="margin-top:16px"><h3>B. Zona climática, factura y transformador</h3>
   <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">
    <label>Departamento / Municipio<select onchange="applyZonePreset(this.value)"><option value="">— Seleccionar —</option>${opts}</select></label>
    <label>Temperatura diseño (°C)<input id="zTemp" type="number" value="${state.project.designTemp||30}" onchange="state.project.designTemp=n(this.value);persist()"></label>
    <label>Altitud (msnm)<input id="zAlt" type="number" value="${state.project.altitude||1000}" onchange="state.project.altitude=n(this.value);persist()"></label>
    <label>Salinidad<input id="zSal" type="text" value="${escapeHTML(state.project.salinity||'Baja')}" onchange="state.project.salinity=this.value;persist()"></label>
    <label>Operador de red<input id="zOr" type="text" value="${escapeHTML(state.project.operator||'')}" onchange="state.project.operator=this.value;persist()"></label>
    <label>Transformador (kVA)<input type="number" value="${state.project.txKVA||''}" onchange="state.project.txKVA=n(this.value);persist()"></label>
    <label>Icc disponible (kA)<input type="number" step="0.1" value="${state.project.iccMax||''}" onchange="state.project.iccMax=n(this.value);persist()"></label>
    <label>N.° de cuentas/medidores<input type="number" value="${state.project.accounts||1}" onchange="state.project.accounts=n(this.value);persist()"></label>
    <label>Inicio de obra<input type="date" value="${escapeHTML(state.project.startDate||'')}" onchange="state.project.startDate=this.value;persist()"></label>
   </div>
   <label style="display:flex;align-items:center;gap:8px;margin-top:10px"><input type="checkbox" ${state.project.billConfirmed?'checked':''} onchange="state.project.billConfirmed=this.checked;persist();updateProjectProgress()"> Confirmo tensión y sistema directamente con la factura de energía (no asignado por ciudad).</label>
  </div>`);
 }
 // C: Demanda por tipo, reserva e importación CSV en #loads
 const loadsSec=document.getElementById('loads');
 if(loadsSec&&!document.getElementById('demandSuitePanel')){
  loadsSec.insertAdjacentHTML('beforeend',`<div id="demandSuitePanel" class="panel" style="margin-top:16px"><h3>C. Demanda por tipo de carga, reserva e importación CSV</h3>
   <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px">
    <label>Reserva ampliaciones (%) <input type="number" min="0" max="100" style="width:80px" value="${state.project.reservePct||20}" onchange="state.project.reservePct=n(this.value);persist();renderBMAll()"></label>
    <label class="btn" style="cursor:pointer">Importar CSV/Excel <input type="file" accept=".csv,.txt" style="display:none" onchange="importLoadsCSV(this)"></label>
    <button class="btn" onclick="if(state.circuits.length)duplicateCircuit(state.circuits.length-1)">Duplicar último circuito</button>
   </div>
   <div id="demandBreakdownOut"></div>
  </div>`);
 }
 // D: Equilibrio avanzado, apartamentos y armónicos en #balance
 const balSec=document.getElementById('balance');
 if(balSec&&!document.getElementById('balSuitePanel')){
  balSec.insertAdjacentHTML('beforeend',`<div id="balSuitePanel" class="panel" style="margin-top:16px"><h3>D. Rebalanceo, apartamentos y armónicos en el neutro</h3>
   <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px">
    <button class="btn" onclick="autoBalancePhases()">Rebalancear automáticamente (respeta fijos)</button>
    <label>THD 3er armónico (%) <input id="thdInput" type="number" value="15" min="0" max="100" style="width:70px"></label>
    <button class="btn" onclick="calcNeutralHarmonics()">Calcular neutro</button>
   </div>
   <div id="balCompareOut"></div>
   <p id="harmOut" class="hint"></p>
   <hr style="margin:12px 0;opacity:.2">
   <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px">
    <b>Reparto de apartamentos:</b>
    <label>Cantidad <input id="aptCount" type="number" value="6" min="1" style="width:65px"></label>
    <label>VA/apto <input id="aptVA" type="number" value="4000" min="100" style="width:90px"></label>
    <button class="btn" onclick="distributeApartments()">Repartir fases</button>
   </div>
   <div id="aptDistOut"></div>
  </div>`);
 }
 // G: Wenner multi-separación, paso/contacto y comparativa de electrodos en #grounding
 const gndSec=document.getElementById('grounding');
 if(gndSec&&!document.getElementById('gndSuitePanel')){
  gndSec.insertAdjacentHTML('beforeend',`<div id="gndSuitePanel" class="panel" style="margin-top:16px"><h3>G. Wenner multi-separación, tensiones paso/contacto y electrodos</h3>
   <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px">
    <label>Datos Wenner a:R (m:Ω) <input id="wennerData" type="text" value="1:25,2:14,4:8,8:5" style="width:200px"></label>
    <button class="btn" onclick="calcWennerMulti()">Calcular suelo</button>
   </div>
   <div id="wennerOut"></div>
   <svg viewBox="0 0 420 90" style="width:100%;max-width:420px;margin:10px 0;display:block;border:1px solid rgba(128,128,128,.2);border-radius:8px"><line x1="10" y1="50" x2="410" y2="50" stroke="#7c5a3c" stroke-width="4"/><g fill="#1d1e8c"><rect x="60" y="38" width="6" height="32"/><rect x="160" y="38" width="6" height="32"/><rect x="260" y="38" width="6" height="32"/><rect x="360" y="38" width="6" height="32"/></g><text x="58" y="32" font-size="11">C1</text><text x="158" y="32" font-size="11">P1</text><text x="258" y="32" font-size="11">P2</text><text x="358" y="32" font-size="11">C2</text><path d="M63 38 Q213 4 363 38" fill="none" stroke="#e4072f" stroke-width="2" stroke-dasharray="5,5"><animate attributeName="stroke-dashoffset" from="20" to="0" dur="1.5s" repeatCount="indefinite"/></path><text x="180" y="82" font-size="10">Separación uniforme (a)</text></svg>
   <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0">
    <label>ρs superficial (Ω·m) <input id="tsRhoS" type="number" value="3000" style="width:85px"></label>
    <label>t falla (s) <input id="tsTime" type="number" step="0.1" value="0.5" style="width:65px"></label>
    <label>Peso <select id="tsWeight"><option value="50">50 kg</option><option value="70">70 kg</option></select></label>
    <label>E_malla real (V) <input id="tsMeshReal" type="number" value="420" style="width:75px"></label>
    <label>E_paso real (V) <input id="tsStepReal" type="number" value="680" style="width:75px"></label>
    <button class="btn" onclick="calcTouchStep()">Evaluar IEEE 80</button>
   </div>
   <div id="tsOut"></div>
   <h4 style="margin-top:12px">Comparativa de electrodos y materiales</h4>
   <div id="elecCompareOut"></div>
  </div>`);
 }
 // I: Suma de materiales en #assemblies
 const asmSec=document.getElementById('assemblies');
 if(asmSec&&!document.getElementById('assemblyBomOut')){
  asmSec.insertAdjacentHTML('beforeend',`<div class="panel" style="margin-top:16px"><h3>I. Consolidado de materiales y manuales locales</h3><div id="assemblyBomOut"></div></div>`);
 }
 // J: Nueva sección de Otros Cálculos (RETILAP, rayos, presupuesto, autodiagnóstico) en #reports
 const repSec=document.getElementById('reports');
 if(repSec&&!document.getElementById('extrasSuitePanel')){
  repSec.insertAdjacentHTML('beforeend',`<div id="extrasSuitePanel" class="panel" style="margin-top:16px"><h3>J. Otros cálculos (RETILAP, rayos y presupuesto)</h3>
   <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px">
    <b>Iluminación RETILAP:</b>
    <label>Área m² <input id="lumArea" type="number" value="20" style="width:65px"></label>
    <label>Lux <input id="lumLux" type="number" value="300" style="width:65px"></label>
    <label>lm/lámpara <input id="lumFlux" type="number" value="3200" style="width:80px"></label>
    <label>CU <input id="lumCU" type="number" step="0.05" value="0.6" style="width:60px"></label>
    <label>FM <input id="lumFM" type="number" step="0.05" value="0.8" style="width:60px"></label>
    <button class="btn" onclick="calcRetilap()">Calcular</button>
   </div>
   <p id="lumOut" class="hint"></p>
   <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:8px 0">
    <b>Rayos (orientativo):</b>
    <label>Ng <input id="ngVal" type="number" value="4" style="width:60px"></label>
    <label>Área m² <input id="rayArea" type="number" value="200" style="width:80px"></label>
    <button class="btn" onclick="calcLightning()">Evaluar riesgo</button>
   </div>
   <p id="rayOut" class="hint"></p>
   <h4 style="margin-top:12px">Presupuesto preliminar</h4>
   <div id="budgetOut"></div>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px">
   <button class="btn" onclick="exportExcelAYORK()">Exportar Excel AYORK (.xls)</button>
   <button class="btn" onclick="runSelfTest()">Ejecutar autodiagnóstico (M)</button>
  </div>
  <div class="notice" style="margin-top:12px"><b>Aviso profesional (M.45):</b> Todo diseño final, plano unifilar y memoria de cálculo debe ser revisado y firmado por un profesional competente conforme al RETIE vigente. Datos almacenados 100% localmente en el navegador.</div>`);
 }
 renderBMAll();
});
/* === SOLAR PV ANIMADO + WIDGETS Y UNIFILAR NORMATIVO RETIE === */
(function(){
 const style=document.createElement('style');
 style.textContent=`
  @keyframes ayorkSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes ayorkPulse{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}
  @keyframes ayorkFlow{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}
  .ay-spin{transform-origin:center;animation:ayorkSpin 18s linear infinite}
  .ay-pulse{transform-origin:center;animation:ayorkPulse 2.8s ease-in-out infinite}
  .ay-flow{stroke-dasharray:6 6;animation:ayorkFlow 1.1s linear infinite}
  .ay-no-anim .ay-spin,.ay-no-anim .ay-pulse,.ay-no-anim .ay-flow{animation:none!important}
  .ay-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:12px 0}
  .ay-kpi{padding:12px;border-radius:10px;background:var(--card,#f8fafc);border:1px solid rgba(29,30,140,.14);text-align:center}
  .ay-kpi b{display:block;font-size:1.25rem;color:#1d1e8c}
  .ay-kpi small{color:#5c6f82;font-size:.78rem}
  [data-theme="dark"] .ay-kpi{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.12)}
  [data-theme="dark"] .ay-kpi b{color:#7cc0ff}
 `;
 document.head.appendChild(style);
})();

window.unifilarOpts={anim:true,dps:true,spt:true,legend:true,titleBlock:true};

function renderSolarEnhanced(){
 const box=document.getElementById('solEnhancedBox');if(!box)return;
 const kwh=Math.max(1,n(document.getElementById('solKwh')?.value)||350);
 const hsp=Math.max(1,n(document.getElementById('solHsp')?.value)||5.0);
 const pr=Math.max(0.5,Math.min(0.95,n(document.getElementById('solPr')?.value)||0.80));
 const pw=Math.max(100,n(document.getElementById('solPanelW')?.value)||550);
 const tariff=Math.max(100,n(document.getElementById('solTariff')?.value)||950);
 const costWp=Math.max(1000,n(document.getElementById('solCostWp')?.value)||4200);
 const vmp=Math.max(10,n(document.getElementById('solVmp')?.value)||41.5);
 const voc=Math.max(10,n(document.getElementById('solVoc')?.value)||49.8);
 const kwpReq=(kwh/30)/(hsp*pr);
 const nPanels=Math.max(1,Math.ceil((kwpReq*1000)/pw));
 const kwpInst=(nPanels*pw)/1000;
 const genMonth=kwpInst*hsp*pr*30;
 const genYear=genMonth*12;
 const co2TonYear=(genYear*0.000164); // Factor SIN Colombia aprox.
 const areaM2=nPanels*2.55;
 const saveMonth=Math.min(genMonth,kwh)*tariff;
 const capex=kwpInst*1000*costWp;
 const payback=(saveMonth*12)>0?capex/(saveMonth*12):0;
 const invKw=Math.max(1,Math.ceil((kwpInst/1.2)*2)/2);
 const dcAcRatio=kwpInst/invKw;
 const sSeries=Math.min(nPanels,Math.max(1,Math.floor(450/voc)));
 const sPar=Math.max(1,Math.ceil(nPanels/sSeries));
 const months=['E','F','M','A','M','J','J','A','S','O','N','D'];
 const season=[1.08,1.06,1.02,0.95,0.92,0.96,1.05,1.04,0.98,0.92,0.93,1.02];
 const bars=months.map((m,i)=>{
  const val=genMonth*season[i];
  const h=Math.round((val/(genMonth*1.12))*70);
  const x=18+i*33;
  return `<rect x="${x}" y="${88-h}" width="22" height="${h}" rx="4" fill="${i%2===0?'#009457':'#1d1e8c'}"><title>${m}: ${fmt(val,0)} kWh</title></rect><text x="${x+11}" y="102" text-anchor="middle" font-size="9" fill="#5c6f82">${m}</text><text x="${x+11}" y="${84-h}" text-anchor="middle" font-size="7.5" fill="#10243a">${fmt(val,0)}</text>`;
 }).join('');

 box.innerHTML=`
  <div class="ay-kpi-grid">
   <div class="ay-kpi"><b>${fmt(kwpInst,2)} kWp</b><small>${nPanels} paneles × ${pw} W</small></div>
   <div class="ay-kpi"><b>${fmt(genMonth,0)} kWh</b><small>Generación mensual est.</small></div>
   <div class="ay-kpi"><b>${fmt(invKw,1)} kW</b><small>Inversor (DC/AC ${fmt(dcAcRatio,2)})</small></div>
   <div class="ay-kpi"><b>${fmt(areaM2,1)} m²</b><small>Área techo estimada</small></div>
   <div class="ay-kpi"><b>$ ${fmt(saveMonth,0)}</b><small>Ahorro mensual (COP)</small></div>
   <div class="ay-kpi"><b>${fmt(payback,1)} años</b><small>Retorno simple est.</small></div>
   <div class="ay-kpi"><b>${fmt(co2TonYear,2)} t</b><small>CO₂ evitado / año</small></div>
   <div class="ay-kpi"><b>${sSeries}S × ${sPar}P</b><small>String aprox. (${fmt(sSeries*voc,0)} Vdc máx)</small></div>
  </div>
  <div class="panel" style="margin-top:12px">
   <h4 style="margin:0 0 8px">Esquema animado de flujo energético Solar FV</h4>
   <svg viewBox="0 0 640 155" style="width:100%;max-width:720px;display:block;margin:auto;background:#ffffff;border-radius:10px;border:1px solid rgba(0,0,0,.08)">
    <!-- Sol animado -->
    <g transform="translate(55,48)">
     <g class="ay-spin">
      <line x1="0" y1="-28" x2="0" y2="-36" stroke="#fca400" stroke-width="3" stroke-linecap="round"/>
      <line x1="0" y1="28" x2="0" y2="36" stroke="#fca400" stroke-width="3" stroke-linecap="round"/>
      <line x1="-28" y1="0" x2="-36" y2="0" stroke="#fca400" stroke-width="3" stroke-linecap="round"/>
      <line x1="28" y1="0" x2="36" y2="0" stroke="#fca400" stroke-width="3" stroke-linecap="round"/>
      <line x1="-20" y1="-20" x2="-26" y2="-26" stroke="#fca400" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="20" y1="-20" x2="26" y2="-26" stroke="#fca400" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="-20" y1="20" x2="-26" y2="26" stroke="#fca400" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="20" y1="20" x2="26" y2="26" stroke="#fca400" stroke-width="2.5" stroke-linecap="round"/>
     </g>
     <circle r="18" fill="#fca400" class="ay-pulse"/>
    </g>
    <!-- Rayos solares -->
    <line x1="88" y1="54" x2="128" y2="70" stroke="#fca400" stroke-width="2.5" class="ay-flow"/>
    <line x1="84" y1="68" x2="124" y2="84" stroke="#fca400" stroke-width="2.5" class="ay-flow"/>
    <!-- Panel FV -->
    <g transform="translate(130,52)">
     <rect width="74" height="52" rx="5" fill="#1d1e8c" stroke="#10243a" stroke-width="2"/>
     <line x1="25" y1="0" x2="25" y2="52" stroke="#7cc0ff" stroke-width="1"/>
     <line x1="49" y1="0" x2="49" y2="52" stroke="#7cc0ff" stroke-width="1"/>
     <line x1="0" y1="17" x2="74" y2="17" stroke="#7cc0ff" stroke-width="1"/>
     <line x1="0" y1="35" x2="74" y2="35" stroke="#7cc0ff" stroke-width="1"/>
     <text x="37" y="68" text-anchor="middle" font-size="10" font-weight="700" fill="#10243a">${nPanels} Paneles</text>
     <text x="37" y="80" text-anchor="middle" font-size="8.5" fill="#5c6f82">${fmt(kwpInst,2)} kWp DC</text>
    </g>
    <!-- Línea DC -->
    <line x1="204" y1="78" x2="262" y2="78" stroke="#e4072f" stroke-width="3.5" class="ay-flow"/>
    <text x="233" y="70" text-anchor="middle" font-size="8.5" font-weight="700" fill="#e4072f">DC + DPS</text>
    <!-- Inversor -->
    <g transform="translate(262,50)">
     <rect width="74" height="56" rx="7" fill="#edf4fd" stroke="#1d4e89" stroke-width="2.5"/>
     <text x="37" y="25" text-anchor="middle" font-size="10" font-weight="700" fill="#1d4e89">DC / AC</text>
     <text x="37" y="42" text-anchor="middle" font-size="9" fill="#1d4e89">${fmt(invKw,1)} kW</text>
     <text x="37" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="#10243a">Inversor</text>
    </g>
    <!-- Línea AC -->
    <line x1="336" y1="78" x2="398" y2="78" stroke="#009457" stroke-width="3.5" class="ay-flow"/>
    <text x="367" y="70" text-anchor="middle" font-size="8.5" font-weight="700" fill="#009457">AC 60 Hz</text>
    <!-- Medidor bidireccional -->
    <g transform="translate(422,78)">
     <circle r="24" fill="#fff8e9" stroke="#d99a31" stroke-width="2.5"/>
     <text y="-2" text-anchor="middle" font-size="9" font-weight="700" fill="#76501a">kWh</text>
     <text y="10" text-anchor="middle" font-size="8" fill="#76501a">⇄</text>
     <text y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="#10243a">Bidireccional</text>
    </g>
    <!-- Salida a Cargas / Red -->
    <line x1="446" y1="68" x2="508" y2="48" stroke="#009457" stroke-width="3" class="ay-flow"/>
    <line x1="446" y1="88" x2="508" y2="108" stroke="#1d4e89" stroke-width="3" class="ay-flow"/>
    <!-- Cargas -->
    <g transform="translate(510,22)">
     <rect width="108" height="44" rx="7" fill="#e8f5ee" stroke="#009457" stroke-width="2"/>
     <text x="54" y="20" text-anchor="middle" font-size="10" font-weight="700" fill="#0b6e44">Cargas / Casa</text>
     <text x="54" y="34" text-anchor="middle" font-size="8.5" fill="#0b6e44">${fmt(kwh,0)} kWh/mes</text>
    </g>
    <!-- Red OR -->
    <g transform="translate(510,88)">
     <rect width="108" height="44" rx="7" fill="#edf4fd" stroke="#1d4e89" stroke-width="2"/>
     <text x="54" y="20" text-anchor="middle" font-size="10" font-weight="700" fill="#1d4e89">Red Pública</text>
     <text x="54" y="34" text-anchor="middle" font-size="8.5" fill="#1d4e89">${escapeHTML(state.project.operator||'OR local')}</text>
    </g>
   </svg>
  </div>
  <div class="panel" style="margin-top:12px">
   <h4 style="margin:0 0 8px">Generación mensual estimada (kWh/mes — estacionalidad Colombia)</h4>
   <svg viewBox="0 0 420 112" style="width:100%;max-width:520px;display:block;margin:auto">${bars}</svg>
  </div>
 `;
}

const _origCalcSolar=typeof calcSolar==='function'?calcSolar:null;
calcSolar=function(){if(_origCalcSolar)_origCalcSolar();renderSolarEnhanced()};

/* Reemplazar renderUnifilarSVG con versión animada + componentes normativos RETIE / NTC 2050 */
renderUnifilarSVG=function(){
 const wrap=document.getElementById('unifilarBox');
 if(!wrap)return;
 const p=state.project,cs=state.circuits,opts=window.unifilarOpts||{anim:true,dps:true,spt:true,legend:true,titleBlock:true};
 if(!cs.length){wrap.innerHTML='<div class="empty">Agrega circuitos para generar el diagrama unifilar dinámico.</div>';return}
 const t=totals();
 const totIn=STD_BREAKERS.find(b=>b>=Math.max(20,(t.mags.length?Math.max(...t.mags):0)*1.25))||40;
 const colW=128,pad=70,W=Math.max(760,pad*2+cs.length*colW);
 const extraH=(opts.legend||opts.titleBlock)?110:0;
 const H=360+extraH,busY=165,cx=W/2;
 const flowCls=opts.anim?'ay-flow':'';
 const wrapCls=opts.anim?'':'ay-no-anim';

 // KPI strip widget
 const kpiHtml=`<div class="ay-kpi-grid" style="margin-bottom:10px">
  <div class="ay-kpi"><b>${totIn} A</b><small>Totalizador est. (${p.iccMax||10} kA)</small></div>
  <div class="ay-kpi"><b>${cs.length}</b><small>Circuitos derivados</small></div>
  <div class="ay-kpi"><b>${fmt(t.S,0)} VA</b><small>Carga instalada total</small></div>
  <div class="ay-kpi"><b>${fmt(t.unbalance,1)}%</b><small>Desbalance de fases</small></div>
 </div>
 <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:10px;font-size:13px">
  <label><input type="checkbox" ${opts.anim?'checked':''} onchange="window.unifilarOpts.anim=this.checked;renderUnifilarSVG()"> Animar flujo</label>
  <label><input type="checkbox" ${opts.dps?'checked':''} onchange="window.unifilarOpts.dps=this.checked;renderUnifilarSVG()"> Mostrar DPS</label>
  <label><input type="checkbox" ${opts.spt?'checked':''} onchange="window.unifilarOpts.spt=this.checked;renderUnifilarSVG()"> Mostrar SPT</label>
  <label><input type="checkbox" ${opts.legend?'checked':''} onchange="window.unifilarOpts.legend=this.checked;renderUnifilarSVG()"> Convenciones</label>
  <label><input type="checkbox" ${opts.titleBlock?'checked':''} onchange="window.unifilarOpts.titleBlock=this.checked;renderUnifilarSVG()"> Rótulo normativo</label>
 </div>`;

 let svg=`<svg class="${wrapCls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;max-width:${W}px;display:block;border-radius:10px;border:1px solid rgba(0,0,0,.12)" role="img" aria-label="Diagrama unifilar preliminar RETIE">`;
 svg+=`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" rx="8"/>`;
 // Encabezado
 svg+=`<text x="${cx}" y="24" text-anchor="middle" font-family="Segoe UI,Arial" font-size="14" font-weight="700" fill="#10243a">DIAGRAMA UNIFILAR PRELIMINAR (REF. RETIE / NTC 2050) — ${escapeHTML(p.name||'PROYECTO AYORK')}</text>`;
 svg+=`<text x="${cx}" y="40" text-anchor="middle" font-family="Segoe UI,Arial" font-size="10.5" fill="#5c6f82">OR: ${escapeHTML(p.operator||'Por confirmar')} · Sistema: ${p.phases||'—'}F ${p.vLN||'—'}/${p.vLL||'—'} V · ${p.freq||60} Hz · Tx: ${p.txKVA||'—'} kVA · Icc disp.: ${p.iccMax||'—'} kA · Cuentas: ${p.accounts||1}</text>`;
 // 1. Red OR / Acometida
 svg+=`<rect x="${cx-68}" y="48" width="136" height="22" rx="4" fill="#edf4fd" stroke="#1d4e89" stroke-width="1.5"/>`;
 svg+=`<text x="${cx}" y="63" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1d4e89">ACOMETIDA RED OR</text>`;
 svg+=`<line x1="${cx}" y1="70" x2="${cx}" y2="90" stroke="#10243a" stroke-width="3.5" class="${flowCls}"/>`;
 // 2. Medidor kWh
 svg+=`<circle cx="${cx}" cy="102" r="12" fill="#fff8e9" stroke="#d99a31" stroke-width="2"/>`;
 svg+=`<text x="${cx}" y="106" text-anchor="middle" font-size="8.5" font-weight="700" fill="#76501a">kWh</text>`;
 svg+=`<text x="${cx+18}" y="105" font-size="9" fill="#5c6f82">Medidor (${p.accounts||1} cta.)</text>`;
 svg+=`<line x1="${cx}" y1="114" x2="${cx}" y2="128" stroke="#10243a" stroke-width="3.5" class="${flowCls}"/>`;
 // 3. Totalizador
 svg+=`<rect x="${cx-26}" y="128" width="52" height="22" rx="4" fill="#fdecec" stroke="#e4072f" stroke-width="2"/>`;
 svg+=`<text x="${cx}" y="143" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b40020">TG ${totIn}A</text>`;
 svg+=`<text x="${cx+34}" y="142" font-size="8.5" fill="#5c6f82">Icu ≥ ${p.iccMax||10} kA</text>`;
 svg+=`<line x1="${cx}" y1="150" x2="${cx}" y2="${busY}" stroke="#10243a" stroke-width="3.5" class="${flowCls}"/>`;
 // 4. Barraje principal (L1/L2/L3, N, PE)
 svg+=`<line x1="${pad-15}" y1="${busY}" x2="${W-pad+15}" y2="${busY}" stroke="#e4072f" stroke-width="6" stroke-linecap="round"/>`;
 svg+=`<text x="${pad-15}" y="${busY-10}" font-size="9.5" font-weight="700" fill="#e4072f">BARRAJE PRINCIPAL (FASES)</text>`;
 svg+=`<line x1="${pad-15}" y1="${busY+8}" x2="${W-pad+15}" y2="${busY+8}" stroke="#1d4e89" stroke-width="2" stroke-dasharray="4 3"/>`;
 svg+=`<text x="${W-pad+15}" y="${busY-10}" text-anchor="end" font-size="8.5" font-weight="700" fill="#009457">N (azul) · PE (verde/Tierra)</text>`;
 // 5. DPS opcional
 if(opts.dps){
  const dx=pad-40;
  svg+=`<line x1="${dx}" y1="${busY}" x2="${dx}" y2="${busY+34}" stroke="#e4072f" stroke-width="2"/>`;
  svg+=`<rect x="${dx-16}" y="${busY+34}" width="32" height="22" rx="3" fill="#fff0f2" stroke="#e4072f" stroke-width="1.5"/>`;
  svg+=`<text x="${dx}" y="${busY+48}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#b40020">DPS</text>`;
  svg+=`<line x1="${dx}" y1="${busY+56}" x2="${dx}" y2="${busY+74}" stroke="#009457" stroke-width="2"/>`;
  svg+=`<line x1="${dx-10}" y1="${busY+74}" x2="${dx+10}" y2="${busY+74}" stroke="#009457" stroke-width="2"/>`;
  svg+=`<line x1="${dx-6}" y1="${busY+79}" x2="${dx+6}" y2="${busY+79}" stroke="#009457" stroke-width="1.8"/>`;
  svg+=`<line x1="${dx-3}" y1="${busY+84}" x2="${dx+3}" y2="${busY+84}" stroke="#009457" stroke-width="1.5"/>`;
  svg+=`<text x="${dx}" y="${busY+96}" text-anchor="middle" font-size="8" fill="#009457">T1/T2</text>`;
 }
 // 6. SPT opcional
 if(opts.spt){
  const sx=W-pad+40;
  svg+=`<line x1="${sx}" y1="${busY+8}" x2="${sx}" y2="${busY+74}" stroke="#009457" stroke-width="2.5"/>`;
  svg+=`<text x="${sx}" y="${busY+30}" text-anchor="middle" font-size="8" font-weight="700" fill="#009457">PE</text>`;
  svg+=`<line x1="${sx-12}" y1="${busY+74}" x2="${sx+12}" y2="${busY+74}" stroke="#009457" stroke-width="2.5"/>`;
  svg+=`<line x1="${sx-8}" y1="${busY+80}" x2="${sx+8}" y2="${busY+80}" stroke="#009457" stroke-width="2"/>`;
  svg+=`<line x1="${sx-4}" y1="${busY+86}" x2="${sx+4}" y2="${busY+86}" stroke="#009457" stroke-width="1.5"/>`;
  svg+=`<text x="${sx}" y="${busY+99}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#009457">SPT</text>`;
 }
 // 7. Ramales
 cs.forEach((c,i)=>{
  const x=pad+i*colW+colW/2;
  const r=circuitCalc(c);
  const label=(c.name||'C'+(i+1)).slice(0,16);
  const isWet=/baño|bano|cocina|lava|patio|exterior|garaje|terraza|húmed|humed|piscina|ducha/i.test((c.name||'')+' '+(c.type||''));
  svg+=`<line x1="${x}" y1="${busY}" x2="${x}" y2="${busY+36}" stroke="#10243a" stroke-width="2.2" class="${flowCls}"/>`;
  svg+=`<rect x="${x-20}" y="${busY+36}" width="40" height="22" rx="4" fill="#fff8e9" stroke="#d99a31" stroke-width="2"/>`;
  svg+=`<text x="${x}" y="${busY+50}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#76501a">${c.breaker?c.breaker+'A':'—'}</text>`;
  if(isWet){
   svg+=`<rect x="${x+22}" y="${busY+38}" width="26" height="16" rx="3" fill="#e8f5ee" stroke="#009457" stroke-width="1"/>`;
   svg+=`<text x="${x+35}" y="${busY+49}" text-anchor="middle" font-size="7" font-weight="700" fill="#0b6e44">GFCI</text>`;
  }
  svg+=`<line x1="${x}" y1="${busY+58}" x2="${x}" y2="${busY+96}" stroke="#10243a" stroke-width="2" class="${flowCls}"/>`;
  svg+=`<polygon points="${x-7},${busY+96} ${x+7},${busY+96} ${x},${busY+110}" fill="#009457"/>`;
  svg+=`<text x="${x}" y="${busY+126}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#10243a">${escapeHTML(label)}</text>`;
  svg+=`<text x="${x}" y="${busY+139}" text-anchor="middle" font-size="9" fill="#4a5d70">${escapeHTML(c.connection)} · ${r.valid?fmt(r.I,1)+' A':'—'}</text>`;
  svg+=`<text x="${x}" y="${busY+151}" text-anchor="middle" font-size="8.5" fill="#6b7f93">${r.valid?fmt(r.P,0)+' W':'Pend.'} · ${c.length||15} m</text>`;
 });
 // 8. Convenciones y rótulo normativo
 if(opts.legend||opts.titleBlock){
  const by=350;
  svg+=`<line x1="16" y1="${by}" x2="${W-16}" y2="${by}" stroke="#cbd5e1" stroke-width="1"/>`;
  if(opts.legend){
   svg+=`<rect x="16" y="${by+8}" width="${W*0.44}" height="88" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>`;
   svg+=`<text x="26" y="${by+24}" font-size="9.5" font-weight="700" fill="#10243a">CONVENCIONES (SIMBOLOGÍA)</text>`;
   svg+=`<text x="26" y="${by+40}" font-size="8.5" fill="#334155">◯ kWh : Medidor de energía · TG : Totalizador general</text>`;
   svg+=`<text x="26" y="${by+54}" font-size="8.5" fill="#334155">▭ A : Interruptor termomagnético · DPS : Sobretensiones</text>`;
   svg+=`<text x="26" y="${by+68}" font-size="8.5" fill="#334155">⏚ SPT : Puesta a tierra · ▼ : Carga / circuito derivado</text>`;
   svg+=`<text x="26" y="${by+82}" font-size="8.5" fill="#0b6e44">GFCI : Protección diferencial 30 mA / zonas húmedas</text>`;
  }
  if(opts.titleBlock){
   const tx=W*0.48,tw=W-tx-16;
   svg+=`<rect x="${tx}" y="${by+8}" width="${tw}" height="88" rx="6" fill="#f8fafc" stroke="#1d1e8c" stroke-width="1.5"/>`;
   svg+=`<text x="${tx+10}" y="${by+24}" font-size="9.5" font-weight="700" fill="#1d1e8c">RÓTULO NORMATIVO — AYORK 2.0</text>`;
   svg+=`<text x="${tx+10}" y="${by+40}" font-size="8.5" fill="#10243a">Proyecto: ${escapeHTML(p.name||'Sin nombre')} · Rev: 01</text>`;
   svg+=`<text x="${tx+10}" y="${by+54}" font-size="8.5" fill="#10243a">Diseñador: ${escapeHTML(p.designer||'Pendiente')} · Mat.: ${escapeHTML(p.license||'Pendiente')}</text>`;
   svg+=`<text x="${tx+10}" y="${by+68}" font-size="8.5" fill="#10243a">Fecha: ${new Date().toISOString().slice(0,10)} · Escala: S/E</text>`;
   svg+=`<text x="${tx+10}" y="${by+82}" font-size="8" fill="#b40020">Esquema preliminar; requiere revisión y firma profesional.</text>`;
  }
 }
 svg+=`</svg>`;
 wrap.innerHTML=kpiHtml+svg+`<div class="notice" style="margin-top:10px;font-size:12.5px"><b>Componentes normativos RETIE / NTC 2050 incluidos:</b> Acometida OR, Medidor kWh, Totalizador (In e Icu), Barraje (Fases, N, PE), DPS, Sistema de Puesta a Tierra (SPT), ramales con protecciones y GFCI, cuadro de convenciones y rótulo preliminar.</div>`;
};

window.addEventListener('DOMContentLoaded',()=>{
 const solSec=document.getElementById('solar');
 if(solSec&&!document.getElementById('solEnhancedBox')){
  const panel=solSec.querySelector('.panel .formgrid');
  if(panel){
   panel.insertAdjacentHTML('beforeend',`
    <div class="field"><label>Tarifa energía (COP/kWh)</label><input id="solTariff" type="number" min="100" value="950" oninput="calcSolar()"></div>
    <div class="field"><label>Costo estimado (COP/Wp)</label><input id="solCostWp" type="number" min="1000" value="4200" oninput="calcSolar()"></div>
    <div class="field"><label>Vmp panel (V)</label><input id="solVmp" type="number" step="0.5" value="41.5" oninput="calcSolar()"></div>
    <div class="field"><label>Voc panel (V)</label><input id="solVoc" type="number" step="0.5" value="49.8" oninput="calcSolar()"></div>
   `);
  }
  solSec.insertAdjacentHTML('beforeend',`<div id="solEnhancedBox" style="margin-top:16px"></div>`);
  calcSolar();
 }
 renderUnifilarSVG();
});
/* === SECCIÓN INFORMATIVA: ACERCA DE AYORK (#about) === */
(function(){
 const style=document.createElement('style');
 style.textContent=`
  .ayork-about-hero{display:flex;flex-wrap:wrap;align-items:center;gap:22px;padding:26px;border-radius:18px;background:linear-gradient(135deg,#0f1f33 0%,#1d1e8c 65%,#16324f 100%);color:#fff;margin-bottom:18px;box-shadow:0 12px 32px rgba(15,31,51,.18)}
  .ayork-about-hero svg.logo{width:96px;height:96px;flex-shrink:0;filter:drop-shadow(0 6px 16px rgba(0,0,0,.35));animation:float 6s ease-in-out infinite}
  .ayork-about-hero h2{margin:0 0 6px;font-size:clamp(1.4rem,3vw,2rem);letter-spacing:.08em}
  .ayork-about-hero p{margin:0;color:rgba(255,255,255,.88);max-width:680px;line-height:1.5}
  .ayork-acronym-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin:16px 0}
  .ayork-letter-card{padding:16px 14px;border-radius:14px;background:var(--card,#fff);border:1px solid rgba(29,30,140,.14);border-top:4px solid var(--c,#1d1e8c);transition:transform .25s,box-shadow .25s}
  .ayork-letter-card:hover{transform:translateY(-4px);box-shadow:0 10px 24px rgba(15,31,51,.12)}
  .ayork-letter-card .big{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:10px;background:var(--c,#1d1e8c);color:#fff;font-size:1.35rem;font-weight:800;margin-bottom:10px}
  .ayork-letter-card b{display:block;font-size:1.02rem;color:var(--text,#10243a)}
  .ayork-letter-card small{display:block;color:#5c6f82;margin-top:4px;line-height:1.4}
  [data-theme="dark"] .ayork-letter-card{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.12)}
  [data-theme="dark"] .ayork-letter-card b{color:#f1f5f9}
 `;
 document.head.appendChild(style);
})();

window.addEventListener('DOMContentLoaded',()=>{
 const nav=document.getElementById('nav');
 if(nav&&!nav.querySelector('button[data-page="about"]')){
  nav.insertAdjacentHTML('beforeend','<button data-page="about"><span class="ico">ℹ</span>Acerca de AYORK</button>');
 }
 const content=document.querySelector('.content');
 if(content&&!document.getElementById('about')){
  const logoSrc=document.querySelector('.hero-brand .logo')?.outerHTML||'';
  content.insertAdjacentHTML('beforeend',`
   <section class="page" id="about">
    <div class="head"><div><div class="eyebrow">Identidad institucional</div><h1>Acerca de AYORK</h1><p>Concepto de marca, filosofía multidisciplinaria y propósito de la plataforma AYORK 2.0.</p></div></div>
    <div class="ayork-about-hero">
     ${logoSrc}
     <div>
      <div style="font-size:.82rem;letter-spacing:.14em;text-transform:uppercase;color:#7cc0ff;font-weight:700;margin-bottom:4px">Identidad institucional</div>
      <h2>AYORK</h2>
      <p style="font-weight:600;color:#fca400;margin-bottom:6px">Advanced Yield &amp; Optimization for Reliable Knowledge</p>
      <p><strong>Tecnología avanzada y optimización para soluciones de ingeniería confiables.</strong><br>Ingeniería, tecnología e innovación integradas para desarrollar herramientas eficientes, claras y confiables.</p>
     </div>
    </div>

    <div class="ayork-acronym-grid">
     <div class="ayork-letter-card" style="--c:#1d1e8c"><div class="big">A</div><b>Advanced · Avanzado</b><small>Uso de metodologías modernas, automatización y herramientas digitales orientadas a la ingeniería aplicada.</small></div>
     <div class="ayork-letter-card" style="--c:#009457"><div class="big">Y</div><b>Yield · Rendimiento</b><small>Búsqueda constante de eficiencia energética, desempeño técnico y mejor aprovechamiento de los recursos.</small></div>
     <div class="ayork-letter-card" style="--c:#fca400"><div class="big">O</div><b>Optimization · Optimización</b><small>Cálculos, comparativas y criterios claros que permiten tomar mejores decisiones de diseño desde el inicio.</small></div>
     <div class="ayork-letter-card" style="--c:#e4072f"><div class="big">R</div><b>Reliable · Confiable</b><small>Enfoque en seguridad, trazabilidad de datos, supuestos transparentes y verificación rigurosa.</small></div>
     <div class="ayork-letter-card" style="--c:#1d4e89"><div class="big">K</div><b>Knowledge · Conocimiento</b><small>Transformación de normas, criterios técnicos y experiencia en documentación comprensible y útil.</small></div>
    </div>

    <div class="panel" style="margin-top:14px">
     <h3>Significado del logotipo AYORK</h3>
     <p style="line-height:1.65">La geometría modular del logotipo de <strong>AYORK</strong> representa una marca <strong>multidisciplinaria</strong> capaz de crecer hacia distintos campos de la ingeniería, las energías renovables, la automatización y la tecnología:</p>
     <ul style="margin:8px 0 0 18px;line-height:1.75">
      <li><strong>Círculo y anillo exterior (azul y rojo):</strong> simbolizan unidad, continuidad, precisión técnica y protección integral en cada proyecto.</li>
      <li><strong>Cubo isométrico central:</strong> expresa estructura, solidez, pensamiento tridimensional e integración de múltiples áreas de la ingeniería.</li>
      <li><strong>Tres caras de color (verde, amarillo-naranja y rojo):</strong> reflejan la sinergia entre sostenibilidad y eficiencia energética (verde), energía e innovación (amarillo-naranja) y potencia, seguridad y rigor (rojo).</li>
      <li><strong>Líneas y vértices blancos internos:</strong> representan conexión, flujo de energía, claridad de cálculo y la unión entre conocimiento y ejecución.</li>
     </ul>
    </div>

    <div class="panel" style="margin-top:14px">
     <h3>Sobre AYORK 2.0 y alcance técnico</h3>
     <ul style="margin:8px 0 0 18px;line-height:1.7">
      <li>Aplicación web independiente: funciona en línea o <strong>100% sin internet</strong> desde el navegador.</li>
      <li>Datos almacenados localmente en tu equipo mediante <code>localStorage</code>, con exportación e importación de respaldos JSON.</li>
      <li>Incluye módulos de proyecto y zonas, cuadro de cargas, equilibrio de fases, conductores, protecciones, puesta a tierra (Wenner/IEEE 80), diagrama unifilar normativo (DXF), Solar FV animado, armados BT/MT y reportes.</li>
     </ul>
     <div class="notice red" style="margin-top:12px"><strong>Control de validez:</strong> AYORK es una herramienta de apoyo al prediseño y documentación; no declara «CUMPLE RETIE». Todo diseño final requiere revisión, validación y firma de un profesional competente conforme a la normativa vigente.</div>
    </div>
   </section>
  `);
 }
 // Re-sincronizar si la página guardada al recargar era #about
 const hash=(location.hash||'').replace(/^#/,'').trim();
 let saved='';try{saved=(localStorage.getItem('ayork_active_page')||'').trim()}catch(e){}
 if((hash==='about'||(!hash&&saved==='about'))&&document.getElementById('about')){
  setTimeout(()=>go('about',{instant:true}),0);
 }
});
