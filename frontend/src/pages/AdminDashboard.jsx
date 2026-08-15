import React, { useState, useEffect } from 'react';
import { ShieldCheck, Bus, MapPin, Calendar, DollarSign, Users, Plus, Trash2, RefreshCw, CheckCircle2, Search } from 'lucide-react';
import api from '../api/axios';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, buses, routes, schedules, bookings
  const [stats, setStats] = useState(null);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // Forms states
  const [newBus, setNewBus] = useState({ bus_number: '', name: '', bus_type: 'AC Sleeper', total_seats: 30, amenities: 'WiFi, Charging Port, Blanket' });
  const [newRoute, setNewRoute] = useState({ source: '', destination: '', distance_km: 300, estimated_duration: '6h 00m' });
  const [newSchedule, setNewSchedule] = useState({ bus: '', route: '', date: '', departure_time: '21:00', arrival_time: '06:00', fare: 1000 });

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, busesRes, routesRes, schedsRes] = await Promise.all([
        api.get('/admin/dashboard/'),
        api.get('/buses/'),
        api.get('/routes/'),
        api.get('/schedules/'),
      ]);
      setStats(statsRes.data);
      setBuses(busesRes.data.results ? busesRes.data.results : busesRes.data);
      setRoutes(routesRes.data.results ? routesRes.data.results : routesRes.data);
      setSchedules(schedsRes.data.results ? schedsRes.data.results : schedsRes.data);
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleAddBus = async (e) => {
    e.preventDefault();
    try {
      const amenitiesList = newBus.amenities.split(',').map((s) => s.trim()).filter(Boolean);
      await api.post('/buses/', { ...newBus, amenities: amenitiesList });
      setMessage("New bus added successfully!");
      setNewBus({ bus_number: '', name: '', bus_type: 'AC Sleeper', total_seats: 30, amenities: 'WiFi, Charging Port, Blanket' });
      fetchAdminData();
    } catch (err) {
      alert("Failed to add bus: " + JSON.stringify(err.response?.data || err.message));
    }
  };

  const handleDeleteBus = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bus?")) return;
    try {
      await api.delete(`/buses/${id}/`);
      fetchAdminData();
    } catch (err) {
      alert("Failed to delete bus.");
    }
  };

  const handleAddRoute = async (e) => {
    e.preventDefault();
    try {
      await api.post('/routes/', newRoute);
      setMessage("New route defined successfully!");
      setNewRoute({ source: '', destination: '', distance_km: 300, estimated_duration: '6h 00m' });
      fetchAdminData();
    } catch (err) {
      alert("Failed to add route: " + JSON.stringify(err.response?.data || err.message));
    }
  };

  const handleDeleteRoute = async (id) => {
    if (!window.confirm("Are you sure you want to delete this route?")) return;
    try {
      await api.delete(`/routes/${id}/`);
      fetchAdminData();
    } catch (err) {
      alert("Failed to delete route.");
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    if (!newSchedule.bus || !newSchedule.route || !newSchedule.date) {
      alert("Please select bus, route, and travel date.");
      return;
    }

    try {
      await api.post('/schedules/', newSchedule);
      setMessage("New schedule created successfully!");
      fetchAdminData();
    } catch (err) {
      alert("Failed to create schedule: " + JSON.stringify(err.response?.data || err.message));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Operator Portal
          </div>
          <h1 className="text-2xl font-black text-white">Admin Management Dashboard</h1>
          <p className="text-xs text-slate-400">Manage fleet, intercity routes, travel schedules, and revenue reports</p>
        </div>

        <button
          onClick={fetchAdminData}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-2 text-xs font-semibold"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Stats
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs">
          {message}
        </div>
      )}

      {/* Analytics Metric Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-emerald-400">
              <span className="text-xs font-bold text-slate-400">Total Revenue</span>
              <DollarSign className="w-5 h-5" />
            </div>
            <p className="text-2xl font-black text-white">₹{stats.total_revenue}</p>
            <span className="text-[10px] text-emerald-400">{stats.confirmed_bookings} confirmed bookings</span>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-indigo-400">
              <span className="text-xs font-bold text-slate-400">Total Bookings</span>
              <Users className="w-5 h-5" />
            </div>
            <p className="text-2xl font-black text-white">{stats.total_bookings}</p>
            <span className="text-[10px] text-slate-400">{stats.cancelled_bookings} cancelled</span>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-cyan-400">
              <span className="text-xs font-bold text-slate-400">Active Fleet</span>
              <Bus className="w-5 h-5" />
            </div>
            <p className="text-2xl font-black text-white">{stats.total_buses}</p>
            <span className="text-[10px] text-cyan-400">{buses.length} buses registered</span>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-purple-400">
              <span className="text-xs font-bold text-slate-400">Active Routes</span>
              <MapPin className="w-5 h-5" />
            </div>
            <p className="text-2xl font-black text-white">{stats.total_routes}</p>
            <span className="text-[10px] text-purple-400">{stats.total_schedules} active schedules</span>
          </div>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'overview'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white bg-slate-900/60'
          }`}
        >
          Overview & Recent Bookings
        </button>

        <button
          onClick={() => setActiveTab('buses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'buses'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white bg-slate-900/60'
          }`}
        >
          Manage Buses ({buses.length})
        </button>

        <button
          onClick={() => setActiveTab('routes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'routes'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white bg-slate-900/60'
          }`}
        >
          Manage Routes ({routes.length})
        </button>

        <button
          onClick={() => setActiveTab('schedules')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'schedules'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white bg-slate-900/60'
          }`}
        >
          Create Schedules ({schedules.length})
        </button>
      </div>

      {/* TAB CONTENT: Overview */}
      {activeTab === 'overview' && stats && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white">Recent System Bookings</h3>
          
          <div className="rounded-2xl border border-slate-800 overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-3">PNR</th>
                  <th className="p-3">User</th>
                  <th className="p-3">Schedule</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {stats.recent_bookings && stats.recent_bookings.map((b) => (
                  <tr key={b.id} className="text-slate-200">
                    <td className="p-3 font-mono font-bold text-indigo-400">{b.pnr}</td>
                    <td className="p-3">{b.user_details?.username}</td>
                    <td className="p-3">{b.schedule_details?.route_details?.source} → {b.schedule_details?.route_details?.destination}</td>
                    <td className="p-3 font-bold text-emerald-400">₹{b.total_amount}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        b.status === 'CONFIRMED' ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{new Date(b.booking_date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Buses */}
      {activeTab === 'buses' && (
        <div className="space-y-6">
          {/* Add Bus Form */}
          <form onSubmit={handleAddBus} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-400" /> Add New Bus to Fleet
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Bus Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MH-12-AB-9999"
                  value={newBus.bus_number}
                  onChange={(e) => setNewBus({ ...newBus, bus_number: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Bus / Operator Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Travels"
                  value={newBus.name}
                  onChange={(e) => setNewBus({ ...newBus, name: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Bus Type</label>
                <select
                  value={newBus.bus_type}
                  onChange={(e) => setNewBus({ ...newBus, bus_type: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl bg-slate-900"
                >
                  <option value="AC Sleeper">AC Sleeper</option>
                  <option value="Non-AC Sleeper">Non-AC Sleeper</option>
                  <option value="AC Seater">AC Seater</option>
                  <option value="Volvo Multi-Axle AC">Volvo Multi-Axle AC</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Total Seats</label>
                <input
                  type="number"
                  required
                  value={newBus.total_seats}
                  onChange={(e) => setNewBus({ ...newBus, total_seats: parseInt(e.target.value) || 30 })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">
                Save Bus
              </button>
            </div>
          </form>

          {/* Bus List */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">Fleet Inventory</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {buses.map((b) => (
                <div key={b.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-white text-sm">{b.name}</h4>
                    <p className="text-indigo-400">{b.bus_number} • {b.bus_type}</p>
                    <span className="text-slate-400">Total Seats: {b.total_seats}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteBus(b.id)}
                    className="p-2 text-rose-400 hover:bg-rose-950/40 rounded-lg"
                    title="Delete Bus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Routes */}
      {activeTab === 'routes' && (
        <div className="space-y-6">
          <form onSubmit={handleAddRoute} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-400" /> Define New Intercity Route
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Source City</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pune"
                  value={newRoute.source}
                  onChange={(e) => setNewRoute({ ...newRoute, source: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Destination City</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nagpur"
                  value={newRoute.destination}
                  onChange={(e) => setNewRoute({ ...newRoute, destination: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Distance (KM)</label>
                <input
                  type="number"
                  required
                  value={newRoute.distance_km}
                  onChange={(e) => setNewRoute({ ...newRoute, distance_km: parseFloat(e.target.value) || 0 })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Est. Duration</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 7h 30m"
                  value={newRoute.estimated_duration}
                  onChange={(e) => setNewRoute({ ...newRoute, estimated_duration: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">
                Save Route
              </button>
            </div>
          </form>

          {/* Routes List */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">Active Routes Directory</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routes.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-white text-sm">{r.source} → {r.destination}</h4>
                    <p className="text-slate-400">{r.distance_km} KM • Est. {r.estimated_duration}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteRoute(r.id)}
                    className="p-2 text-rose-400 hover:bg-rose-950/40 rounded-lg"
                    title="Delete Route"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Schedules */}
      {activeTab === 'schedules' && (
        <div className="space-y-6">
          <form onSubmit={handleAddSchedule} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-400" /> Create Bus Travel Schedule
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Select Bus</label>
                <select
                  required
                  value={newSchedule.bus}
                  onChange={(e) => setNewSchedule({ ...newSchedule, bus: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl bg-slate-900"
                >
                  <option value="">-- Choose Bus --</option>
                  {buses.map((b) => (
                    <option key={b.id} value={b.id}>{b.name} ({b.bus_number})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Select Route</label>
                <select
                  required
                  value={newSchedule.route}
                  onChange={(e) => setNewSchedule({ ...newSchedule, route: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl bg-slate-900"
                >
                  <option value="">-- Choose Route --</option>
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>{r.source} → {r.destination}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Travel Date</label>
                <input
                  type="date"
                  required
                  value={newSchedule.date}
                  onChange={(e) => setNewSchedule({ ...newSchedule, date: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Departure Time</label>
                <input
                  type="time"
                  required
                  value={newSchedule.departure_time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, departure_time: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Arrival Time</label>
                <input
                  type="time"
                  required
                  value={newSchedule.arrival_time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, arrival_time: e.target.value })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Ticket Fare (₹)</label>
                <input
                  type="number"
                  required
                  value={newSchedule.fare}
                  onChange={(e) => setNewSchedule({ ...newSchedule, fare: parseFloat(e.target.value) || 0 })}
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">
                Publish Schedule
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
