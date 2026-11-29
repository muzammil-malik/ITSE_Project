
  let activeRole = 'aaliyah';
  let activeViewport = 'desktop';
  let currentDoctorBooking = { name: 'Dr. Amina Rahman', fee: 'PKR 1,200', dept: 'general', slot: '10:30 AM' };
  let bilalQueueAhead = 2;
  let adminCurrentTokenNumber = 1;
  let reservationCountdown = 300;
  let timerInterval = null;

  // Viewport Switcher
  function setViewport(mode) {
    activeViewport = mode;
    const container = document.getElementById('viewport-container');
    const dBtn = document.getElementById('vp-desktop-btn');
    const mBtn = document.getElementById('vp-mobile-btn');

    if (mode === 'mobile') {
      container.classList.remove('w-full');
      container.classList.add('max-w-[390px]', 'border-x', 'border-outline-variant', 'bg-surface-bright', 'p-space-xs');
      mBtn.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm');
      mBtn.classList.remove('text-on-surface-variant');
      dBtn.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm');
      dBtn.classList.add('text-on-surface-variant');
      showToast('Switched to 390px Mobile Viewport Simulation');
    } else {
      container.classList.remove('max-w-[390px]', 'border-x', 'border-outline-variant', 'bg-surface-bright', 'p-space-xs');
      container.classList.add('w-full');
      dBtn.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm');
      dBtn.classList.remove('text-on-surface-variant');
      mBtn.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm');
      mBtn.classList.add('text-on-surface-variant');
      showToast('Switched to 1440px Desktop Viewport');
    }
  }

  // Persona Switcher
  function switchRole(role) {
    activeRole = role;
    ['aaliyah', 'bilal', 'admin'].forEach(r => {
      const btn = document.getElementById(`role-btn-${r}`);
      if (btn) {
        btn.classList.remove('bg-primary-container', 'text-on-primary');
        btn.classList.add('text-on-surface-variant');
      }
    });

    const activeBtn = document.getElementById(`role-btn-${role}`);
    if (activeBtn) {
      activeBtn.classList.remove('text-on-surface-variant');
      activeBtn.classList.add('bg-primary-container', 'text-on-primary');
    }

    if (role === 'aaliyah') {
      document.getElementById('dash-avatar').innerText = 'AK';
      document.getElementById('dash-greeting').innerText = 'Welcome, Aaliyah Khan';
      showToast('Active Persona: Aaliyah Khan (New Patient)');
    } else if (role === 'bilal') {
      document.getElementById('dash-avatar').innerText = 'BA';
      document.getElementById('dash-greeting').innerText = 'Welcome, Bilal Ahmed';
      showToast('Active Persona: Bilal Ahmed (Queue Token #03)');
    } else {
      showToast('Active Persona: Dr. Eleanor Vance (Triage Admin)');
    }
  }

  function loginAs(role) {
    switchRole(role);
    if (role === 'admin') {
      navigateView('admin-queue');
    } else if (role === 'bilal') {
      navigateView('activity');
    } else {
      navigateView('dashboard');
    }
  }

  // Core Navigation Controller
  function navigateView(viewId) {
    const targetPanel = document.getElementById(`view-${viewId}`);
    if (!targetPanel) return;

    document.querySelectorAll('.view-panel').forEach(panel => {
      panel.classList.add('hidden');
    });

    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.classList.remove('bg-primary-container', 'text-on-primary', 'shadow-sm');
      tab.classList.add('bg-surface-container-lowest', 'text-on-surface-variant');
    });

    targetPanel.classList.remove('hidden');

    document.querySelectorAll('[data-view-link]').forEach(link => {
      const selected = link.dataset.viewLink === viewId;
      link.classList.toggle('selected-view', selected);
      if (selected) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const activeTab = document.getElementById(`nav-${viewId}`);
    if (activeTab) {
      activeTab.classList.remove('bg-surface-container-lowest', 'text-on-surface-variant');
      activeTab.classList.add('bg-primary-container', 'text-on-primary', 'shadow-sm');
    }

    if (viewId !== 'book' && timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (viewId === 'login') window.scrollTo(0, 0);

    if (viewId === 'book') {
      startHoldCountdown();
    }
  }

  // Department Filters on Dashboard
  function filterDepartment(dept) {
    document.querySelectorAll('.dept-pill').forEach(pill => {
      pill.classList.remove('bg-primary-container', 'text-on-primary');
      pill.classList.add('bg-surface-container-low', 'text-on-surface-variant');
    });

    const activePill = document.getElementById(`dept-${dept}`);
    if (activePill) {
      activePill.classList.remove('bg-surface-container-low', 'text-on-surface-variant');
      activePill.classList.add('bg-primary-container', 'text-on-primary');
    }

    const cardsContainer = document.getElementById('doctor-cards-container');
    const emptyState = document.getElementById('dept-empty-state');
    const cards = document.querySelectorAll('.doctor-card');

    if (dept === 'empty-ortho') {
      cardsContainer.classList.add('hidden');
      emptyState.classList.remove('hidden');
    } else {
      cardsContainer.classList.remove('hidden');
      emptyState.classList.add('hidden');

      cards.forEach(card => {
        if (dept === 'all' || card.getAttribute('data-dept') === dept) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    }
  }

  // Appointment Slot Booking
  function startBooking(docName, fee, dept) {
    currentDoctorBooking.name = docName;
    currentDoctorBooking.fee = fee;
    currentDoctorBooking.dept = dept;
    document.getElementById('booking-summary-text').innerText = `${docName} • 10:30 AM Today • ${fee}`;
    navigateView('book');
  }

  function setDateTab(btn, date) {
    document.querySelectorAll('.date-chip').forEach(c => {
      c.classList.remove('bg-primary-container', 'text-on-primary');
      c.classList.add('bg-surface-container-low', 'text-on-surface');
    });
    btn.classList.remove('bg-surface-container-low', 'text-on-surface');
    btn.classList.add('bg-primary-container', 'text-on-primary');
    showToast(`Viewing consultation slots for ${date}`);
  }

  function selectSlot(btn, time) {
    document.querySelectorAll('.slot-btn').forEach(b => {
      b.classList.remove('ring-2', 'ring-primary-container', 'bg-tertiary-fixed');
    });
    btn.classList.add('ring-2', 'ring-primary-container', 'bg-tertiary-fixed');
    currentDoctorBooking.slot = time;
    document.getElementById('booking-summary-text').innerText = `${currentDoctorBooking.name} • ${time} Today • ${currentDoctorBooking.fee}`;
    showToast(`Slot held: ${time}. 5-minute checkout active.`);
  }

  function updateBookingDoctor() {
    const sel = document.getElementById('book-doctor-select');
    if (sel.value === 'amina') {
      currentDoctorBooking.name = 'Dr. Amina Rahman';
      currentDoctorBooking.fee = 'PKR 1,200';
    } else if (sel.value === 'hamza') {
      currentDoctorBooking.name = 'Dr. Hamza Noor';
      currentDoctorBooking.fee = 'FREE';
    } else {
      currentDoctorBooking.name = 'Dr. Sara Aziz';
      currentDoctorBooking.fee = 'PKR 1,800';
    }
    document.getElementById('booking-summary-text').innerText = `${currentDoctorBooking.name} • ${currentDoctorBooking.slot} Today • ${currentDoctorBooking.fee}`;
  }

  function startHoldCountdown() {
    clearInterval(timerInterval);
    reservationCountdown = 300;
    const timerElem = document.getElementById('reservation-timer');
    timerInterval = setInterval(() => {
      reservationCountdown--;
      if (reservationCountdown <= 0) {
        clearInterval(timerInterval);
        timerElem.innerText = '00:00';
        showToast('Hold reservation expired. Slot released back to public pool.');
        return;
      }
      const mins = String(Math.floor(reservationCountdown / 60)).padStart(2, '0');
      const secs = String(reservationCountdown % 60).padStart(2, '0');
      timerElem.innerText = `${mins}:${secs}`;
    }, 1000);
  }

  // Payment Gateway Modal Simulations
  function openPaymentModal() {
    document.getElementById('pay-modal-doctor').innerText = currentDoctorBooking.name;
    document.getElementById('pay-modal-fee').innerText = currentDoctorBooking.fee;
    const feedback = document.getElementById('payment-feedback-banner');
    feedback.className = 'hidden';
    document.getElementById('payment-modal').classList.remove('hidden');
    document.getElementById('payment-modal').classList.add('flex');
  }

  function closePaymentModal() {
    document.getElementById('payment-modal').classList.remove('flex');
    document.getElementById('payment-modal').classList.add('hidden');
  }

  function selectProvider(btn, name) {
    document.querySelectorAll('.prov-btn').forEach(b => {
      b.classList.remove('bg-primary-container', 'text-on-primary');
      b.classList.add('bg-surface-container-low', 'text-on-surface');
    });
    btn.classList.remove('bg-surface-container-low', 'text-on-surface');
    btn.classList.add('bg-primary-container', 'text-on-primary');
    document.getElementById('pay-ref-input').value = name === 'JazzCash' ? 'JC-982144' : 'EP-302199';
  }

  function simulatePaymentOutcome(type) {
    const feedback = document.getElementById('payment-feedback-banner');
    feedback.classList.remove('hidden', 'bg-tertiary-fixed', 'text-primary', 'bg-error-container', 'text-error', 'bg-surface-container-high', 'text-on-surface');

    if (type === 'success') {
      feedback.classList.add('bg-tertiary-fixed', 'text-primary');
      feedback.innerHTML = '<strong>Payment Confirmed (200 OK):</strong> PKR ' + currentDoctorBooking.fee + ' settled. Token / Appointment APT-982 generated with barcode.';
      setTimeout(() => {
        closePaymentModal();
        navigateView('activity');
        showToast('Consultation Slot Confirmed & Added to Activity');
      }, 1200);
    } else if (type === 'wrong_ref') {
      feedback.classList.add('bg-error-container', 'text-error');
      feedback.innerHTML = '<strong>Gateway Error (404 Ref Not Found):</strong> The JazzCash/EasyPaisa reference entered was not found in 1LINK clearing.';
    } else if (type === 'failure') {
      feedback.classList.add('bg-error-container', 'text-error');
      feedback.innerHTML = '<strong>Transaction Denied (502 Insufficient Balance):</strong> Mobile wallet declined the debit charge.';
    } else if (type === 'expired') {
      feedback.classList.add('bg-surface-container-high', 'text-on-surface');
      feedback.innerHTML = '<strong>Reservation Expired:</strong> 5:00 min hold elapsed. Please re-select the slot.';
    } else if (type === 'duplicate') {
      feedback.classList.add('bg-surface-container-high', 'text-on-surface');
      feedback.innerHTML = '<strong>Duplicate Transaction (409 Conflict):</strong> This reference code has already been claimed for Token #02.';
    }
  }

  // Walk-In Flow
  function startWalkin(docName, fee) {
    navigateView('walkin');
    showToast(`Ready to generate walk-in pass for ${docName}`);
  }

  function generateInstantToken(docName) {
    showToast(`Instant Token #04 Dispensed for ${docName} (FREE OPD)`);
    bilalQueueAhead = 2;
    navigateView('activity');
  }

  function generatePaidToken(docName, fee) {
    currentDoctorBooking.name = docName;
    currentDoctorBooking.fee = fee;
    openPaymentModal();
  }

  // Activity View Controller
  function switchActivityTab(tab) {
    const wBtn = document.getElementById('act-tab-walkin');
    const aBtn = document.getElementById('act-tab-appointment');
    const wContent = document.getElementById('act-content-walkin');
    const aContent = document.getElementById('act-content-appointment');

    if (tab === 'walkin') {
      wBtn.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm', 'font-semibold');
      wBtn.classList.remove('text-on-surface-variant');
      aBtn.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm', 'font-semibold');
      aBtn.classList.add('text-on-surface-variant');
      wContent.classList.remove('hidden');
      aContent.classList.add('hidden');
    } else {
      aBtn.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm', 'font-semibold');
      aBtn.classList.remove('text-on-surface-variant');
      wBtn.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm', 'font-semibold');
      wBtn.classList.add('text-on-surface-variant');
      aContent.classList.remove('hidden');
      wContent.classList.add('hidden');
    }
  }

  function advanceBilalQueue() {
    if (bilalQueueAhead === 2) {
      bilalQueueAhead = 1;
      document.getElementById('act-patients-ahead').innerText = '1 Patient Ahead';
      document.getElementById('act-est-time').innerText = 'Approx 8 mins';
      document.getElementById('act-progress-bar').style.width = '85%';
      showToast('Update: Token #02 entered consultation. You are next!');
    } else if (bilalQueueAhead === 1) {
      bilalQueueAhead = 0;
      document.getElementById('act-patients-ahead').innerText = '0 Ahead (Now Calling!)';
      document.getElementById('act-est-time').innerText = 'Immediate - Proceed to Room 210';
      document.getElementById('act-progress-bar').style.width = '100%';
      document.getElementById('act-token-status').innerText = 'NOW CALLED';
      document.getElementById('act-token-status').className = 'px-3 py-1 rounded-full font-label-sm text-label-sm bg-tertiary-fixed text-primary font-bold animate-pulse';
      showToast('Ding! Token #03 please enter Room 210 (Dr. Hamza Noor)');
    } else {
      bilalQueueAhead = 2;
      document.getElementById('act-patients-ahead').innerText = '2 Patients';
      document.getElementById('act-est-time').innerText = 'Approx 20 mins';
      document.getElementById('act-progress-bar').style.width = '66%';
      document.getElementById('act-token-status').innerText = 'Verified Token';
      document.getElementById('act-token-status').className = 'px-3 py-1 rounded-full font-label-sm text-label-sm bg-primary-fixed text-primary font-semibold';
      showToast('Queue Simulation Reset to 2 Patients Ahead');
    }
  }

  // Admin Queue Actions
  function adminCallNext() {
    adminCurrentTokenNumber++;
    document.getElementById('admin-current-token').innerText = `Token #${String(adminCurrentTokenNumber).padStart(2, '0')}`;
    if (adminCurrentTokenNumber === 2) {
      document.getElementById('admin-current-name').innerText = 'Zubair Tariq';
    } else if (adminCurrentTokenNumber === 3) {
      document.getElementById('admin-current-name').innerText = 'Bilal Ahmed (Simulated)';
      advanceBilalQueue();
    } else {
      document.getElementById('admin-current-name').innerText = 'Fatima Zahra';
    }
    showToast(`Station 04 Broadcast: Calling Token #${String(adminCurrentTokenNumber).padStart(2, '0')}`);
  }

  function adminComplete() {
    showToast(`Token #${String(adminCurrentTokenNumber).padStart(2, '0')} consultation signed & prescription sent.`);
    adminCallNext();
  }

  function adminSkip() {
    showToast(`Token #${String(adminCurrentTokenNumber).padStart(2, '0')} marked No-Show. Pushed to recall reserve.`);
    adminCallNext();
  }

  function switchAdminDoctorQueue() {
    const sel = document.getElementById('admin-doc-select');
    showToast(`Switched Live Operator Desk to ${sel.options[sel.selectedIndex].text}`);
  }

  function adminVerifyPayment(ref) {
    showToast(`Payment ${ref} manually confirmed by operator desk.`);
  }

  function adminRejectPayment(ref) {
    showToast(`Payment ${ref} voided.`);
  }

  // Setup Policies & Modals
  function triggerReservationModal() {
    document.getElementById('reservation-modal').classList.remove('hidden');
    document.getElementById('reservation-modal').classList.add('flex');
  }

  function closeReservationModal() {
    document.getElementById('reservation-modal').classList.remove('flex');
    document.getElementById('reservation-modal').classList.add('hidden');
  }

  function saveReservationPolicy() {
    closeReservationModal();
    showToast('Reservation Hold Window successfully configured.');
  }

  function toggleQueueStatus(btn, docName) {
    if (btn.innerText.includes('OPEN')) {
      btn.innerHTML = '<span class="w-2 h-2 rounded-full bg-outline"></span> CLOSED';
      btn.className = 'px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant font-semibold flex items-center gap-1';
      showToast(`Walk-in queue for ${docName} is now CLOSED`);
    } else {
      btn.innerHTML = '<span class="w-2 h-2 rounded-full bg-primary"></span> OPEN';
      btn.className = 'px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-tertiary-fixed text-primary font-semibold flex items-center gap-1';
      showToast(`Walk-in queue for ${docName} is now OPEN`);
    }
  }

  function editDoctor(name, fee, duration) {
    showToast(`Configuring: ${name} (PKR ${fee}, ${duration} min slots)`);
  }

  function openAddDoctorModal() {
    showToast('New Doctor Registry Form Activated');
  }

  // Toast System
  function showToast(msg) {
    const toast = document.getElementById('portal-toast');
    const msgElem = document.getElementById('toast-message');
    msgElem.innerText = msg;
    toast.classList.remove('translate-y-24', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('translate-y-24', 'opacity-0');
    }, 2800);
  }

  document.querySelectorAll('[data-view-link]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const view = link.dataset.viewLink;
      if (view === 'admin-queue' || view === 'setup') switchRole('admin');
      else if (view !== 'styleguide' && activeRole === 'admin') switchRole('aaliyah');
      navigateView(view);
    });
  });

  document.querySelectorAll('[data-preview-role]').forEach(button => {
    button.addEventListener('click', () => loginAs(button.dataset.previewRole));
  });

  navigateView('login');

function resetDemo() {
  closePaymentModal();
  closeReservationModal();
  switchRole('aaliyah');
  navigateView('login');
}

const chatDialog = document.getElementById('queue-chat');
const chatMessages = document.getElementById('chat-messages');

function chatLine(text) {
  const line = document.createElement('p');
  line.textContent = text;
  chatMessages.append(line);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function openChat(topic) {
  if (!chatDialog.open) chatDialog.showModal();
  if (!chatMessages.children.length) chatLine('Ask me about appointment booking, walk-in queues or tracking a token.');
  if (topic) chatReply(topic);
}

function chatReply(question) {
  chatLine('You: ' + question);
  const topics = [
    [/book|appointment|date|slot|ملاقات/, 'Open Book Appointment, choose a date and available slot, then continue to the simulated payment.'],
    [/token|track|activity|ٹوکن/, 'Open My Activity to see the demo token. Bilal has a sample walk-in token.'],
    [/walk|queue|قطار/, 'Open Walk-in Queues and choose a clinic with an open queue.'],
    [/payment|fee|ادائیگی/, 'Payments in this demo are simulated. Use the payment outcome controls to try a result.'],
    [/notification/, 'There are no new notifications in this prototype.']
  ];
  chatLine('QueueLess: ' + (topics.find(([pattern]) => pattern.test(question.toLowerCase()))?.[1] ||
    'Try asking about booking, walk-in queues, payments or token tracking.'));
}

document.getElementById('chat-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  if (input.value.trim()) chatReply(input.value.trim());
  input.value = '';
});
