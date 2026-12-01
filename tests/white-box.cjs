const { readFileSync } = require('node:fs');
const { join } = require('node:path');

function run(source) {
  const assert = (ok, msg) => { if(!ok) throw Error(msg) };
  const cls = {add(){},remove(){},toggle(){}};
  const node = () => ({classList:cls,style:{},children:[],value:'',textContent:'',innerText:'',querySelector:()=>node(),prepend(x){this.children.unshift(x)},replaceChildren(...x){this.children=x}});
  const map = new Map();
  const get = id => {if(!map.has(id))map.set(id,node());return map.get(id)};
  let init;
  const doc={getElementById:get,querySelectorAll:()=>[],querySelector:()=>null,createElement:node,addEventListener:(_,cb)=>{init=cb}};
  const db=new Map();
  const storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
  const desk=get('admin-doc-select');
  desk.value='hamza';desk.options=[{text:'Doctor'}];desk.selectedIndex=0;
  const row=(id,name)=>({cells:[{textContent:id},{textContent:name}]});
  get('admin-queue-tbody').rows=[row('#02','Zubair'),row('#03','Bilal'),row('#04','Fatima')];
  const api=new Function('document','localStorage','setInterval','clearInterval','setTimeout',source+
    '\nreturn {adminCallNext,adminComplete,switchAdminDoctorQueue};')(doc,storage,()=>1,()=>{},()=>{});
  init();
  assert(get('header-live-queue-tag').innerText==='Live Queue: 3 Waiting','header initialized');
  api.adminCallNext();
  assert(get('header-live-queue-tag').innerText==='Live Queue: 2 Waiting','header updated');
  desk.value='amina';api.switchAdminDoctorQueue();
  assert(get('admin-room').innerText==='Room 204'&&get('admin-current-token').innerText==='No active token','separate desk');
  desk.value='hamza';api.switchAdminDoctorQueue();
  assert(get('admin-current-token').innerText==='Token #02'&&get('admin-queue-tbody').children.length===2,'desk restored');
  api.adminCallNext();api.adminCallNext();api.adminCallNext();
  assert(get('header-live-queue-tag').innerText==='Live Queue: 0 Waiting'&&get('admin-current-token').innerText==='Token #04','empty no fake token');
  api.adminComplete();assert(get('admin-current-token').innerText==='No active token','last consultation completes');
  return 6;
}
const count = run(readFileSync(join(__dirname, '../js/script.js'), 'utf8'));
console.log(count + ' white-box assertions passed (mock DOM and storage).');
