import React from 'react';
import type { Team, Cleaner } from '../../types';
import { Icons } from '../ui/Icons';

interface TeamsPageProps {
  activeTeam?: Team;
  teamCleaners: Cleaner[];
}

export const TeamsPage: React.FC<TeamsPageProps> = ({ activeTeam, teamCleaners }) => {

  const handleInvite = () => {
    // In a real app, this would open a modal to enter an email address
    const email = prompt("Enter the email of the new team member:");
    if (email) {
      console.log(`Simulating invitation sent to ${email} for team ${activeTeam?.name}`);
      alert(`Invitation sent to ${email}!`);
    }
  };

  const handleCreateTeam = () => {
    // In a real app, this would open a modal to enter a team name
    const teamName = prompt("Enter the name for the new team:");
    if (teamName) {
      console.log(`Simulating creation of new team: ${teamName}`);
      alert(`Team "${teamName}" created! You can now switch to it from the header dropdown.`);
      // Note: This does not update the state in this mock version. A full implementation would.
    }
  };

  if (!activeTeam) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-500">No active team selected.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Team Management</h1>
          <p className="text-slate-600">Managing team: <span className="font-semibold text-brand-600">{activeTeam.name}</span></p>
        </div>
        <div className="flex space-x-2">
            <button
            onClick={handleInvite}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700"
            >
            <Icons.plus className="w-5 h-5 mr-2" />
            Invite New Member
            </button>
             <button
            onClick={handleCreateTeam}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
            <Icons.users className="w-5 h-5 mr-2" />
            Create New Team
            </button>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <h2 className="text-xl font-semibold p-6 text-slate-900">Team Members ({teamCleaners.length})</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Email</th>
                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {teamCleaners.map(cleaner => (
                <tr key={cleaner.id}>
                  <td className="p-4">
                    <div className="flex items-center">
                        <img src={cleaner.avatarUrl} alt={cleaner.name} className="h-10 w-10 rounded-full" />
                        <div className="ml-4 font-medium text-slate-900">{cleaner.name}</div>
                    </div>
                  </td>
                  <td className="p-4 text-slate-500">{cleaner.email}</td>
                  <td className="p-4 text-slate-500">{cleaner.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
           {teamCleaners.length === 0 && (
                <div className="p-6 text-center text-slate-500">No members found in this team yet.</div>
            )}
        </div>
      </div>
    </div>
  );
};
