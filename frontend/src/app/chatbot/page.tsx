'use client';
import { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import api from '../../lib/api';
import { Send, Bot, User, RefreshCw, Stethoscope, Calendar, FlaskConical, CreditCard, Clock, Phone } from 'lucide-react';
import { clsx } from 'clsx';

interface Msg { id:string; role:'user'|'bot'; text:string; suggestions?:string[]; urgent?:boolean; timestamp:Date; }
const WELCOME: Msg = { id:'w', role:'bot', text:"Hello! I'm the City Care AI Health Assistant. How can I help you today?", suggestions:['Book appointment','Find a doctor','Hospital timings','Emergency contact'], timestamp:new Date() };
const QUICK = [
  { icon: Calendar,    label:'Book appointment',  msg:'I want to book an appointment' },
  { icon: Stethoscope, label:'Find a doctor',      msg:'Find me a cardiologist' },
  { icon: FlaskConical,label:'Lab reports',        msg:'How do I get my lab reports?' },
  { icon: CreditCard,  label:'Billing query',      msg:'I have a billing question' },
  { icon: Clock,       label:'Hospital timings',   msg:'What are the OPD timings?' },
  { icon: Phone,       label:'Emergency contact',  msg:'What is the emergency number?' },
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(()=>uuidv4());
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({behavior:'smooth'}); }, [messages]);

  const send = async (text:string) => {
    if (!text.trim() || loading) return;
    setMessages(p=>[...p,{id:uuidv4(),role:'user',text:text.trim(),timestamp:new Date()}]);
    setInput(''); setLoading(true);
    try {
      const { data } = await api.post('/chatbot/message',{message:text,sessionId});
      setMessages(p=>[...p,{id:uuidv4(),role:'bot',text:data.data.text,suggestions:data.data.suggestions,urgent:data.data.urgent,timestamp:new Date()}]);
    } catch { setMessages(p=>[...p,{id:uuidv4(),role:'bot',text:'Sorry, I am having trouble. Please contact reception.',timestamp:new Date()}]); }
    finally { setLoading(false); inputRef.current?.focus(); }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-fade-in">
      <div className="card mb-4 flex items-center justify-between py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center"><Bot className="w-5 h-5 text-white" /></div>
          <div><h2 className="font-semibold text-sm">AI Health Assistant</h2><p className="text-xs text-slate-400 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-400 rounded-full" />Online</p></div>
        </div>
        <button onClick={()=>setMessages([WELCOME])} className="btn-secondary py-1.5 px-3 text-xs"><RefreshCw className="w-3 h-3" />New chat</button>
      </div>
      {messages.length === 1 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          {QUICK.map(q=>(
            <button key={q.label} onClick={()=>send(q.msg)} className="card-hover p-3 text-left flex items-center gap-3 group">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors"><q.icon className="w-4 h-4 text-primary" /></div>
              <span className="font-medium text-slate-700 text-xs">{q.label}</span>
            </button>
          ))}
        </div>
      )}
      <div className="flex-1 card overflow-y-auto space-y-4 pb-4">
        {messages.map(msg=>(
          <div key={msg.id} className={clsx('flex gap-3', msg.role==='user'?'flex-row-reverse':'flex-row')}>
            <div className={clsx('w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5', msg.role==='bot'?'bg-primary':'bg-slate-200')}>
              {msg.role==='bot' ? <Bot className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-slate-600" />}
            </div>
            <div className={clsx('max-w-[78%] space-y-2', msg.role==='user'?'items-end':'items-start')}>
              <div className={clsx('rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap', msg.role==='user'?'bg-primary text-white rounded-tr-sm':msg.urgent?'bg-red-50 border border-red-200 text-red-800 rounded-tl-sm':'bg-slate-100 text-slate-800 rounded-tl-sm')}>{msg.text}</div>
              {msg.suggestions?.length && <div className="flex flex-wrap gap-2">{msg.suggestions.map(s=><button key={s} onClick={()=>send(s)} className="text-xs bg-white border border-primary/30 text-primary px-3 py-1.5 rounded-full hover:bg-primary hover:text-white transition-colors font-medium">{s}</button>)}</div>}
              <p className="text-[10px] text-slate-400 px-1">{msg.timestamp.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
            </div>
          </div>
        ))}
        {loading && <div className="flex gap-3"><div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center"><Bot className="w-4 h-4 text-white" /></div><div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-3"><div className="flex gap-1">{[0,1,2].map(i=><span key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}} />)}</div></div></div>}
        <div ref={bottomRef} />
      </div>
      <div className="mt-4 card py-3 flex items-center gap-3">
        <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(input);}}} placeholder="Type your message…" className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" disabled={loading} />
        <button onClick={()=>send(input)} disabled={!input.trim()||loading} className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-white hover:bg-primary-dark transition-colors disabled:opacity-40"><Send className="w-4 h-4" /></button>
      </div>
    </div>
  );
}
