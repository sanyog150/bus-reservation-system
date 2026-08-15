import React from 'react';
import { Bus, Shield, Clock, Wifi, Zap, Award } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/80 backdrop-blur-md pt-12 pb-8 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-600 text-white">
                <Bus className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">VeloxBus</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              India's premier next-generation intercity bus booking platform. Safe, real-time seat allocation with instant refund policy.
            </p>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Why Book With Us</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-indigo-400" /> Safe & Secure Payments
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" /> On-Time Guarantee
              </li>
              <li className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-cyan-400" /> Live Tracking & Amenities
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> Instant PDF E-Ticket
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Top Routes</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/?source=Mumbai&destination=Goa" className="hover:text-indigo-400 transition">Mumbai → Goa</a></li>
              <li><a href="/?source=Bangalore&destination=Chennai" className="hover:text-indigo-400 transition">Bangalore → Chennai</a></li>
              <li><a href="/?source=Delhi&destination=Jaipur" className="hover:text-indigo-400 transition">Delhi → Jaipur</a></li>
              <li><a href="/?source=Hyderabad&destination=Bangalore" className="hover:text-indigo-400 transition">Hyderabad → Bangalore</a></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Support & Trust</h4>
            <p className="text-sm text-slate-400 mb-3">24/7 Dedicated Passenger Helpdesk</p>
            <div className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <p className="text-indigo-400 font-semibold mb-1">Email Support</p>
              <p className="text-slate-300">support@veloxbus.com</p>
            </div>
          </div>

        </div>

        <div className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 VeloxBus Reservation Systems. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Powered by Neon PostgreSQL & Django REST</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
