import { useRef } from 'react';
import { type EventEntry } from '../firebase';
import { ArrowUpRight, Flower2, ChevronLeft, ChevronRight, Star } from 'lucide-react';

interface OverviewProps {
  events: EventEntry[];
}

export default function Overview({ events }: OverviewProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const featuredEvents = events.filter(e => e.featured).slice(0, 3);
  
  const archivePictures = events
    .filter(e => e.visibility === 'public' && e.media?.coverImage)
    .map(e => ({
      url: e.media.coverImage,
      caption: e.title,
      organizer: e.organizer
    }));

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollContainerRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-48 animate-in fade-in duration-1000 text-left">
      <section className="relative pt-16 pb-24 border-b border-slate-100">
        <div className="space-y-12">
           <div className="flex items-center gap-6">
              <div className="w-16 h-[2px] bg-slate-950"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Moderation & Facilitation</span>
           </div>
           <h1 className="text-7xl md:text-[11.5rem] font-black tracking-tighter leading-[0.8] text-slate-950 uppercase italic">Command<br /><span className="text-indigo-600">The Flow.</span></h1>
           <div className="max-w-3xl space-y-12">
             <p className="text-2xl md:text-4xl text-slate-500 font-medium leading-tight tracking-tight">Institutional protocol, academic rigor, and professional room management delivered with an organic, human touch.</p>
             <div className="flex flex-col sm:flex-row gap-8 pt-4">
               <button className="bg-zinc-950 text-white px-12 py-6 rounded-full font-bold uppercase text-[10px] tracking-widest hover:scale-105 transition-transform shadow-xl">Enter Archive</button>
               <button className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.3em] group">Direct Inquiry <div className="w-14 h-14 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-all"><ArrowUpRight size={18} /></div></button>
             </div>
           </div>
        </div>
        <div className="absolute top-1/2 right-0 -translate-y-1/2 text-slate-50 -z-10 rotate-45 pointer-events-none opacity-50"><Flower2 size={600} /></div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
         <div className="lg:col-span-4 space-y-8">
            <h2 className="text-5xl md:text-6xl font-black italic uppercase tracking-tighter leading-none text-slate-950">Facilitation is the art of invisible control.</h2>
            <p className="text-lg text-slate-500 font-medium leading-relaxed">A moderator should not compete for the spotlight; they should calibrate the stage so every speaker shines.</p>
            <div className="flex gap-4 pt-4">
               <button onClick={() => scroll('left')} className="w-14 h-14 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-950 hover:text-white transition-all"><ChevronLeft size={20} /></button>
               <button onClick={() => scroll('right')} className="w-14 h-14 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-950 hover:text-white transition-all"><ChevronRight size={20} /></button>
            </div>
         </div>
         <div className="lg:col-span-8">
            <div ref={scrollContainerRef} className="flex gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-8">
               {archivePictures.length > 0 ? archivePictures.map((pic, idx) => (
                 <div key={idx} className="min-w-[85%] md:min-w-[70%] aspect-[16/10] snap-center rounded-[3.5rem] overflow-hidden relative group shadow-2xl border-4 border-white">
                    <img src={pic.url} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000" alt={pic.caption} />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-12"><span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400 mb-2">{pic.organizer}</span><h4 className="text-white font-black uppercase italic tracking-tighter text-3xl">{pic.caption}</h4></div>
                 </div>
               )) : <div className="min-w-full aspect-[16/10] rounded-[3.5rem] bg-slate-50 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 text-slate-300 gap-4"><Flower2 size={48} className="animate-pulse" /><span className="text-[10px] font-black uppercase tracking-[0.3em]">Awaiting Registry Assets</span></div>}
            </div>
         </div>
      </section>

      <section className="space-y-20 pb-20">
         <div className="flex justify-between items-end border-b border-slate-100 pb-12">
            <div><h3 className="text-4xl font-black italic tracking-tighter uppercase">Showcase row</h3><p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-2">Selected Milestone engagements</p></div>
            <div className="flex items-center gap-2 text-indigo-600"><Star size={14} fill="currentColor" /><span className="text-[10px] font-black tracking-widest uppercase">Verified records</span></div>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {featuredEvents.length > 0 ? featuredEvents.map(event => (
              <div key={event.id} className="group cursor-pointer p-10 bg-white border border-slate-50 rounded-[3rem] hover:border-indigo-600 transition-all shadow-sm">
                 <div className="space-y-6">
                    <div className="flex justify-between items-start">
                      <span className="text-[8px] font-black bg-slate-100 px-3 py-1 rounded-full uppercase tracking-widest text-slate-500">{event.eventType}</span>
                      <div className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center text-slate-200 group-hover:bg-slate-950 group-hover:text-white transition-all"><ArrowUpRight size={14} /></div>
                    </div>
                    <h4 className="text-3xl font-black uppercase italic tracking-tighter leading-none group-hover:text-indigo-600 transition-colors">{event.title}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{event.organizer} • {new Date(event.date).getFullYear()}</p>
                    <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed font-medium">{event.description}</p>
                 </div>
              </div>
            )) : <div className="col-span-3 py-20 text-center border-2 border-dashed border-slate-100 rounded-[3rem]"><p className="text-slate-300 text-[10px] font-black uppercase tracking-[0.3em]">Awaiting showcase records via registry control</p></div>}
         </div>
      </section>
    </div>
  );
}