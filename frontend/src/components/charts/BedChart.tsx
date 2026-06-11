'use client';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);
export function BedChart() {
  const { data: wards = [] } = useQuery({ queryKey: ['wards'], queryFn: () => fetcher('/wards') });
  return <Bar data={{ labels: wards.map((w: any) => w.name?.split(' ')[0] || ''), datasets: [{ label:'Occupied', data: wards.map((w: any) => w.occupiedBeds||0), backgroundColor:'#e63946', borderRadius:4 }, { label:'Available', data: wards.map((w: any) => w.availableBeds||0), backgroundColor:'#2a9d8f', borderRadius:4 }] }} options={{ responsive:true, plugins:{ legend:{ position:'bottom', labels:{ boxWidth:10, font:{ size:11 } } } }, scales:{ x:{ grid:{ display:false }, border:{ display:false } }, y:{ grid:{ color:'#f1f5f9' }, border:{ display:false } } } }} height={180} />;
}
