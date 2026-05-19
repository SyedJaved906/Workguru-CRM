

import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { Job, Client, Cleaner } from '../../types';
import { JobStatus } from '../../types';
import { Icons } from '../ui/Icons';

interface DashboardProps {
  jobs: Job[];
  clients: Client[];
  cleaners: Cleaner[];
  clientMap: Map<string, Client>;
  cleanerMap: Map<string, Cleaner>;
}

interface StatCardProps {
  icon: React.ReactElement;
  title: string;
  value: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm flex items-center space-x-4">
    <div className="bg-brand-100 p-3 rounded-full">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ jobs, clients, cleaners, clientMap, cleanerMap }) => {
  const totalRevenue = useMemo(() =>
    jobs
      .filter(j => j.status === JobStatus.Completed || j.status === JobStatus.Invoiced)
      .reduce((sum, j) => sum + j.value, 0),
    [jobs]
  );

  const scheduledJobsValue = useMemo(() =>
    jobs
      .filter(j => j.status === JobStatus.Scheduled)
      .reduce((sum, j) => sum + j.value, 0),
    [jobs]
  );
  
  const jobStatusData = useMemo(() => {
    const statusCounts = jobs.reduce((acc, job) => {
      acc[job.status] = (acc[job.status] || 0) + 1;
      return acc;
    }, {} as Record<JobStatus, number>);

    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, [jobs]);
  
  const COLORS = ['#0ea5e9', '#f97316', '#10b981', '#6366f1', '#ec4899', '#ef4444'];

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();

  const jobsByDate = useMemo(() => {
    const map = new Map<string, Job[]>();
    jobs.forEach(job => {
      const jobDay = new Date(job.jobDate).toDateString();
      if (!map.has(jobDay)) {
        map.set(jobDay, []);
      }
      map.get(jobDay)?.push(job);
    });
    return map;
  }, [jobs]);

  const selectedDateJobs = useMemo(() => {
    return jobsByDate.get(selectedDate.toDateString()) || [];
  }, [selectedDate, jobsByDate]);
  
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const renderCalendar = () => {
    const calendarDays = [];
    // Add empty cells for days before the 1st of the month
    for (let i = 0; i < firstDayOfMonth.getDay(); i++) {
      calendarDays.push(<div key={`empty-${i}`} className="border-r border-b border-slate-200"></div>);
    }
    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateString = date.toDateString();
      const hasJobs = jobsByDate.has(dateString);
      const isSelected = dateString === selectedDate.toDateString();
      const isToday = dateString === new Date().toDateString();

      calendarDays.push(
        <div 
          key={day} 
          className={`p-2 border-r border-b border-slate-200 cursor-pointer transition-colors ${isSelected ? 'bg-brand-100' : 'hover:bg-slate-50'}`}
          onClick={() => setSelectedDate(date)}
        >
          <div className={`flex items-center justify-center h-6 w-6 rounded-full text-sm ${isToday ? 'bg-brand-500 text-white' : 'text-slate-700'}`}>
            {day}
          </div>
          {hasJobs && <div className="mt-1 mx-auto h-1.5 w-1.5 bg-blue-500 rounded-full"></div>}
        </div>
      );
    }
    return calendarDays;
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Icons.dollar className="h-6 w-6 text-brand-600" />} title="Revenue (Completed)" value={`$${totalRevenue.toLocaleString()}`} />
        <StatCard icon={<Icons.deals className="h-6 w-6 text-brand-600" />} title="Scheduled Jobs Value" value={`$${scheduledJobsValue.toLocaleString()}`} />
        <StatCard icon={<Icons.contacts className="h-6 w-6 text-brand-600" />} title="Total Clients" value={String(clients.length)} />
        <StatCard icon={<Icons.contacts className="h-6 w-6 text-brand-600" />} title="Total Cleaners" value={String(cleaners.length)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold mb-4 text-slate-900">Jobs by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={jobStatusData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
              <XAxis dataKey="name" tick={{ fill: '#334155' }} className="text-xs" />
              <YAxis tick={{ fill: '#334155' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  borderColor: 'rgba(128, 128, 128, 0.2)',
                  color: '#334155',
                  borderRadius: '0.5rem'
                }}
              />
              <Bar dataKey="value" fill="#0ea5e9" name="Jobs" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
           <h2 className="text-lg font-semibold mb-4 text-slate-900">Job Status Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={jobStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  // FIX: The `percent` property from recharts can be undefined. Coalesce to 0 to prevent a TypeError during multiplication.
                  label={({ name, percent }) => `${name} ${Math.round((percent ?? 0) * 100)}%`}
                >
                  {jobStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                 <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      borderColor: 'rgba(128, 128, 128, 0.2)',
                      color: '#334155',
                      borderRadius: '0.5rem'
                    }}
                  />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Upcoming Bookings</h2>
            <div className="flex items-center space-x-2">
              <button onClick={handlePrevMonth} className="p-1 rounded-full hover:bg-slate-100"><Icons.chevronLeft className="h-5 w-5 text-slate-500" /></button>
              <span className="text-sm font-medium text-slate-800">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
              <button onClick={handleNextMonth} className="p-1 rounded-full hover:bg-slate-100"><Icons.chevronRight className="h-5 w-5 text-slate-500" /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-center text-xs font-medium text-slate-500">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="py-2 border-b border-slate-200">{day}</div>)}
          </div>
          <div className="grid grid-cols-7 border-t border-l border-slate-200">
            {renderCalendar()}
          </div>
        </div>
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Jobs for <span className="text-brand-600">{selectedDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
          </h2>
          <div className="mt-4 space-y-3 max-h-[295px] overflow-y-auto pr-2">
            {selectedDateJobs.length > 0 ? selectedDateJobs.map(job => (
              <div key={job.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <p className="font-semibold text-sm text-slate-800">{job.title}</p>
                <p className="text-xs text-slate-500">Client: {clientMap.get(job.clientId)?.name || 'N/A'}</p>
                <p className="text-xs text-slate-500">Cleaner: {cleanerMap.get(job.assignedCleanerId)?.name || 'N/A'}</p>
              </div>
            )) : (
              <div className="flex items-center justify-center h-full pt-10">
                <p className="text-sm text-slate-500">No jobs scheduled for this day.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
