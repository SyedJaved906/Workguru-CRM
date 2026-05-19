import React from 'react';
import { Icons } from '../ui/Icons';
import type { User, Plan } from '../../types';

interface HeaderProps {
  toggleSidebar: () => void;
  onLogout: () => void;
  user: User;
  isImpersonating: boolean;
  onStopImpersonating: () => void;
  teamPlan?: Plan;
  onUpgradeClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleSidebar, onLogout, user, isImpersonating, onStopImpersonating, teamPlan, onUpgradeClick }) => {
  const isTeamMember = user.role === 'team_admin' || user.role === 'cleaner';

  const PlanDisplay: React.FC = () => {
    if (!teamPlan) return null;

    if (teamPlan === 'Free') {
      return (
        <button onClick={onUpgradeClick} className="text-sm font-bold text-brand-600 hover:underline">
          You are on the Free Plan - Upgrade
        </button>
      );
    }
    
    const planColors: Record<Plan, string> = {
      Basic: 'bg-slate-200 text-slate-800',
      Pro: 'bg-brand-100 text-brand-800',
      Premium: 'bg-purple-100 text-purple-800',
      Free: '',
    };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${planColors[teamPlan]}`}>{teamPlan} Plan</span>;
  }

  return (
    <header className="flex-shrink-0 bg-white border-b border-slate-200">
      {isImpersonating && (
        <div className="bg-yellow-400 text-center py-2 text-sm font-semibold text-yellow-900 flex items-center justify-center">
          You are currently impersonating {user.name}. 
          <button onClick={onStopImpersonating} className="ml-2 font-bold underline hover:text-yellow-800">
            Return to Superadmin View
          </button>
        </div>
      )}
      <div className="flex items-center justify-between p-4 h-16">
        <div className="flex items-center">
          {(user.role === 'team_admin' || isImpersonating) && (
            <button
              onClick={toggleSidebar}
              className="md:hidden p-2 rounded-md text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500"
            >
              <Icons.menu className="h-6 w-6" />
            </button>
          )}
          {user.role === 'superadmin' && !isImpersonating && (
             <button
              onClick={toggleSidebar}
              className="md:hidden p-2 rounded-md text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500"
            >
              <Icons.menu className="h-6 w-6" />
            </button>
          )}
        </div>
        
        <div className="flex-1 ml-4 hidden md:flex">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Icons.search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search..."
              className="block w-full max-w-xs bg-slate-100 border border-transparent rounded-md py-2 pl-10 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-slate-900"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
            {user.role === 'team_admin' && <PlanDisplay />}
            <span className="text-sm font-medium text-slate-600">
              Welcome, <span className="font-bold">{user.name}</span>
            </span>
            <button 
              onClick={onLogout}
              className="px-3 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300"
            >
              Logout
            </button>
        </div>
      </div>
    </header>
  );
};