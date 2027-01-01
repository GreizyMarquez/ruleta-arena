(function(){
const real = !!(window.firebaseConfig && firebaseConfig.apiKey);
const clean = v => v && v.toMillis ? v.toMillis() : v;
const norm = o => { const r={}; for(const k in o) r[k]=clean(o[k]); return r; };
if(real){
  const app=FB.initializeApp(firebaseConfig), db=FB.getFirestore(app); let _a; const auth=()=>_a||(_a=FB.getAuth(app));
  const giroFb=g=>({...g,vence:FB.Timestamp.fromMillis(g.vence)});
  window.Store={real,
    getGiro:async t=>{const s=await FB.getDocFromServer(FB.doc(db,'giros',t));return s.exists()?norm(s.data()):null},
    girar:t=>FB.updateDoc(FB.doc(db,'giros',t),{giradoEn:FB.serverTimestamp()}),
    onAuth:cb=>FB.onAuthStateChanged(auth(),cb), login:(e,p)=>FB.signInWithEmailAndPassword(auth(),e,p), logout:()=>FB.signOut(auth()),
    getConfig:async()=>{const s=await FB.getDoc(FB.doc(db,'config','campana'));return s.exists()?s.data():null},
    setConfig:c=>FB.setDoc(FB.doc(db,'config','campana'),c),
    on:(col,cb,err)=>FB.onSnapshot(FB.collection(db,col),s=>{const o={};s.forEach(d=>o[d.id]=norm(d.data()));cb(o)},err),
    crear:async l=>{for(let i=0;i<l.length;i+=200){const b=FB.writeBatch(db);l.slice(i,i+200).forEach(x=>{b.set(FB.doc(db,'pedidos',x.pedido.id),x.pedido);b.set(FB.doc(db,'giros',x.pedido.token),giroFb(x.giro))});await b.commit()}},
    patchPedido:(id,p)=>FB.updateDoc(FB.doc(db,'pedidos',id),p),
    extender:(t,v)=>FB.updateDoc(FB.doc(db,'giros',t),{vence:FB.Timestamp.fromMillis(v)}),
    borrar:async(id,t)=>{const b=FB.writeBatch(db);b.delete(FB.doc(db,'pedidos',id));b.delete(FB.doc(db,'giros',t));await b.commit()}
  };
}else{
  let mem='{}'; const K='arena-ruleta-prueba';
  const rd=()=>{try{mem=localStorage.getItem(K)||mem}catch(e){} const d=JSON.parse(mem);return {config:null,pedidos:{},giros:{},...d}};
  const subs=[]; const fire=()=>subs.forEach(([c,cb])=>cb(rd()[c]));
  const wr=f=>{const d=rd();f(d);mem=JSON.stringify(d);try{localStorage.setItem(K,mem)}catch(e){} fire()};
  addEventListener('storage',fire);
  window.Store={real,
    getGiro:async t=>rd().giros[t]||null,
    girar:async t=>{const g=rd().giros[t];if(!g||g.giradoEn||Date.now()>g.vence)throw Error('no');wr(d=>{d.giros[t].giradoEn=Date.now()})},
    onAuth:cb=>cb({email:'prueba'}),login:async()=>{},logout:async()=>{},
    getConfig:async()=>rd().config,setConfig:async c=>wr(d=>{d.config=c}),
    on:(c,cb)=>{subs.push([c,cb]);cb(rd()[c])},
    crear:async l=>wr(d=>l.forEach(x=>{d.pedidos[x.pedido.id]=x.pedido;d.giros[x.pedido.token]=x.giro})),
    patchPedido:async(id,p)=>wr(d=>Object.assign(d.pedidos[id],p)),
    extender:async(t,v)=>wr(d=>{d.giros[t].vence=v}),
    borrar:async(id,t)=>wr(d=>{delete d.pedidos[id];delete d.giros[t]})
  };
}
})();
