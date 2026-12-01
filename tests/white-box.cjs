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
    '\nreturn {adminCallNext,adminComplete,switchAdminDoctorQueue,openPaymentModal,testPaymentOutcome,confirmAppointment,isSlotBooked,bookingDateKey, checkout:()=>activeCheckout};')(doc,storage,()=>1,()=>{},()=>{});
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
  const make=slot=>({name:'Dr. Amina Rahman',date:'Tomorrow',dateKey:api.bookingDateKey('Tomorrow'),slot,fee:'PKR 1,200'});
  const ledger=get('appointments-ledger-container');
  assert(api.isSlotBooked(make('10:00 AM')),'seeded slot unavailable');
  const a=make('11:30 AM');
  api.openPaymentModal(a.name,a.fee,a);api.testPaymentOutcome('expired');api.testPaymentOutcome('success');
  assert(ledger.children.length===0,'simulated expiry blocks success');
  api.openPaymentModal(a.name,a.fee,a);api.checkout().expiresAt=Date.now()-1;api.testPaymentOutcome('success');
  assert(ledger.children.length===0,'clock expiry blocks success');
  api.openPaymentModal(a.name,a.fee,a);api.testPaymentOutcome('failure');api.testPaymentOutcome('success');
  assert(ledger.children.length===0,'failed checkout blocks success');
  api.openPaymentModal(a.name,a.fee,a);api.testPaymentOutcome('pending');api.testPaymentOutcome('success');api.testPaymentOutcome('success');
  assert(ledger.children.length===1 && db.size===1,'pending succeeds once and persists');
  assert(!api.confirmAppointment(a)&&ledger.children.length===1,'duplicate appointment rejected');
  return 12;
}
const count = run(readFileSync(join(__dirname, '../js/script.js'), 'utf8'));
console.log(count + ' white-box assertions passed (mock DOM and storage).');
