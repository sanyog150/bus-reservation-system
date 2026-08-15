import React, { useState } from 'react';
import { Compass, Check, Lock, UserCheck, Layers } from 'lucide-react';

export const SeatMap = ({ schedule, seats = [], selectedSeats = [], onSeatToggle, onProceed }) => {
  const [activeDeck, setActiveDeck] = useState('lower');

  const fare = parseFloat(schedule?.fare || 0);
  const busType = schedule?.bus_details?.bus_type || '';
  const isSleeper = busType.toLowerCase().includes('sleeper');

  // Filter seats by deck
  const lowerSeats = seats.filter((s) => s.deck === 'lower');
  const upperSeats = seats.filter((s) => s.deck === 'upper');
  const activeDeckSeats = activeDeck === 'lower' ? lowerSeats : upperSeats;

  const totalSelectedFare = selectedSeats.length * fare;

  const renderSeatItem = (seat) => {
    const isSelected = selectedSeats.includes(seat.seat_number);
    const isBooked = seat.is_booked;

    let baseClass = "relative rounded-lg p-2 flex flex-col items-center justify-center transition-all cursor-pointer select-none text-xs font-semibold shadow-md ";

    if (isBooked) {
      baseClass += "bg-slate-800/80 border border-slate-700 text-slate-500 cursor-not-allowed opacity-60";
    } else if (isSelected) {
      baseClass += "bg-gradient-to-tr from-emerald-600 to-teal-500 text-white border border-emerald-400 ring-2 ring-emerald-400/50 scale-105";
    } else {
      baseClass += "bg-slate-900 border border-slate-700/80 text-slate-200 hover:border-indigo-500 hover:bg-slate-800/80";
    }

    return (
      <button
        key={seat.id}
        disabled={isBooked}
        onClick={() => onSeatToggle(seat.seat_number)}
        className={`${baseClass} ${isSleeper ? 'h-20 w-12' : 'h-12 w-12'}`}
        title={`Seat ${seat.seat_number} (${seat.seat_type}) - ₹${fare}`}
      >
        <span className="text-[11px] font-bold">{seat.seat_number}</span>
        <span className="text-[9px] text-slate-400 mt-0.5">
          {isBooked ? 'Booked' : `₹${fare}`}
        </span>
        {isSelected && (
          <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-emerald-400 text-slate-950 rounded-full flex items-center justify-center text-[10px] font-extrabold shadow">
            ✓
          </div>
        )}
      </button>
    );
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
      
      {/* Header & Legend */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            Select Seats
            <span className="text-xs font-normal text-slate-400">({busType})</span>
          </h3>
          <p className="text-xs text-slate-400">Click on available seats to add them to your reservation</p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-slate-900 border border-slate-700"></div>
            <span className="text-slate-300">Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-emerald-500"></div>
            <span className="text-slate-300">Selected</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-slate-800 opacity-60"></div>
            <span className="text-slate-400">Booked</span>
          </div>
        </div>
      </div>

      {/* Deck Selector for Sleeper */}
      {isSleeper && (
        <div className="flex items-center justify-center gap-2 p-1 bg-slate-900/80 rounded-xl max-w-xs mx-auto border border-slate-800">
          <button
            onClick={() => setActiveDeck('lower')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              activeDeck === 'lower'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Lower Deck
          </button>
          <button
            onClick={() => setActiveDeck('upper')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              activeDeck === 'upper'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Upper Deck
          </button>
        </div>
      )}

      {/* Bus Layout Container */}
      <div className="relative max-w-md mx-auto p-6 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-2xl">
        
        {/* Driver Cab Indicator */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800/80 px-2 text-slate-500">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">FRONT / CABIN</span>
          <div className="p-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400" title="Driver Cabin">
            <span className="text-xs font-bold px-1">🚘 DRIVER</span>
          </div>
        </div>

        {/* Seat Grid */}
        <div className="grid grid-cols-4 gap-3 justify-items-center">
          {activeDeckSeats.map((seat, index) => {
            // Add aisle space after 2nd column
            const showAisle = index % 4 === 2;
            return (
              <React.Fragment key={seat.id}>
                {showAisle && <div className="col-span-4 h-2"></div>}
                {renderSeatItem(seat)}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Seats Bottom Action Bar */}
      {selectedSeats.length > 0 && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in">
          <div>
            <p className="text-xs text-slate-400">Selected Seats ({selectedSeats.length})</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-base font-extrabold text-emerald-400">{selectedSeats.join(', ')}</span>
              <span className="text-xs text-slate-500">|</span>
              <span className="text-lg font-black text-white">₹{totalSelectedFare}</span>
            </div>
          </div>
          <button
            onClick={onProceed}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition transform active:scale-95 flex items-center justify-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            Proceed to Passenger Info
          </button>
        </div>
      )}
    </div>
  );
};
