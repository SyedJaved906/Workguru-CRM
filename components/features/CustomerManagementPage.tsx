import React, { useMemo, useState } from 'react';
import type { Team, Plan, User, Job, SubscriptionPayment } from '../../types';
import { SubscriptionStatus } from '../../types';
import { Icons } from '../ui/Icons';

interface CustomerManagementPageProps {
  teams: Team[];
  allUsers: User[];
  allJobs: Job[];
  onImpersonate: (teamId: string) => void;
  onUpdateSubscription: (teamId: string, status: SubscriptionStatus) => void;
  subscriptionPayments: SubscriptionPayment[];
  onCreateNewTrial: (trialData: {
    companyName: string;
    adminEmail: string;
    trialPlan: Plan;
    trialDuration: number;
  }) => void;
}

const PlanBadge: React.FC<{ plan: Plan }> = ({ plan }) => {
  const planColors: Record<Plan, string> = {
    Basic: 'bg-slate-200 text-slate-800',
    Pro: 'bg-brand-100 text-brand-800',
    Premium: 'bg-purple-100 text-purple-800',
    Free: 'bg-slate-200 text-slate-800',
  };

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${planColors[plan]}`}>
      {plan}
    </span>
  );
};

const HealthBadge: React.FC<{ score: 'Good' | 'Fair' | 'Poor' }> = ({ score }) => {
    const healthColors: Record<typeof score, string> = {
        Good: 'bg-green-100 text-green-800',
        Fair: 'bg-yellow-100 text-yellow-800',
        Poor: 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${healthColors[score]}`}>
            {score}
        </span>
    );
};

const CustomerDetailModal: React.FC<{
    team: Team;
    userCount: number;
    billingHistory: SubscriptionPayment[];
    onClose: () => void;
}> = ({ team, userCount, billingHistory, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">{team.name}</h2>
                            <p className="text-sm text-slate-500">Customer since {new Date(team.signupDate).toLocaleDateString()}</p>
                        </div>
                        <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">&times;</button>
                    </div>

                    <div className="mt-6 border-t border-slate-200 pt-4">
                        <h3 className="text-lg font-semibold mb-2 text-slate-900">Billing History</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Payment ID</th>
                                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {billingHistory.length > 0 ? billingHistory.map(payment => (
                                        <tr key={payment.id}>
                                            <td className="p-4 text-sm font-medium text-slate-800">{payment.id}</td>
                                            <td className="p-4 text-sm text-slate-500">{new Date(payment.date).toLocaleDateString()}</td>
                                            <td className="p-4 text-sm text-slate-500">${payment.amount.toFixed(2)}</td>
                                            <td className="p-4 text-sm"><span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">{payment.status}</span></td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan={4} className="p-4 text-center text-slate-500">No billing history.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CreateTrialModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onCreateTrial: (trialData: {
    companyName: string;
    adminEmail: string;
    trialPlan: Plan;
    trialDuration: number;
  }) => void;
}> = ({ isOpen, onClose, onCreateTrial }) => {
  const [companyName, setCompanyName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [trialPlan, setTrialPlan] = useState<Plan>('Pro');
  const [trialDuration, setTrialDuration] = useState(14);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !adminEmail || !trialPlan || trialDuration <= 0) {
      alert('Please fill out all fields with valid information.');
      return;
    }
    onCreateTrial({ companyName, adminEmail, trialPlan, trialDuration });
    onClose();
  };
  
  const handleClose = () => {
    setCompanyName('');
    setAdminEmail('');
    setTrialPlan('Pro');
    setTrialDuration(14);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={handleClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Trial Invitation</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="company-name" className="block text-sm font-medium text-slate-700">Company Name</label>
                <input type="text" id="company-name" value={companyName} onChange={e => setCompanyName(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
              </div>
               <div>
                <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700">Admin Email</label>
                <input type="email" id="admin-email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
              </div>
              <div>
                <label htmlFor="trial-plan" className="block text-sm font-medium text-slate-700">Trial Plan</label>
                <select id="trial-plan" value={trialPlan} onChange={e => setTrialPlan(e.target.value as Plan)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required>
                  <option>Basic</option>
                  <option>Pro</option>
                  <option>Premium</option>
                </select>
              </div>
               <div>
                <label htmlFor="trial-duration" className="block text-sm font-medium text-slate-700">Trial Duration (days)</label>
                <input type="number" id="trial-duration" value={trialDuration} onChange={e => setTrialDuration(parseInt(e.target.value))} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required min="1" />
              </div>
            </div>
          </div>
          <div className="bg-slate-50 px-6 py-3 flex justify-end">
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Send Trial Invitation</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const CustomerManagementPage: React.FC<CustomerManagementPageProps> = ({ teams, allUsers, allJobs, onImpersonate, onUpdateSubscription, subscriptionPayments, onCreateNewTrial }) => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  
  const getUserCountForTeam = (teamId: string) => {
    return allUsers.filter(user => user.teamId === teamId).length;
  };

  const getTeamHealth = useMemo(() => {
      const healthMap = new Map<string, 'Good' | 'Fair' | 'Poor'>();
      const twoWeeksAgo = new Date(new Date().setDate(new Date().getDate() - 14));

      teams.forEach(team => {
          const recentJobs = allJobs.filter(job => job.teamId === team.id && new Date(job.jobDate) > twoWeeksAgo);
          if (recentJobs.length >= 5) {
              healthMap.set(team.id, 'Good');
          } else if (recentJobs.length >= 1) {
              healthMap.set(team.id, 'Fair');
          } else {
              healthMap.set(team.id, 'Poor');
          }
      });
      return healthMap;
  }, [allJobs, teams]);

  const toggleDropdown = (teamId: string) => {
    setActiveDropdown(activeDropdown === teamId ? null : teamId);
  }

  return (
    <>
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Customer Management</h1>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700"
          >
            <Icons.plus className="w-5 h-5 mr-2" />
            Create New Trial
          </button>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Company Name (Team)</th>
                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">User Count</th>
                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Current Plan</th>
                 <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Health</th>
                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Subscription Status</th>
                <th className="p-4 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {teams.map(team => (
                <tr key={team.id} className="hover:bg-slate-50">
                  <td className="p-4 font-medium text-slate-900 cursor-pointer hover:text-brand-600" onClick={() => setSelectedTeam(team)}>{team.name}</td>
                  <td className="p-4 text-slate-500">{getUserCountForTeam(team.id)}</td>
                  <td className="p-4">
                    <PlanBadge plan={team.plan} />
                  </td>
                  <td className="p-4"><HealthBadge score={getTeamHealth.get(team.id) || 'Fair'} /></td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${team.subscriptionStatus === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {team.subscriptionStatus}
                    </span>
                  </td>
                  <td className="p-4 text-right relative">
                    <button onClick={() => toggleDropdown(team.id)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full">
                        ...
                    </button>
                    {activeDropdown === team.id && (
                        <div className="absolute right-4 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-slate-200">
                            <ul className="py-1">
                                <li><a href="#" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100" onClick={(e) => { e.preventDefault(); onImpersonate(team.id); }}>Log in as Admin</a></li>
                                <li><a href="#" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Upgrade/Downgrade Plan</a></li>
                                <li><a href="#" className="block px-4 py-2 text-sm text-red-600 hover:bg-red-50" onClick={(e) => { e.preventDefault(); onUpdateSubscription(team.id, SubscriptionStatus.Canceled); }}>Cancel Subscription</a></li>
                            </ul>
                        </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    {selectedTeam && (
        <CustomerDetailModal 
            team={selectedTeam}
            userCount={getUserCountForTeam(selectedTeam.id)}
            billingHistory={subscriptionPayments.filter(p => p.teamId === selectedTeam.id)}
            onClose={() => setSelectedTeam(null)}
        />
    )}
    <CreateTrialModal
      isOpen={isCreateModalOpen}
      onClose={() => setCreateModalOpen(false)}
      onCreateTrial={onCreateNewTrial}
    />
    </>
  );
};