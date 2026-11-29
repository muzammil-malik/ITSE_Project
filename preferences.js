const key = 'queueless-preferences-v1';
let preferences;
try { preferences = JSON.parse(localStorage.getItem(key)) || {}; }
catch { preferences = {}; }

export const language = () => preferences.language === 'ur' ? 'ur' : 'en';
export const theme = () => preferences.theme === 'dark' ? 'dark' : 'light';

export function togglePreference(kind) {
  if (kind === 'language') preferences.language = language() === 'en' ? 'ur' : 'en';
  if (kind === 'theme') preferences.theme = theme() === 'light' ? 'dark' : 'light';
  localStorage.setItem(key, JSON.stringify(preferences));
}

const words = Object.fromEntries(`
Welcome to QueueLess Pakistan|کیو لیس پاکستان میں خوش آمدید
Hospital System|ہسپتال کا نظام
Demo Login|ڈیمو لاگ اِن
Course demo|کورس ڈیمو
Fictional demo data|فرضی نمونہ ڈیٹا
Pakistan time|پاکستانی وقت
Simulated payments|فرضی ادائیگیاں
Select your demo profile|نمونہ پروفائل منتخب کریں
New Patient|نیا مریض
Active In-Queue|قطار میں شامل
Clinic Administrator|کلینک منتظم
Book a future appointment with Dr Amina Rahman.|ڈاکٹر آمنہ رحمان سے آئندہ اپائنٹمنٹ لیں۔
Track your existing walk-in token and estimated wait.|اپنا ٹوکن اور انتظار کا اندازہ دیکھیں۔
Call tokens and manage clinic schedules, fees and queues.|ٹوکن بلائیں اور اوقات، فیس اور قطار کا انتظام کریں۔
QueueLess Hospital|کیو لیس ہسپتال
Welcome to QueueLess|کیو لیس میں خوش آمدید
Choose a fictional identity to explore the course demo.|ڈیمو کے لیے ایک فرضی صارف منتخب کریں۔
Patient|مریض
Administrator|منتظم
Sign in as|لاگ اِن کریں بطور
Reset sample data|نمونہ ڈیٹا بحال کریں
Dashboard|ڈیش بورڈ
Find care|ڈاکٹر تلاش کریں
Hello,|سلام،
Find a doctor, book ahead or join today’s queue.|ڈاکٹر تلاش کریں، اپائنٹمنٹ لیں یا آج کی قطار میں شامل ہوں۔
Department|شعبہ
Specialty|تخصص
All departments|تمام شعبے
All specialties|تمام تخصص
General Medicine|عمومی طب
Pediatrics|امراض اطفال
Cardiology|امراض قلب
Community Clinic|کمیونٹی کلینک
Routine consultations and general concerns|معمول کا معائنہ اور عمومی مسائل
Heart and circulation consultations|دل اور دوران خون کا معائنہ
Children’s consultations|بچوں کا معائنہ
View appointment slots|اپائنٹمنٹ کے اوقات دیکھیں
View today’s walk-in queues|آج کی قطاریں دیکھیں
Today’s queue|آج کی قطار
future slots|دستیاب اوقات
Walk-in|بغیر اپائنٹمنٹ
My activity|میری سرگرمی
Sign out|لاگ آؤٹ
Book appointment|اپائنٹمنٹ لیں
Choose a doctor on the dashboard.|ڈیش بورڈ سے ڈاکٹر منتخب کریں۔
Future slots|آئندہ کے اوقات
All times are in Pakistan time. Choose a slot, then reserve it.|تمام اوقات پاکستان کے ہیں۔ وقت منتخب کر کے بک کریں۔
No future slots are configured.|کوئی آئندہ وقت دستیاب نہیں۔
Consultation date|معائنے کی تاریخ
Appointment summary|اپائنٹمنٹ کی تفصیل
Choose an available slot.|دستیاب وقت منتخب کریں۔
Reserve selected slot|منتخب وقت بک کریں
Taken|بک شدہ
Join a walk-in queue|بغیر اپائنٹمنٹ قطار میں شامل ہوں
Choose a doctor’s queue for today in Pakistan time.|آج کی تاریخ کے لیے ڈاکٹر کی قطار منتخب کریں۔
Join queue|قطار میں شامل ہوں
Queue closed|قطار بند ہے
No doctors listed for this department.|اس انتخاب میں کوئی ڈاکٹر نہیں۔
There are no queues configured for today.|آج کوئی قطار دستیاب نہیں۔
Open|کھلی
Closed|بند
Free|مفت
Free service|مفت خدمت
Payment|ادائیگی
Reference|حوالہ نمبر
Simulated payment|فرضی ادائیگی
Demo outcomes use fictional transaction references.|ڈیمو میں فرضی حوالہ نمبر استعمال ہوتے ہیں۔
Simulate pending|زیر التوا نتیجہ
Simulate failure|ناکام نتیجہ
Simulate success|کامیاب نتیجہ
Simulate wrong reference|غلط حوالہ آزمائیں
Track your appointments, payments and walk-in tokens.|اپنی اپائنٹمنٹس، ادائیگی اور ٹوکن دیکھیں۔
Appointments|اپائنٹمنٹس
Walk-in tokens|قطار کے ٹوکن
Slot held until|وقت محفوظ ہے تا
No appointments yet.|ابھی کوئی اپائنٹمنٹ نہیں۔
No walk-in entries yet.|ابھی قطار کی کوئی انٹری نہیں۔
No token issued.|ٹوکن جاری نہیں ہوا۔
Track token|ٹوکن دیکھیں
Follow the status of your walk-in entry.|اپنی قطار کی صورت حال دیکھیں۔
Back to My activity|میری سرگرمی پر واپس
Token|ٹوکن
patients ahead|مریض آگے
Approximately|تقریباً
min|منٹ
Queue management|قطار کا انتظام
Call, complete or skip tokens for today’s walk-in queues.|آج کی قطار کے ٹوکن بلائیں، مکمل کریں یا چھوڑیں۔
Call next|اگلا ٹوکن بلائیں
Complete called token|ٹوکن مکمل کریں
Skip called token|ٹوکن چھوڑ دیں
Waiting list|انتظار کی فہرست
Current token|موجودہ ٹوکن
Recent outcomes|حالیہ نتائج
Payment and inactive entries|ادائیگی اور غیر فعال انٹریز
Entry without token|ٹوکن کے بغیر انٹری
No tokens issued yet.|ابھی کوئی ٹوکن جاری نہیں ہوا۔
No tokens are waiting.|کوئی ٹوکن انتظار میں نہیں۔
No queues configured for today. Open Hospital setup to configure a queue.|آج کی قطار ہسپتال کی ترتیبات میں بنائیں۔
Hospital setup|ہسپتال کی ترتیبات
Maintain service information, schedules and availability.|خدمات، اوقات اور دستیابی میں تبدیلی کریں۔
Edit existing record|موجودہ ریکارڈ بدلیں
Add new|نیا ریکارڈ
Name|نام
Doctor|ڈاکٹر
Description|تفصیل
Consultation information|معائنے کی معلومات
Fee in PKR|روپے میں فیس
Average consultation minutes|معائنے کا اوسط دورانیہ
Schedule slot|وقت مقرر کریں
Start in Pakistan time|آغاز پاکستانی وقت کے مطابق
Queue availability|قطار کی دستیابی
Status for today|آج کی حالت
Reservation window|بکنگ محفوظ رکھنے کا وقت
Minutes|منٹ
Save department|شعبہ محفوظ کریں
Save doctor|ڈاکٹر محفوظ کریں
Save schedule slot|وقت محفوظ کریں
Save queue availability|قطار محفوظ کریں
Save reservation window|بکنگ کا دورانیہ محفوظ کریں
Pending|زیر التوا
Confirmed|تصدیق شدہ
Expired|مدت ختم
Failed|ناکام
Successful|کامیاب
Waiting|انتظار
waiting|انتظار میں
Called|بلایا گیا
Completed|مکمل
Skipped|چھوڑ دیا گیا
Rejected|مسترد
Dark|تاریک
Light|روشن
Notifications|اطلاعات
No new notifications.|کوئی نئی اطلاع نہیں۔
Live Queue|موجودہ قطار
Consultation Rooms|معائنے کے کمرے
No token called|کوئی ٹوکن نہیں بلایا گیا
View queue|قطار دیکھیں
Triage Intake|آج کی انٹریز
Patient Registry|مریضوں کی فہرست
Queue Analytics|قطار کے اعداد و شمار
Sign up|پروفائل بنائیں
Create demo patient profile|نمونہ مریض پروفائل بنائیں
Use a fictional name for this local demo.|اس مقامی ڈیمو کے لیے فرضی نام استعمال کریں۔
Display name|ظاہری نام
Create profile|پروفائل بنائیں
Saved patient profiles|محفوظ مریض پروفائل
Back to Login|لاگ اِن پر واپس
Help|مدد
Menu|مینو
Close|بند کریں
Skip to content|مواد پر جائیں
SE1001 course demo|کورس کا ڈیمو
Fictional data and simulated payments|فرضی ڈیٹا اور ادائیگیاں
How do I book an appointment?|اپائنٹمنٹ کیسے لوں؟
Choose a doctor, select a future slot, and confirm. Paid services use the payment simulator.|ڈاکٹر اور وقت منتخب کریں۔ ادا شدہ خدمات کے لیے فرضی ادائیگی مکمل کریں۔
How do I track a walk-in token?|قطار کا ٹوکن کیسے دیکھوں؟
Open My activity and select Track token on a confirmed entry.|میری سرگرمی سے تصدیق شدہ انٹری کا ٹوکن کھولیں۔
What does payment pending mean?|زیر التوا ادائیگی کیا ہے؟
The booking or entry is awaiting confirmation. Unpaid appointment holds expire.|بکنگ یا انٹری تصدیق کی منتظر ہے۔ غیر ادا شدہ بکنگ کی مدت ختم ہو جاتی ہے۔
Slot held. Payment is pending.|وقت محفوظ ہے۔ ادائیگی زیر التوا ہے۔
Free appointment confirmed.|مفت اپائنٹمنٹ کی تصدیق ہو گئی۔
This slot is unavailable. Choose another time.|یہ وقت دستیاب نہیں۔ دوسرا وقت منتخب کریں۔
This walk-in queue is closed or unavailable.|یہ قطار بند ہے یا دستیاب نہیں۔
Entry pending. Your token will be issued after payment.|انٹری زیر التوا ہے۔ ٹوکن ادائیگی کے بعد ملے گا۔
You joined the queue.|آپ قطار میں شامل ہو گئے۔
Payment reference mismatch. No confirmation made.|ادائیگی کا حوالہ درست نہیں۔ تصدیق نہیں ہوئی۔
Payment result was already recorded.|ادائیگی کا نتیجہ پہلے سے محفوظ ہے۔
This reservation or entry is no longer active for payment.|اس بکنگ یا انٹری پر مزید ادائیگی نہیں ہو سکتی۔
Payment is still pending.|ادائیگی ابھی زیر التوا ہے۔
Unknown payment result.|ادائیگی کا نتیجہ نامعلوم ہے۔
Appointment confirmed.|اپائنٹمنٹ کی تصدیق ہو گئی۔
Payment failed. The slot was released.|ادائیگی ناکام رہی۔ وقت دستیاب کر دیا گیا۔
Payment failed. No token was issued.|ادائیگی ناکام رہی۔ ٹوکن جاری نہیں ہوا۔
Payment recorded. The queue is unavailable and no token was issued.|ادائیگی محفوظ ہو گئی۔ قطار دستیاب نہیں، ٹوکن جاری نہیں ہوا۔
Payment recorded and token issued.|ادائیگی محفوظ ہوئی اور ٹوکن جاری ہو گیا۔
Finish the called token first.|پہلے موجودہ ٹوکن مکمل کریں۔
Select a valid action for the called token.|بلائے گئے ٹوکن کے لیے درست عمل منتخب کریں۔
Queue updated.|قطار اپ ڈیٹ ہو گئی۔
Changes saved.|تبدیلیاں محفوظ ہو گئیں۔
Sample data restored.|نمونہ ڈیٹا بحال ہو گیا۔
Restore the original fictional sample data and remove demo changes?|نمونہ ڈیٹا بحال کر کے ڈیمو کی تبدیلیاں مٹا دیں؟
Sign in as a patient.|مریض کے طور پر لاگ اِن کریں۔
Administrator access required.|منتظم کی رسائی درکار ہے۔
Enter a department name.|شعبے کا نام درج کریں۔
Check the doctor, department, fee and duration.|ڈاکٹر، شعبہ، فیس اور دورانیہ چیک کریں۔
Choose a doctor and a future Pakistan time.|ڈاکٹر اور پاکستان کے مطابق آئندہ وقت منتخب کریں۔
This slot has an active reservation.|یہ وقت پہلے سے بک ہے۔
That schedule slot already exists.|یہ وقت پہلے سے موجود ہے۔
Choose a doctor.|ڈاکٹر منتخب کریں۔
Use a positive whole number of minutes.|منٹ مثبت مکمل عدد میں درج کریں۔
Unknown setting.|نامعلوم ترتیب۔
No eligible payments to simulate.|کوئی ادائیگی دستیاب نہیں۔
`.trim().split('\n').map(row => row.split('|')));

const escaped = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const terms = Object.keys(words).sort((a,b) => b.length - a.length);
const matcher = new RegExp('(?<![A-Za-z])(?:' + terms.map(escaped).join('|') + ')(?![A-Za-z])','g');
export function translate(text) {
  return language() === 'ur' ? text.replace(matcher, term => words[term]) : text;
}

export function translateContent(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    node.nodeValue = translate(node.nodeValue);
  }
}
