import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bus, User, Calendar, Clock, MapPin, CreditCard, ShieldCheck, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PaymentModal } from '../components/PaymentModal';

export const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { schedule, selectedSeats = [] } = location.state || {};

  if (!schedule || selectedSeats.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Seats Selected</h2>
        <p className="text-xs text-slate-400">Please select seats from the bus search page before proceeding to checkout.</p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs"
        >
          Return to Bus Search
        </button>
      </div>
    );
  }

  // Initialize passenger state per selected seat
  const [passengers, setPassengers] = useState(() =>
    selectedSeats.map((seatNum) => ({
      seat_number: seatNum,
      name: user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username : '',
      age: 25,
      gender: 'Male',
    }))
  );

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const farePerSeat = parseFloat(schedule.fare);
  const totalAmount = farePerSeat * selectedSeats.length;

  const handlePassengerChange = (index, field, value) => {
    setPassengers((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  const handleInitiatePayment = (e) => {
    e.preventDefault();

    // Validate passengers
    for (let p of passengers) {
      if (!p.name || p.name.trim() === '') {
        setError(`Please enter passenger name for seat ${p.seat_number}`);
        return;
      }
      if (!p.age || p.age <= 0) {
        setError(`Please enter a valid age for seat ${p.seat_number}`);
        return;
      }
    }

    setError(null);
    if (!user) {
      navigate('/login', { state: { from: location.pathname, checkoutState: location.state } });
      return;
    }

    setPaymentModalOpen(true);
  };

  const handlePaymentSuccess = async (paymentMethod) => {
    setSubmitting(true);
    try {
      const payload = {
        schedule_id: schedule.id,
        seat_numbers: selectedSeats,
        passengers: passengers,
        payment_method: paymentMethod,
      };

      const res = await api.post('/bookings/', payload);
      setPaymentModalOpen(false);
      navigate('/confirmation', { state: { booking: res.data } });
    } catch (err) {
      console.error("Booking API error", err);
      setPaymentModalOpen(false);
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError("Failed to create booking. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const bus = schedule.bus_details || {};
  const route = schedule.route_details || {};

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Passenger Details & Review</h1>
        <p className="text-xs text-slate-400">Complete passenger details for seat assignment</p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Form Column */}
        <form onSubmit={handleInitiatePayment} className="lg:col-span-8 space-y-6">
          
          {/* Passenger Input Cards */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-400" />
              Passenger Information
            </h3>

            {passengers.map((p, idx) => (
              <div key={p.seat_number} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-indigo-400">
                    Seat Number: <span className="text-emerald-400">{p.seat_number}</span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-semibold">Passenger #{idx + 1}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  {/* Name */}
                  <div className="sm:col-span-6 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Full Name</label>
                    <input
                      type="text"
                      required
                      value={p.name}
                      onChange={(e) => handlePassengerChange(idx, 'name', e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full glass-input px-3 py-2 rounded-xl text-xs"
                    />
                  </div>

                  {/* Age */}
                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Age</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      value={p.age}
                      onChange={(e) => handlePassengerChange(idx, 'age', parseInt(e.target.value) || '')}
                      className="w-full glass-input px-3 py-2 rounded-xl text-xs"
                    />
                  </div>

                  {/* Gender */}
                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Gender</label>
                    <select
                      value={p.gender}
                      onChange={(e) => handlePassengerChange(idx, 'gender', e.target.value)}
                      className="w-full glass-input px-3 py-2 rounded-xl text-xs bg-slate-900"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Action Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 text-slate-950 font-black text-base shadow-2xl shadow-emerald-500/25 transition transform active:scale-95 flex items-center justify-center gap-2"
          >
            <CreditCard className="w-5 h-5" />
            Proceed to Payment (₹{totalAmount})
          </button>

        </form>

        {/* Right Fare & Journey Summary */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 sticky top-24">
            <h3 className="text-base font-bold text-white pb-3 border-b border-slate-800">
              Booking Summary
            </h3>

            {/* Journey info */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3">
                <Bus className="w-5 h-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="font-bold text-white">{bus.name}</p>
                  <p className="text-slate-400">{bus.bus_type}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Route</span>
                  <span className="font-semibold text-slate-200">{route.source} → {route.destination}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Date</span>
                  <span className="font-semibold text-slate-200">{schedule.date}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Time</span>
                  <span className="font-semibold text-slate-200">{schedule.departure_time}</span>
                </div>
              </div>
            </div>

            {/* Fare Calculation */}
            <div className="space-y-2 text-xs pt-3 border-t border-slate-800">
              <div className="flex justify-between text-slate-400">
                <span>Base Fare ({selectedSeats.length} seats)</span>
                <span>₹{totalAmount}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Taxes & GST</span>
                <span className="text-emerald-400">Included</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-slate-800">
                <span>Total Amount</span>
                <span className="text-emerald-400 text-lg">₹{totalAmount}</span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Payment Gateway Modal */}
      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        totalAmount={totalAmount}
        onPaymentSuccess={handlePaymentSuccess}
      />

    </div>
  );
};
