import { useState } from 'react';
import { type EventEntry } from '../firebase';
import { BookOpen, Wind, Video } from 'lucide-react';

interface ArchiveProps {
  events: EventEntry[];
}

export default function Archive({ events }: ArchiveProps) {
  const [filter, setFilter] = useState('all');

  const filteredEvents = filter === 'all' 
    ? events.filter(e => e.visibility === 'public')
    : events.filter(e => e.visibility === 'public' && e.eventType === filter);

  return (
    <div className="space-y-24 pt-24 animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-slate-100 pb-20">
        <div className="max-w-2xl space-y-8">
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-indigo-200 bg-indigo-50 text-indigo-700">Full Archive</span>
          <h1 className="text-7xl md:text-9xl font-black tracking-tighter uppercase italic leading-[0.8] text-slate-950">The Records.</h1>
          <p className="text-slate-400 text-2xl font-medium leading-snug">A systematic archive of regulated moderations and curated event flows.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          {['all', 'academic', 'professional', 'social'].map(category => (
            <button key={category} onClick={() => setFilter(category)} className={`px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.4em] transition-all ${filter === category ? 'bg-indigo-600 text-white shadow-xl translate-y-[-2px]' : 'bg-white border border-slate-100 text-slate-400 hover:border-indigo-600 hover:text-indigo-600'}`}>{category}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-32 gap-y-48">
        {filteredEvents.map((event, idx) => (
          <div key={event.id} className={`group reveal ${idx % 2 !== 0 ? 'md:mt-48' : ''}`}>
             <div className="aspect-[16/10] overflow-hidden bg-slate-100 rounded-[4rem] mb-12 shadow-md relative group-hover:shadow-3xl transition-all duration-1000 border-4 border-white">
                {/* Fixed: Use event.media.coverImage to match the latest interface */}
                {event.media?.coverImage ? (
                  <img src={event.media.coverImage} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000" alt={event.title} />
                ) : (
                  <div className="w-full h-full bg-slate-50 flex items-center justify-center text-slate-200 italic font-black uppercase text-[10px] tracking-widest">No visual record</div>
                )}
                <div className="absolute top-10 left-10"><span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border bg-white/90 backdrop-blur-sm ${event.eventType === 'academic' ? 'text-green-700 border-green-100' : 'text-indigo-700 border-indigo-100'}`}>{event.eventType}</span></div>
             </div>
             <div className="space-y-8 max-w-lg px-6 text-left">
                <div className="flex items-center gap-6"><div className="w-16 h-[1px] bg-indigo-600"></div><span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">{new Date(event.date).toLocaleDateString(undefined, { month: 'long', year: 'numeric'})}</span></div>
                <h3 className="text-5xl font-black italic uppercase tracking-tighter group-hover:text-indigo-600 transition-colors leading-none">{event.title}</h3>
                <p className="text-slate-500 text-xl leading-relaxed font-medium">{event.description}</p>
                <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400"><div className="flex items-center gap-2"><BookOpen size={16} /> {event.organizer}</div>{event.media?.videoLinks && event.media.videoLinks.length > 0 && <div className="flex items-center gap-2 text-indigo-400"><Video size={16} /> Recorded</div>}</div>
             </div>
          </div>
        ))}
      </div>

      {filteredEvents.length === 0 && <div className="py-64 text-center space-y-8"><Wind className="mx-auto text-slate-100" size={80} /><p className="text-2xl font-black italic uppercase tracking-tighter text-slate-300">No records matching the filter.</p></div>}
    </div>
  );
}