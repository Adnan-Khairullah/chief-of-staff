// Local stand-in for claude.ai storage and answers. Used only for testing.
{
const store=new Map(),subs=[];
const T={store,prompts:[],failWrites:false,failAsk:null,answer:null,saved:[],decline:false,writesLeft:Infinity};window.__t=T;
const snapDoc=p=>({id:p.split('/').pop(),exists:store.has(p),data:()=>store.has(p)?Object.freeze({...store.get(p)}):undefined,metadata:{fromCache:false}});
const fire=()=>subs.forEach(f=>f());
const change=async fn=>{await 0;if(T.failWrites||T.writesLeft--<=0)throw{code:'unavailable'};fn();fire()};
const check=d=>{for(const[k,v]of Object.entries(d))if(v===undefined)throw{code:'invalid_argument',message:k}};
const doc=p=>{
  if(p.split('/').length%2)throw new TypeError('document path '+p);
  return{id:p.split('/').pop(),get:async()=>snapDoc(p),set:d=>change(()=>{check(d);store.set(p,d)}),
    update:d=>change(()=>{check(d);if(!store.has(p))throw{code:'invalid_argument'};store.set(p,{...store.get(p),...d})}),
    delete:()=>change(()=>store.delete(p)),onSnapshot:f=>{const g=()=>f(snapDoc(p));subs.push(g);setTimeout(g,5)}};
};
const query=(c,o={})=>({get:async()=>({docs:[...store.keys()].filter(p=>p.startsWith(c+'/')).map(snapDoc),metadata:{fromCache:false}}),doc:id=>doc(c+'/'+(id||'i'+Math.random().toString(36).slice(2))),orderBy:(by,dir)=>query(c,{...o,by,dir}),limit:n=>query(c,{...o,n}),
  onSnapshot:f=>{const g=()=>{let docs=[...store.keys()].filter(p=>p.startsWith(c+'/')).map(snapDoc);if(o.by)docs.sort((a,b)=>(a.data()[o.by]-b.data()[o.by])*(o.dir==='desc'?-1:1));f({docs:docs.slice(0,o.n),metadata:{fromCache:false}})};subs.push(g);setTimeout(g,5)}});
const sample=async(input,o)=>{
  T.prompts.push(input);await new Promise(r=>setTimeout(r,10));
  if(T.failAsk)throw T.failAsk;
  const last=input[input.length-1].content,heads=[...last.split('<brief>')[0].matchAll(/^## (.+)$/gm)].map(m=>m[1]);
  const text=T.answer||(heads.length?heads.map(h=>'## '+h+'\nA short view from '+h+'.').join('\n'):'Finish the overdue task first.')+'\n## Next steps\n- Draft the outline (due 2027-01-05)\n- Email the <b>guide</b>';
  o.onText({text:text.slice(0,20),delta:''});return{text,truncated:false};
};
window.claude={use:async n=>n==='db'?{doc,collection:c=>query(c)}:n==='sample'?sample:n==='downloads'?{save:async f=>{if(T.decline)throw{code:'declined'};T.saved.push(f);return{status:'saved'}}}:null};
// Items in the shape the first version saved: no project or doneAt.
const old=(id,kind,text,due='',done=false)=>store.set('items/'+id,{kind,text,due,done,created:Date.now(),updated:Date.now()});
const at=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
old('late','task','Finish DBMS lab report',at(-1));old('now','task','Submit attendance form',at(0));old('soon','task','Pick semester project topic',at(3));old('later','task','Revise operating systems',at(20));old('none','task','Update resume');old('fin','task','Return library books','',true);
old('c','constraint','Projects must be purely software');old('n','note','6th semester engineering student');old('d','decision','Use Python for the backend');
}
