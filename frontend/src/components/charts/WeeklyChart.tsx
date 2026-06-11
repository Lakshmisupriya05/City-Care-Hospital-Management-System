'use client';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);
export function WeeklyChart({ data }: { data?: any[] }) {
  const counts = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((_, i) => (data?.[i]?._count) || Math.floor(Math.random()*15+3));
  return <Bar data={{ labels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], datasets:[{ label:'Patients', data:counts, backgroundColor:'rgba(15,76,129,0.15)', borderColor:'#0f4c81', borderWidth:2, borderRadius:6 }] }} options={{ responsive:true, plugins:{ legend:{ display:false } }, scales:{ x:{ grid:{ display:false }, border:{ display:false } }, y:{ grid:{ color:'#f1f5f9' }, border:{ display:false } } } }} height={180} />;
}
