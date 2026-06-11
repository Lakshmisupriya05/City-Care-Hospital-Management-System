export type Role = 'ADMIN'|'DOCTOR'|'NURSE'|'RECEPTIONIST'|'PATIENT';
export type Gender = 'MALE'|'FEMALE'|'OTHER';
export type AppointmentStatus = 'PENDING'|'CONFIRMED'|'IN_PROGRESS'|'COMPLETED'|'CANCELLED'|'NO_SHOW';
export type BedStatus = 'AVAILABLE'|'RESERVED'|'OCCUPIED'|'MAINTENANCE';
export type InvoiceStatus = 'DRAFT'|'ISSUED'|'PARTIALLY_PAID'|'PAID'|'CANCELLED'|'OVERDUE';
export type LabTestStatus = 'ORDERED'|'SAMPLE_COLLECTED'|'PROCESSING'|'COMPLETED'|'CANCELLED';

export interface User { id:string; email:string; role:Role; mfaEnabled:boolean; patient?:PatientProfile; doctor?:DoctorProfile; staff?:StaffProfile; }
export interface PatientProfile { id:string; patientUid:string; name:string; phone:string; }
export interface DoctorProfile { id:string; name:string; specialization:string; departmentId:string; }
export interface StaffProfile { id:string; name:string; designation:string; }
export interface Patient { id:string; patientUid:string; name:string; dob:string; gender:Gender; phone:string; bloodGroup?:string; category:string; createdAt:string; }
export interface Doctor { id:string; name:string; specialization:string; consultationFee:number; isAvailable:boolean; department?:{name:string}; }
export interface Appointment { id:string; patientId:string; doctorId:string; scheduledAt:string; status:AppointmentStatus; type:string; queueNo?:number; reason?:string; patient?:{name:string;patientUid:string;phone:string}; doctor?:{name:string;specialization:string}; }
export interface EhrRecord { id:string; patientId:string; doctorId:string; diagnosis:string; clinicalNotes?:string; vitals?:Record<string,string|number>; followUpDate?:string; createdAt:string; prescriptions?:Prescription[]; labTests?:LabTest[]; doctor?:{name:string;specialization:string}; patient?:{name:string;patientUid:string}; }
export interface Prescription { id:string; medicine:string; dosage:string; frequency:string; duration:string; instructions?:string; }
export interface LabTest { id:string; testName:string; status:LabTestStatus; reportUrl?:string; orderedAt:string; resultedAt?:string; patient?:{name:string;patientUid:string}; }
export interface Ward { id:string; name:string; wardType:string; totalBeds:number; floorNo?:number; availableBeds:number; occupiedBeds:number; department?:{name:string}; beds?:Bed[]; }
export interface Bed { id:string; bedNumber:string; status:BedStatus; bedType:string; dailyRate:number; }
export interface Invoice { id:string; invoiceNo:string; totalAmount:number; discount:number; status:InvoiceStatus; createdAt:string; patient?:{name:string;patientUid:string;phone:string}; items?:InvoiceItem[]; payments?:Payment[]; }
export interface InvoiceItem { id:string; description:string; itemType:string; quantity:number; unitPrice:number; total:number; }
export interface Payment { id:string; amount:number; method:string; paidAt:string; }
