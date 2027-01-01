const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nz=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),kk=s=>nz(s).replace(/[^a-z0-9]/g,'');
const PR={descuento:'Tarjeta 30%',llavero:'Llavero',sorpresa:'Premio secreto',nada:'Sigue intentando'},IDS=['descuento','llavero','sorpresa'];
const soles=n=>'S/ '+n.toFixed(2),fh=ms=>new Date(ms).toLocaleString('es-PE',{timeZone:'America/Lima',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
let cfg={premios:{descuento:{stock:null,prob:17},llavero:{stock:null,prob:17},sorpresa:{stock:null,prob:16}},vt:'2027-01-31',d1:'2027-01-02',d2:'2027-01-31',min:299,horas:48,refs:'',dist:'',dec:{}};
let peds={},giros={},ords=null,listo={},iniciado=false;
const aviso=e=>alert('No se pudo guardar o leer. Revisa tu internet y vuelve a intentar.\n'+(e.code||e.message||''));

$('demo').hidden=Store.real;
Store.onAuth(async u=>{$('login').hidden=!!u;$('app').hidden=!u;$('salir').hidden=!u||!Store.real;if(!u||iniciado)return;iniciado=true;
  try{const c=await Store.getConfig();if(c)cfg={...cfg,...c}}catch(e){return aviso(e)}
  pintaCfg();Store.on('pedidos',o=>{peds=o;listo.p=1;pinta()},aviso);Store.on('giros',o=>{giros=o;listo.g=1;pinta()},aviso);ir('cfg')});
$('fl').onsubmit=async e=>{e.preventDefault();$('le').textContent='';try{await Store.login($('em').value,$('pw').value)}catch(x){$('le').textContent='Correo o contraseña incorrectos, o sin conexión.'}};
$('salir').onclick=()=>Store.logout().then(()=>location.reload());
function ir(t){for(const b of $('nav').children){b.classList.toggle('on',b.dataset.t===t);$(b.dataset.t).hidden=b.dataset.t!==t}}
$('nav').onclick=e=>e.target.dataset.t&&ir(e.target.dataset.t);

function pintaCfg(){IDS.forEach(i=>{$('s_'+i).value=cfg.premios[i].stock??'';$('p_'+i).value=cfg.premios[i].prob});$('vt').value=cfg.vt;$('d1').value=cfg.d1;$('d2').value=cfg.d2;$('mn').value=cfg.min;$('hr').value=cfg.horas;$('refs').value=cfg.refs;$('dist').value=cfg.dist}
$('gc').onclick=async()=>{const p={};let sum=0;for(const i of IDS){const s=$('s_'+i).value,q=+$('p_'+i).value;if(s===''||+s<0||q<0){$('gm').textContent='Completa las unidades de cada premio (0 si no hay).';return}p[i]={stock:Math.floor(+s),prob:q};sum+=q}
  if(sum>100){$('gm').textContent='Las frecuencias suman más de 100.';return}
  if(!$('d1').value||!$('d2').value||!$('vt').value||!(+$('hr').value>0)){$('gm').textContent='Completa fechas y horas.';return}
  const nueva={...cfg,premios:p,vt:$('vt').value,d1:$('d1').value,d2:$('d2').value,min:+$('mn').value,horas:+$('hr').value,refs:$('refs').value,dist:$('dist').value};
  try{await Store.setConfig(nueva);cfg=nueva;$('gm').textContent='Guardado ✓';pinta()}catch(e){aviso(e)}};

/* ---------- lectura VTEX ---------- */
const COL={id:['order','pedido'],fecha:['creationdate'],nom:['clientname'],ape:['clientlastname'],tel:['phone'],mail:['email'],est:['status'],ref:['referencecode'],sku:['skuname'],cant:['quantitysku'],pre:['skusellingprice'],tot:['skutotalprice'],total:['totalvalue'],cup:['coupon'],desc:['discountsnames']};
const num=v=>{if(typeof v==='number')return v;let s=String(v??'').replace(/[^\d.,-]/g,'');if(s.includes(',')&&s.includes('.'))s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');else s=s.replace(',','.');return parseFloat(s)||0};
const ms=v=>{if(typeof v==='number')return Math.round((v-25569)*864e5);const m=String(v).match(/(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d):?(\d\d)?/);return m?Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)):NaN};
function leer(rows){
  const h=Object.keys(rows[0]||{}),c={};for(const k in COL)c[k]=h.find(x=>COL[k].includes(kk(x)));
  const falta=[['id','Order'],['fecha','Creation Date'],['nom','Client Name'],['est','Status'],['ref','Reference Code'],['cant','Quantity_SKU']].filter(([k])=>!c[k]).map(x=>x[1]);if(!c.pre&&!c.tot)falta.push('SKU Selling Price');
  if(falta.length)throw Error('Al archivo le faltan estas columnas: '+falta.join(', ')+'.');
  const o={};for(const r of rows){const id=String(r[c.id]??'').trim();if(!id)continue;
    const x=o[id]||(o[id]={id,fecha:ms(r[c.fecha]),nombre:[r[c.nom],c.ape&&r[c.ape]].filter(Boolean).join(' ').replace(/\s+/g,' ').trim(),tel:String(r[c.tel]??''),mail:nz(r[c.mail]),est:nz(r[c.est]),cup:nz(r[c.cup])+' '+nz(r[c.desc]),total:c.total?num(r[c.total]):null,items:[]});
    const q=num(r[c.cant])||1;x.items.push({ref:String(r[c.ref]??''),sku:String(r[c.sku]??''),val:c.pre?num(r[c.pre])*q:num(r[c.tot])})}
  return Object.values(o)}
function clasifica(o){
  const refs=cfg.refs.split(/[\n,;]+/).map(kk).filter(x=>x.length>=4),dist=cfg.dist.split('\n').map(x=>nz(x).split(/\s+/).filter(Boolean)).filter(x=>x.length),pal=nz(o.nombre).split(/\s+/);
  const nue=refs.length?o.items.filter(i=>refs.some(r=>kk(i.ref).startsWith(r))):o.items;let monto=nue.reduce((a,i)=>a+i.val,0);if(o.total>0&&monto>o.total)monto=o.total;monto=Math.round(monto*100)/100;
  const d1=Date.parse(cfg.d1+'T00:00:00-05:00'),d2=Date.parse(cfg.d2+'T00:00:00-05:00')+864e5,dec=(cfg.dec||{})[o.id],R=(tipo,motivo)=>({...o,nue,monto,tipo,motivo});
  if(/cancel/.test(o.est))return R('fuera','Cancelado');
  if(!(o.fecha>=d1&&o.fecha<d2))return R('fuera','Fuera de fecha');
  if(o.mail.includes('supertexinc'))return R('fuera','Traslado a tienda');
  if(dist.some(d=>d.every(w=>pal.includes(w))))return R('fuera','Distribuidor');
  if(!nue.length)return R('fuera','Sin productos de la nueva colección');
  if(dec==='no')return R('fuera','Excluido por ti');
  if(/pend/.test(o.est))return R('espera','Pago pendiente');
  if(dec==='sorteo')return R('sorteo','');
  if(typeof dec==='number')monto=dec;else if(monto<=0)return R('revisar','Está en S/ 0');else if(/cambio/.test(o.cup))return R('revisar','Parece un cambio');
  return R(monto>cfg.min?'ruleta':'sorteo','')}
$('fx').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('fe').textContent='';try{const csv=/\.csv$/i.test(f.name);const wb=csv?XLSX.read(await f.text(),{type:'string',raw:true}):XLSX.read(await f.arrayBuffer());ords=leer(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:'',raw:true}));if(!ords.length)throw Error('El archivo no trae pedidos.')}catch(x){ords=null;$('fe').textContent=x.message}pinta()};

/* ---------- premios ---------- */
const usados=i=>Object.values(peds).filter(p=>p.premio===i).length;
const azar=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
const token=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';return Array.from({length:22},()=>A[Math.floor(azar()*A.length)]).join('')};
function sortea(q){const x=azar()*100;let a=0;for(const i of IDS){a+=cfg.premios[i].prob;if(x<a){if(q[i]>0){q[i]--;return i}return'nada'}}return'nada'}
const fcorta=d=>d.split('-').reverse().join('/');
const NOTA=i=>i==='descuento'?`Irá junto a tu pedido. Si ya salió a ruta, te la enviaremos en los próximos días a la misma dirección. Úsala en tu siguiente compra hasta el ${fcorta(cfg.vt)}. No acumulable con otras promociones.`:i==='nada'?'':'Irá junto a tu pedido. Si ya salió a ruta, te lo enviaremos en los próximos días a la misma dirección.';
async function crear(l,btn){
  if(!listo.p||!listo.g)return alert('Espera a que carguen los datos.');
  if(IDS.some(i=>cfg.premios[i].stock==null)){alert('Primero completa las unidades de premios en “1. Configurar”.');return ir('cfg')}
  btn.disabled=true;const q={};IDS.forEach(i=>q[i]=cfg.premios[i].stock-usados(i));const v=Date.now()+cfg.horas*36e5;
  const x=l.filter(o=>!peds[o.id]).map(o=>{const t=token(),premio=sortea(q);const n=o.nombre.split(' ')[0].toLowerCase().replace(/^./,c=>c.toUpperCase());
    return{pedido:{id:o.id,token:t,nombre:o.nombre,tel:o.tel,monto:o.monto,premio,enviado:false,entregado:false,creado:Date.now()},giro:{nombre:n,ref:o.id,premio,nota:NOTA(premio),vence:v,giradoEn:null}}});
  try{await Store.crear(x);ir('res');$('fi').value='env';pinta()}catch(e){btn.disabled=false;aviso(e)}}
const tel=t=>{let d=String(t).replace(/\D/g,'').replace(/^0+/,'');return d.length===9?'51'+d:d.length>=10?d:''};
const wa=(t,m)=>`https://wa.me/${tel(t)}?text=${encodeURIComponent(m)}`;
const link=t=>location.href.split('#')[0].replace(/panel(\.html)?$/,'')+(location.protocol==='file:'?'index.html':'')+'#'+t;

/* ---------- vistas ---------- */
function pinta(){vistaPed();vistaRes();vistaSor()}
const cls=()=>ords.map(clasifica);
async function decide(id,v){const n={...cfg,dec:{...(cfg.dec||{}),[id]:v}};if(v===null)delete n.dec[id];try{await Store.setConfig(n);cfg=n;pinta()}catch(e){aviso(e)}}
function vistaPed(){const b=$('pr');b.hidden=!ords;if(!ords)return;const c=cls(),T=t=>c.filter(x=>x.tipo===t),rul=T('ruleta'),nuevos=rul.filter(x=>!peds[x.id]),mot={};T('fuera').forEach(x=>mot[x.motivo]=(mot[x.motivo]||0)+1);
  const man=!cfg.refs.trim(),sor=T('sorteo');
  const fs=ords.map(o=>o.fecha).filter(isFinite),fila=(o,a)=>`<div class="f"><div><b>${esc(o.nombre)}</b><br>${esc(o.id)} · ${soles(o.monto)}${o.motivo?' · <span class="al">'+o.motivo+'</span>':''}<br><span class="s">${o.nue.map(i=>esc(i.sku||i.ref)+' · '+soles(i.val)).join('<br>')}</span></div><div class="a">${a}</div></div>`;
  const ab=!!b.querySelector('#ds[open]');const anul=c.filter(x=>x.tipo==='fuera'&&peds[x.id]);
  b.innerHTML=`<p class="s">Archivo del ${fh(fs.reduce((a,x)=>Math.min(a,x),Infinity))} al ${fh(fs.reduce((a,x)=>Math.max(a,x),-Infinity))}.</p>${man?'<p><b>Revisas tú la nueva colección.</b> Aquí se filtra solo por monto. Mira los productos de cada pedido antes de crear su enlace.</p>':''}
  <div class="k"><div><b>${rul.length+T('sorteo').length}</b>participan en el sorteo</div><div><b>${rul.length}</b>giran la ruleta</div><div><b>${T('revisar').length}</b>por revisar</div><div><b>${T('espera').length}</b>pago pendiente</div></div>
  <p class="s" style="margin-top:10px">No participan: ${Object.entries(mot).map(([k,v])=>v+' '+k.toLowerCase()).join(' · ')||'ninguno'}</p>
  ${anul.length?`<h2 class="al">Tienen enlace, pero ya no participan</h2>${anul.map(o=>fila(o,`<button class="g" data-del="${esc(o.id)}">Anular enlace</button>`)).join('')}`:''}
  ${T('revisar').length?`<h2>Por revisar</h2><p class="s">Si es una venta pagada por otro medio, escribe lo pagado por productos de la nueva colección.</p>${T('revisar').map(o=>fila(o,`<input type="number" step="0.01" placeholder="S/" aria-label="Monto real"><button data-mon="${esc(o.id)}">Es venta</button><button class="g" data-ex="${esc(o.id)}">No participa</button>`)).join('')}`:''}
  <h2 style="margin-top:14px">Ruleta: ${nuevos.length} ${man?'por decidir':'sin enlace'}</h2>${man&&nuevos.length?`<p class="s">Crea el enlace solo si los productos de la nueva colección suman más de S/ ${esc(cfg.min)}.</p>`:''}${nuevos.length&&!man?`<button id="cr">Crear ${nuevos.length} enlace${nuevos.length>1?'s':''}</button>`:''}${nuevos.map(o=>fila(o,(man?`<button data-uno="${esc(o.id)}">Crear enlace</button><button class="g" data-so="${esc(o.id)}">Solo sorteo</button>`:'')+`<button class="g" data-ex="${esc(o.id)}">${man?'No participa':'Excluir'}</button>`)).join('')}
  ${man&&sor.length?`<details id="ds" ${ab?'open':''} style="margin-top:14px"><summary><b>Solo sorteo (${sor.length})</b></summary><p class="s" style="margin-top:8px">Quita los que no llevan nada de la nueva colección.</p>${sor.map(o=>fila(o,`<button class="g" data-ex="${esc(o.id)}">No participa</button>`)).join('')}</details>`:''}
  ${Object.keys(cfg.dec||{}).length?`<details style="margin-top:14px"><summary>Decisiones que tomaste (${Object.keys(cfg.dec).length})</summary>${Object.entries(cfg.dec).map(([k,v])=>`<div class="f"><div>${esc(k)} · ${v==='no'?'No participa':v==='sorteo'?'Solo sorteo':soles(v)}</div><button class="g" data-un="${esc(k)}">Deshacer</button></div>`).join('')}</details>`:''}`;
  if($('cr'))$('cr').onclick=e=>crear(nuevos,e.target)}
document.addEventListener('click',async e=>{const d=e.target.dataset;if(!d)return;try{
  if(d.uno){const o=cls().find(x=>x.id===d.uno&&x.tipo==='ruleta');if(o)await crear([o],e.target)}
  if(d.so)await decide(d.so,'sorteo');if(d.ex)await decide(d.ex,'no');if(d.un)await decide(d.un,null);
  if(d.mon){const v=parseFloat(e.target.previousElementSibling.value);if(!(v>0))return alert('Escribe el monto pagado.');await decide(d.mon,v)}
  if(d.del&&confirm('¿Anular el enlace del pedido '+d.del+'? El premio vuelve a estar disponible y el cliente ya no podrá usarlo.'))await Store.borrar(d.del,peds[d.del].token);
  if(d.env)Store.patchPedido(d.env,{enviado:true}).catch(aviso);
  if(d.ent)await Store.patchPedido(d.ent,{entregado:!peds[d.ent].entregado});
  if(d.mas)await Store.extender(peds[d.mas].token,Date.now()+cfg.horas*36e5)}catch(x){aviso(x)}});
const est=p=>{const g=giros[p.token];return g&&g.giradoEn?(p.premio==='nada'?'nog':'gan'):!p.enviado?'env':g&&g.vence<Date.now()?'ven':'fal'};
const EST={nog:'No ganó',gan:'Ganó',env:'Falta enviar enlace',ven:'Venció sin girar',fal:'Falta girar'};
function vistaRes(){const l=Object.values(peds).sort((a,b)=>b.creado-a.creado),n=k=>l.filter(p=>est(p)===k).length,f=$('fi').value;
  $('kp').innerHTML=`<div><b>${l.length}</b>enlaces</div><div><b>${n('gan')+n('nog')}</b>giraron</div><div><b>${n('gan')}</b>ganaron</div><div><b>${n('nog')}</b>no ganaron</div>`+IDS.map(i=>`<div><b>${cfg.premios[i].stock==null?'–':Math.max(0,cfg.premios[i].stock-usados(i))}</b>${PR[i]} disponibles</div>`).join('');
  const v=l.filter(p=>{const s=est(p);return !f||s===f||(f==='fal'&&s==='ven')||(f==='ent'&&s==='gan'&&!p.entregado)});
  $('lr').innerHTML=v.map(p=>{const s=est(p),g=giros[p.token]||{},nom=g.nombre||p.nombre;
    const m1=`¡Hola, ${nom}! 🌊\n\nGracias por sumergirte en la nueva colección arena 2027 💙 Tu compra viene con un giro en nuestra ruleta de premios 🎡\n\nToma aire, lánzate y gira aquí 👇\n${link(p.token)}\n\nTienes un solo intento por tu pedido ${p.id}, hasta el ${fh(g.vence)} ⏱️\n\n📦 Si ganas un premio, irá junto a tu pedido. Si tu pedido ya salió a ruta, te lo enviaremos en los próximos días a la misma dirección.\n\n¡Que la corriente esté a tu favor! 🍀`;
    const m2=p.premio==='descuento'?`¡Tocaste la pared en primer lugar, ${nom}! 🥇\n\nGanaste una *tarjeta de 30% de descuento* en nuestra ruleta por tu pedido ${p.id} 💙\n\n📦 Irá junto a tu pedido. Si ya salió a ruta, te la enviaremos en los próximos días a la misma dirección.\n\nÚsala en tu siguiente compra hasta el ${fcorta(cfg.vt)}. No es acumulable con otras promociones.`:`¡Tocaste la pared en primer lugar, ${nom}! 🥇\n\nGanaste *${p.premio==='llavero'?'un llavero arena':'el premio secreto'}* en nuestra ruleta por tu pedido ${p.id} 💙\n\n📦 Irá junto a tu pedido. Si ya salió a ruta, te lo enviaremos en los próximos días a la misma dirección.`;
    return `<div class="f"><div><b>${esc(p.nombre)}</b><br>${esc(p.id)} · ${soles(p.monto)}<br><span class="e ${s==='gan'?'ok':s==='nog'?'no':'al'}">${EST[s]}${s==='gan'?': '+PR[p.premio]:''}</span>${g.giradoEn?' <span class="s">'+fh(g.giradoEn)+'</span>':''}${tel(p.tel)?'':'<br><span class="al">Sin teléfono: elige el contacto en WhatsApp</span>'}</div><div class="a">${s==='gan'?`<a class="b wa" target="_blank" rel="noopener" href="${esc(wa(p.tel,m2))}">Avisar premio</a><button class="g" data-ent="${esc(p.id)}">${p.entregado?'Entregado ✓':'Marcar entregado'}</button>`:s==='nog'?'':`${s==='ven'?`<button data-mas="${esc(p.id)}">Dar más tiempo</button>`:`<a class="b wa" target="_blank" rel="noopener" data-env="${esc(p.id)}" href="${esc(wa(p.tel,m1))}">${p.enviado?'Reenviar':'Enviar enlace'}</a>`}<button class="g" data-del="${esc(p.id)}">Anular</button>`}</div></div>`}).join('')||'<p>No hay pedidos en esta lista.</p>'}
$('fi').onchange=vistaRes;
$('xl').onclick=()=>{const r=Object.values(peds).map(p=>{const g=giros[p.token]||{},s=est(p);return{Pedido:p.id,Cliente:p.nombre,'Teléfono':p.tel,Monto:p.monto,Estado:EST[s],Resultado:g.giradoEn?PR[p.premio]:'','Fecha de giro':g.giradoEn?fh(g.giradoEn):'',Entregado:s==='gan'?(p.entregado?'Sí':'No'):''}});if(!r.length)return alert('Aún no hay enlaces.');const w=XLSX.utils.book_new(),h=XLSX.utils.json_to_sheet(r);h['!cols']=[20,30,16,10,20,18,16,11].map(wch=>({wch}));h['!autofilter']={ref:h['!ref']};XLSX.utils.book_append_sheet(w,h,'Ruleta');XLSX.writeFile(w,'Ruleta_arena_2027.xlsx')};
function vistaSor(){const b=$('si');if(!ords){b.innerHTML='<p class="al">Aún no has subido el archivo de pedidos.</p>';return}const c=cls(),v=c.filter(x=>x.tipo==='ruleta'||x.tipo==='sorteo'),r=c.filter(x=>x.tipo==='revisar').length,w=c.filter(x=>x.tipo==='espera').length;
  b.innerHTML=`<div class="k"><div><b>${v.length}</b>papelitos</div><div><b>${Math.ceil(v.length/30)}</b>hojas A4</div></div>${r?`<p class="al" style="margin-top:10px">Tienes ${r} pedido(s) por revisar que no se imprimirán.</p>`:''}${w?`<p class="al" style="margin-top:10px">${w} con pago pendiente no se imprimirán.</p>`:''}<p style="margin-top:12px"><button id="im" ${v.length?'':'disabled'}>Imprimir papelitos</button></p>`;
  $('im').onclick=()=>{$('hoja').innerHTML=v.map(o=>`<div class="pp">${esc(o.nombre)}<small>${esc(o.id)}</small></div>`).join('');print()}}
