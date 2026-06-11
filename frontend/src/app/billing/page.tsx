'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import api from '../../lib/api';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { TableSkeleton } from '../../components/shared/LoadingSkeleton';
import { Download, CreditCard, Search, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function BillingPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [payModal, setPayModal] = useState<any>(null);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey:['invoices',search,status], queryFn:()=>fetcher(`/billing?search=${search}&status=${status}&limit=20`) });

  const downloadPdf = async (id:string, no:string) => {
    try {
      const res = await api.get(`/billing/${id}/pdf`,{responseType:'blob'});
      const url = URL.createObjectURL(new Blob([res.data],{type:'application/pdf'}));
      const a = document.createElement('a'); a.href=url; a.download=`${no}.pdf`; a.click();
    } catch { toast.error('Download failed'); }
  };

  const invoices = data?.invoices || [];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input placeholder="Search invoices…" className="input pl-9" value={search} onChange={e=>setSearch(e.target.value)} /></div>
          <select className="input w-40" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['DRAFT','ISSUED','PARTIALLY_PAID','PAID','OVERDUE','CANCELLED'].map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}</select>
        </div>
        <button className="btn-primary" onClick={()=>toast('Create invoice form coming soon!')}><Plus className="w-4 h-4" />New Invoice</button>
      </div>
      {isLoading ? <TableSkeleton /> : (
        <div className="card p-0">
          <div className="overflow-x-auto">
            <table className="hms-table">
              <thead><tr><th>Invoice</th><th>Patient</th><th>Subtotal</th><th>Discount</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {!invoices.length && <tr><td colSpan={8} className="text-center py-12 text-slate-400">No invoices found</td></tr>}
                {invoices.map((inv:any) => (
                  <tr key={inv.id}>
                    <td className="font-mono text-xs font-medium">{inv.invoiceNo}</td>
                    <td><div><p className="font-medium">{inv.patient?.name}</p><p className="text-xs text-slate-400">{inv.patient?.patientUid}</p></div></td>
                    <td>₹{(Number(inv.totalAmount)+Number(inv.discount)).toFixed(0)}</td>
                    <td className="text-green-600">-₹{Number(inv.discount).toFixed(0)}</td>
                    <td className="font-semibold">₹{Number(inv.totalAmount).toFixed(0)}</td>
                    <td><StatusBadge status={inv.status} /></td>
                    <td className="text-xs text-slate-400">{format(new Date(inv.createdAt),'dd MMM yyyy')}</td>
                    <td>
                      <div className="flex gap-2">
                        {inv.status !== 'PAID' && <button onClick={()=>setPayModal(inv)} className="btn-primary py-1.5 px-2.5 text-xs"><CreditCard className="w-3 h-3" />Pay</button>}
                        <button onClick={()=>downloadPdf(inv.id, inv.invoiceNo)} className="btn-secondary py-1.5 px-2.5 text-xs"><Download className="w-3 h-3" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {payModal && <PayModal invoice={payModal} onClose={()=>setPayModal(null)} onSuccess={()=>{ setPayModal(null); qc.invalidateQueries({queryKey:['invoices']}); }} />}
    </div>
  );
}

function PayModal({ invoice, onClose, onSuccess }:any) {
  const [method, setMethod] = useState('CASH');
  const [amount, setAmount] = useState(String(invoice.totalAmount));
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    setLoading(true);
    try { await api.post(`/billing/${invoice.id}/pay`,{ amount:Number(amount), method }); toast.success('Payment recorded'); onSuccess(); }
    catch(err:any) { toast.error(err?.response?.data?.message||'Failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-sm animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100"><h2 className="font-semibold">Record Payment</h2><button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-4">
          <div><p className="text-xs text-slate-500">Invoice</p><p className="font-semibold">{invoice.invoiceNo}</p></div>
          <div><p className="text-xs text-slate-500">Patient</p><p className="font-medium">{invoice.patient?.name}</p></div>
          <div><p className="text-xs text-slate-500">Outstanding</p><p className="text-xl font-bold text-primary">₹{Number(invoice.totalAmount).toFixed(2)}</p></div>
          <div><label className="label">Amount</label><input type="number" className="input" value={amount} onChange={e=>setAmount(e.target.value)} /></div>
          <div><label className="label">Method</label><select className="input" value={method} onChange={e=>setMethod(e.target.value)}><option value="CASH">Cash</option><option value="CARD">Card</option><option value="UPI">UPI</option><option value="ONLINE">Online</option></select></div>
          <div className="flex gap-3"><button onClick={onClose} className="btn-secondary flex-1">Cancel</button><button onClick={submit} disabled={loading} className="btn-primary flex-1 justify-center">{loading?'Processing…':'Confirm Payment'}</button></div>
        </div>
      </div>
    </div>
  );
}
