import React, { useState, useRef } from 'react';
import type { TeamCampaign } from '../../types';
import { Icons } from '../ui/Icons';

interface EmailMarketingProps {
    campaigns: TeamCampaign[];
    onAddCampaign: (campaign: Omit<TeamCampaign, 'id' | 'status' | 'sent' | 'openRate' | 'teamId'>) => void;
}

const StatCard: React.FC<{ title: string; value: string; change: string; }> = ({ title, value, change }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm">
    <p className="text-sm font-medium text-slate-500">{title}</p>
    <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
    <p className="text-sm text-green-500 mt-1">{change}</p>
  </div>
);

const CampaignRow: React.FC<{ campaign: TeamCampaign }> = ({ campaign }) => (
  <tr className="border-b border-slate-200 hover:bg-slate-50">
    <td className="p-4 font-medium text-slate-900">{campaign.name}</td>
    <td className="p-4">
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
        campaign.status === 'Sent' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
      }`}>
        {campaign.status}
      </span>
    </td>
    <td className="p-4 text-slate-500">{campaign.sent.toLocaleString()}</td>
    <td className="p-4 text-slate-500">{campaign.openRate}</td>
  </tr>
);

interface AddCampaignModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddCampaign: (campaign: Omit<TeamCampaign, 'id' | 'status' | 'sent' | 'openRate' | 'teamId'>) => void;
}

const AddCampaignModal: React.FC<AddCampaignModalProps> = ({ isOpen, onClose, onAddCampaign }) => {
    const [name, setName] = useState('');
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [headerImageUrl, setHeaderImageUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setHeaderImageUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !subject || !body) {
            alert('Please fill out all fields.');
            return;
        }
        onAddCampaign({ name, subject, body, headerImageUrl });
        // Reset form
        setName('');
        setSubject('');
        setBody('');
        setHeaderImageUrl(null);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Campaign</h2>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="campaign-name" className="block text-sm font-medium text-slate-700">Campaign Name</label>
                                <input type="text" id="campaign-name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
                            </div>
                            <div>
                                <label htmlFor="subject" className="block text-sm font-medium text-slate-700">Subject Line</label>
                                <input type="text" id="subject" value={subject} onChange={e => setSubject(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Header Image (Optional)</label>
                                {headerImageUrl ? (
                                    <div className="mt-2 relative">
                                        <img src={headerImageUrl} alt="Header preview" className="max-h-40 rounded-md" />
                                        <button type="button" onClick={() => setHeaderImageUrl(null)} className="absolute top-1 right-1 bg-white rounded-full p-1 text-slate-500 hover:text-slate-800">
                                            <Icons.x className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="mt-2">
                                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                                        <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200">
                                            Upload Image
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div>
                                <label htmlFor="body" className="block text-sm font-medium text-slate-700">Email Body</label>
                                <textarea id="body" value={body} onChange={e => setBody(e.target.value)} rows={6} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50 px-6 py-3 flex justify-end">
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Save as Draft</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const EmailMarketing: React.FC<EmailMarketingProps> = ({ campaigns, onAddCampaign }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  
  return (
    <>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-slate-900">Email Marketing</h1>
          <button 
            onClick={() => setModalOpen(true)}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300"
          >
            <Icons.plus className="w-5 h-5 mr-2" />
            Create New Campaign
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Total Subscribers" value="1,250" change="+5% this month" />
          <StatCard title="Avg. Open Rate" value="24.5%" change="+1.2% this month" />
          <StatCard title="Avg. Click Rate" value="4.8%" change="-0.3% this month" />
        </div>

        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          <h2 className="text-xl font-semibold p-6 text-slate-900">Recent Campaigns</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Campaign Name</th>
                  <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Sent</th>
                  <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Open Rate</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => (
                   <CampaignRow key={campaign.id} campaign={campaign} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <AddCampaignModal 
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        onAddCampaign={onAddCampaign}
      />
    </>
  );
};
