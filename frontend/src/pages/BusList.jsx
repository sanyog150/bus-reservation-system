import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Bus, Clock, MapPin, Wifi, Zap, ChevronDown, ChevronUp, AlertCircle, Sparkles, Filter } from 'lucide-react';
import api from '../api/axios';
import { SeatMap } from '../components/SeatMap';

export const BusList = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const sourceParam = searchParams.get('source') || '';
  const destinationParam = searchParams.get('destination') || '';
  const dateParam = searchParams.get('date') || '';

  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active seat selection state
  const [expandedScheduleId, setExpandedScheduleId] = useState(null);
  const [seatMapData, setSeatMapData] = useState({ schedule: null, seats: [] });
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loadingSeats, setLoadingSeats] = useState(false);

  // Filter states
  const [typeFilter, setTypeFilter] = useState('ALL');

  useEffect(() => {
    const fetchSchedules = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams();
        if (sourceParam) query.append('source', sourceParam);
        if (destinationParam) query.append('destination', destinationParam);
        if (dateParam) query.append('date', dateParam);

        const res = await api.get(`/schedules/?${query.toString()}`);
        const results = res.data.results ? res.data.results : res.data;
        setSchedules(results);
      } catch (err) {
        console.error("Error loading bus schedules", err);
        setError("Failed to fetch schedules. Please ensure backend server is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchSchedules();
  }, [sourceParam, destinationParam, dateParam]);

  const handleToggleSeats = async (scheduleId) => {
    if (expandedScheduleId === scheduleId) {
      setExpandedScheduleId(null);
      setSelectedSeats([]);
      return;
    }

    setExpandedScheduleId(scheduleId);
    setSelectedSeats([]);
    setLoadingSeats(true);

    try {
      const res = await api.get(`/schedules/${scheduleId}/seats/`);
      setSeatMapData(res.data);
    } catch (err) {
      console.error("Failed to load seats layout", err);
    } finally {
      setLoadingSeats(false);
    }
  };

  const handleSeatToggle = (seatNum) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatNum)) {
        return prev.filter((s) => s !== seatNum);
      } else {
        if (prev.length >= 6) {
          alert("Maximum 6 seats per booking allowed.");
          return prev;
        }
        return [...prev, seatNum];
      }
    });
  };

  const handleProceedToCheckout = (schedule) => {
    navigate('/checkout', {
      state: {
        schedule,
        selectedSeats
      }
    });
  };

  const filteredSchedules = schedules.filter((s) => {
    if (typeFilter === 'ALL') return true;
    if (typeFilter === 'SLEEPER') return s.bus_details?.bus_type?.toLowerCase().includes('sleeper');
    if (typeFilter === 'SEATER') return s.bus_details?.bus_type?.toLowerCase().includes('seater');
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Search Summary */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">Search Results</span>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2 mt-0.5">
            <span>{sourceParam || 'All Cities'}</span>
            <span className="text-slate-500">→</span>
            <span>{destinationParam || 'All Destinations'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Travel Date: <span className="text-slate-200 font-medium">{dateParam || 'Any Date'}</span>
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setTypeFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              typeFilter === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            All Buses
          </button>
          <button
            onClick={() => setTypeFilter('SLEEPER')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              typeFilter === 'SLEEPER' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sleeper
          </button>
          <button
            onClick={() => setTypeFilter('SEATER')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              typeFilter === 'SEATER' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Seater
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-16 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-slate-400">Searching available buses across operators...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* No Results */}
      {!loading && !error && filteredSchedules.length === 0 && (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
          <Bus className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Buses Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            We couldn't find any bus schedules matching your search parameters. Try searching for different cities or dates.
          </p>
        </div>
      )}

      {/* Schedule Cards List */}
      <div className="space-y-6">
        {filteredSchedules.map((schedule) => {
          const isExpanded = expandedScheduleId === schedule.id;
          const bus = schedule.bus_details || {};
          const route = schedule.route_details || {};

          return (
            <div
              key={schedule.id}
              className="glass-card rounded-3xl border border-slate-800 hover:border-slate-700 transition overflow-hidden shadow-xl"
            >
              {/* Main Card Body */}
              <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Operator Info */}
                <div className="lg:col-span-4 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <Bus className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{bus.name}</h3>
                      <span className="text-xs text-indigo-400 font-medium">{bus.bus_type}</span>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {bus.amenities && bus.amenities.map((item, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Timing & Route */}
                <div className="lg:col-span-5 flex items-center justify-between px-4 border-y lg:border-y-0 lg:border-x border-slate-800/80 py-4 lg:py-0">
                  <div className="text-left">
                    <span className="text-xs text-slate-400 block">{schedule.date}</span>
                    <span className="text-lg font-bold text-white">{schedule.departure_time}</span>
                    <span className="text-xs text-slate-300 font-semibold block">{route.source}</span>
                  </div>

                  <div className="flex flex-col items-center px-4">
                    <span className="text-[10px] font-semibold text-slate-500">{route.estimated_duration}</span>
                    <div className="w-24 h-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 relative my-1">
                      <div className="w-2 h-2 rounded-full bg-indigo-400 absolute -top-0.5 left-0"></div>
                      <div className="w-2 h-2 rounded-full bg-cyan-400 absolute -top-0.5 right-0"></div>
                    </div>
                    <span className="text-[9px] text-slate-400">{route.distance_km} KM</span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">{schedule.date}</span>
                    <span className="text-lg font-bold text-white">{schedule.arrival_time}</span>
                    <span className="text-xs text-slate-300 font-semibold block">{route.destination}</span>
                  </div>
                </div>

                {/* Price & Action */}
                <div className="lg:col-span-3 flex flex-col items-end justify-center space-y-3">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Starts from</span>
                    <span className="text-2xl font-black text-emerald-400">₹{schedule.fare}</span>
                    <span className="text-[10px] text-indigo-300 block">{schedule.available_seats} seats left</span>
                  </div>

                  <button
                    onClick={() => handleToggleSeats(schedule.id)}
                    className={`w-full px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg transition flex items-center justify-center gap-2 ${
                      isExpanded
                        ? 'bg-slate-800 text-slate-200 border border-slate-700'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                    }`}
                  >
                    {isExpanded ? 'Hide Seats' : 'View Seats'}
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

              </div>

              {/* Collapsible Seat Map View */}
              {isExpanded && (
                <div className="border-t border-slate-800 p-6 bg-slate-950/60 animate-fade-in">
                  {loadingSeats ? (
                    <div className="py-8 text-center space-y-2">
                      <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="text-xs text-slate-400">Loading seat matrix...</p>
                    </div>
                  ) : (
                    <SeatMap
                      schedule={schedule}
                      seats={seatMapData.seats}
                      selectedSeats={selectedSeats}
                      onSeatToggle={handleSeatToggle}
                      onProceed={() => handleProceedToCheckout(schedule)}
                    />
                  )}
                </div>
              )}

            </div>
          );
        })}
      </div>

    </div>
  );
};
