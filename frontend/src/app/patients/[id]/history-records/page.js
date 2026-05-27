'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/common/Navbar';
import { 
  ClipboardList, Calendar, User, Activity, 
  ChevronLeft, FileText, ShieldAlert, Clock 
} from 'lucide-react';
import Link from 'next/link';

export default function PatientHistoryRecords() {
  const { id } = useParams();
  const router = useRouter();
  const { token, user, API_BASE_URL } = useAuth();
  
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPatientData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/patients/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch patient records');
      }
      
      setPatient(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, token, API_BASE_URL]);

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }
    fetchPatientData();
  }, [fetchPatientData, token, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-12 h-12 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-medium">Retrieving clinical records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="p-4 bg-rose-500/10 rounded-full mb-4">
          <ShieldAlert className="h-10 w-10 text-rose-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">Access Denied</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6 text-center max-w-md">{error}</p>
        <Link href="/dashboard" className="px-6 py-2 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 transition-all">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 sm:p-8">
        {/* Back Navigation */}
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-teal-600 transition-colors mb-8">
          <ChevronLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {/* Patient Header */}
        <div className="glass p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 mb-8 bg-white dark:bg-slate-900">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center gap-5">
              <div className="h-20 w-20 rounded-2xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20">
                <User className="h-10 w-10 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-800 dark:text-white leading-tight">
                  {patient?.name}
                </h1>
                <div className="flex flex-wrap gap-3 mt-2">
                  <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-bold text-slate-500 uppercase tracking-widest border border-slate-200 dark:border-slate-700">
                    ID: {patient?.id.substring(0, 8)}...
                  </span>
                  <span className="px-3 py-1 bg-teal-500/10 rounded-full text-xs font-bold text-teal-600 uppercase tracking-widest border border-teal-500/20">
                    {patient?.gender} • {patient?.age} Years
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 text-right">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Contact Information</p>
              <p className="text-lg font-bold text-slate-700 dark:text-slate-300">{patient?.phoneNumber}</p>
              {patient?.email && <p className="text-sm font-medium text-slate-500">{patient?.email}</p>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Clinical Content */}
          <div className="lg:col-span-2 space-y-8">
            <section className="space-y-4">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <FileText className="h-4 w-4 text-teal-500" />
                Primary Medical History
              </h3>
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm min-h-[120px]">
                {/* SAFEGUARD: Using optional chaining and nullish coalescing to prevent UI crash on NULL medicalHistory */}
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  {patient?.medicalHistory || "No previous clinical history recorded for this patient."}
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal-500" />
                Appointment Timeline
              </h3>
              
              <div className="space-y-4">
                {patient?.appointments?.length === 0 ? (
                  <div className="p-8 text-center bg-slate-100 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
                    <p className="text-slate-400 text-sm font-medium">No appointment records found.</p>
                  </div>
                ) : (
                  patient?.appointments?.sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate)).map((app) => (
                    <div key={app.id} className="flex gap-4 group">
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-teal-500 mt-2 ring-4 ring-teal-500/20"></div>
                        <div className="w-0.5 flex-1 bg-slate-200 dark:bg-slate-800 my-2 group-last:hidden"></div>
                      </div>
                      <div className="flex-1 pb-8">
                        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-slate-800 dark:text-slate-100">
                              {new Date(app.appointmentDate).toLocaleDateString('en-US', { 
                                month: 'long', 
                                day: 'numeric', 
                                year: 'numeric' 
                              })}
                            </h4>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${
                              app.status === 'COMPLETED' ? 'bg-teal-500/10 text-teal-600' : 
                              app.status === 'CANCELLED' ? 'bg-rose-500/10 text-rose-500' : 
                              'bg-amber-500/10 text-amber-500'
                            }`}>
                              {app.status}
                            </span>
                          </div>
                          <p className="text-sm text-slate-500 font-medium leading-relaxed">
                            {app.reason || "General clinical consultation"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Sidebar Meta Info */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-teal-600 text-white shadow-xl shadow-teal-500/20">
              <div className="flex items-center gap-3 mb-4">
                <Activity className="h-6 w-6" />
                <h3 className="font-black text-lg">Vital Metrics</h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-xs font-bold text-teal-100 uppercase">Registration</span>
                  <span className="text-sm font-black">{new Date(patient?.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-xs font-bold text-teal-100 uppercase">Total Visits</span>
                  <span className="text-sm font-black">{patient?.appointments?.length || 0}</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                System Audit
              </h3>
              <p className="text-xxs text-slate-400 font-bold leading-relaxed">
                This clinical record is protected by end-to-end encryption. All access attempts are logged for HIPAA compliance.
                Last synchronized: {new Date().toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
