"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import TopNavbar from "@/components/common/TopNavbar"
import AnimatedCard from "@/components/common/AnimatedCard"
import VisitTrendChart from "@/components/dashboard/VisitTrendChart"
import RecentActivity from "@/components/dashboard/RecentActivity"
import { 
  Calendar, Clock, User, Clipboard, 
  ChevronRight, ArrowUpRight, Plus, 
  Activity, Users, DollarSign, CalendarDays
} from "lucide-react"

export default function Dashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  // Form states matching the image
  const [reason, setReason] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (!user) {
      router.push("/login")
    }
  }, [user, router])

  if (!user) return null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <TopNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column - Main Content (Booking Form) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <AnimatedCard className="p-6" delay={0.1}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Total Patients</p>
                    <h3 className="text-2xl font-bold mt-1">1,284</h3>
                  </div>
                  <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg">
                    <Users className="h-5 w-5 text-blue-500" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-green-500 font-bold">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  12% increase
                </div>
              </AnimatedCard>

              <AnimatedCard className="p-6" delay={0.2}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Appointments</p>
                    <h3 className="text-2xl font-bold mt-1">42</h3>
                  </div>
                  <div className="p-2 bg-teal-50 dark:bg-teal-500/10 rounded-lg">
                    <CalendarDays className="h-5 w-5 text-teal-500" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-teal-500 font-bold">
                  <Clock className="h-3 w-3 mr-1" />
                  8 pending today
                </div>
              </AnimatedCard>

              <AnimatedCard className="p-6" delay={0.3}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Revenue</p>
                    <h3 className="text-2xl font-bold mt-1">$12.4k</h3>
                  </div>
                  <div className="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-lg">
                    <DollarSign className="h-5 w-5 text-amber-500" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-green-500 font-bold">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  8% growth
                </div>
              </AnimatedCard>
            </div>

            {/* Main Booking Form (Matching Image) */}
            <AnimatedCard className="p-8" delay={0.4}>
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-teal-500 text-white rounded-2xl shadow-lg shadow-teal-500/20">
                  <Plus className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Schedule New Appointment</h2>
                  <p className="text-sm text-slate-500 font-medium">Create a clinical consultation entry</p>
                </div>
              </div>

              <form className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Reason for Visit</label>
                  <input 
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Brief description of the reason for appointment"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Additional Notes</label>
                  <textarea 
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any additional information, special requirements, or medical history notes..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-teal-500 outline-none transition-all resize-none"
                  />
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-4">
                  <button 
                    type="button"
                    className="flex-1 px-6 py-4 rounded-xl border border-slate-200 dark:border-slate-800 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-4 rounded-xl bg-teal-500 text-white font-black shadow-xl shadow-teal-500/20 hover:bg-teal-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Activity className="h-5 w-5" />
                    Schedule Appointment
                  </button>
                </div>
              </form>
            </AnimatedCard>

            {/* Visit Trend Chart */}
            <AnimatedCard className="p-8" delay={0.5}>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold">Patient Visit Trends</h3>
                  <p className="text-sm text-slate-500 font-medium">Weekly clinical traffic analysis</p>
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1.5 text-xs font-bold rounded-lg bg-teal-500/10 text-teal-600">Weekly</button>
                  <button className="px-3 py-1.5 text-xs font-bold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">Monthly</button>
                </div>
              </div>
              <VisitTrendChart />
            </AnimatedCard>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* User Profile Summary */}
            <AnimatedCard className="p-6 text-center" delay={0.2}>
              <div className="h-20 w-20 mx-auto rounded-3xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-xl mb-4">
                <span className="text-2xl font-black text-teal-700 dark:text-teal-400">
                  {user?.name?.substring(0, 2) || "DR"}
                </span>
              </div>
              <h3 className="text-xl font-black">{user?.name || "Dr. Medical Professional"}</h3>
              <p className="text-sm text-teal-500 font-bold uppercase tracking-widest mt-1">{user?.role || "Specialist"}</p>
              
              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                <div className="text-center">
                  <p className="text-lg font-bold">12</p>
                  <p className="text-xs text-slate-400 uppercase font-black tracking-tighter">Tasks</p>
                </div>
                <div className="text-center border-l border-slate-100 dark:border-slate-800">
                  <p className="text-lg font-bold">4.9</p>
                  <p className="text-xs text-slate-400 uppercase font-black tracking-tighter">Rating</p>
                </div>
              </div>
            </AnimatedCard>

            {/* Recent Activity Feed */}
            <AnimatedCard className="p-6" delay={0.6}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">Recent Activity</h3>
                <button className="text-xs font-bold text-teal-500 hover:underline flex items-center gap-1">
                  View All <ChevronRight className="h-3 w-3" />
                </button>
              </div>
              <RecentActivity />
            </AnimatedCard>

            {/* Quick Actions */}
            <AnimatedCard className="p-6 bg-teal-600 text-white border-none shadow-teal-500/20" delay={0.7}>
              <h3 className="text-lg font-black mb-2">Upgrade System</h3>
              <p className="text-sm text-teal-100 font-medium mb-6">Access advanced analytics and tele-medicine features today.</p>
              <button className="w-full py-3 bg-white text-teal-600 font-black rounded-xl hover:bg-teal-50 shadow-lg transition-all">
                Get Started
              </button>
            </AnimatedCard>

          </div>
        </div>
      </main>
    </div>
  )
}
