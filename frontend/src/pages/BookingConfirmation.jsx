import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Download, Ticket, ArrowLeft, Bus, Calendar, ShieldCheck, Printer } from 'lucide-react';

export const BookingConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.booking;

  if (!booking) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-4">
        <Ticket className="w-12 h-12 text-slate-500 mx-auto" />
        <h2 className="text-lg font-bold text-white">No Booking Found</h2>
        <Link to="/my-bookings" className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold">
          View My Bookings
        </Link>
      </div>
    );
  }

  const schedule = booking.schedule_details || {};
  const bus = schedule.bus_details || {};
  const route = schedule.route_details || {};

  const handleDownloadPDF = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`/api/tickets/${booking.id}/download/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `E-Ticket_${booking.pnr}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Failed to download PDF ticket.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8 animate-fade-in">
      
      {/* Success Hero Header */}
      <div className="glass-panel p-8 rounded-3xl border border-emerald-500/30 text-center space-y-3 bg-gradient-to-b from-emerald-950/40 via-slate-900 to-slate-900 shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">BOOKING CONFIRMED</span>
        <h1 className="text-3xl font-black text-white">Ticket Reserved Successfully!</h1>
        <p className="text-xs text-slate-300">
          PNR Code: <span className="font-mono font-extrabold text-indigo-400 bg-indigo-950/60 px-3 py-1 rounded-lg border border-indigo-500/30 text-sm">{booking.pnr}</span>
        </p>
      </div>

      {/* Ticket Details Card */}
      <div className="glass-card rounded-3xl border border-slate-800 p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600 text-white">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{bus.name}</h3>
              <p className="text-xs text-slate-400">{bus.bus_type} ({bus.bus_number})</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400">Total Fare</span>
            <p className="text-xl font-black text-emerald-400">₹{booking.total_amount}</p>
          </div>
        </div>

        {/* Route Info */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-500 block">From</span>
            <span className="font-bold text-white text-sm">{route.source}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-500 block">To</span>
            <span className="font-bold text-white text-sm">{route.destination}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 col-span-2 sm:col-span-1">
            <span className="text-slate-500 block">Departure Date & Time</span>
            <span className="font-bold text-white text-sm">{schedule.date} @ {schedule.departure_time}</span>
          </div>
        </div>

        {/* Passengers Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Passengers</h4>
          <div className="rounded-xl border border-slate-800 overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Age</th>
                  <th className="p-3">Gender</th>
                  <th className="p-3">Seat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {booking.passengers && booking.passengers.map((p, i) => (
                  <tr key={i} className="text-slate-200">
                    <td className="p-3">{i + 1}</td>
                    <td className="p-3 font-semibold text-white">{p.name}</td>
                    <td className="p-3">{p.age}</td>
                    <td className="p-3">{p.gender}</td>
                    <td className="p-3 font-bold text-emerald-400">{p.seat_number}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <Link
            to="/my-bookings"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white font-semibold text-xs text-center flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> My Bookings History
          </Link>

          <button
            onClick={handleDownloadPDF}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Download Official PDF Ticket
          </button>
        </div>

      </div>

    </div>
  );
};
