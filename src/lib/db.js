import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'db.json');

const initDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ patients: [], appointments: [] }, null, 2));
  }
};

const readDB = () => {
  initDB();
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

export const getPatients = () => readDB().patients;
export const addPatient = (patient) => {
  const db = readDB();
  db.patients.push(patient);
  writeDB(db);
  return patient;
};
export const updatePatient = (id, updates) => {
  const db = readDB();
  const idx = db.patients.findIndex(p => p.id === id);
  if (idx === -1) return null;
  db.patients[idx] = { ...db.patients[idx], ...updates };
  writeDB(db);
  return db.patients[idx];
};
export const deletePatient = (id) => {
  const db = readDB();
  db.patients = db.patients.filter(p => p.id !== id);
  writeDB(db);
};

export const getAppointments = () => readDB().appointments;
export const addAppointment = (appt) => {
  const db = readDB();
  db.appointments.push(appt);
  writeDB(db);
  return appt;
};
export const updateAppointment = (id, updates) => {
  const db = readDB();
  const idx = db.appointments.findIndex(a => a.id === id);
  if (idx === -1) return null;
  db.appointments[idx] = { ...db.appointments[idx], ...updates };
  writeDB(db);
  return db.appointments[idx];
};
export const deleteAppointment = (id) => {
  const db = readDB();
  db.appointments = db.appointments.filter(a => a.id !== id);
  writeDB(db);
};
