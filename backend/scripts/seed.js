import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱  Seeding HMS database...\n');

  const deptData = [
    { name: 'Cardiology',       code: 'CARD', description: 'Heart and cardiovascular diseases' },
    { name: 'Gynecology',       code: 'GYN',  description: "Women's reproductive health" },
    { name: 'Pediatrics',       code: 'PED',  description: 'Children health (0-18 years)' },
    { name: 'General Medicine', code: 'GEN',  description: 'General outpatient consultations' },
    { name: 'Orthopedics',      code: 'ORTH', description: 'Bones, joints and muscles' },
    { name: 'Emergency',        code: 'EMER', description: '24/7 emergency and trauma' },
  ];

  const departments = [];
  for (const d of deptData) {
    const dept = await prisma.department.upsert({ where: { code: d.code }, update: {}, create: d });
    departments.push(dept);
  }
  console.log(`✅  ${departments.length} departments`);

  const adminHash = await bcrypt.hash('Admin@123', 12);
  await prisma.user.upsert({ where: { email: 'admin@hms.com' }, update: {}, create: { email: 'admin@hms.com', passwordHash: adminHash, role: 'ADMIN' } });
  console.log('✅  Admin: admin@hms.com / Admin@123');

  const doctorSeeds = [
    { email: 'dr.sharma@hms.com',  name: 'Dr. Priya Sharma',   spec: 'Cardiologist',        deptCode: 'CARD', fee: 800 },
    { email: 'dr.reddy@hms.com',   name: 'Dr. Venkat Reddy',   spec: 'Gynecologist',        deptCode: 'GYN',  fee: 700 },
    { email: 'dr.mehta@hms.com',   name: 'Dr. Arjun Mehta',    spec: 'Pediatrician',        deptCode: 'PED',  fee: 600 },
    { email: 'dr.kumar@hms.com',   name: 'Dr. Sunita Kumar',   spec: 'General Physician',   deptCode: 'GEN',  fee: 500 },
    { email: 'dr.iyer@hms.com',    name: 'Dr. Rajan Iyer',     spec: 'Orthopedic Surgeon',  deptCode: 'ORTH', fee: 900 },
    { email: 'dr.krishna@hms.com', name: 'Dr. Deepa Krishna',  spec: 'Emergency Medicine',  deptCode: 'EMER', fee: 1000 },
  ];

  const doctors = [];
  for (const [i, d] of doctorSeeds.entries()) {
    const hash = await bcrypt.hash('Doctor@123', 12);
    const dept = departments.find(dep => dep.code === d.deptCode);
    const user = await prisma.user.upsert({ where: { email: d.email }, update: {}, create: { email: d.email, passwordHash: hash, role: 'DOCTOR' } });
    const doc = await prisma.doctor.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id, departmentId: dept.id, name: d.name, specialization: d.spec, licenseNo: `MCI-2024-${String(1000+i).padStart(4,'0')}`, consultationFee: d.fee } });
    doctors.push(doc);
  }
  console.log(`✅  ${doctors.length} doctors (Doctor@123)`);

  const staffSeeds = [
    { email: 'reception@hms.com', name: 'Ananya Rao',  role: 'RECEPTIONIST', designation: 'Senior Receptionist', emp: 'EMP-001' },
    { email: 'nurse1@hms.com',    name: 'Kavya Nair',  role: 'NURSE',        designation: 'Staff Nurse',         emp: 'EMP-002' },
    { email: 'nurse2@hms.com',    name: 'Suresh Babu', role: 'NURSE',        designation: 'ICU Nurse',           emp: 'EMP-003' },
  ];
  for (const s of staffSeeds) {
    const hash = await bcrypt.hash('Staff@123', 12);
    const user = await prisma.user.upsert({ where: { email: s.email }, update: {}, create: { email: s.email, passwordHash: hash, role: s.role } });
    await prisma.staff.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id, name: s.name, designation: s.designation, phone: '+91-9876500001', employeeId: s.emp, joiningDate: new Date('2022-01-01') } });
  }
  console.log('✅  3 staff members (Staff@123)');

  const wardSeeds = [
    { name: 'General Ward A', type: 'GENERAL',  deptCode: 'GEN',  beds: 10, floor: 1 },
    { name: 'ICU',            type: 'ICU',       deptCode: 'EMER', beds: 6,  floor: 2 },
    { name: 'Maternity Ward', type: 'MATERNITY', deptCode: 'GYN',  beds: 8,  floor: 3 },
    { name: 'Pediatric Ward', type: 'PEDIATRIC', deptCode: 'PED',  beds: 8,  floor: 3 },
    { name: 'Surgical Ward',  type: 'SURGICAL',  deptCode: 'ORTH', beds: 12, floor: 4 },
    { name: 'Cardiac Ward',   type: 'GENERAL',   deptCode: 'CARD', beds: 8,  floor: 2 },
  ];

  let totalBeds = 0;
  for (const w of wardSeeds) {
    const dept = departments.find(d => d.code === w.deptCode);
    const ward = await prisma.ward.create({ data: { name: w.name, wardType: w.type, departmentId: dept.id, totalBeds: w.beds, floorNo: w.floor } });
    for (let b = 1; b <= w.beds; b++) {
      const bedType = w.type === 'ICU' ? 'ICU' : b <= 2 ? 'PRIVATE' : b <= 4 ? 'SEMI_PRIVATE' : 'GENERAL';
      const rate = bedType === 'ICU' ? 5000 : bedType === 'PRIVATE' ? 3000 : bedType === 'SEMI_PRIVATE' ? 2000 : 1000;
      await prisma.bed.create({ data: { wardId: ward.id, bedNumber: `${w.name[0]}${b}`, bedType, dailyRate: rate } });
    }
    totalBeds += w.beds;
  }
  console.log(`✅  6 wards, ${totalBeds} beds`);

  const patientSeeds = [
    { email: 'patient1@hms.com', name: 'Rajesh Kumar',   dob: '1985-03-15', gender: 'MALE',   phone: '+91-9876543001', blood: 'O+',  cat: 'ADULT',    uid: 'HMS-2024-00001' },
    { email: 'patient2@hms.com', name: 'Lakshmi Devi',   dob: '1992-07-22', gender: 'FEMALE', phone: '+91-9876543002', blood: 'A+',  cat: 'ADULT',    uid: 'HMS-2024-00002' },
    { email: 'patient3@hms.com', name: 'Aditya Singh',   dob: '2015-11-10', gender: 'MALE',   phone: '+91-9876543003', blood: 'B+',  cat: 'PEDIATRIC',uid: 'HMS-2024-00003' },
    { email: 'patient4@hms.com', name: 'Meera Patel',    dob: '1998-02-28', gender: 'FEMALE', phone: '+91-9876543004', blood: 'AB+', cat: 'PREGNANT', uid: 'HMS-2024-00004' },
    { email: 'patient5@hms.com', name: 'Subramaniam K.', dob: '1948-09-05', gender: 'MALE',   phone: '+91-9876543005', blood: 'O-',  cat: 'GERIATRIC',uid: 'HMS-2024-00005' },
  ];

  const patients = [];
  for (const p of patientSeeds) {
    const hash = await bcrypt.hash('Patient@123', 12);
    const user = await prisma.user.upsert({ where: { email: p.email }, update: {}, create: { email: p.email, passwordHash: hash, role: 'PATIENT' } });
    const pat = await prisma.patient.upsert({ where: { patientUid: p.uid }, update: {}, create: { userId: user.id, patientUid: p.uid, name: p.name, dob: new Date(p.dob), gender: p.gender, phone: p.phone, bloodGroup: p.blood, category: p.cat } });
    patients.push(pat);
  }
  console.log(`✅  ${patients.length} patients (Patient@123)`);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  for (let i = 0; i < 5; i++) {
    const t = new Date(tomorrow); t.setMinutes(i * 30);
    await prisma.appointment.create({ data: { patientId: patients[i].id, doctorId: doctors[i].id, scheduledAt: t, type: 'OPD', status: 'CONFIRMED', queueNo: i + 1, reason: ['Chest pain','Routine checkup','Fever','Prenatal visit','Knee pain'][i] } });
  }
  console.log('✅  5 appointments for tomorrow');

  const pastAppt = await prisma.appointment.create({ data: { patientId: patients[0].id, doctorId: doctors[0].id, scheduledAt: new Date(Date.now() - 7*24*60*60*1000), type: 'OPD', status: 'COMPLETED', queueNo: 1, reason: 'Chest pain follow-up' } });
  await prisma.ehrRecord.create({ data: { patientId: patients[0].id, doctorId: doctors[0].id, appointmentId: pastAppt.id, diagnosis: 'Mild angina pectoris - stable. No ST changes.', clinicalNotes: 'Patient reports intermittent chest tightness on exertion. ECG within normal limits.', vitals: { bp: '138/88', pulse: 78, temp: 98.4, spo2: 97, weight: 74 }, followUpDate: new Date(Date.now() + 14*24*60*60*1000), prescriptions: { create: [{ medicine: 'Aspirin', dosage: '75mg', frequency: 'Once daily', duration: '30 days', instructions: 'After meals' }, { medicine: 'Atorvastatin', dosage: '20mg', frequency: 'Once at night', duration: '30 days' }] } } });
  console.log('✅  Sample EHR + prescriptions');

  await prisma.invoice.create({ data: { patientId: patients[0].id, invoiceNo: 'INV-2024-00001', totalAmount: 1300, discount: 0, status: 'ISSUED', items: { create: [{ description: 'Consultation - Dr. Priya Sharma (OPD)', itemType: 'CONSULTATION', quantity: 1, unitPrice: 800, total: 800 }, { description: 'ECG Test', itemType: 'LAB', quantity: 1, unitPrice: 300, total: 300 }, { description: 'Lipid Profile', itemType: 'LAB', quantity: 1, unitPrice: 200, total: 200 }] } } });
  console.log('✅  Sample invoice');

  console.log('\n🎉  Seed complete!\n');
  console.log('Login credentials:');
  console.log('  Admin:        admin@hms.com       | Admin@123');
  console.log('  Doctor:       dr.sharma@hms.com   | Doctor@123');
  console.log('  Receptionist: reception@hms.com   | Staff@123');
  console.log('  Patient:      patient1@hms.com    | Patient@123\n');
}

main().catch(console.error).finally(() => prisma.$disconnect());
