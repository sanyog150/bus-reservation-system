import React, { useState, useEffect } from 'react';
import { Ticket, Bus, Calendar, Download, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../api/axios';

export const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/');
      const results = res.data.results ? res.data.results : res.data;
      setBookings(results);
    } catch (err) {
      console.error("Failed to load user bookings", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleDownloadPDF = async (bookingId, pnr) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`/api/tickets/${bookingId}/download/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `E-Ticket_${pnr}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Failed to download PDF ticket.");
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking? Refund will be processed automatically.")) {
      return;
    }

    setCancellingId(bookingId);
    try {
      await api.post(`/bookings/${bookingId}/cancel/`);
      setMessage("Booking cancelled successfully! Refund has been initiated.");
      fetchBookings();
    } catch (err) {
      alert("Cancellation failed: " + (err.response?.data?.message || err.message));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Ticket className="w-6 h-6 text-indigo-400" />
            My Bookings History
          </h1>
          <p className="text-xs text-slate-400">View and manage your upcoming and completed intercity bus tickets</p>
        </div>
        <button
          onClick={fetchBookings}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs">
          {message}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-400">Fetching your reservation records...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
          <Ticket className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Bookings Yet</h3>
          <p className="text-xs text-slate-400">You haven't booked any bus tickets yet. Search routes and reserve your seat today!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((b) => {
            const schedule = b.schedule_details || {};
            const bus = schedule.bus_details || {};
            const route = schedule.route_details || {};
            const isConfirmed = b.status === 'CONFIRMED';

            return (
              <div
                key={b.id}
                className="glass-card rounded-3xl border border-slate-800 p-6 space-y-6 hover:border-slate-700 transition"
              >
                
                {/* Header info */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">PNR:</span>
                      <span className="font-mono font-extrabold text-indigo-400 bg-slate-900 px-2.5 py-0.5 rounded border border-slate-800 text-xs">
                        {b.pnr}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isConfirmed
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-950 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Booked on: {new Date(b.booking_date).toLocaleString()}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-400">Total Paid</span>
                    <p className="text-xl font-black text-emerald-400">₹{b.total_amount}</p>
                  </div>
                </div>

                {/* Bus & Route info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <span className="text-slate-500">Bus Operator</span>
                    <p className="font-bold text-white text-sm">{bus.name || 'Express Bus'}</p>
                    <span className="text-[10px] text-indigo-400">{bus.bus_type}</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <span className="text-slate-500">Route</span>
                    <p className="font-bold text-white text-sm">{route.source} → {route.destination}</p>
                    <span className="text-[10px] text-slate-400">Date: {schedule.date} @ {schedule.departure_time}</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <span className="text-slate-500">Booked Seats</span>
                    <p className="font-bold text-emerald-400 text-sm">{b.seats_list ? b.seats_list.join(', ') : 'N/A'}</p>
                    <span className="text-[10px] text-slate-400">Passengers: {b.passengers ? b.passengers.length : 0}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
                  {isConfirmed && (
                    <>
                      <button
                        onClick={() => handleCancelBooking(b.id)}
                        disabled={cancellingId === b.id}
                        className="px-4 py-2 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 hover:bg-rose-900/40 text-xs font-semibold transition flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        {cancellingId === b.id ? 'Cancelling...' : 'Cancel Ticket'}
                      </button>

                      <button
                        onClick={() => handleDownloadPDF(b.id, b.pnr)}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition flex items-center gap-1.5"
                      >
                        <Download className="w-4 h-4" /> Download PDF Ticket
                      </button>
                    </>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
