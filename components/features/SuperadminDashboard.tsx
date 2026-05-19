

import React, { useState, useMemo } from 'react';
import type { Team, Job, SubscriptionPayment, User } from '../../types';
import { JobStatus, SubscriptionStatus } from '../../types';
import { Icons } from '../ui/Icons';
import { 
    ResponsiveContainer, 
    LineChart, 
    Line, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    Legend, 
    AreaChart, 
    Area,
    PieChart,
    Pie,
    Cell
} from 'recharts';

interface SuperadminDashboardProps {
  teams: Team[];
  allUsers: User[]; 
  allJobs: Job[];
  allPayments: SubscriptionPayment[];
}

interface StatCardProps {
  icon: React.ReactElement;
  title: string;
  value: string;
}

type DateRange = '30d' | '6m' | 'all';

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

const ChartContainer: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-lg font-semibold mb-4 text-slate-900">{title}</h2>
        <div style={{ width: '100%', height: 300 }}>
            {children}
        </div>
    </div>
);

const formatDateForChart = (date: Date) => date.toLocaleString('en-US', { month: 'short', year: 'numeric' });

export const SuperadminDashboard: React.FC<SuperadminDashboardProps> = ({ teams, allUsers, allJobs, allPayments }) => {
  const [dateRange, setDateRange] = useState<DateRange>('6m');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('all');

  const {
    filteredPayments,
    jobsForTeam,
    usersForTeam,
    teamsForGrowth,
  } = useMemo(() => {
    const now = new Date();
    let startDate = new Date(0);
    if (dateRange === '30d') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
    } else if (dateRange === '6m') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
    }

    const baseJobs = selectedTeamId === 'all' ? allJobs : allJobs.filter(j => j.teamId === selectedTeamId);
    const basePayments = selectedTeamId === 'all' ? allPayments : allPayments.filter(p => p.teamId === selectedTeamId);
    const baseUsers = selectedTeamId === 'all' ? allUsers : allUsers.filter(u => u.teamId === selectedTeamId);
    
    const teamsForGrowth = teams.filter(t => new Date(t.signupDate) >= startDate);
    const filteredPayments = basePayments.filter(p => new Date(p.date) >= startDate);

    return {
      filteredPayments,
      jobsForTeam: baseJobs,
      usersForTeam: baseUsers,
      teamsForGrowth,
    };
  }, [dateRange, selectedTeamId, allJobs, allPayments, allUsers, teams]);

  const totalRevenue = useMemo(() => filteredPayments.reduce((sum, p) => sum + p.amount, 0), [filteredPayments]);
  const totalUsersInFilter = usersForTeam.length;

  const customerGrowthData = useMemo(() => {
    const monthCounts = teamsForGrowth.reduce((acc, team) => {
      const month = formatDateForChart(new Date(team.signupDate));
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(monthCounts)
        .map(([month, count]) => ({ month, 'New Customers': count }))
        .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
  }, [teamsForGrowth]);

  const churnRateData = useMemo(() => {
    const churnedTeams = teams.filter(t => t.subscriptionStatus === SubscriptionStatus.Canceled && t.cancellationDate && new Date(t.cancellationDate) >= new Date(new Date().setMonth(new Date().getMonth() - 6)));
    
    const monthCounts = churnedTeams.reduce((acc, team) => {
        if(!team.cancellationDate) return acc;
        const month = formatDateForChart(new Date(team.cancellationDate));
        acc[month] = (acc[month] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const totalActiveCustomersByMonth = teams.reduce((acc, team) => {
       const month = formatDateForChart(new Date(team.signupDate));
       if (!acc[month]) acc[month] = 0;
       acc[month]++;
       return acc;
    }, {} as Record<string, number>);
    
    let cumulativeCustomers = 0;
    const sortedMonths = Object.keys(totalActiveCustomersByMonth).sort((a,b) => new Date(a).getTime() - new Date(b).getTime());
    
    sortedMonths.forEach(month => {
        cumulativeCustomers += totalActiveCustomersByMonth[month];
        totalActiveCustomersByMonth[month] = cumulativeCustomers;
    });

    return Object.entries(monthCounts)
        .map(([month, churnCount]) => {
            const startOfMonthCustomers = totalActiveCustomersByMonth[month] || 1;
            const churnRate = (churnCount / startOfMonthCustomers) * 100;
            return { month, 'Churn Rate (%)': churnRate };
        })
        .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

  }, [teams]);


  const revenueData = useMemo(() => {
    const monthRevenue = filteredPayments.reduce((acc, payment) => {
        const month = formatDateForChart(new Date(payment.date));
        acc[month] = (acc[month] || 0) + payment.amount;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(monthRevenue)
        .map(([month, revenue]) => ({ month, Revenue: revenue }))
        .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
  }, [filteredPayments]);

  const jobStatusData = useMemo(() => {
    const statusCounts = jobsForTeam.reduce((acc, job) => {
      acc[job.status] = (acc[job.status] || 0) + 1;
      return acc;
    }, {} as Record<JobStatus, number>);

    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, [jobsForTeam]);

  const PIE_COLORS = ['#0ea5e9', '#f97316', '#10b981', '#6366f1'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Superadmin Dashboard</h1>
        <div className="flex items-center gap-4">
            <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="bg-white border border-slate-300 rounded-md py-2 px-3 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-slate-900"
            >
                <option value="all">All Customers</option>
                {teams.map(team => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                ))}
            </select>
            <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRange)}
                className="bg-white border border-slate-300 rounded-md py-2 px-3 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-slate-900"
            >
                <option value="30d">Last 30 Days</option>
                <option value="6m">Last 6 Months</option>
                <option value="all">All Time</option>
            </select>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          icon={<Icons.users className="h-6 w-6 text-brand-600" />} 
          title={selectedTeamId === 'all' ? "Total Customers (Teams)" : "Team"} 
          value={selectedTeamId === 'all' ? String(teams.length) : teams.find(t => t.id === selectedTeamId)?.name || ''} 
        />
        <StatCard 
          icon={<Icons.contacts className="h-6 w-6 text-brand-600" />} 
          title="Total Users" 
          value={String(totalUsersInFilter)} 
        />
        <StatCard 
          icon={<Icons.dollar className="h-6 w-6 text-brand-600" />} 
          title="Total Revenue" 
          value={`$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {selectedTeamId === 'all' && (
            <ChartContainer title="New Customer Growth">
                <ResponsiveContainer>
                    <LineChart data={customerGrowthData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis dataKey="month" fontSize={12} tick={{ fill: '#334155' }} />
                        <YAxis fontSize={12} tick={{ fill: '#334155' }} />
                        <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', color: '#334155' }} />
                        <Legend wrapperStyle={{ color: '#334155', fontSize: '12px' }} />
                        <Line type="monotone" dataKey="New Customers" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </ChartContainer>
        )}

        <ChartContainer title={selectedTeamId === 'all' ? "Platform Revenue Over Time" : "Team Revenue Over Time"}>
            <ResponsiveContainer>
                <AreaChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="month" fontSize={12} tick={{ fill: '#334155' }} />
                    <YAxis fontSize={12} tick={{ fill: '#334155' }} tickFormatter={(value) => `$${(value as number / 1000)}k`} />
                    <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} contentStyle={{ color: '#334155' }} />
                    <Legend wrapperStyle={{ color: '#334155', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="Revenue" stroke="#f97316" fill="#fed7aa" />
                </AreaChart>
            </ResponsiveContainer>
        </ChartContainer>
        
        <ChartContainer title="Live Job Status Distribution">
            <ResponsiveContainer>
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
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                 <Tooltip contentStyle={{ color: '#334155' }}/>
                <Legend wrapperStyle={{ color: '#334155', fontSize: '12px' }}/>
              </PieChart>
            </ResponsiveContainer>
        </ChartContainer>

         {selectedTeamId === 'all' && (
            <ChartContainer title="Customer Churn Rate">
                <ResponsiveContainer>
                    <LineChart data={churnRateData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis dataKey="month" fontSize={12} tick={{ fill: '#334155' }} />
                        <YAxis fontSize={12} tick={{ fill: '#334155' }} unit="%" />
                        <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', color: '#334155' }} />
                        <Legend wrapperStyle={{ color: '#334155', fontSize: '12px' }} />
                        <Line type="monotone" dataKey="Churn Rate (%)" stroke="#ef4444" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </ChartContainer>
        )}

      </div>
    </div>
  );
};
