import { prisma } from '../../config/db.js';
import { redis } from '../../config/redis.js';
import { logger } from '../../config/logger.js';

const INTENTS = [
  { patterns: ['appointment','book','schedule'], intent: 'BOOK_APPOINTMENT' },
  { patterns: ['doctor','specialist','physician'], intent: 'FIND_DOCTOR' },
  { patterns: ['report','lab','test result','blood'], intent: 'LAB_REPORT' },
  { patterns: ['emergency','urgent','chest pain'], intent: 'EMERGENCY' },
  { patterns: ['bill','invoice','payment','cost'], intent: 'BILLING' },
  { patterns: ['timing','hours','open','close'], intent: 'TIMINGS' },
  { patterns: ['department','cardio','gynae','pediatric'], intent: 'DEPARTMENTS' },
  { patterns: ['discharge','going home'], intent: 'DISCHARGE' },
  { patterns: ['ward','bed','admission','ipd'], intent: 'WARD_INFO' },
];

async function getResponse(intent, msg) {
  switch(intent) {
    case 'BOOK_APPOINTMENT': {
      const doctors = await prisma.doctor.findMany({ where: { isAvailable: true }, take: 5, include: { department: { select: { name:true } } } });
      return { text: 'I can help you book an appointment! Here are our available doctors:', suggestions: doctors.map(d => `Dr. ${d.name} — ${d.specialization}`), action: { type: 'REDIRECT', url: '/appointments' } };
    }
    case 'FIND_DOCTOR': {
      const doctors = await prisma.doctor.findMany({ where: { isAvailable: true }, take: 5 });
      return { text: `We have ${doctors.length} doctors available. Use the appointments page to book.`, suggestions: doctors.map(d => `Dr. ${d.name} (${d.specialization}) - Rs.${d.consultationFee}`), action: { type: 'REDIRECT', url: '/appointments' } };
    }
    case 'EMERGENCY':
      return { text: '🚨 EMERGENCY: Please call our 24/7 emergency line immediately or go to the Emergency Ward (Ground Floor).', suggestions: ['Emergency: +91-40-12345678', 'Emergency Ward - Ground Floor'], urgent: true };
    case 'BILLING':
      return { text: 'For billing, visit the billing counter (Room 102, Ground Floor) or view your invoices in the Patient Portal.', action: { type: 'REDIRECT', url: '/billing' } };
    case 'TIMINGS':
      return { text: 'Hospital timings:\n• OPD: 8AM – 8PM (Mon-Sat)\n• Emergency: 24/7\n• Labs: 7AM – 9PM (All days)\n• Pharmacy: 24/7' };
    case 'DEPARTMENTS': {
      const depts = await prisma.department.findMany({ where: { isActive: true } });
      return { text: 'Our departments:', suggestions: depts.map(d => d.name) };
    }
    case 'LAB_REPORT':
      return { text: 'Lab reports are available in your Patient Portal once uploaded. You will receive an email/SMS notification.', action: { type: 'REDIRECT', url: '/lab' } };
    default:
      return { text: 'I\'m here to help! Ask me about:\n• Booking appointments\n• Finding doctors\n• Lab reports\n• Billing\n• Hospital timings\n• Emergency contact', suggestions: ['Book appointment', 'Find a doctor', 'Hospital timings', 'Emergency contact'] };
  }
}

function detectIntent(message) {
  const lower = message.toLowerCase();
  for (const { patterns, intent } of INTENTS) {
    if (patterns.some(p => lower.includes(p))) return intent;
  }
  return 'DEFAULT';
}

export async function processMessage(message, sessionId) {
  try {
    const intent = detectIntent(message);
    const response = await getResponse(intent, message);
    if (sessionId) {
      const key = `chat:${sessionId}`;
      const history = JSON.parse(await redis.get(key).catch(() => '[]') || '[]');
      history.push({ role: 'user', content: message }, { role: 'bot', content: response.text });
      await redis.setex(key, 30 * 60, JSON.stringify(history.slice(-20))).catch(() => {});
    }
    return { ...response, intent, timestamp: new Date().toISOString() };
  } catch (err) {
    logger.error('Chatbot error:', err.message);
    return { text: 'Sorry, I encountered an issue. Please contact reception.', intent: 'ERROR' };
  }
}

export async function getDepartmentSuggestions() {
  return prisma.department.findMany({ where: { isActive: true }, include: { doctors: { where: { isAvailable: true }, select: { name:true, specialization:true }, take: 3 } } });
}
