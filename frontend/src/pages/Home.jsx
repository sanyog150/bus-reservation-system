import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, ArrowRight, ShieldCheck, Zap, Award, Sparkles, Bus } from 'lucide-react';

export const Home = () => {
  const navigate = useNavigate();
  const [source, setSource] = useState('Mumbai');
  const [destination, setDestination] = useState('Goa');
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/buses?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&date=${date}`);
  };

  const popularRoutes = [
    { from: 'Mumbai', to: 'Goa', fare: '₹1,250', time: '10h 30m' },
    { from: 'Bangalore', to: 'Chennai', fare: '₹850', time: '6h 15m' },
    { from: 'Delhi', to: 'Jaipur', fare: '₹650', time: '5h 00m' },
    { from: 'Hyderabad', to: 'Bangalore', fare: '₹950', time: '9h 45m' },
  ];

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Banner & Search Card */}
      <section className="relative pt-12 pb-16 overflow-hidden">
        
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-5xl mx-auto px-4 text-center space-y-8 relative z-10">
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs font-semibold text-indigo-300 border border-indigo-500/30 shadow-lg animate-fade-in">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Next-Gen Bus Reservation Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
            Travel Comfortably Across <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
              India's Best Routes
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-slate-300 text-sm sm:text-base leading-relaxed">
            Book AC Sleepers, Volvo Multi-Axles, and Luxury Seaters with live seat selection, atomic transaction security, and instant PDF tickets.
          </p>

          {/* Search Form Card */}
          <form
            onSubmit={handleSearch}
            className="glass-panel p-4 sm:p-6 rounded-3xl border border-slate-700/80 shadow-2xl space-y-4 sm:space-y-0 sm:grid sm:grid-cols-12 sm:gap-3 text-left"
          >
            {/* Source */}
            <div className="sm:col-span-4 space-y-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-400" /> Source City
              </label>
              <input
                type="text"
                required
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. Mumbai"
                className="w-full glass-input px-4 py-3 rounded-xl text-sm font-medium"
              />
            </div>

            {/* Destination */}
            <div className="sm:col-span-4 space-y-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Destination
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Goa"
                className="w-full glass-input px-4 py-3 rounded-xl text-sm font-medium"
              />
            </div>

            {/* Date */}
            <div className="sm:col-span-4 sm:col-span-3 space-y-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" /> Travel Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm font-medium"
              />
            </div>

            {/* Search Submit */}
            <div className="sm:col-span-1 flex items-end">
              <button
                type="submit"
                className="w-full h-11 sm:h-12 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition transform active:scale-95 flex items-center justify-center"
                title="Search Buses"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>
          </form>

        </div>
      </section>

      {/* Popular Routes */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">Popular Bus Routes</h2>
            <p className="text-xs text-slate-400">Frequently travelled intercity routes with top operators</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularRoutes.map((route, i) => (
            <div
              key={i}
              onClick={() => {
                setSource(route.from);
                setDestination(route.to);
                navigate(`/buses?source=${route.from}&destination=${route.to}&date=${date}`);
              }}
              className="glass-card p-5 rounded-2xl border border-slate-800 hover:border-indigo-500/50 hover:scale-[1.02] transition cursor-pointer group space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition">
                  <Bus className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-500/30">
                  From {route.fare}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition">
                  {route.from} → {route.to}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Est. Duration: {route.time}</p>
              </div>

              <div className="flex items-center text-xs font-semibold text-indigo-400 group-hover:translate-x-1 transition gap-1">
                Book Bus Now <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-indigo-600/10 text-indigo-400 w-fit">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Double-Booking Prevention</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Powered by PostgreSQL atomic transactions and row locking to ensure seats are never overbooked.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-emerald-600/10 text-emerald-400 w-fit">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Instant E-Ticket PDF</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Download your verified PDF e-ticket with PNR barcode details instantly upon payment completion.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-purple-600/10 text-purple-400 w-fit">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Seamless Refunds</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Cancel tickets with 1-click and receive instant status updates on your refunded payment.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};
