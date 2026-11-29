import { hospitalDate } from './seed.js';

const success = (message, record) => ({ok:true, message, record});
const failure = message => ({ok:false, message});
const active = booking => ['Pending','Confirmed'].includes(booking.state);
const newId = () => globalThis.crypto.randomUUID();
const findDoctor = (state, id) => state.doctors.find(doctor => doctor.id === id);

function audit(state, actor, action, now) {
  state.audit.push({actor, action, at:now});
}
export function expire(state, now = Date.now()) {
  let changed = false;
  for (const booking of state.appointments) {
    if (booking.state === 'Pending' && now >= booking.expiresAt) {
      booking.state = 'Expired';
      changed = true;
    }
  }
  return changed;
}
export function available(state, slot, now = Date.now()) {
  return slot.startsAt > now && !state.appointments.some(booking =>
    booking.slotId === slot.id && active(booking) &&
    (booking.state !== 'Pending' || booking.expiresAt > now));
}
function requestPayment(state, record, type) {
  state.payments.push({
    reference:'SIM-' + newId(), amountPKR:record.feePKR, status:'Pending',
    appointmentId:type === 'appointment' ? record.id : null,
    entryId:type === 'entry' ? record.id : null
  });
}
export function reserve(state, patient, slotId, now = Date.now()) {
  if (patient?.role !== 'Patient') return failure('Sign in as a patient.');
  expire(state,now);
  const slot = state.slots.find(item => item.id === slotId);
  if (!slot || !available(state,slot,now)) return failure('This slot is unavailable. Choose another time.');
  const doctor = findDoctor(state,slot.doctorId);
  const paid = doctor.feePKR > 0;
  const booking = {
    id:newId(), patientId:patient.id, slotId, feePKR:doctor.feePKR,
    state:paid ? 'Pending' : 'Confirmed',
    expiresAt:paid ? Math.min(slot.startsAt, now + state.settings.reservationMinutes * 60000) : null
  };
  state.appointments.push(booking);
  if (paid) requestPayment(state,booking,'appointment');
  return success(paid ? 'Slot held. Payment is pending.' : 'Free appointment confirmed.', booking);
}
function queueEligible(queue, now) {
  return Boolean(queue?.isOpen && queue.date === hospitalDate(now));
}
function activate(state, entry, queue, now) {
  const number = queue.nextNumber++;
  entry.state = 'Waiting';
  state.tokens.push({id:queue.id + '-' + number, entryId:entry.id, number, issuedAt:now});
}
export function join(state, patient, queueId, now = Date.now()) {
  if (patient?.role !== 'Patient') return failure('Sign in as a patient.');
  const queue = state.queues.find(item => item.id === queueId);
  if (!queueEligible(queue,now)) return failure('This walk-in queue is closed or unavailable.');
  const doctor = findDoctor(state,queue.doctorId);
  const entry = {id:newId(),queueId,patientId:patient.id,feePKR:doctor.feePKR,state:'Pending',createdAt:now};
  state.entries.push(entry);
  if (entry.feePKR > 0) {
    requestPayment(state,entry,'entry');
    return success('Entry pending. Your token will be issued after payment.', entry);
  }
  activate(state,entry,queue,now);
  return success('You joined the queue.', entry);
}
export function reconcile(state, expectedReference, result, now = Date.now()) {
  expire(state,now);
  const payment = state.payments.find(item => item.reference === expectedReference);
  if (!payment || expectedReference !== result.reference) return failure('Payment reference mismatch. No confirmation made.');
  if (payment.status !== 'Pending') return success('Payment result was already recorded.');
  const booking = state.appointments.find(item => item.id === payment.appointmentId);
  const entry = state.entries.find(item => item.id === payment.entryId);
  if ((booking || entry)?.state !== 'Pending') return failure('This reservation or entry is no longer active for payment.');
  if (result.status === 'Pending') return success('Payment is still pending.');
  if (!['Successful','Failed'].includes(result.status)) return failure('Unknown payment result.');
  payment.status = result.status;
  audit(state,'Gateway simulator','Payment ' + payment.reference + ' ' + payment.status,now);
  if (booking) {
    booking.state = result.status === 'Successful' ? 'Confirmed' : 'Failed';
    return success(booking.state === 'Confirmed' ? 'Appointment confirmed.' : 'Payment failed. The slot was released.');
  }
  if (result.status === 'Failed') {
    entry.state = 'Failed';
    return success('Payment failed. No token was issued.');
  }
  const queue = state.queues.find(item => item.id === entry.queueId);
  if (!queueEligible(queue,now)) {
    entry.state = 'Rejected';
    return success('Payment recorded. The queue is unavailable and no token was issued.');
  }
  activate(state,entry,queue,now);
  return success('Payment recorded and token issued.');
}
export function queueRows(state, queueId) {
  return state.tokens.map(token => ({...token, entry:state.entries.find(entry => entry.id === token.entryId)}))
    .filter(token => token.entry.queueId === queueId)
    .sort((a,b) => a.number - b.number);
}
export function estimate(state, entry) {
  const queue = state.queues.find(item => item.id === entry.queueId);
  const own = state.tokens.find(token => token.entryId === entry.id);
  if (!own || entry.state !== 'Waiting') return null;
  const ahead = queueRows(state,queue.id).filter(token => token.entryId !== entry.id &&
    (token.entry.state === 'Called' || (token.entry.state === 'Waiting' && token.number < own.number))).length;
  return {ahead, minutes:ahead * findDoctor(state,queue.doctorId).averageMinutes};
}
export function progress(state, admin, queueId, action, now = Date.now()) {
  if (admin?.role !== 'Administrator') return failure('Administrator access required.');
  const rows = queueRows(state,queueId);
  const called = rows.find(token => token.entry.state === 'Called');
  if (action === 'Call') {
    const next = rows.find(token => token.entry.state === 'Waiting');
    if (called || !next) return failure(called ? 'Finish the called token first.' : 'No tokens are waiting.');
    next.entry.state = 'Called';
  } else {
    if (!called || !['Complete','Skip'].includes(action)) return failure('Select a valid action for the called token.');
    called.entry.state = action === 'Complete' ? 'Completed' : 'Skipped';
  }
  audit(state,admin.id,action + ' in ' + queueId,now);
  return success('Queue updated.');
}
export function setup(state, admin, values, now = Date.now()) {
  if (admin?.role !== 'Administrator') return failure('Administrator access required.');
  const doctor = findDoctor(state,values.doctorId);
  const name = String(values.name || '').trim();
  if (values.kind === 'department') {
    if (!name) return failure('Enter a department name.');
    const existing = state.department.find(item => item.id === values.id);
    const fields = {name,description:String(values.description || '').trim()};
    if (existing) Object.assign(existing,fields);
    else state.department.push({id:newId(),...fields});
  } else if (values.kind === 'doctor') {
    const feePKR = Number(values.feePKR), averageMinutes = Number(values.averageMinutes);
    if (!name || !String(values.specialty || '').trim() ||
        !state.department.some(item => item.id === values.departmentId) ||
        values.feePKR === '' || !Number.isFinite(feePKR) || feePKR < 0 ||
        !Number.isInteger(averageMinutes) || averageMinutes < 1) return failure('Check the doctor, department, fee and duration.');
    const fields = {name,specialty:values.specialty.trim(),departmentId:values.departmentId,feePKR,averageMinutes};
    if (doctor) Object.assign(doctor,fields);
    else state.doctors.push({id:newId(),...fields});
  } else if (values.kind === 'slot') {
    const startsAt = Date.parse(values.startsAt + ':00+05:00');
    if (!doctor || !Number.isFinite(startsAt) || startsAt <= now) return failure('Choose a doctor and a future Pakistan time.');
    const existing = state.slots.find(slot => slot.id === values.id);
    if (existing && state.appointments.some(booking => booking.slotId === existing.id && active(booking))) {
      return failure('This slot has an active reservation.');
    }
    if (state.slots.some(slot => slot.id !== values.id && slot.doctorId === doctor.id && slot.startsAt === startsAt)) return failure('That schedule slot already exists.');
    if (existing) Object.assign(existing,{doctorId:doctor.id,startsAt});
    else state.slots.push({id:newId(),doctorId:doctor.id,startsAt});
  } else if (values.kind === 'queue') {
    if (!doctor) return failure('Choose a doctor.');
    const date = hospitalDate(now);
    const id = doctor.id + '_' + date;
    const queue = state.queues.find(item => item.id === id);
    const isOpen = values.isOpen === 'open';
    if (queue) queue.isOpen = isOpen;
    else state.queues.push({id,doctorId:doctor.id,date,isOpen,nextNumber:1});
  } else if (values.kind === 'settings') {
    const minutes = Number(values.reservationMinutes);
    if (!Number.isInteger(minutes) || minutes < 1) return failure('Use a positive whole number of minutes.');
    state.settings.reservationMinutes = minutes;
  } else return failure('Unknown setting.');
  audit(state,admin.id,'Updated ' + values.kind,now);
  return success('Changes saved.');
}
