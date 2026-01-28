import { 
  Flower2, ShieldCheck, Zap, Quote, BookOpen, 
  Mic, Globe, Users, Sparkles, Star, FileText, 
  Instagram, Linkedin, Mail, ArrowUpRight, ArrowDown 
} from 'lucide-react';
import { type EventEntry } from '../App';

interface ProfileProps {
  events: EventEntry[];
}

export default function Profile({ events }: ProfileProps) {
  // --- Dynamic Statistics ---
  
  // Total number of unique records
  const totalEngagements = events.length;
  
  // Cumulative audience across all public events
  const totalAudience = events.reduce((acc, event) => acc + (event.audienceCount || 0), 0);
  
  // Calculated Professional Foundation (Years active since 2024)
  const startYear = 2024;
  const currentYear = new Date().getFullYear();
  const yearsActive = Math.max(1, currentYear - startYear);

  const profileImageUrl = "https://lh3.googleusercontent.com/d/1eQIwwn7r28TCdCH3EMj7A_uUyrVWREUR";

  return (
    <div className="space-y-32 pt-12 animate-in fade-in duration-1000 text-left">
      
      {/* Identity Hero */}
      <section className="py-24 border-b border-slate-100 min-h-[70vh] flex flex-col justify-center relative overflow-hidden">
        <div className="absolute top-1/2 right-0 -translate-y-1/2 opacity-[0.03] pointer-events-none text-indigo-600">
          <Flower2 size={600} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center relative z-10">
          {/* Left Narrative */}
          <div className="lg:col-span-7 space-y-12 text-left">
            <div className="flex items-center gap-4 text-indigo-600">
              <Flower2 size={24} />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">The Identity</span>
            </div>
            
            <div className="space-y-2">
              <h1 className="text-7xl md:text-[11rem] font-black italic tracking-tighter leading-[0.75] uppercase text-slate-950">
                The <br />
                <span className="text-slate-300">Curator.</span>
              </h1>
            </div>
            
            <div className="max-w-xl">
              <p className="text-xl md:text-2xl font-medium text-slate-500 leading-tight tracking-tight">
                An architect of atmosphere. Specialized in the delicate balance between rigid institutional protocol and the fluid nature of human dialogue.
              </p>
            </div>

            {/* DYNAMIC STATS DISPLAY */}
            <div className="flex flex-wrap gap-x-16 gap-y-8 pt-4">
              <div className="space-y-1">
                <span className="block font-black text-3xl md:text-4xl tracking-tighter uppercase text-indigo-600">
                  {totalEngagements}+
                </span>
                <span className="block text-[8px] font-bold uppercase tracking-widest text-slate-300 italic">Total Engagements</span>
              </div>
              <div className="space-y-1">
                <span className="block font-black text-3xl md:text-4xl tracking-tighter uppercase">
                  {totalAudience.toLocaleString()}+
                </span>
                <span className="block text-[8px] font-bold uppercase tracking-widest text-slate-300 italic">Audience Impact</span>
              </div>
              <div className="space-y-1">
                <span className="block font-black text-3xl md:text-4xl tracking-tighter uppercase">
                  {yearsActive}Yrs
                </span>
                <span className="block text-[8px] font-bold uppercase tracking-widest text-slate-300 italic">Professional Foundation</span>
              </div>
            </div>
          </div>

          {/* Identity Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-sm bg-white p-8 rounded-[3.5rem] shadow-2xl border border-slate-50 relative group">
               <div className="aspect-square rounded-[2.5rem] overflow-hidden mb-8 shadow-inner bg-slate-100 border-4 border-slate-50 text-center">
                  <img 
                    src={profileImageUrl} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                    alt="Sekar Bestari portrait" 
                    onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800" }}
                  />
               </div>

               <div className="space-y-6 text-center">
                  <div>
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter text-slate-900 leading-tight">
                      Sekar Bestari Nindita Yasmin
                    </h2>
                    <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-600 mt-2">Professional MC and Moderator</p>
                  </div>

                  <div className="h-px w-12 bg-slate-100 mx-auto"></div>

                  <div className="grid grid-cols-3 gap-4">
                     <a href="mailto:sekar.bestri@gmail.com" className="aspect-square rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                        <Mail size={20} />
                     </a>
                     <a href="https://www.linkedin.com/in/sekar-bestari-nindita-yasmin" target="_blank" rel="noopener noreferrer" className="aspect-square rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                        <Linkedin size={20} />
                     </a>
                     <a href="https://www.instagram.com/just.sugaar_/" target="_blank" rel="noopener noreferrer" className="aspect-square rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-sm">
                        <Instagram size={20} />
                     </a>
                  </div>

                  <button className="w-full py-4 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-2 hover:bg-indigo-600 transition-colors shadow-lg">
                     Download Profile <ArrowUpRight size={14} />
                  </button>
               </div>

               <div className="absolute -top-4 -right-4 w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center border border-slate-50 rotate-12">
                  <Flower2 className="text-indigo-600" size={24} />
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Statement */}
      <section className="max-w-4xl mx-auto py-24 text-center space-y-12">
        <Quote className="mx-auto text-indigo-100" size={64} fill="currentColor" />
        <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter leading-none text-slate-900">
          Professionalism shouldn't be sterile. It should be <span className="text-indigo-600">organic.</span>
        </h2>
        <div className="h-px w-24 bg-slate-200 mx-auto"></div>
      </section>

      {/* Expertise DNA Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-100 border border-slate-100 rounded-[3rem] overflow-hidden shadow-2xl">
        {[
          { 
            title: "Protocol Mastery", 
            icon: <ShieldCheck className="text-indigo-600" />, 
            desc: "Strict adherence to academic titles, institutional hierarchy, and high-stakes ceremony logistics." 
          },
          { 
            title: "Adaptive Flow", 
            icon: <Zap className="text-amber-500" />, 
            desc: "The 'Bloom' philosophy: adjusting the room's energy instantly when dialogue shifts unexpectedly." 
          },
          { 
            title: "Synthesis", 
            icon: <FileText className="text-emerald-600" />, 
            desc: "Bridging complex technical research with accessible, engaging summaries for diverse audiences." 
          }
        ].map((item, i) => (
          <div key={i} className="bg-[#FCFBFA] p-16 space-y-8 hover:bg-slate-50 transition-colors text-left">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
              {item.icon}
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">{item.title}</h3>
              <p className="text-slate-400 font-medium leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Service Registry */}
      <section className="space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-12 text-left">
           <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600">The Registry</span>
              <h2 className="text-5xl font-black italic uppercase tracking-tighter">Service Offerings.</h2>
           </div>
           <p className="text-slate-400 font-medium max-w-xs text-sm">Specialized facilitation models tailored for distinct institutional requirements.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           {[
             { label: "Academic Symposiums", icon: <BookOpen size={20} />, features: ["Panel Management", "Keynote Intro", "Q&A Curation"] },
             { label: "Institutional Ceremonies", icon: <Mic size={20} />, features: ["Protocol Adherence", "Award Conferment", "Official Emceeing"] },
             { label: "Strategic Workshops", icon: <Users size={20} />, features: ["Group Facilitation", "Outcome Summaries", "Dynamic Exercises"] },
             { label: "International Forums", icon: <Globe size={20} />, features: ["Diplomatic Tone", "Multi-cultural Agility", "Live Synthesis"] }
           ].map((service, idx) => (
             <div key={idx} className="group p-10 bg-white border border-slate-100 rounded-[2.5rem] hover:border-indigo-600 transition-all duration-500 shadow-sm hover:shadow-xl text-left">
                <div className="flex items-center justify-between mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">{service.icon}</div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-200">Model 0{idx + 1}</span>
                </div>
                <h4 className="text-3xl font-black italic uppercase tracking-tighter mb-6">{service.label}</h4>
                <div className="flex flex-wrap gap-3">
                  {service.features.map((f, i) => (<span key={i} className="px-4 py-2 bg-slate-50 rounded-full text-[9px] font-black uppercase tracking-widest text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">{f}</span>))}
                </div>
             </div>
           ))}
        </div>
      </section>

      {/* Endorsement Section */}
      <section className="bg-slate-950 rounded-[4rem] md:rounded-[5rem] p-10 md:p-24 text-white relative overflow-hidden shadow-3xl text-left">
         <div className="absolute top-0 right-0 w-[40%] h-full opacity-[0.03] pointer-events-none"><Flower2 size={400} className="rotate-45" /></div>
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 relative z-10">
            <div className="lg:col-span-5 space-y-10 text-left">
               <div className="space-y-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-400">Registry Endorsement</span>
                  <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-[0.9]">Leave a <br />Legacy.</h2>
               </div>
               <p className="text-slate-400 text-lg md:text-xl font-medium leading-relaxed max-w-md">Partners and event organizers are invited to validate our professional engagement and share institutional feedback.</p>
               <div className="flex flex-wrap gap-6 text-[10px] font-black uppercase tracking-[0.4em] text-indigo-300">
                  <span className="flex items-center gap-2"><Sparkles size={14}/> Verified Feedback</span>
                  <span className="flex items-center gap-2"><Globe size={14}/> Quality Registry</span>
               </div>
            </div>

            <div className="lg:col-span-7 bg-white/[0.03] border border-white/10 rounded-[3rem] p-8 md:p-12 backdrop-blur-sm text-left text-white">
               <form className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 ml-2">Identifying Body</label>
                    <input placeholder="Client Name / Organization" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-white placeholder:text-slate-700 transition-all" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 ml-2">Engagement Title</label>
                      <input placeholder="Event Title" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-white placeholder:text-slate-700 transition-all" />
                    </div>
                    <div className="space-y-2 text-left">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 ml-2">Service Evaluation</label>
                      <div className="h-[62px] bg-white/5 border border-white/10 rounded-2xl px-6 flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Rating</span>
                        <div className="flex gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (<Star key={star} size={16} className="text-indigo-400 fill-indigo-400 cursor-pointer" />))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 ml-2">Institutional Narrative</label>
                    <textarea placeholder="Professional Feedback & Testimonial" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium h-40 resize-none text-white placeholder:text-slate-700 transition-all" />
                  </div>
                  <button type="button" className="w-full py-6 bg-indigo-600 rounded-2xl font-black uppercase italic tracking-widest hover:bg-indigo-500 transition-all shadow-xl flex items-center justify-center gap-3 group">
                    <Sparkles size={18} /> Synchronize Endorsement
                  </button>
               </form>
            </div>
         </div>
      </section>

      {/* Visual Break */}
      <section className="h-64 rounded-[4rem] bg-indigo-900 flex items-center justify-center relative overflow-hidden">
         <div className="relative flex flex-col items-center gap-4 text-white">
            <ArrowDown className="animate-bounce" size={32} />
            <span className="text-[10px] font-black uppercase tracking-[0.6em]">Protocol & Bloom Archive</span>
         </div>
      </section>
    </div>
  );
}