import React, { useState, useMemo } from 'react';
import type { Job, Payment, Client, Cleaner } from '../../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from 'recharts';
import { Icons } from '../ui/Icons';

interface ReportsPageProps {
    jobs: Job[];
    payments: Payment[];
    clients: Client[];
    cleaners: Cleaner[];
}

type DateRange = '30d' | '6m' | 'all';

const StatCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
    </div>
);


const ChartContainer: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-lg font-semibold mb-4 text-slate-900">{title}</h2>
        <div style={{ width: '100%', height: 300 }}>
            {children}
        </div>
    </div>
);

const formatDateForChart = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

export const ReportsPage: React.FC<ReportsPageProps> = ({ jobs, payments, clients, cleaners }) => {
    const [dateRange, setDateRange] = useState<DateRange>('6m');

    const { filteredPayments, filteredJobs, filteredClients } = useMemo(() => {
        const now = new Date();
        let startDate = new Date(0);
        if (dateRange === '30d') {
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
        } else if (dateRange === '6m') {
            startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        }
        return {
          filteredPayments: payments.filter(p => new Date(p.paymentDate) >= startDate),
          filteredJobs: jobs.filter(j => new Date(j.jobDate) >= startDate),
          // Assuming clients have a creation date; for now, we'll just count all of them for simplicity
          // In a real app, clients would have a `createdAt` timestamp.
          filteredClients: clients, 
        };
    }, [dateRange, payments, jobs, clients]);

    const totalRevenue = useMemo(() => filteredPayments.reduce((sum, p) => sum + p.amount, 0), [filteredPayments]);
    const jobsCompleted = useMemo(() => filteredJobs.filter(j => j.status === 'Completed' || j.status === 'Invoiced').length, [filteredJobs]);
    const newClients = useMemo(() => filteredClients.length, [filteredClients]); // Placeholder logic


    const revenueData = useMemo(() => {
        const monthRevenue = filteredPayments.reduce((acc, payment) => {
            const month = formatDateForChart(new Date(payment.paymentDate));
            acc[month] = (acc[month] || 0) + payment.amount;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(monthRevenue)
            .map(([month, revenue]) => ({ month, Revenue: revenue }))
            .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
    }, [filteredPayments]);

    const topCleanersData = useMemo(() => {
        const cleanerRevenue = jobs.filter(j => j.status === 'Completed' || j.status === 'Invoiced')
            .reduce((acc, job) => {
                if(job.assignedCleanerId) {
                    acc[job.assignedCleanerId] = (acc[job.assignedCleanerId] || 0) + job.value;
                }
                return acc;
            }, {} as Record<string, number>);
        
        return Object.entries(cleanerRevenue)
            .map(([cleanerId, totalValue]) => ({
                name: cleaners.find(c => c.id === cleanerId)?.name || 'Unknown',
                Revenue: totalValue
            }))
            .sort((a, b) => b.Revenue - a.Revenue)
            .slice(0, 5);
    }, [jobs, cleaners]);
    
    const topClientsData = useMemo(() => {
        const clientRevenue = payments.reduce((acc, payment) => {
            acc[payment.clientId] = (acc[payment.clientId] || 0) + payment.amount;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(clientRevenue)
             .map(([clientId, totalRevenue]) => ({
                id: clientId,
                name: clients.find(c => c.id === clientId)?.name || 'Unknown',
                revenue: totalRevenue
            }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10);

    }, [payments, clients]);

    const handleExport = () => {
      console.log(`Simulating export of report data for range: ${dateRange}`);
      alert(`Exporting report data (simulation)... Check the console.`);
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-slate-900">Reports & Analytics</h1>
                <div className="flex items-center gap-2">
                    <select
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value as DateRange)}
                        className="bg-white border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    >
                        <option value="30d">Last 30 Days</option>
                        <option value="6m">Last 6 Months</option>
                        <option value="all">All Time</option>
                    </select>
                    <button 
                      onClick={handleExport}
                      className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                    >
                      <Icons.download className="w-5 h-5 mr-2" /> Export Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <StatCard title="Total Revenue" value={`$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
                <StatCard title="Jobs Completed" value={jobsCompleted} />
                <StatCard title="New Clients" value={newClients} />
            </div>

            <ChartContainer title="Revenue Over Time">
                <ResponsiveContainer>
                    <AreaChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis dataKey="month" fontSize={12} tick={{ fill: '#334155' }} />
                        <YAxis fontSize={12} tick={{ fill: '#334155' }} tickFormatter={(value) => `$${(value as number / 1000)}k`} />
                        <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                        <Legend wrapperStyle={{ color: '#334155', fontSize: '12px' }} />
                        <Area type="monotone" dataKey="Revenue" stroke="#f97316" fill="#fed7aa" />
                    </AreaChart>
                </ResponsiveContainer>
            </ChartContainer>

             <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3">
                    <ChartContainer title="Top Performing Cleaners (by Job Value)">
                        <ResponsiveContainer>
                            <BarChart data={topCleanersData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                <XAxis type="number" fontSize={12} tick={{ fill: '#334155' }} tickFormatter={(value) => `$${value}`} />
                                <YAxis type="category" dataKey="name" width={80} fontSize={12} tick={{ fill: '#334155' }} />
                                <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                                <Bar dataKey="Revenue" fill="#0ea5e9" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </div>
                 <div className="lg:col-span-2">
                    <div className="bg-white p-6 rounded-xl shadow-sm h-full">
                         <h2 className="text-lg font-semibold mb-4 text-slate-900">Top Clients by Revenue</h2>
                         <div className="overflow-y-auto" style={{maxHeight: '260px'}}>
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                                    <tr>
                                        <th scope="col" className="px-4 py-2">Client</th>
                                        <th scope="col" className="px-4 py-2 text-right">Total Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topClientsData.map(client => (
                                        <tr key={client.id} className="border-b border-slate-200">
                                            <td className="px-4 py-3 font-medium text-slate-800">{client.name}</td>
                                            <td className="px-4 py-3 font-medium text-slate-600 text-right">${client.revenue.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                         </div>
                    </div>
                 </div>
            </div>
        </div>
    );
};