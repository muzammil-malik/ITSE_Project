import { currentUser, identities, signIn, signOut, createPatient, patientProfiles } from './auth.js';
import { load, save, reset, subscribe } from './storage.js';
import { simulate } from './gateway.js';
import { hospitalDate } from './seed.js';
import { language, theme, togglePreference, translate, translateContent } from './preferences.js';
import * as hospital from './hospital.js';

const bookingViewport = matchMedia('(max-width: 767px)');

const exportsByDevice = new Map();
const clock = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit', hour12: true
});
const dayLabel = new Intl.DateTimeFormat('en-PK', {dateStyle: 'medium', timeZone: 'Asia/Karachi'});
const weekday = new Intl.DateTimeFormat('en-PK', {weekday: 'long', timeZone: 'Asia/Karachi'});

function sourceFor(device) {
  if (!exportsByDevice.has(device)) {
    exportsByDevice.set(device, fetch('./' + device + '-booking.html.txt').then(response => {
      if (!response.ok) throw new Error('Stitch booking export unavailable');
      return response.text();
    }).catch(error => {
      exportsByDevice.delete(device);
      throw error;
    }));
  }
  return exportsByDevice.get(device);
}

async function mountBooking(frame, props, dispatch) {
  const device = props.mobile || bookingViewport.matches ? 'mobile' : 'desktop';
  const markup = await sourceFor(device);
  if (!frame.isConnected) return;
  const doc = new DOMParser().parseFromString(markup, 'text/html');
  const main = doc.querySelector('main');
  for (const script of doc.querySelectorAll('script:not([src]):not(#tailwind-config)')) script.remove();
  for (const element of doc.querySelectorAll('[onclick]')) element.removeAttribute('onclick');

  const text = (selector, value) => {
    const node = main.querySelector(selector);
    if (node) node.textContent = value;
  };
  const bind = (control, action, value = '') => {
    if (!control) return;
    control.dataset.bookingAction = action;
    control.dataset.bookingValue = value;
    if (control.tagName === 'BUTTON') control.type = 'button';
  };
  const findControl = label => [...doc.querySelectorAll('a, button')]
    .find(control => control.textContent.includes(label));

  const dates = [...main.querySelectorAll('.date-pill')];
  const dateList = dates[0].parentElement;
  dateList.replaceChildren(...props.dates.map(({day, available}) => {
    const active = day === props.date;
    const button = dates[active ? 0 : 1].cloneNode(true);
    const spans = button.querySelectorAll('span');
    const start = new Date(day + 'T12:00:00+05:00');
    spans[0].textContent = weekday.format(start);
    spans[spans.length - 2].textContent = dayLabel.format(start);
    spans[spans.length - 1].textContent = available + ' slots open';
    button.setAttribute('aria-pressed', String(active));
    bind(button, 'booking-date', day);
    return button;
  }));

  const samples = [...main.querySelectorAll('.time-slot-btn, .slot-btn')];
  const grids = [...new Set(samples.map(button => button.parentElement))];
  const selectedSample = samples.find(button => button.textContent.includes('check_circle') ||
    button.classList.contains('bg-primary-container'));
  const openSample = samples.find(button => button !== selectedSample && button.textContent.includes('Open'));
  const slotButton = slot => {
    const active = slot.id === props.selected?.id;
    const button = (active ? selectedSample : openSample).cloneNode(true);
    const walker = doc.createTreeWalker(button, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      walker.currentNode.nodeValue = walker.currentNode.nodeValue.replace(/\b\d{1,2}:\d{2}\s*[AP]M\b/i, clock.format(slot.startsAt));
    }
    button.disabled = !slot.available;
    button.setAttribute('aria-pressed', String(active));
    if (!slot.available) {
      button.classList.add('opacity-50', 'cursor-not-allowed');
      button.setAttribute('aria-label', clock.format(slot.startsAt) + ' · Taken');
      const badge = [...button.querySelectorAll('span')].find(node => node.textContent.trim() === 'Open');
      if (badge) badge.textContent = 'Taken';
    }
    bind(button, 'choose-slot', slot.id);
    return button;
  };
  if (grids.length === 2) {
    const period = slot => clock.formatToParts(slot.startsAt).find(part => part.type === 'dayPeriod')?.value.toUpperCase();
    grids[0].replaceChildren(...props.slots.filter(slot => period(slot) !== 'PM').map(slotButton));
    grids[1].replaceChildren(...props.slots.filter(slot => period(slot) === 'PM').map(slotButton));
    if (!grids[1].children.length) grids[1].parentElement.hidden = true;
  } else grids[0].replaceChildren(...props.slots.map(slotButton));

  const walker = doc.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    walker.currentNode.nodeValue = walker.currentNode.nodeValue
      .replaceAll('Dr. Amina Rahman', props.doctor.name)
      .replaceAll('PKR 1,200', props.fee)
      .replaceAll('Aaliyah Khan', props.patient)
      .replaceAll('3 days available', props.dates.length + ' days available');
  }
  text('#summary-date', props.date ? dayLabel.format(new Date(props.date + 'T12:00:00+05:00')) : 'No future slots');
  text('#summary-time', props.selected ? clock.format(props.selected.startsAt) : 'Select a slot');
  text('#summary-datetime', props.selected ? dayLabel.format(props.selected.startsAt) + ' · ' + clock.format(props.selected.startsAt) : 'Select a slot');
  text('#btn-text, #pay-button-label', props.doctor.feePKR ? 'Continue to Payment (' + props.fee + ')' : 'Confirm appointment');
  const reserve = main.querySelector('#main-action-btn, #pay-button');
  reserve.disabled = !props.selected;
  reserve.classList.add('disabled:opacity-50');
  bind(reserve, 'reserve', props.selected?.id);
  main.querySelector('#booking-confirmation-banner')?.remove();
  bind(main.querySelector('#switch-doctor-btn') || findControl('Back to Doctors'), 'nav', 'home');
  bind(findControl('Cancel Selection'), 'choose-slot');
  const freeToggle = main.querySelector('#toggle-free-doctor, #free-opd-toggle');
  if (props.freeDoctor) bind(freeToggle, 'book', props.freeDoctor.id);
  else if (freeToggle) freeToggle.disabled = true;

  for (const control of doc.querySelectorAll('a[href="#"], button')) {
    if (control.dataset.bookingAction) continue;
    const label = control.textContent.trim();
    const description = control.getAttribute('aria-label') || '';
    if (/logout|sign out/i.test(label)) bind(control, 'logout');
    else if (/toggle theme/i.test(description)) bind(control, 'preference', 'theme');
    else if (label === 'اردو' || /toggle language/i.test(description)) bind(control, 'preference', 'language');
    else if (/open menu/i.test(description)) bind(control, 'booking-menu');
    else if (/notification/i.test(label)) bind(control, 'notifications');
    else if (/help/i.test(label)) bind(control, 'help');
    else if (/chevron_left|chevron_right/.test(label)) {
      const i = props.dates.findIndex(item => item.day === props.date);
      const next = props.dates[i + (label.includes('left') ? -1 : 1)];
      control.setAttribute('aria-label', label.includes('left') ? 'Previous available date' : 'Next available date');
      if (next) bind(control, 'booking-date', next.day);
      else control.disabled = true;
    } else if (/my activity|clinical.profile|appointments/i.test(label + ' ' + control.dataset.path)) {
      bind(control, 'nav', 'activity');
    } else if (/queue/i.test(label + ' ' + control.dataset.path)) bind(control, 'nav', 'walk');
    else if (/dashboard|doctors/i.test(label)) bind(control, 'nav', 'home');
    if (label === 'EN' && !control.dataset.bookingAction) {
      control.disabled = true;
      control.setAttribute('aria-label', 'English (current language)');
    }
    if (control.tagName === 'A' && !control.dataset.bookingAction) control.removeAttribute('href');
  }

  frame.addEventListener('load', () => {
    frame.contentDocument.addEventListener('click', event => {
      const control = event.target.closest('[data-booking-action]');
      if (!control || control.disabled) return;
      event.preventDefault();
      dispatch(control.dataset.bookingAction, control.dataset.bookingValue);
    });
  }, {once:true});
  frame.srcdoc = '<!doctype html>' + doc.documentElement.outerHTML;
}

const screen = document.querySelector('#screen');
const top = document.querySelector('#top');
const sidebar = document.querySelector('#sidebar');
const notice = document.querySelector('#notice');
let view = currentUser()?.role === 'Administrator' ? 'admin' : 'home';
let selectedDoctor = '';
let selectedSlot = '';
let selectedDepartment = '';
let selectedQueue = '';
let editor = {};
let authView = 'login';
let mobilePreview = false;
let specialty = '';
let consultationDate = '';
let trackedEntry = '';
let paymentReference = '';
let menuOpen = false;
const help = document.querySelector('#help');
const persona = {
  patient1: ['AK','New Patient','Book a future appointment with Dr Amina Rahman.'],
  patient2: ['BA','Active In-Queue','Track your existing walk-in token and estimated wait.'],
  admin1: ['CA','Clinic Administrator','Call tokens and manage clinic schedules, fees and queues.']
};
const faq = [
  ['How do I book an appointment?', 'Choose a doctor, select a future slot, and confirm. Paid services use the payment simulator.'],
  ['How do I track a walk-in token?', 'Open My activity and select Track token on a confirmed entry.'],
  ['What does payment pending mean?', 'The booking or entry is awaiting confirmation. Unpaid appointment holds expire.']
];


const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const format = time => new Intl.DateTimeFormat('en-PK',{
  timeZone:'Asia/Karachi', dateStyle:'medium', timeStyle:'short'
}).format(time);
const localInput = time => {
  const local = new Date(time + 5 * 3600000);
  return local.toISOString().slice(0,16);
};
const fee = amount => amount ? 'PKR ' + Number(amount).toLocaleString('en-PK') : 'Free';
const card = html => '<section class="card">' + html + '</section>';
const heading = (title, subtitle) => `<section class="hero"><h1>${title}</h1><p>${subtitle}</p></section>`;
const badge = label => {
  const color = ['Open','Confirmed','Waiting','Successful','Completed'].includes(label) ? 'good'
    : ['Pending','Called'].includes(label) ? 'pending'
    : ['Failed','Expired','Closed','Rejected'].includes(label) ? 'bad' : '';
  return `<span class="badge ${color}">${esc(label)}</span>`;
};
function button(label, action, value = '', {disabled = false, secondary = false, current = false} = {}) {
  return `<button type="button" data-action="${esc(action)}" data-value="${esc(value)}"
    ${disabled ? 'disabled' : ''} ${secondary ? 'class="secondary"' : ''}
    ${current ? 'aria-current="page"' : ''}>${esc(label)}</button>`;
}
function report(result) {
  notice.className = result ? 'notice' + (result.ok ? '' : ' bad') : '';
  notice.textContent = result ? translate(result.message) : '';
}
function choices(items, id, label, selected = '') {
  return items.map(item => `<option value="${esc(item[id])}" ${item[id] === selected ? 'selected' : ''}>${esc(label(item))}</option>`).join('');
}
function patientHome(state, user) {
  const departments = [{id:'',name:'All departments'}, ...state.department];
  const specialties = [...new Set(state.doctors.map(doctor => doctor.specialty))];
  const doctors = state.doctors.filter(doctor =>
    (!selectedDepartment || selectedDepartment === doctor.departmentId) && (!specialty || specialty === doctor.specialty));
  const today = hospitalDate();
  const open = state.queues.filter(queue => queue.date === today && queue.isOpen).length;
  const active = state.entries.find(entry => entry.patientId === user.id &&
    ['Waiting','Called'].includes(entry.state) && state.queues.some(queue => queue.id === entry.queueId && queue.date === today));
  return heading('Find care', 'Hello, ' + esc(user.name) + '. Find a doctor, book ahead or join today’s queue.') +
    `<div class="overview" aria-label="Hospital overview">
      <div><strong>${state.doctors.length}</strong><span>Available specialists</span></div>
      <div><strong>${state.department.length}</strong><span>Departments</span></div>
      <div><strong>${open}</strong><span>Open queues today</span></div>
    </div>` +
    (active ? card('<h2>Your active walk-in</h2>' + button('Track token','track',active.id)) : '') +
    `<div class="filters"><label>Department<select data-change="department">${choices(departments,'id',item => item.name,selectedDepartment)}</select></label>
    <label>Specialty<select data-change="specialty"><option value="">All specialties</option>
    ${specialties.map(item => `<option value="${esc(item)}" ${item === specialty ? 'selected' : ''}>${esc(item)}</option>`).join('')}
    </select></label></div>` +
    '<div class="grid">' + (doctors.map(doctor => {
      const department = state.department.find(item => item.id === doctor.departmentId);
      const count = state.slots.filter(slot => slot.doctorId === doctor.id && hospital.available(state,slot)).length;
      return card(`<h2>${esc(doctor.name)}</h2><p>${esc(department.name)} · ${esc(doctor.specialty)}</p>
        <div class="clinical-detail"><p>${esc(department.description)}</p><p><strong>${fee(doctor.feePKR)}</strong> · ${count} future slots</p></div>
        <div class="actions">${button('View appointment slots','book',doctor.id)}
        ${button('Today’s queue','doctor-queue',doctor.id,{secondary:true})}</div>`);
    }).join('') || card('No doctors listed for this department.')) + '</div>' +
    button('View today’s walk-in queues','nav','walk',{secondary:true});
}
function bookingScreen(state, fallback = false) {
  const doctor = state.doctors.find(item => item.id === selectedDoctor);
  if (!doctor) return heading('Book appointment','Choose a doctor on the dashboard.');
  const slots = state.slots.filter(item => item.doctorId === doctor.id && item.startsAt > Date.now()).sort((a,b) => a.startsAt-b.startsAt);
  const dates = [...new Set(slots.map(slot => hospitalDate(slot.startsAt)))];
  const date = dates.includes(consultationDate) ? consultationDate : dates[0];
  const shown = slots.filter(slot => hospitalDate(slot.startsAt) === date);
  const chosen = shown.find(slot => slot.id === selectedSlot && hospital.available(state,slot));
  if (!fallback && language() === 'en' && theme() === 'light' && doctor.id === 'd1' && dates.length) {
    const frame = document.createElement('iframe');
    frame.title = 'Book Appointment';
    frame.className = 'stitch-booking-frame';
    screen.replaceChildren(frame);
    mountBooking(frame, {
      doctor, fee:fee(doctor.feePKR), date, mobile:mobilePreview, selected:chosen,
      patient:currentUser().name,
      freeDoctor:state.doctors.find(item => item.feePKR === 0 && item.id !== doctor.id),
      dates:dates.map(day => ({day,available:slots.filter(slot =>
        hospitalDate(slot.startsAt) === day && hospital.available(state,slot)).length})),
      slots:shown.map(slot => ({...slot,available:hospital.available(state,slot)}))
    }, runAction).catch(() => {
      if (frame.isConnected) screen.innerHTML = bookingScreen(state, true);
    });
    return null;
  }
  return heading('Book appointment', esc(doctor.name) + ' · ' + fee(doctor.feePKR)) + '<div class="booking-layout">' +
    card((dates.length ? `<label>Consultation date<select data-change="date">${dates.map(day =>
      `<option ${date === day ? 'selected' : ''}>${day}</option>`).join('')}</select></label>` : '') +
    '<h2>Available Consultation Windows</h2><p>All times are in Pakistan time. Choose a slot, then reserve it.</p><div class="actions slot-grid">' +
    (shown.map(slot => {
      const ready = hospital.available(state,slot);
      return button(format(slot.startsAt) + (ready ? '' : ' · ' + translate('Taken')),'choose-slot',slot.id,{disabled:!ready,secondary:slot.id !== selectedSlot});
    }).join('') || '<p>No future slots are configured.</p>') + '</div>') +
    card('<h2>Booking Summary</h2><p>' + (chosen ? format(chosen.startsAt) + ' · ' + fee(doctor.feePKR) : 'Choose an available slot.') + '</p>' +
      button('Reserve selected slot','reserve',chosen?.id,{disabled:!chosen})) + '</div>';
}
function walkScreen(state) {
  const queues = state.queues.filter(queue => queue.date === hospitalDate())
    .sort((a,b) => Number(b.doctorId === selectedDoctor) - Number(a.doctorId === selectedDoctor));
  return heading('Join a walk-in queue','Choose a doctor’s queue for today in Pakistan time.') +
    '<div class="queue-layout"><div class="walk-list">' + (queues.map(queue => {
      const doctor = state.doctors.find(item => item.id === queue.doctorId);
      const ahead = hospital.queueRows(state,queue.id).filter(row => ['Waiting','Called'].includes(row.entry.state)).length;
      return card(`<h2>${esc(doctor.name)}</h2><p>${badge(queue.isOpen ? 'Open' : 'Closed')} · ${fee(doctor.feePKR)}</p>
        ${queue.isOpen ? `<p>${ahead} patients ahead · Approximately ${ahead * doctor.averageMinutes} min</p>` : ''}
        ${button(queue.isOpen ? 'Join queue' : 'Queue closed','join',queue.id,{disabled:!queue.isOpen})}`);
    }).join('') || card('There are no queues configured for today.')) + '</div>' +
    card('<h2>Walk-in policy</h2><p>Choose an open queue for today. Free entries receive a token immediately. Paid entries receive a token after successful payment.</p>' +
    button('My activity','nav','activity',{secondary:true})) + '</div>';
}
function paymentPanel(payment, state, allowControls) {
  if (!payment) return '<p>Payment · Free service</p>';
  const options = [
    ['Pending','Simulate pending'],['Failed','Simulate failure'],
    ['Successful','Simulate success'],['Mismatch','Simulate wrong reference']
  ];
  const controls = allowControls && state === 'Pending' && payment.status === 'Pending'
    ? '<div class="actions">' + options.map(([outcome,label]) => button(label,'payment',payment.reference + '|' + outcome,{secondary:true})).join('') + '</div>'
    : '';
  return `<p>Payment · ${badge(payment.status)} · ${fee(payment.amountPKR)}</p>
    <p class="ref">Reference · ${esc(payment.reference)}</p>${controls}`;
}
function simulatorScreen(state,user) {
  const targets = [...state.appointments,...state.entries].filter(item => item.patientId === user.id);
  const payment = state.payments.find(item => item.reference === paymentReference &&
    targets.some(record => record.id === (item.appointmentId || item.entryId)));
  const target = targets.find(item => item.id === (payment?.appointmentId || payment?.entryId));
  return heading('Simulated Payment & Gateway Clearance','Demo outcomes use fictional transaction references.') +
    '<div class="payment-layout">' +
    card('<h2>Transaction summary</h2>' + (payment ? '<p>' + badge(target.state) + '</p>' +
      (target.state === 'Pending' && target.expiresAt ? '<p>Slot held until ' + format(target.expiresAt) + '</p>' : '') +
      (payment.entryId && target.state === 'Pending' ? '<p>No token issued.</p>' : '') +
      paymentPanel(payment,target.state,false) : '<p>No eligible payments to simulate.</p>')) +
    card('<h2>Gateway Clearance Simulator</h2>' + (payment && target.state === 'Pending' && payment.status === 'Pending'
      ? '<div class="payment-triggers">' + [
        ['Successful','Simulate success'], ['Pending','Simulate pending'], ['Failed','Simulate failure'],
        ['Mismatch','Simulate wrong reference']
      ].map(([outcome,label]) => button(label,'payment',payment.reference + '|' + outcome,{secondary:outcome !== 'Successful'})).join('') + '</div>'
      : '<p>No payment actions available.</p>')) + '</div>' +
    button('Back to My activity','nav','activity');
}

function trackingScreen(state,user) {
  const entry = state.entries.find(item => item.id === trackedEntry && item.patientId === user.id);
  const token = state.tokens.find(item => item.entryId === entry?.id);
  const estimate = entry && hospital.estimate(state,entry);
  const queue = state.queues.find(item => item.id === entry?.queueId);
  const doctor = state.doctors.find(item => item.id === queue?.doctorId);
  return heading('Track token','Follow the status of your walk-in entry.') + '<div class="tracking-layout">' +
    card(token ? `<h2 class="token">Token ${token.number}</h2><p>${esc(doctor.name)}</p>
      <p>${badge(entry.state)}</p>${estimate ?
      `<p>${estimate.ahead} patients ahead · Approximately ${estimate.minutes} min</p>` : ''}` :
      '<p>No token issued.</p>') + card('<h2>Queue status</h2><p>Your position updates as the administrator progresses the queue.</p>' + button('Back to My activity','nav','activity')) + '</div>';
}

function activityScreen(state,user) {
  const appointments = state.appointments.filter(item => item.patientId === user.id).slice().reverse();
  const entries = state.entries.filter(item => item.patientId === user.id).slice().reverse();
  return heading('My activity','Track your appointments, payments and walk-in tokens.') +
    `<div class="overview activity-summary"><div><strong>${appointments.length}</strong><span>Appointments</span></div>
    <div><strong>${entries.length}</strong><span>Walk-in tokens</span></div></div>` +
    '<div class="grid activity-layout"><section><h2>Appointments</h2>' +
    (appointments.map(booking => {
      const slot = state.slots.find(item => item.id === booking.slotId);
      const doctor = state.doctors.find(item => item.id === slot.doctorId);
      const payment = state.payments.find(item => item.appointmentId === booking.id);
      return card(`<h3>${esc(doctor.name)}</h3><p>${format(slot.startsAt)} · ${badge(booking.state)}</p>
        ${booking.state === 'Pending' ? '<p>Slot held until ' + format(booking.expiresAt) + '</p>' : ''}
        ${paymentPanel(payment,booking.state,false)}
        ${booking.state === 'Pending' && payment ? button('Simulated payment','open-payment',payment.reference,{secondary:true}) : ''}`);
    }).join('') || card('No appointments yet.')) + '</section><section><h2>Walk-in tokens</h2>' +
    (entries.map(entry => {
      const token = state.tokens.find(item => item.entryId === entry.id);
      const queue = state.queues.find(item => item.id === entry.queueId);
      const doctor = state.doctors.find(item => item.id === queue.doctorId);
      const estimate = hospital.estimate(state,entry);
      const payment = state.payments.find(item => item.entryId === entry.id);
      return card(`<h3>${esc(doctor.name)}</h3><p>${esc(queue.date)} · ${badge(entry.state)}</p>
        ${token ? '<p class="token">Token ' + token.number + '</p>' : '<p>No token issued.</p>'}
        ${estimate ? '<p>' + estimate.ahead + ' patients ahead · Approximately ' + estimate.minutes + ' min</p>' : ''}
        ${paymentPanel(payment,entry.state,false)}
        ${token ? button('Track token','track',entry.id,{secondary:true}) : ''}
        ${entry.state === 'Pending' && payment ? button('Simulated payment','open-payment',payment.reference,{secondary:true}) : ''}`);
    }).join('') || card('No walk-in entries yet.')) + '</section></div>';
}
function adminScreen(state) {
  const queues = state.queues.filter(item => item.date === hospitalDate());
  const doctorName = id => state.doctors.find(item => item.id === id)?.name;
  const queue = queues.find(item => item.id === selectedQueue) || queues[0];
  const intro = heading('Queue management','Call, complete or skip tokens for today’s walk-in queues.');
  if (!queue) return intro + card('No queues configured for today. Open Hospital setup to configure a queue.');
  selectedQueue = queue.id;
  const rows = hospital.queueRows(state,queue.id);
  const called = rows.some(token => token.entry.state === 'Called');
  const waiting = rows.filter(token => token.entry.state === 'Waiting').length;
  const pending = state.entries.filter(entry => entry.queueId === queue.id && !state.tokens.some(token => token.entryId === entry.id));
  const record = token => {
    const payment = state.payments.find(item => item.entryId === token.entry.id);
    return card(`<h3>${token.number ? 'Token ' + token.number : 'Entry without token'}</h3>
      <p>${esc(state.patientNames?.[token.entry.patientId] || [...identities,...patientProfiles()].find(item => item.id === token.entry.patientId)?.name || 'Patient')}</p>
      <p>${badge(token.entry.state)}</p>${paymentPanel(payment,token.entry.state,false)}`);
  };
  return intro + `<div class="overview" aria-label="Queue summary">
    <div><strong>${waiting}</strong><span>Waiting</span></div>
    <div><strong>${called ? 1 : 0}</strong><span>Called</span></div>
    <div><strong>${rows.filter(row => row.entry.state === 'Completed').length}</strong><span>Completed</span></div>
  </div>` + card(`<label>Today’s queue<select data-change="queue">${choices(queues,'id',item => doctorName(item.doctorId),queue.id)}</select></label>
    <p>${badge(queue.isOpen ? 'Open' : 'Closed')} · ${waiting} waiting</p><div class="actions">
    ${button('Call next','progress','Call',{disabled:called || !waiting})}
    ${button('Complete called token','progress','Complete',{disabled:!called,secondary:true})}
    ${button('Skip called token','progress','Skip',{disabled:!called,secondary:true})}</div>`) +
    '<div class="grid admin-lineup">' + [
      ['Waiting list', rows.filter(row => row.entry.state === 'Waiting').map(record)],
      ['Payment and inactive entries', pending.map(entry => record({entry}))],
      ['Recent outcomes', rows.filter(row => ['Completed','Skipped'].includes(row.entry.state)).map(record)],
      ['Current token', rows.filter(row => row.entry.state === 'Called').map(record)]
    ].map(([label,cards]) => '<section><h2>' + label + '</h2>' +
      (cards.join('') || card('No tokens issued yet.')) + '</section>').join('') + '</div>';
}
function input(label,name,value='',type='text',attrs='required') {
  return `<label>${label}<input type="${type}" name="${name}" value="${esc(value)}" ${attrs}></label>`;
}
const hidden = (name,value) => `<input type="hidden" name="${name}" value="${esc(value)}">`;
const form = (kind,title,content) => card(`<h2>${title}</h2><form data-kind="${kind}">${content}<button>Save ${title.toLowerCase()}</button></form>`);
function adminSetup(state) {
  const selectable = (label,name,items,selected,getName) => `<label>${label}<select name="${name}">
    ${choices(items,'id',getName,selected)}</select></label>`;
  const editSelect = (kind,items,getName) => `<label>Edit existing record<select data-change="${kind}">
    ${choices([{id:''},...items],'id',item => item.id ? getName(item) : 'Add new',editor[kind])}</select></label>`;
  const dep = state.department.find(item => item.id === editor.department);
  const dr = state.doctors.find(item => item.id === editor.doctor);
  const slot = state.slots.find(item => item.id === editor.slot);
  const name = item => item.name;
  return heading('Hospital setup','Maintain service information, schedules and availability.') + '<div class="grid setup-layout">' +
    form('department','Department', editSelect('department',state.department,name).replace('data-change="department"','data-change="edit-department"') +
      hidden('id',dep?.id) + input('Name','name',dep?.name) + input('Description','description',dep?.description,'text','')) +
    form('doctor','Doctor',editSelect('doctor',state.doctors,name) + hidden('doctorId',dr?.id) +
      input('Name','name',dr?.name) + input('Consultation information','specialty',dr?.specialty) +
      selectable('Department','departmentId',state.department,dr?.departmentId,name) +
      input('Fee in PKR','feePKR',dr?.feePKR ?? 0,'number','required min="0" step="0.01"') +
      input('Average consultation minutes','averageMinutes',dr?.averageMinutes ?? 10,'number','required min="1"')) +
    form('slot','Schedule slot',editSelect('slot',state.slots,item => state.doctors.find(d => d.id === item.doctorId).name + ' · ' + format(item.startsAt)) +
      hidden('id',slot?.id) + selectable('Doctor','doctorId',state.doctors,slot?.doctorId,name) +
      input('Start in Pakistan time','startsAt',slot ? localInput(slot.startsAt) : '', 'datetime-local')) +
    form('queue','Queue availability',selectable('Doctor','doctorId',state.doctors,'',name) +
      '<label>Status for today<select name="isOpen"><option value="open">Open</option><option value="closed">Closed</option></select></label>') +
    form('settings','Reservation window',input('Minutes','reservationMinutes',state.settings.reservationMinutes,'number','required min="1"')) + '</div>';
}
function adminIntake(state) {
  const today = hospitalDate();
  return heading('Triage Intake','Review today’s doctor queues and pending walk-in entries.') +
    '<div class="grid">' + state.queues.filter(queue => queue.date === today).map(queue => {
      const doctor = state.doctors.find(item => item.id === queue.doctorId);
      const pending = state.entries.filter(entry => entry.queueId === queue.id && entry.state === 'Pending').length;
      return card(`<h2>${esc(doctor.name)}</h2><p>${badge(queue.isOpen ? 'Open' : 'Closed')}</p>
        <p>Pending walk-in entries · ${pending}</p>${button('View queue','admin-queue',queue.id)}`);
    }).join('') + '</div>';
}
function adminRooms(state) {
  return heading('Consultation Rooms','See which token has been called at each doctor’s desk.') +
    '<div class="grid">' + state.queues.filter(queue => queue.date === hospitalDate()).map(queue => {
      const doctor = state.doctors.find(item => item.id === queue.doctorId);
      const called = hospital.queueRows(state,queue.id).find(row => row.entry.state === 'Called');
      return card(`<h2>${esc(doctor.name)}</h2><p>${called ? 'Token ' + called.number : 'No token called'}</p>
        ${button('View queue','admin-queue',queue.id,{secondary:true})}`);
    }).join('') + '</div>';
}
function adminRegistry(state) {
  const profiles = new Map([...identities,...patientProfiles()].filter(item => item.role === 'Patient')
    .map(item => [item.id,item.name]));
  for (const [id,name] of Object.entries(state.patientNames || {})) profiles.set(id,name);
  return heading('Patient Registry','Fictional profiles and their saved activity counts.') +
    '<div class="grid">' + [...profiles].map(([id,name]) => card(`<h2>${esc(name)}</h2>
      <p>Appointments · ${state.appointments.filter(item => item.patientId === id).length}</p>
      <p>Walk-in entries · ${state.entries.filter(item => item.patientId === id).length}</p>`)).join('') + '</div>';
}
function adminAnalytics(state) {
  const today = new Set(state.queues.filter(queue => queue.date === hospitalDate()).map(queue => queue.id));
  return heading('Queue Analytics','Today’s walk-in totals across all doctors.') +
    '<div class="grid">' + ['Pending','Waiting','Called','Completed','Skipped','Failed','Rejected'].map(status =>
      card(`<h2>${badge(status)}</h2><strong>${state.entries.filter(entry =>
        today.has(entry.queueId) && entry.state === status).length}</strong>`)).join('') + '</div>';
}

const loginExports = new Map();
const clinicalSections = new Map([
  ['live-queue-dashboard', 'admin'],
  ['triage-intake', 'intake'],
  ['consultation-rooms', 'rooms'],
  ['patient-directory', 'registry'],
  ['pharmacy-dispensary', 'pharmacy'],
  ['analytics-reports', 'analytics']
]);

function adminPharmacy() {
  return heading('Pharmacy Flow', 'Prescription dispensing is not available in this demo.') +
    button('Back to Live Queue', 'nav', 'admin', {secondary:true});
}

async function mountStitchLogin(frame) {
  const mobile = mobilePreview || bookingViewport.matches;
  const device = mobile ? 'mobile' : 'desktop';
  if (!loginExports.has(device)) {
    loginExports.set(device, fetch('./' + device + '-login.html.txt').then(response => {
      if (!response.ok) throw new Error('Stitch login export unavailable');
      return response.text();
    }).catch(error => {
      loginExports.delete(device);
      throw error;
    }));
  }
  const source = await loginExports.get(device);
  if (!frame.isConnected) return;
  const doc = new DOMParser().parseFromString(source, 'text/html');
  const actions = [
    ['continue as aaliyah','patient1'], ['continue as bilal','patient2'], ['admin operator console','admin1']
  ];
  const bind = (element, action, value = '') => {
    element.dataset.loginAction = action;
    element.dataset.loginValue = value;
    element.removeAttribute('onclick');
  };
  for (const element of doc.querySelectorAll('button, a[href="#"]')) {
    const label = element.textContent.trim();
    const name = element.getAttribute('aria-label') || '';
    const persona = actions.find(([caption]) => label.toLowerCase().includes(caption));
    if (persona) {
      bind(element,'login',persona[1]);
      if (persona[1] === 'patient1') {
        element.classList.remove('bg-surface-container-lowest', 'text-primary', 'hover:bg-primary-container');
        element.classList.add('bg-primary-container', 'text-on-primary', 'hover:bg-primary');
      }
    }
    else if (clinicalSections.has(element.dataset.path)) {
      bind(element,'clinical-demo',clinicalSections.get(element.dataset.path));
    }
    else if (label === 'اردو') bind(element,'preference','language');
    else if (/toggle theme/i.test(name) || element.id === 'btn-dark') bind(element,'preference','theme');
    else if (/^notifications$/i.test(name)) bind(element,'notifications');
    else if (/^help/i.test(name)) bind(element,'help');
    else if (/reset active token queues/i.test(label)) bind(element,'reset');
    else if (element.matches('a[href="#"]')) {
      element.removeAttribute('href');
      element.setAttribute('aria-disabled','true');
    }
  }
  const tools = doc.createElement('div');
  tools.className = 'flex flex-wrap gap-3 p-4 text-primary font-label-md';
  for (const [caption, action, value] of [
    ['Sign up','auth-page','signup'], ['Help','help',''], ['Reset sample data','reset',''],
    ...(mobilePreview ? [['Desktop preview','viewport','desktop']] : mobile ? [] : [['Mobile preview','viewport','mobile']]),
    ...patientProfiles().map(profile => ['Sign in as ' + profile.name,'login',profile.id])
  ]) {
    const control = doc.createElement('button');
    control.type = 'button';
    control.textContent = caption;
    control.className = 'rounded-xl bg-surface-container-low px-3 py-2';
    bind(control,action,value);
    tools.append(control);
  }
  (doc.querySelector('main') || doc.body).append(tools);
  frame.addEventListener('load', () => {
    frame.contentDocument.addEventListener('click', event => {
      const control = event.target.closest('[data-login-action]');
      if (!control) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      runAction(control.dataset.loginAction, control.dataset.loginValue);
    }, true);
  }, {once:true});
  frame.srcdoc = '<!doctype html>' + doc.documentElement.outerHTML;
}

function render(fallbackLogin = false) {
  document.documentElement.lang = language();
  document.documentElement.dir = language() === 'ur' ? 'rtl' : 'ltr';
  document.documentElement.dataset.theme = theme();
  document.querySelector('.skip').textContent = translate('Skip to content');
  const state = load();
  if (hospital.expire(state)) save(state);
  const user = currentUser();
  document.documentElement.dataset.view = user ? view : 'login';
  const links = user?.role === 'Administrator' ? [['Live Queue','admin'],['Triage Intake','intake'],['Consultation Rooms','rooms'],['Patient Registry','registry'],['Pharmacy Flow','pharmacy'],['Queue Analytics','analytics'],['Hospital setup','setup']]
    : [['Dashboard','home'],['Walk-in','walk'],['My activity','activity']];
  document.documentElement.dataset.preview = mobilePreview ? 'mobile' : 'desktop';
  const activeTokens = state.entries.filter(entry => ['Waiting','Called'].includes(entry.state) &&
    state.queues.some(queue => queue.id === entry.queueId && queue.date === hospitalDate())).length;
  const workflow = user?.role === 'Administrator'
    ? [['6. Admin Queue','admin'],['7. Hospital Setup','setup']]
    : [['2. Patient Dashboard','home'],['3. Book Appointment','book'],['4. Walk-in Queue','walk'],['5. My Activity','activity']];
  top.innerHTML = '<div class="matrix-top"><div class="matrix-info"><span>Demo Mode · ' +
    esc(user?.name || 'Select a profile') + '</span><span>Live Queue: ' + activeTokens + '</span></div><div class="tools">' +
    button(language() === 'en' ? 'اردو' : 'English','preference','language',{secondary:true}) +
    button(theme() === 'light' ? 'Dark' : 'Light','preference','theme',{secondary:true}) +
    button('Help','help','',{secondary:true}) +
    (user?.role === 'Patient' ? button('Notifications','notifications','',{secondary:true}) : '') +
    (user ? button('Menu','menu','',{secondary:true}) : '') +
    '</div></div>' +
    '<div class="matrix-context"><strong>QueueLess Master Matrix</strong><div class="tools"><span>Viewport Mode:</span>' +
    button('1440px Desktop','viewport','desktop',{current:!mobilePreview,secondary:true}) +
    button('390px Mobile','viewport','mobile',{current:mobilePreview,secondary:true}) + '</div></div>' +
    '<nav class="matrix-tabs" aria-label="Workflow">' +
    (user ? workflow.map(([label,target]) => button(label,'nav',target,{current:view === target,secondary:true})).join('') :
      button('1. Demo Login','auth-page','login',{current:true,secondary:true})) + '</nav>';
  sidebar.innerHTML = '<div class="sidebar-brand"><span aria-hidden="true">✚</span><div>QueueLess<small>HEALTH MATRIX</small></div></div>' +
    (user ? `<nav id="role-nav" class="${menuOpen ? 'is-open' : ''}" aria-label="${language() === 'ur' ? 'مرکزی مینو' : 'Main navigation'}">` +
    links.map(([label,target]) => button(label,'nav',target,{current:view === target})).join('') +
    button('Sign out','logout') + '</nav>' :
    '<div class="sidebar-current">Demo Login</div>');
  sidebar.classList.toggle('is-open',menuOpen);
  translateContent(sidebar);
  top.querySelector('[data-action=menu]')?.setAttribute('aria-expanded',String(menuOpen));
  top.querySelector('[data-action=menu]')?.setAttribute('aria-controls','role-nav');
  translateContent(top);
  if (!user) {
    if (!fallbackLogin && authView === 'login' && language() === 'en' && theme() === 'light') {
      const frame = document.createElement('iframe');
      frame.title = 'QueueLess Demo Login';
      frame.className = 'stitch-booking-frame';
      screen.replaceChildren(frame);
      mountStitchLogin(frame).catch(() => {
        if (frame.isConnected) render(true);
      });
      return;
    }
    screen.innerHTML = language() === 'en' ? `<div class="stitch-login">
<div class="bg-surface-container-lowest rounded-xl p-space-xl shadow-sm relative overflow-hidden">
<div class="absolute -right-8 -top-8 w-48 h-48 rounded-full bg-primary-fixed opacity-40 blur-2xl pointer-events-none"></div>
<div class="relative z-10 max-w-2xl">
<span class="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold px-space-sm py-1 rounded bg-tertiary-fixed inline-block mb-space-sm">Pre-Seeded Sandbox Environment</span>
<h1 class="font-headline-lg text-headline-lg text-on-surface tracking-tight mb-space-xs">Welcome to QueueLess Pakistan</h1>
<p class="font-body-md text-body-md text-on-surface-variant mb-space-lg">
            Experience our patient-first hospital triage and queue routing engine. Select a persona below to explore appointment booking, queue tracking, and clinic operations.
          </p>
<div class="flex items-center gap-space-md text-on-surface-variant font-label-md text-label-md">
<span class="flex items-center gap-1"><span aria-hidden="true">✓</span> St. Jude Lahore Campus</span>
<span class="flex items-center gap-1"><span aria-hidden="true">↔</span> PKR Currencies</span>
<span class="flex items-center gap-1"><span aria-hidden="true">↻</span> 1-Click Zero State</span>
</div>
</div>
</div>
<div class="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
<!-- Persona A: Aaliyah Khan -->
<div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-all group">
<div>
<div class="flex items-center justify-between mb-space-md">
<span class="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center font-title-md text-title-md text-primary font-bold">AK</span>
<span class="px-space-sm py-1 rounded-full font-label-sm text-label-sm bg-tertiary-fixed text-primary font-semibold">New Patient</span>
</div>
<h3 class="font-title-md text-title-md text-on-surface mb-1">Aaliyah Khan</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mb-space-md">Demo patient</p>
<div class="bg-surface-container-low rounded-lg p-space-sm mb-space-md">
<span class="font-label-sm text-label-sm text-on-surface-variant block mb-1">Simulated Goal:</span>
<p class="font-body-sm text-body-sm text-on-surface">Book morning slot with Dr. Amina Rahman (General OPD, PKR 1,200) or review Cardiology.</p>
</div>
</div>
<button class="w-full py-2.5 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 group-hover:bg-primary transition-colors" type="button" data-action="login" data-value="patient1">
<span>Continue as Aaliyah</span>
<span aria-hidden="true">→</span>
</button>
</div>
<!-- Persona B: Bilal Ahmed -->
<div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-all group">
<div>
<div class="flex items-center justify-between mb-space-md">
<span class="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center font-title-md text-title-md text-secondary font-bold">BA</span>
<span class="px-space-sm py-1 rounded-full font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed font-semibold">Active In-Queue</span>
</div>
<h3 class="font-title-md text-title-md text-on-surface mb-1">Bilal Ahmed</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mb-space-md">Demo patient</p>
<div class="bg-surface-container-low rounded-lg p-space-sm mb-space-md">
<span class="font-label-sm text-label-sm text-on-surface-variant block mb-1">Simulated Goal:</span>
<p class="font-body-sm text-body-sm text-on-surface">Track your walk-in token and estimated wait.</p>
</div>
</div>
<button class="w-full py-2.5 rounded-lg bg-secondary text-on-secondary font-label-lg text-label-lg flex items-center justify-center gap-2 transition-colors" type="button" data-action="login" data-value="patient2">
<span>Continue as Bilal</span>
<span aria-hidden="true">→</span>
</button>
</div>
<!-- Persona C: Administrator -->
<div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-all group">
<div>
<div class="flex items-center justify-between mb-space-md">
<span class="w-12 h-12 rounded-full bg-primary flex items-center justify-center font-title-md text-title-md text-on-primary font-bold">EV</span>
<span class="px-space-sm py-1 rounded-full font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed-variant font-semibold">Chief Triage Lead</span>
</div>
<h3 class="font-title-md text-title-md text-on-surface mb-1">Dr. Eleanor Vance</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mb-space-md">Station 04 • Clinical Ops Manager</p>
<div class="bg-surface-container-low rounded-lg p-space-sm mb-space-md">
<span class="font-label-sm text-label-sm text-on-surface-variant block mb-1">Simulated Goal:</span>
<p class="font-body-sm text-body-sm text-on-surface">Call Next, Skip/Complete tokens, manage department capacity, toggle live queues.</p>
</div>
</div>
<button class="w-full py-2.5 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest font-label-lg text-label-lg flex items-center justify-center gap-2 transition-colors" type="button" data-action="login" data-value="admin1">
<span>Admin Operator Console</span>
<span aria-hidden="true">⚙</span>
</button>
</div>
</div>
</div>` + button('Reset sample data','reset','',{secondary:true}) : '<section class="hero login-hero"><div class="hero-content">' +
      '<span class="badge good">PRE-SEEDED SANDBOX ENVIRONMENT</span><h1>Welcome to QueueLess Pakistan</h1>' +
      '<p>Choose a fictional identity to explore the course demo.</p>' +
      '<div class="hero-meta"><span>Pakistan time</span><span>PKR</span><span>Simulated payments</span></div></div></section>' +
      '<div class="grid login-cards">' +
      identities.map(identity => {
        const [initials,status,goal] = persona[identity.id];
        return card(`<div class="profile-top"><span class="avatar">${initials}</span>${badge(status)}</div>
          <h2>${esc(identity.name)}</h2><p>${esc(identity.role)}</p><div class="profile-goal">${goal}</div>
          ${button('Sign in as ' + identity.name,'login',identity.id,
            {secondary:identity.role === 'Administrator'})}`);
      }).join('') + '</div>' +
      button('Reset sample data','reset','',{secondary:true});
    const profiles = patientProfiles();
    const signup = card('<h2>Create demo patient profile</h2><form data-kind="signup">' +
      input('Display name','name','','text','required minlength="2" maxlength="60" autocomplete="off"') +
      '<button type="submit">Create profile</button></form>');
    if (authView === 'signup') {
      screen.innerHTML = heading('Sign up','Use a fictional name for this local demo.') + signup;
    } else if (profiles.length) {
      screen.innerHTML += card('<h2>Saved patient profiles</h2><div class="actions">' +
        profiles.map(profile => button('Sign in as ' + profile.name,'login',profile.id)).join('') + '</div>');
    }
    screen.innerHTML += '<div class="actions">' +
      button(authView === 'signup' ? 'Back to Login' : 'Sign up','auth-page',authView === 'signup' ? 'login' : 'signup',{secondary:true}) + '</div>';
    translateContent(screen);
    return;
  }
  const renderers = user.role === 'Administrator' ? {admin:adminScreen,setup:adminSetup,intake:adminIntake,rooms:adminRooms,registry:adminRegistry,pharmacy:adminPharmacy,analytics:adminAnalytics}
    : {home:patientHome,book:bookingScreen,walk:walkScreen,activity:activityScreen,payment:simulatorScreen,track:trackingScreen};
  const markup = view === 'book' && user.role === 'Patient' ? bookingScreen(state) :
    (renderers[view] || renderers[links[0][1]])(state,user);
  if (markup !== null) screen.innerHTML = markup;
  translateContent(screen);
}

document.addEventListener('click',event => {
  const target = event.target.closest('button[data-action]');
  if (!target) return;
  runAction(target.dataset.action, target.dataset.value);
});
function runAction(action, value) {
  let result;
  const user = currentUser();
  if (action === 'booking-menu') {
    help.innerHTML = '<h2 id="help-title">Menu</h2>' +
      button('Dashboard','nav','home') + button('Walk-in','nav','walk') +
      button('My activity','nav','activity') + button('Sign out','logout') +
      '<form method="dialog"><button>Close</button></form>';
    help.showModal();
    return;
  }
  if (help.open && ['nav','logout'].includes(action)) help.close();
  if (action === 'notifications') {
    const state = load();
    const latest = user?.role === 'Patient' ? [
      ...state.appointments.filter(item => item.patientId === user.id).slice(-3)
        .map(item => ['Appointments', item.state]),
      ...state.entries.filter(item => item.patientId === user.id).slice(-3)
        .map(item => ['Walk-in tokens', item.state])
    ] : [];
    help.innerHTML = '<h2 id="help-title">Notifications</h2>' +
      (latest.length ? latest.map(([label,status]) => `<p>${label} · ${badge(status)}</p>`).join('') :
        '<p>No new notifications.</p>') + '<form method="dialog"><button>Close</button></form>';
    translateContent(help);
    help.showModal();
    return;
  }
  if (action === 'help') {
    help.innerHTML = '<h2 id="help-title">Help</h2>' + faq.map(([question,answer]) =>
      `<details><summary>${question}</summary><p>${answer}</p></details>`).join('') +
      '<form method="dialog"><button>Close</button></form>';
    translateContent(help);
    help.showModal();
    return;
  }
  if (action === 'preference' || action === 'menu') {
    if (action === 'preference') togglePreference(value);
    else menuOpen = !menuOpen;
    render();
    top.querySelector(`[data-action="${action}"][data-value="${value}"]`)?.focus();
    return;
  }
  if (action === 'viewport') {
    mobilePreview = value === 'mobile';
    render();
    top.querySelector(`[data-action="viewport"][data-value="${value}"]`)?.focus();
    return;
  }
  menuOpen = false;
  if (action === 'auth-page' && !user) authView = value;
  else if (action === 'login' || action === 'clinical-demo') {
    const signedIn = signIn(action === 'clinical-demo' ? 'admin1' : value);
    selectedDoctor = selectedSlot = selectedDepartment = selectedQueue = specialty = '';
    trackedEntry = paymentReference = consultationDate = '';
    editor = {};
    view = signedIn?.role === 'Administrator' ? (action === 'clinical-demo' ? value : 'admin') : 'home';
  } else if (action === 'logout') {
    signOut();
    authView = 'login';
  }
  else if (action === 'reset') {
    if (confirm(translate('Restore the original fictional sample data and remove demo changes?'))) {
      reset();
      result = {ok:true,message:'Sample data restored.'};
    }
  } else if (action === 'nav') view = value;
  else if (action === 'admin-queue' && user?.role === 'Administrator') {
    selectedQueue = value;
    view = 'admin';
  }
  else if (action === 'track') {
    trackedEntry = value;
    view = 'track';
  } else if (action === 'open-payment') {
    paymentReference = value;
    view = 'payment';
  } else if (action === 'doctor-queue') {
    selectedDoctor = value;
    view = 'walk';
  }
  else if (action === 'book') {
    selectedDoctor = value;
    selectedSlot = '';
    consultationDate = '';
    view = 'book';
  } else if (action === 'booking-date') {
    consultationDate = value;
    selectedSlot = '';
  } else if (action === 'choose-slot') {
    selectedSlot = value;
  } else {
    const state = load();
    if (action === 'reserve') result = hospital.reserve(state,user,value);
    if (action === 'join') result = hospital.join(state,user,value);
    if (action === 'progress') result = hospital.progress(state,user,selectedQueue,value);
    if (action === 'payment') {
      const [reference,outcome] = value.split('|');
      const payment = state.payments.find(item => item.reference === reference);
      const entry = state.entries.find(item => item.id === payment?.entryId);
      const booking = state.appointments.find(item => item.id === payment?.appointmentId);
      if (user?.role === 'Patient' && (entry || booking)?.patientId === user.id) {
        result = hospital.reconcile(state,reference,simulate(reference,outcome));
      }
    }
    if (result) {
      save(state);
      if (result.ok && ['reserve','join'].includes(action)) {
        const record = result.record;
        const payment = state.payments.find(item => (item.appointmentId || item.entryId) === record.id);
        paymentReference = payment?.reference || '';
        view = payment ? 'payment' : 'activity';
      }
      if (action === 'payment' && result.ok) {
        const payment = state.payments.find(item => item.reference === paymentReference);
        if (payment && payment.status !== 'Pending') view = 'activity';
      }
    }
  }
  report(result);
  render();
  document.querySelector('#main').focus();
}
bookingViewport.addEventListener('change', () => { if (view === 'book' || !currentUser()) render(); });
document.addEventListener('change',event => {
  const change = event.target.dataset.change;
  const value = event.target.value;
  if (!change) return;
  if (change === 'department') selectedDepartment = value;
  else if (change === 'specialty') specialty = value;
  else if (change === 'date') {
    consultationDate = value;
    selectedSlot = '';
  }
  else if (change === 'queue') selectedQueue = value;
  else editor[change === 'edit-department' ? 'department' : change] = value;
  render();
  document.querySelector(`[data-change="${change}"]`)?.focus();
});
document.addEventListener('submit',event => {
  const {kind} = event.target.dataset;
  if (!kind) return;
  event.preventDefault();
  if (kind === 'signup') {
    if (currentUser()) return;
    const patient = createPatient(String(new FormData(event.target).get('name') || ''));
    if (!patient) {
      report({ok:false,message:'Enter a fictional display name between 2 and 60 characters.'});
      return;
    }
    view = 'home';
    authView = 'login';
    selectedDoctor = selectedSlot = selectedDepartment = specialty = '';
    report(null);
    render();
    document.querySelector('#main').focus();
    return;
  }
  const state = load();
  hospital.expire(state);
  const result = hospital.setup(state,currentUser(),{kind,...Object.fromEntries(new FormData(event.target))});
  if (result.ok) {
    save(state);
    render();
  }
  report(result);
});
subscribe(() => {
  if (view !== 'setup' && !help.open) render();
});
setInterval(() => {
  const state = load();
  if (hospital.expire(state)) {
    save(state);
    if (view !== 'setup') render();
  }
},1000);
render();

