const identities = [
  {id:'patient1',name:'Aaliyah Khan',role:'Patient'},
  {id:'patient2',name:'Bilal Ahmed',role:'Patient'},
  {id:'admin1',name:'Clinic Administrator',role:'Administrator'}
];

export { identities };
export function signIn(id) {
  if ([...identities,...patientProfiles()].some(identity => identity.id === id)) sessionStorage.setItem('ql-session', id);
  return currentUser();
}
export function currentUser() {
  return [...identities,...patientProfiles()].find(identity => identity.id === sessionStorage.getItem('ql-session'));
}
export function signOut() {
  sessionStorage.removeItem('ql-session');
}

export function patientProfiles() {
  return JSON.parse(localStorage.getItem('ql-patient-profiles') || '[]');
}

export function createPatient(name) {
  const displayName = name.trim().replace(/\s+/g, ' ');
  if (displayName.length < 2 || displayName.length > 60) return null;
  const profiles = patientProfiles();
  const patient = { id: crypto.randomUUID(), name: displayName, role: 'Patient' };
  localStorage.setItem('ql-patient-profiles', JSON.stringify([...profiles, patient]));
  signIn(patient.id);
  return patient;
}
