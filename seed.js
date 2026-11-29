export function hospitalDate(time = Date.now()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(time);
  const get = key => parts.find(part => part.type === key).value;
  return [get('year'), get('month'), get('day')].join('-');
}

export function seed(now = Date.now()) {
  const today = hospitalDate(now);
  const tomorrow = hospitalDate(now + 86400000);
  const doctors = [
    {id:'d1', departmentId:'general', name:'Dr Amina Rahman', specialty:'General Medicine', feePKR:1200, averageMinutes:10},
    {id:'d2', departmentId:'peds', name:'Dr Hamza Noor', specialty:'Pediatrics', feePKR:0, averageMinutes:15},
    {id:'d3', departmentId:'cardio', name:'Dr Sara Aziz', specialty:'Cardiology', feePKR:1800, averageMinutes:20}
  ];
  return {
    department: [
      {id:'general', name:'General Medicine', description:'Routine consultations and general concerns'},
      {id:'peds', name:'Pediatrics', description:'Children’s consultations'},
      {id:'cardio', name:'Cardiology', description:'Heart and circulation consultations'}
    ],
    patientNames:{patient1:'Aaliyah Khan',patient2:'Bilal Ahmed',walkin1:'Saad Iqbal'},
    doctors,
    slots: doctors.flatMap(doctor => [tomorrow,hospitalDate(now + 172800000)].flatMap((date,index) =>
      ['10:00','10:30','11:00'].map(time => ({
        id: doctor.id + (index ? '_' + date : '') + '_' + time, doctorId: doctor.id,
        startsAt: Date.parse(date + 'T' + time + ':00+05:00')
      })))),
    queues: doctors.map((doctor,i) => ({
      id:doctor.id + '_' + today, doctorId:doctor.id, date:today, isOpen:i !== 2, nextNumber:i === 0 ? 3 : 1
    })),
    appointments:[{id:'seed-booking',patientId:'patient2',slotId:'d1_10:00',feePKR:1200,state:'Confirmed',expiresAt:null}],
    entries:[1,2].map(i => ({id:'seed-entry-' + i,patientId:i === 1 ? 'walkin1' : 'patient2',queueId:'d1_' + today,feePKR:1200,state:'Waiting',createdAt:now-i})),
    tokens:[1,2].map(i => ({id:'d1_' + today + '-' + i,entryId:'seed-entry-' + i,number:i,issuedAt:now-i})),
    payments: [1,2].map(i => ({reference:'DEMO-WALK-' + i, appointmentId:null, entryId:'seed-entry-' + i, status:'Successful', amountPKR:1200})).concat({
      reference:'DEMO-SEED-BOOKING', appointmentId:'seed-booking', entryId:null,
      status:'Successful', amountPKR:1200
    }),
    audit: [],
    settings:{reservationMinutes:5}
  };
}
