
  // Global State
  let currentLanguage = 'en';
  let isDarkMode = false;
  let activeRole = 'aaliyah';
  let activeView = 'login';
  let activeViewport = 'desktop';

  // Booking & Queue Telemetry
  let bookingDoctor = { name: 'Dr. Amina Rahman', fee: 'PKR 1,200', dept: 'general', slot: '10:00 AM', date: 'Tomorrow' };
  let bilalQueueAhead = 2;
  const adminDesks = new Map();
  let activeCheckout = null;
  const bookingStorageKey = 'queueless.confirmedAppointments.v1';
  let confirmedAppointments = [];
  let seededAppointment;
  let timerInterval = null;

  // Urdu Translations Dictionary
  const translations = {
    health_matrix: { en: "Health Matrix", ur: "ہیلتھ میٹرکس" },
    role_patient: { en: "Patient", ur: "مریض" },
    role_admin: { en: "Admin", ur: "انتظامیہ" },
    nav_1: { en: "1. Demo Login", ur: "1. ڈیمو لاگ اِن" },
    nav_2: { en: "2. Patient Dashboard", ur: "2. ڈیش بورڈ" },
    nav_3: { en: "3. Book Appointment", ur: "3. اپائنٹمنٹ بکنگ" },
    nav_4: { en: "4. Walk-in Queue", ur: "4. واک اِن ٹوکن" },
    nav_5: { en: "5. My Activity", ur: "5. میری سرگرمیاں" },
    nav_6: { en: "6. Admin Queue", ur: "6. ایڈمن کنٹرول" },
    nav_7: { en: "7. Hospital Setup", ur: "7. ہسپتال سیٹ اپ" },
    nav_style: { en: "Style Guide", ur: "ڈیزائن گائیڈ" },
    btn_signout: { en: "Sign Out / Exit", ur: "لاگ آؤٹ" },
    btn_exit: { en: "Exit", ur: "باہر نکلیں" },
    ops_status: { en: "SHAFA CLINIC", ur: "شفا کلینک" },
    ops_location: { en: "SHAFA CLINIC - Floor 2 OPD", ur: "شفا کلینک • منزل 2 او پی ڈی" },
    demo_mode_label: { en: "", ur: "" },
    matrix_title: { en: "QueueLess Master Matrix", ur: "کیولیس ماسٹر میٹرکس" },
    active_persona_lbl: { en: "Active Persona:", ur: "موجودہ صارف:" },
    viewport_lbl: { en: "Viewport Mode:", ur: "ویو پورٹ:" },
    tab_1: { en: "1. Demo Login", ur: "1. ڈیمو لاگ اِن" },
    tab_2: { en: "2. Patient Dashboard", ur: "2. ڈیش بورڈ" },
    tab_3: { en: "3. Book Appointment", ur: "3. اپائنٹمنٹ بکنگ" },
    tab_4: { en: "4. Walk-in Queue", ur: "4. واک اِن قطار" },
    tab_5: { en: "5. My Activity", ur: "5. میری سرگرمیاں" },
    tab_6: { en: "6. Admin Queue", ur: "6. ایڈمن قطار" },
    tab_7: { en: "7. Hospital Setup", ur: "7. ہسپتال سیٹ اپ" },
    tab_style: { en: "Style Guide", ur: "اسٹائل گائیڈ" },
    login_badge: { en: "Clinic Portal", ur: "کلینک پورٹل" },
    login_hero_title: { en: "Welcome to QueueLess Pakistan", ur: "کیولیس پاکستان میں خوش آمدید" },
    login_hero_desc: { en: "Access the patient-first hospital triage and queue routing portal. Choose a demo account below to sign in. No password is required for this demo.", ur: "مریضوں کے لیے ہسپتال ٹریج اور قطار کے نظام میں خوش آمدید۔ جاری رکھنے کے لیے نیچے اپنا اکاؤنٹ منتخب کریں۔" },
    sim_goal: { en: "Account Overview:", ur: "اکاؤنٹ کی تفصیل:" },
    p1_status: { en: "New Patient", ur: "نیا مریض" },
    p1_goal: { en: "Book morning slot with Dr. Amina Rahman (General OPD, PKR 1,200) or review Cardiology.", ur: "ڈاکٹر آمنہ رحمان کے ساتھ صبح کی سلاٹ بک کریں یا کارڈیالوجی کلینک چیک کریں۔" },
    btn_cont_aaliyah: { en: "Continue as Aaliyah", ur: "عالیہ خان کے طور پر لاگ اِن" },
    p2_status: { en: "Active In-Queue", ur: "قطار میں موجود" },
    p2_goal: { en: "Has active Walk-In Token #03 for Dr. Hamza Noor (Free Paediatrics). 2 patients ahead.", ur: "ڈاکٹر حمزہ نور کا ٹوکن #03 موجود ہے۔ قطار میں 2 مریض آگے ہیں۔" },
    btn_cont_bilal: { en: "Continue as Bilal", ur: "بلال احمد کے طور پر لاگ اِن" },
    p3_status: { en: "Chief Triage Lead", ur: "چیف ٹریج آفیسر" },
    p3_goal: { en: "Call Next, Skip/Complete tokens, manage department capacity, toggle live queues.", ur: "ٹوکن کال کریں، مکمل کریں اور ڈاکٹروں کے کلینکس آن/آف کریں۔" },
    btn_cont_admin: { en: "Admin Operator Console", ur: "ایڈمن آپریٹر کنسول" },
    self_checkin: { en: "Self Check-in", ur: "خودکار اندراج" },
    btn_book_consult: { en: "Book Consultation", ur: "اپائنٹمنٹ بک کریں" },
    btn_join_walkin: { en: "Join Walk-In", ur: "واک اِن ٹوکن لیں" },
    metric_wait: { en: "Avg Hospital Wait", ur: "اوسط انتظار کا وقت" },
    metric_opd: { en: "Active OPD Rooms", ur: "فعال او پی ڈی کمرے" },
    metric_docs: { en: "Consulting Doctors", ur: "ڈیوٹی پر ڈاکٹرز" },
    metric_queue: { en: "Live Queue Patients", ur: "قطار میں کل مریض" },
    filter_specialty: { en: "Specialty:", ur: "شعبہ جات:" },
    empty_onco_title: { en: "No Active Oncology Specialists Scheduled Today", ur: "آج آنکولوجی کے کوئی ماہر شیڈول نہیں ہیں" },
    empty_onco_desc: { en: "Oncology consults run Tuesdays and Thursdays. For urgent chemotherapy triage, please report immediately to Ward 4 Emergency.", ur: "آنکولوجی کلینک منگل اور جمعرات کو ہوتا ہے۔ ایمرجنسی کی صورت میں وارڈ 4 سے رجوع کریں۔" },
    book_step: { en: "Step 1 of 2: Appointment Reservation", ur: "مرحلہ 1 از 2: اپائنٹمنٹ بکنگ" },
    book_title: { en: "Schedule Outpatient Visit", ur: "ڈاکٹر سے ملاقات کا وقت منتخب کریں" },
    book_hold_info: { en: "Slots are temporarily reserved for 5 minutes during checkout validation.", ur: "ادائیگی کے دوران آپ کی سلاٹ 5 منٹ تک محفوظ رکھی جاتی ہے۔" },
    hold_active: { en: "Hold Window Active", ur: "ریزرویشن محفوظ ہے" },
    lbl_select_doc: { en: "Presiding Specialist", ur: "ڈاکٹر منتخب کریں" },
    lbl_target_date: { en: "Target Consultation Date", ur: "تاریخ منتخب کریں" },
    lbl_phone: { en: "Patient Mobile (JazzCash / EasyPaisa)", ur: "موبائل نمبر (جاز کیش / ایزی پیسہ)" },
    lbl_slots: { en: "Select Future Consultation Slot:", ur: "مطلوبہ وقت کا انتخاب کریں:" },
    booking_summary_lbl: { en: "Selected Slot Summary:", ur: "منتخب تفصیلات:" },
    walkin_sub: { en: "Fast-Track OPD Intake", ur: "فوری او پی ڈی ٹوکن" },
    walkin_title: { en: "Walk-in Live Queue Dispenser", ur: "لائیو واک اِن ٹوکن سسٹم" },
    activity_hub: { en: "Patient Engagement Hub", ur: "مریض کا پورٹل" },
    activity_title: { en: "Active Telemetry & Consultations", ur: "لائیو ٹوکن اور اپائنٹمنٹس" },
    pathway_title: { en: "Live 5-Stage Clinical Pathway", ur: "مریض کا 5 نکاتی طبی سفر" },
    admin_title: { en: "Live Queue Control Console", ur: "لائیو قطار کنٹرول کنسول" },
    lbl_desk_switch: { en: "Attending Desk:", ur: "ڈیوٹی ڈیسک:" },
    admin_active_line: { en: "Live Waiting Line-Up", ur: "انتظار گاہ میں موجود مریض" },
    admin_pending_pay: { en: "Pending Gateways", ur: "تصدیق طلب فیس" },
    setup_sub: { en: "Clinical Governance", ur: "ہسپتال ایڈمنسٹریشن" },
    setup_title: { en: "Hospital Clinic Configuration", ur: "کلینک اور ڈاکٹر سیٹنگز" },
    btn_add_doctor: { en: "Add Specialist Roster", ur: "نیا ڈاکٹر شامل کریں" },
    notif_title: { en: "Notifications", ur: "اطلاعات" },
    notif_clear: { en: "Clear all", ur: "تمام مٹائیں" },
    no_notifs: { en: "No unread notifications", ur: "کوئی نئی اطلاع نہیں ہے" },
    faq_title: { en: "QueueLess Help & FAQs", ur: "مدد اور عمومی سوالات" },
    faq_q1: { en: "1. How do I book an appointment?", ur: "1. اپائنٹمنٹ کیسے بک کریں؟" },
    faq_a1: { en: "You can select an available doctor, date, and morning/afternoon slot. Fee-paying specialists require verification via JazzCash or EasyPaisa. Free clinics confirm immediately without requiring payment.", ur: "ڈاکٹر اور وقت منتخب کریں۔ فیس والے ڈاکٹر کے لیے جازکیش یا ایزی پیسہ سے ادائیگی کریں۔ مفت کلینک فوری کنفرم ہو جاتا ہے۔" },
    faq_q2: { en: "2. How do I join today's walk-in queue?", ur: "2. آج کی واک اِن قطار میں کیسے شامل ہوں؟" },
    faq_a2: { en: "Navigate to the Walk-in Queue dispenser. Select the doctor accepting live patients. Instant paperless tokens are issued with real-time countdown telemetry.", ur: "واک اِن ٹیب میں جائیں اور ٹوکن حاصل کریں۔ آپ کو فوری ڈیجیٹل ٹوکن جاری کر دیا جائے گا۔" },
    faq_q3: { en: "3. Where is my active token and wait time?", ur: "3. میرا ٹوکن اور انتظار کا وقت کہاں نظر آئے گا؟" },
    faq_a3: { en: "All your live hospital passes are tracked inside My Activity under the 'Live Walk-in Token' tab with real-time 5-stage telemetry.", ur: "آپ 'میری سرگرمیاں' کے ٹیب میں اپنا لائیو ٹوکن اور باقی وقت دیکھ سکتے ہیں۔" },
    faq_q4: { en: "4. What does Payment Pending mean?", ur: "4. پیمنٹ پینڈنگ کا کیا مطلب ہے؟" },
    faq_a4: { en: "It means the payment reference was received but the 1LINK or Mobile Clearing switch hasn't posted confirmation yet. The station operator desk can force verify it or it will auto-verify once confirmed.", ur: "اس کا مطلب ہے کہ ادائیگی کا ریفرنس موصول ہو گیا ہے اور بینک کلیرنگ کے بعد یہ فوری تصدیق ہو جائے گا۔" },
    btn_find_doc: { en: "Find a doctor →", ur: "ڈاکٹر تلاش کریں ←" },
    btn_view_queues: { en: "View walk-in queues →", ur: "واک اِن قطار دیکھیں ←" },
    btn_view_token: { en: "View my token →", ur: "میرا ٹوکن دیکھیں ←" }
  };

  // Language Switching (English / Urdu RTL)
  function toggleLanguage() {
    currentLanguage = currentLanguage === 'en' ? 'ur' : 'en';
    const htmlElem = document.documentElement;
    const langLabel = document.getElementById('lang-label');
    const floatingHelp = document.getElementById('floating-help-text');

    if (currentLanguage === 'ur') {
      htmlElem.setAttribute('dir', 'rtl');
      htmlElem.setAttribute('lang', 'ur');
      langLabel.innerText = 'English';
      floatingHelp.innerText = 'مدد / Help';
      showToast('اردو زبان فعال کر دی گئی ہے (Urdu RTL Enabled)');
    } else {
      htmlElem.setAttribute('dir', 'ltr');
      htmlElem.setAttribute('lang', 'en');
      langLabel.innerText = 'اردو';
      floatingHelp.innerText = 'Help / مدد';
      showToast('English Language Enabled');
    }

    // Apply translations across UI
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[key] && translations[key][currentLanguage]) {
        el.innerText = translations[key][currentLanguage];
      }
    });
  }

  // Dark / Light Mode Switching
  function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    const html = document.documentElement;
    const icon = document.getElementById('theme-icon');
    if (isDarkMode) {
      html.classList.add('dark');
      icon.innerText = 'light_mode';
      showToast('Dark Mode Enabled (Clinical Slate)');
    } else {
      html.classList.remove('dark');
      icon.innerText = 'dark_mode';
      showToast('Light Mode Enabled');
    }
  }

  // Viewport Switcher (1440px vs 390px Mobile)
  function setViewport(mode) {
    activeViewport = mode;
    const container = document.getElementById('viewport-container');
    const dBtn = document.getElementById('vp-desktop-btn');
    const mBtn = document.getElementById('vp-mobile-btn');

    if (mode === 'mobile') {
      container.classList.remove('w-full');
      container.classList.add('max-w-[420px]', 'border-2', 'border-primary-container', 'rounded-3xl', 'shadow-2xl', 'p-3', 'bg-surface-bright', 'dark:bg-[#0c1a24]');
      mBtn.classList.add('bg-surface-container-lowest', 'dark:bg-[#162634]', 'text-primary', 'dark:text-[#93e1cf]', 'shadow-sm');
      mBtn.classList.remove('text-on-surface-variant');
      dBtn.classList.remove('bg-surface-container-lowest', 'dark:bg-[#162634]', 'text-primary', 'shadow-sm');
      dBtn.classList.add('text-on-surface-variant');
      showToast('Switched to 390px Mobile Frame Simulation');
    } else {
      container.classList.remove('max-w-[420px]', 'border-2', 'border-primary-container', 'rounded-3xl', 'shadow-2xl', 'p-3');
      container.classList.add('w-full');
      dBtn.classList.add('bg-surface-container-lowest', 'dark:bg-[#162634]', 'text-primary', 'dark:text-[#93e1cf]', 'shadow-sm');
      dBtn.classList.remove('text-on-surface-variant');
      mBtn.classList.remove('bg-surface-container-lowest', 'dark:bg-[#162634]', 'text-primary', 'shadow-sm');
      mBtn.classList.add('text-on-surface-variant');
      showToast('Switched to 1440px Desktop View');
    }
  }

  // Clean Sign Out
  function signOutClean() {
    navigateView('login');
    showToast('Returned to demo account selection.');
  }

  // Navigation Controller
  function navigateView(viewId) {
    activeView = viewId;
    document.querySelectorAll('.view-panel').forEach(panel => panel.classList.add('hidden'));

    // Reset Top Tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.classList.remove('bg-primary-container', 'text-white', 'shadow-sm');
      tab.classList.add('bg-surface-container-lowest', 'dark:bg-[#162634]', 'text-on-surface-variant', 'dark:text-slate-300');
    });

    // Reset Sidebar Links
    document.querySelectorAll('.sidebar-item').forEach(link => {
      link.classList.remove('bg-primary-container', 'text-white');
      link.classList.add('text-on-surface-variant', 'dark:text-slate-300');
    });

    // Show Target View
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.remove('hidden');

    // Highlight active Top Tab
    const activeTop = document.getElementById(`nav-${viewId}`);
    if (activeTop) {
      activeTop.classList.remove('bg-surface-container-lowest', 'dark:bg-[#162634]', 'text-on-surface-variant', 'dark:text-slate-300');
      activeTop.classList.add('bg-primary-container', 'text-white', 'shadow-sm');
    }

    // Highlight active Sidebar Item
    const activeSide = document.querySelector(`.sidebar-item[data-path="${viewId}"]`);
    if (activeSide) {
      activeSide.classList.remove('text-on-surface-variant', 'dark:text-slate-300');
      activeSide.classList.add('bg-primary-container', 'text-white');
    }

    if (viewId === 'book') refreshBookingSlots();
  }

  // Role Switching
  function switchRole(role) {
    activeRole = role;
    const aaliyahBtn = document.getElementById('role-btn-aaliyah');
    const bilalBtn = document.getElementById('role-btn-bilal');
    const adminBtn = document.getElementById('role-btn-admin');
    const sPatient = document.getElementById('sidebar-role-patient');
    const sAdmin = document.getElementById('sidebar-role-admin');
    const headerPersona = document.getElementById('header-persona-name');

    [aaliyahBtn, bilalBtn, adminBtn].forEach(b => {
      if (b) {
        b.classList.remove('bg-primary-container', 'text-white');
        b.classList.add('text-on-surface-variant', 'dark:text-slate-300');
      }
    });

    if (role === 'aaliyah') {
      if (aaliyahBtn) {
        aaliyahBtn.classList.remove('text-on-surface-variant');
        aaliyahBtn.classList.add('bg-primary-container', 'text-white');
      }
      sPatient.className = "flex-1 py-1.5 text-center text-xs font-semibold rounded bg-surface-container-lowest dark:bg-[#162634] text-primary dark:text-[#93e1cf] shadow-sm";
      sAdmin.className = "flex-1 py-1.5 text-center text-xs font-semibold rounded text-on-surface-variant dark:text-slate-400";
      headerPersona.innerText = 'Aaliyah Khan (Patient)';
      document.getElementById('dash-avatar').innerText = 'AK';
      document.getElementById('dash-greeting').innerText = 'Welcome, Aaliyah Khan';
    } else if (role === 'bilal') {
      if (bilalBtn) {
        bilalBtn.classList.remove('text-on-surface-variant');
        bilalBtn.classList.add('bg-primary-container', 'text-white');
      }
      sPatient.className = "flex-1 py-1.5 text-center text-xs font-semibold rounded bg-surface-container-lowest dark:bg-[#162634] text-primary dark:text-[#93e1cf] shadow-sm";
      sAdmin.className = "flex-1 py-1.5 text-center text-xs font-semibold rounded text-on-surface-variant dark:text-slate-400";
      headerPersona.innerText = 'Bilal Ahmed (In-Queue #03)';
      document.getElementById('dash-avatar').innerText = 'BA';
      document.getElementById('dash-greeting').innerText = 'Welcome, Bilal Ahmed';
    } else {
      if (adminBtn) {
        adminBtn.classList.remove('text-on-surface-variant');
        adminBtn.classList.add('bg-primary-container', 'text-white');
      }
      sAdmin.className = "flex-1 py-1.5 text-center text-xs font-semibold rounded bg-surface-container-lowest dark:bg-[#162634] text-primary dark:text-[#93e1cf] shadow-sm";
      sPatient.className = "flex-1 py-1.5 text-center text-xs font-semibold rounded text-on-surface-variant dark:text-slate-400";
      headerPersona.innerText = 'Dr. Ayesha Malik (Triage Lead)';
    }
  }

  // Persona Login Action Buttons (from View 1)
  function loginPersona(persona) {
    if (persona === 'aaliyah') {
      switchRole('aaliyah');
      navigateView('dashboard');
      showToast('Logged in as Aaliyah Khan');
    } else if (persona === 'bilal') {
      switchRole('bilal');
      navigateView('activity');
      switchActivityTab('walkin');
      showToast('Logged in as Bilal Ahmed (Token #03 Active)');
    } else if (persona === 'admin') {
      switchRole('admin');
      navigateView('admin-queue');
      showToast('Logged in as Dr. Ayesha Malik (Admin Queue)');
    } else {
      navigateView('login');
    }
  }

  // Department Filters on Dashboard
  function filterDepartment(dept) {
    document.querySelectorAll('.dept-pill').forEach(btn => {
      btn.classList.remove('bg-primary-container', 'text-white');
      btn.classList.add('bg-surface-container-low', 'dark:bg-[#0c1a24]', 'text-on-surface-variant', 'dark:text-slate-300');
    });

    const activePill = document.getElementById(`dept-${dept}`);
    if (activePill) {
      activePill.classList.remove('bg-surface-container-low', 'dark:bg-[#0c1a24]', 'text-on-surface-variant', 'dark:text-slate-300');
      activePill.classList.add('bg-primary-container', 'text-white');
    }

    const cardsContainer = document.getElementById('doctor-cards-container');
    const emptyState = document.getElementById('dept-empty-state');
    const cards = document.querySelectorAll('.doctor-card');

    if (dept === 'oncology') {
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

  // Booking Flow Controls
  function startBooking(docName, fee, dept) {
    bookingDoctor.name = docName;
    bookingDoctor.fee = fee;
    bookingDoctor.dept = dept;
    const select = document.getElementById('book-doctor-select');
    if (docName.includes('Amina')) select.value = 'amina';
    else if (docName.includes('Hamza')) select.value = 'hamza';
    else select.value = 'sara';

    updateBookingDoctor();
    navigateView('book');
  }

  function updateBookingDoctor() {
    const sel = document.getElementById('book-doctor-select');
    const btnText = document.getElementById('booking-action-btn-text');
    if (sel.value === 'hamza') {
      bookingDoctor.name = 'Dr. Hamza Noor';
      bookingDoctor.fee = 'FREE';
      bookingDoctor.dept = 'pediatrics';
      btnText.innerText = 'Confirm Free Appointment (No Payment)';
    } else if (sel.value === 'amina') {
      bookingDoctor.name = 'Dr. Amina Rahman';
      bookingDoctor.fee = 'PKR 1,200';
      bookingDoctor.dept = 'general';
      btnText.innerText = 'Proceed to Payment';
    } else {
      bookingDoctor.name = 'Dr. Sara Aziz';
      bookingDoctor.fee = 'PKR 1,800';
      bookingDoctor.dept = 'cardiology';
      btnText.innerText = 'Proceed to Payment';
    }
    document.getElementById('booking-summary-text').innerText = `${bookingDoctor.name} • ${bookingDoctor.slot} ${bookingDoctor.date} • ${bookingDoctor.fee}`;
    refreshBookingSlots();
  }

  function bookingDateKey(label) {
    const date = new Date();
    const weekday = { Thursday: 4, Friday: 5 }[label];
    const days = weekday === undefined ? 1 : (weekday - date.getDay() + 7) % 7 || 7;
    date.setDate(date.getDate() + days);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
  }

  function isSlotBooked({ name, dateKey, slot }) {
    return [seededAppointment, ...confirmedAppointments].some(record =>
      record && record.name === name && record.dateKey === dateKey && record.slot === slot
    );
  }

  function refreshBookingSlots() {
    const dateKey = bookingDateKey(bookingDoctor.date);
    document.querySelectorAll('.slot-btn').forEach(button => {
      const slot = button.firstElementChild.textContent.trim();
      button.disabled = isSlotBooked({ name: bookingDoctor.name, dateKey, slot });
      button.lastElementChild.textContent = button.disabled ? 'Booked' : 'Available';
      button.classList.toggle('opacity-50', button.disabled);
      button.classList.toggle('cursor-not-allowed', button.disabled);
      button.classList.toggle('ring-2', !button.disabled && slot === bookingDoctor.slot);
      button.classList.toggle('ring-primary-container', !button.disabled && slot === bookingDoctor.slot);
    });
  }

  function setDateTab(btn, date) {
    document.querySelectorAll('.date-chip').forEach(c => {
      c.classList.remove('bg-primary-container', 'text-white');
      c.classList.add('bg-surface-container-low', 'dark:bg-[#0c1a24]', 'text-on-surface-variant');
    });
    btn.classList.remove('bg-surface-container-low', 'dark:bg-[#0c1a24]', 'text-on-surface-variant');
    btn.classList.add('bg-primary-container', 'text-white');
    bookingDoctor.date = date;
    document.getElementById('booking-summary-text').innerText = `${bookingDoctor.name} • ${bookingDoctor.slot} ${date} • ${bookingDoctor.fee}`;
    refreshBookingSlots();
    showToast(`Showing slots for ${date}`);
  }

  function selectSlot(btn, time) {
    if (btn.disabled) return;
    document.querySelectorAll('.slot-btn').forEach(b => {
      b.classList.remove('ring-2', 'ring-primary-container', 'border-primary');
    });
    btn.classList.add('ring-2', 'ring-primary-container', 'border-primary');
    bookingDoctor.slot = time;
    document.getElementById('booking-summary-text').innerText = `${bookingDoctor.name} • ${time} ${bookingDoctor.date} • ${bookingDoctor.fee}`;
    showToast(`Selected ${time}. Your hold starts at checkout.`);
  }

  function handleBookingAction() {
    const appointment = { ...bookingDoctor, dateKey: bookingDateKey(bookingDoctor.date) };
    if (isSlotBooked(appointment)) {
      refreshBookingSlots();
      showToast('This slot is already booked. Choose another time.');
      return;
    }
    if (bookingDoctor.fee === 'FREE') {
      // Free clinic confirms immediately
      if (!confirmAppointment(appointment)) return;
      navigateView('activity');
      switchActivityTab('appointment');
      showToast('Free Appointment Confirmed! Logged in My Activity.');
    } else {
      // Paid clinic opens payment flow
      openPaymentModal(appointment.name, appointment.fee, appointment);
    }
  }

  function confirmAppointment(appointment) {
    if (isSlotBooked(appointment)) {
      showToast('This slot is already booked. Choose another time.');
      return false;
    }

    confirmedAppointments.push(appointment);
    try {
      localStorage.setItem(bookingStorageKey, JSON.stringify(confirmedAppointments));
    } catch {
      // The booking still works in this session if storage is unavailable.
    }
    addConfirmedAppointment(appointment.name, appointment.date, appointment.slot, appointment.fee);
    refreshBookingSlots();
    return true;
  }

  function addConfirmedAppointment(doc, date, slot, fee) {
    const container = document.getElementById('appointments-ledger-container');
    const newCard = document.createElement('div');
    newCard.className = "bg-surface-container-lowest dark:bg-[#0c1a24] border border-surface-container dark:border-[#294052] rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4";
    newCard.innerHTML = `
      <div>
        <div class="flex items-center gap-2 mb-1">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-tertiary-fixed dark:bg-[#103831] text-primary dark:text-[#93e1cf]">Confirmed</span>
          <span class="font-mono text-xs font-bold text-on-surface dark:text-white">APT-${Math.floor(1000 + Math.random() * 9000)}</span>
        </div>
        <h3 class="text-base font-bold text-on-surface dark:text-white"></h3>
        <p class="text-xs text-on-surface-variant dark:text-slate-400"></p>
      </div>
      <div class="flex items-center gap-2">
        <span class="px-3 py-1 rounded-lg bg-surface-container-low dark:bg-[#162634] text-xs font-semibold text-primary dark:text-[#93e1cf]">Scheduled Future Visit</span>
      </div>
    `;
    newCard.querySelector('h3').textContent = doc;
    newCard.querySelector('p').textContent = `${date}, ${slot} • Status: Confirmed (${fee})`;
    container.prepend(newCard);
    document.getElementById('act-appts-count').innerText = container.children.length;
  }

  // Walk-In Functions
  function startWalkin(docName, fee) {
    navigateView('walkin');
    showToast(`Ready to generate walk-in pass for ${docName}`);
  }

  function generateInstantFreeToken() {
    // Free Paediatric walk-in token
    document.getElementById('act-token-number').innerText = 'Token #H-04';
    document.getElementById('act-token-doc').innerText = 'Dr. Hamza Noor • Floor 2, Room 210';
    document.getElementById('act-patients-ahead').innerText = '3 Patients';
    document.getElementById('act-est-time').innerText = 'Approx 22 mins';
    document.getElementById('act-token-status').innerText = 'Verified Token';
    document.getElementById('act-token-status').className = 'px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-fixed dark:bg-[#066658] text-primary dark:text-[#a3f1df]';
    navigateView('activity');
    switchActivityTab('walkin');
    showToast('Walk-in Token #H-04 generated successfully!');
  }

  function startPaidWalkinFlow() {
    openPaymentModal('Dr. Amina Rahman', 'PKR 1,200');
  }

  // Payment Modal & Outcomes
  function openPaymentModal(doc, fee, appointment = null) {
    activeCheckout = { appointment, fee, expiresAt: Date.now() + 300000, status: 'open' };
    startHoldCountdown();
    document.getElementById('pay-modal-doctor').innerText = doc;
    document.getElementById('pay-modal-fee').innerText = fee;
    const banner = document.getElementById('payment-feedback-banner');
    banner.className = 'hidden';
    document.getElementById('payment-modal').classList.remove('hidden');
    document.getElementById('payment-modal').classList.add('flex');
  }

  function closePaymentModal() {
    activeCheckout = null;
    clearInterval(timerInterval);
    document.getElementById('payment-modal').classList.remove('flex');
    document.getElementById('payment-modal').classList.add('hidden');
  }

  function selectPayProvider(prov) {
    const jBtn = document.getElementById('pay-prov-jazz');
    const eBtn = document.getElementById('pay-prov-easy');
    const ref = document.getElementById('pay-ref-input');
    if (prov === 'JazzCash') {
      jBtn.className = "py-2 px-3 rounded-lg text-xs font-bold bg-primary-container text-white";
      eBtn.className = "py-2 px-3 rounded-lg text-xs font-bold bg-surface-container-low dark:bg-[#0c1a24] text-on-surface dark:text-slate-300 border border-surface-container dark:border-[#294052]";
      ref.value = "REF-QL8821";
    } else {
      eBtn.className = "py-2 px-3 rounded-lg text-xs font-bold bg-primary-container text-white";
      jBtn.className = "py-2 px-3 rounded-lg text-xs font-bold bg-surface-container-low dark:bg-[#0c1a24] text-on-surface dark:text-slate-300 border border-surface-container dark:border-[#294052]";
      ref.value = "EP-942180";
    }
  }

  function testPaymentOutcome(type) {
    const checkout = activeCheckout;
    if (!checkout || checkout.status === 'confirmed') return;
    if (checkout.status === 'expired' || Date.now() >= checkout.expiresAt) type = 'expired';
    if (checkout.status === 'failed' && type === 'success') {
      showToast('This checkout failed. Close it and start a new one.');
      return;
    }
    const banner = document.getElementById('payment-feedback-banner');
    banner.classList.remove('hidden', 'bg-tertiary-fixed', 'dark:bg-[#103831]', 'text-primary', 'dark:text-[#93e1cf]', 'bg-error-container', 'text-error', 'bg-surface-container-high', 'dark:bg-[#1f3344]', 'text-on-surface');

    if (type === 'success') {
      if (checkout.appointment && !confirmAppointment(checkout.appointment)) return;
      checkout.status = 'confirmed';
      clearInterval(timerInterval);
      banner.classList.add('bg-tertiary-fixed', 'dark:bg-[#103831]', 'text-primary', 'dark:text-[#93e1cf]');
      banner.innerHTML = '<strong>Payment Confirmed (200 OK):</strong> ' + (checkout.appointment ? checkout.fee : 'PKR 1,200') + ' settled. Record confirmed and verified.';
      setTimeout(() => {
        if (activeCheckout !== checkout) return;
        closePaymentModal();
        if (!checkout.appointment) {
          document.getElementById('act-token-number').innerText = 'Token #A-06';
          document.getElementById('act-token-doc').innerText = 'Dr. Amina Rahman • Room 204';
          document.getElementById('act-patients-ahead').innerText = '5 Patients';
          document.getElementById('act-est-time').innerText = 'Approx 25 mins';
          navigateView('activity');
          switchActivityTab('walkin');
          showToast('Paid Walk-in Token #A-06 Issued!');
        } else {
          navigateView('activity');
          switchActivityTab('appointment');
          showToast('Appointment Confirmed & Logged in My Activity');
        }
      }, 1200);
    } else if (type === 'pending') {
      banner.classList.add('bg-surface-container-high', 'dark:bg-[#1f3344]', 'text-on-surface', 'dark:text-slate-200');
      banner.innerHTML = '<strong>Gateway Pending:</strong> Slot hold kept active. Status marked as "Pending Verification" until clearing callback arrives.';
    } else if (type === 'failure') {
      checkout.status = 'failed';
      clearInterval(timerInterval);
      banner.classList.add('bg-error-container', 'text-error');
      banner.innerHTML = '<strong>Transaction Denied (502 Insufficient Balance):</strong> Mobile wallet declined the charge. Held slot has been released back to public availability.';
    } else if (type === 'wrong_ref') {
      banner.classList.add('bg-error-container', 'text-error');
      banner.innerHTML = '<strong>Reference Mismatch:</strong> Reference not recognized by 1LINK gateway. Held slot awaits valid transaction ID.';
    } else if (type === 'expired') {
      checkout.status = 'expired';
      clearInterval(timerInterval);
      document.getElementById('reservation-timer').innerText = '00:00';
      document.getElementById('pay-modal-hold-timer').innerText = '00:00';
      banner.classList.add('bg-surface-container-high', 'dark:bg-[#1f3344]', 'text-on-surface');
      banner.innerHTML = '<strong>Hold Window Expired:</strong> 5-minute reservation timer elapsed. Slot released back to public pool.';
    } else if (type === 'duplicate') {
      banner.classList.add('bg-surface-container-high', 'dark:bg-[#1f3344]', 'text-on-surface');
      banner.innerHTML = '<strong>Duplicate Transaction Acknowledged:</strong> Transaction previously processed. No duplicate tokens created.';
    }
  }

  function startHoldCountdown() {
    clearInterval(timerInterval);
    const timer = document.getElementById('reservation-timer');
    const modalTimer = document.getElementById('pay-modal-hold-timer');
    function updateTimer() {
      const remaining = Math.max(0, Math.ceil((activeCheckout.expiresAt - Date.now()) / 1000));
      if (remaining === 0) {
        testPaymentOutcome('expired');
        return;
      }
      const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
      const secs = String(remaining % 60).padStart(2, '0');
      timer.innerText = modalTimer.innerText = `${mins}:${secs}`;
    }
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
  }

  // Activity View Controller
  function switchActivityTab(tab) {
    const wBtn = document.getElementById('act-tab-walkin');
    const aBtn = document.getElementById('act-tab-appointment');
    const wContent = document.getElementById('act-content-walkin');
    const aContent = document.getElementById('act-content-appointment');

    if (tab === 'walkin') {
      wBtn.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold bg-surface-container-lowest dark:bg-[#162634] text-primary dark:text-[#93e1cf] shadow-sm";
      aBtn.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold text-on-surface-variant dark:text-slate-400 hover:text-on-surface";
      wContent.classList.remove('hidden');
      aContent.classList.add('hidden');
    } else {
      aBtn.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold bg-surface-container-lowest dark:bg-[#162634] text-primary dark:text-[#93e1cf] shadow-sm";
      wBtn.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold text-on-surface-variant dark:text-slate-400 hover:text-on-surface";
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
      document.getElementById('step-waiting-sub').innerText = 'Next In Line';
      showToast('Live Update: 1 Patient ahead! Please move near Room 210');
    } else if (bilalQueueAhead === 1) {
      bilalQueueAhead = 0;
      document.getElementById('act-patients-ahead').innerText = '0 Ahead (Now Calling!)';
      document.getElementById('act-est-time').innerText = 'Immediate - Enter Room 210';
      document.getElementById('act-progress-bar').style.width = '100%';
      document.getElementById('act-token-status').innerText = 'NOW CALLED';
      document.getElementById('act-token-status').className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white animate-pulse';
      const stepWait = document.getElementById('step-waiting');
      const stepConsult = document.getElementById('step-consult');
      stepWait.classList.remove('border-2', 'border-primary-container');
      stepConsult.classList.remove('opacity-60');
      stepConsult.classList.add('border-2', 'border-primary-container', 'bg-surface-container-high');
      showToast('Ding-Dong! Token #03 Please enter Room 210 (Dr. Hamza Noor)');
    } else {
      bilalQueueAhead = 2;
      document.getElementById('act-patients-ahead').innerText = '2 Patients';
      document.getElementById('act-est-time').innerText = 'Approx 20 mins';
      document.getElementById('act-progress-bar').style.width = '66%';
      document.getElementById('act-token-status').innerText = 'Verified Token';
      document.getElementById('act-token-status').className = 'px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-fixed dark:bg-[#066658] text-primary dark:text-[#a3f1df]';
      showToast('Queue Telemetry Reset: 2 Patients Ahead');
    }
  }

  // Each doctor keeps a separate waiting list and active consultation.
  function initializeAdminDesks() {
    const rows = [...document.getElementById('admin-queue-tbody').rows];
    adminDesks.set('hamza', { room: '210', current: ['#01', 'Kashif Mehmood'], rows });
    adminDesks.set('amina', { room: '204', current: null, rows: [] });
    adminDesks.set('sara', { room: 'Lab 101', current: null, rows: [] });
    renderAdminDesk();
  }

  function renderAdminDesk() {
    const desk = adminDesks.get(document.getElementById('admin-doc-select').value);
    document.getElementById('admin-queue-tbody').replaceChildren(...desk.rows);
    document.getElementById('admin-current-token').innerText = desk.current ? `Token ${desk.current[0]}` : 'No active token';
    document.getElementById('admin-current-name').innerText = desk.current?.[1] ?? '';
    document.getElementById('admin-consult-clock').innerText = desk.current ? 'In progress' : 'None';
    document.getElementById('admin-room').innerText = /^\d/.test(desk.room) ? `Room ${desk.room}` : desk.room;
    document.getElementById('admin-waiting-count-badge').innerText = `${desk.rows.length} In Waiting Hall`;
    const totalWaiting = [...adminDesks.values()].reduce((total, item) => total + item.rows.length, 0);
    document.getElementById('header-live-queue-tag').innerText = `Live Queue: ${totalWaiting} Waiting`;
    document.getElementById('btn-admin-complete').disabled = !desk.current;
    document.getElementById('btn-admin-skip').disabled = !desk.current;
  }

  function adminCallNext() {
    const key = document.getElementById('admin-doc-select').value;
    const desk = adminDesks.get(key);
    if (desk.rows.length === 0) {
      showToast('No patients are waiting at this desk.');
      return;
    }

    const next = desk.rows.shift();
    desk.current = [next.cells[0].textContent.trim(), next.cells[1].textContent.trim()];
    if (key === 'hamza' && ['#02', '#03'].includes(desk.current[0])) advanceBilalQueue();
    renderAdminDesk();
    showToast(`Operator Alert: Broadcasted call for Token ${desk.current[0]}`);
  }

  function finishAdminConsultation(outcome) {
    const desk = adminDesks.get(document.getElementById('admin-doc-select').value);
    if (!desk.current) return;
    const token = desk.current[0];
    desk.current = null;
    if (desk.rows.length > 0) adminCallNext();
    else renderAdminDesk();
    showToast(`Token ${token} ${outcome}.`);
  }

  function adminComplete() {
    finishAdminConsultation('consultation complete and prescription archived');
  }

  function adminSkip() {
    finishAdminConsultation('marked Absent/No-Show');
  }

  function switchAdminDoctorQueue() {
    const select = document.getElementById('admin-doc-select');
    renderAdminDesk();
    showToast(`Switched Live Console to ${select.options[select.selectedIndex].text}`);
  }

  function adminVerifyPayment(id) {
    const card = document.getElementById(`req-card-${id.toLowerCase().replace('req-', '')}`);
    if (card) {
      card.remove();
      showToast(`Payment ${id} Force-Verified by Station Desk.`);
      const remaining = document.getElementById('pending-pay-list').children.length;
      document.getElementById('pending-pay-badge').innerText = `${remaining} Pending`;
    }
  }

  function adminRejectPayment(id) {
    const card = document.getElementById(`req-card-${id.toLowerCase().replace('req-', '')}`);
    if (card) {
      card.remove();
      showToast(`Payment ${id} Voided and slot cancelled.`);
      const remaining = document.getElementById('pending-pay-list').children.length;
      document.getElementById('pending-pay-badge').innerText = `${remaining} Pending`;
    }
  }

  // Hospital Setup Roster & Controls
  function setHoldWindow(mins) {
    document.getElementById('setup-hold-display').innerText = `${mins}:00 Minutes`;
    showToast(`Reservation Hold Window policy set to ${mins} minutes`);
  }

  function toggleSetupQueue(btn, docName) {
    if (btn.innerText.includes('OPEN')) {
      btn.innerHTML = '<span class="w-2 h-2 rounded-full bg-outline"></span> CLOSED';
      btn.className = 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-surface-container-high dark:bg-[#1f3344] text-on-surface-variant dark:text-slate-400 flex items-center gap-1.5';
      showToast(`Walk-in queue for ${docName} is now CLOSED`);
    } else {
      btn.innerHTML = '<span class="w-2 h-2 rounded-full bg-primary-container dark:bg-emerald-400"></span> OPEN';
      btn.className = 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-tertiary-fixed dark:bg-[#103831] text-primary dark:text-[#93e1cf] flex items-center gap-1.5';
      showToast(`Walk-in queue for ${docName} is now OPEN`);
    }
  }

  function openAddDoctorForm() {
    document.getElementById('setup-doctor-form').classList.remove('hidden');
    document.getElementById('form-doctor-title').innerText = 'Add Specialist to Clinical Roster';
  }

  function cancelDoctorForm() {
    document.getElementById('setup-doctor-form').classList.add('hidden');
  }

  function saveDoctorForm() {
    const name = document.getElementById('edit-doc-name').value;
    const dept = document.getElementById('edit-doc-dept').value;
    const fee = document.getElementById('edit-doc-fee').value;
    const room = document.getElementById('edit-doc-room').value;

    const tbody = document.getElementById('setup-roster-tbody');
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
      <td class="py-3 px-4 font-bold">${name}</td>
      <td class="py-3 px-4">${dept}</td>
      <td class="py-3 px-4 font-mono font-semibold">${fee}</td>
      <td class="py-3 px-4">${room}</td>
      <td class="py-3 px-4">
        <button onclick="toggleSetupQueue(this, '${name}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-tertiary-fixed dark:bg-[#103831] text-primary dark:text-[#93e1cf] flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-primary-container dark:bg-emerald-400"></span> OPEN
        </button>
      </td>
      <td class="py-3 px-4">
        <button onclick="editDoctorRow('${name}', '${dept}', '${fee}', '${room}')" class="text-primary dark:text-[#93e1cf] font-bold hover:underline">Edit</button>
      </td>
    `;
    tbody.appendChild(newRow);
    document.getElementById('setup-doctor-form').classList.add('hidden');
    showToast(`Specialist ${name} successfully added to hospital roster.`);
  }

  function editDoctorRow(name, dept, fee, room) {
    document.getElementById('setup-doctor-form').classList.remove('hidden');
    document.getElementById('form-doctor-title').innerText = `Edit Specialist: ${name}`;
    document.getElementById('edit-doc-name').value = name;
    document.getElementById('edit-doc-dept').value = dept;
    document.getElementById('edit-doc-fee').value = fee;
    document.getElementById('edit-doc-room').value = room;
  }

  // Help & Notification Overlays
  function openHelpModal() {
    document.getElementById('help-modal').classList.remove('hidden');
    document.getElementById('help-modal').classList.add('flex');
  }

  function closeHelpModal() {
    document.getElementById('help-modal').classList.remove('flex');
    document.getElementById('help-modal').classList.add('hidden');
  }

  function toggleFaq(num) {
    const ans = document.getElementById(`faq-ans-${num}`);
    const icon = document.getElementById(`faq-icon-${num}`);
    if (ans.classList.contains('hidden')) {
      ans.classList.remove('hidden');
      icon.innerText = 'expand_less';
    } else {
      ans.classList.add('hidden');
      icon.innerText = 'expand_more';
    }
  }

  function toggleNotificationPanel() {
    const dropdown = document.getElementById('notif-dropdown');
    dropdown.classList.toggle('hidden');
  }

  function clearAllNotifications() {
    document.getElementById('notif-list').innerHTML = '';
    document.getElementById('notif-empty').classList.remove('hidden');
    document.getElementById('notif-badge').classList.add('hidden');
    document.getElementById('notif-count-tag').innerText = '0 new';
    showToast('All notifications cleared');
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

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    seededAppointment = { name: 'Dr. Amina Rahman', dateKey: bookingDateKey('Tomorrow'), slot: '10:00 AM' };
    try {
      const saved = JSON.parse(localStorage.getItem(bookingStorageKey) ?? '[]');
      if (Array.isArray(saved)) {
        confirmedAppointments = saved.filter(record => record &&
          ['name', 'dateKey', 'slot', 'date', 'fee'].every(field => typeof record[field] === 'string'));
      }
    } catch {
      // Start with the seeded demo data if browser storage is unavailable.
    }
    confirmedAppointments.forEach(record => addConfirmedAppointment(record.name, record.date, record.slot, record.fee));
    if (!document.getElementById('admin-room')) {
      const clock = document.getElementById('admin-consult-clock');
      const room = document.createElement('span');
      room.id = 'admin-room';
      clock.nextSibling.textContent = ' • ';
      clock.parentNode.append(room);
    }
    document.querySelectorAll('[data-i18n="nav_1"], [data-i18n="tab_1"]').forEach(label => {
      label.textContent = '1. Demo Login';
    });
    initializeAdminDesks();
    navigateView('login');
  });
