import React, { useState, useRef } from 'react';
import type { Lead, LeadCampaign } from '../../types';
import { Icons } from '../ui/Icons';

interface AddLeadCampaignModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddCampaign: (campaign: Omit<LeadCampaign, 'id' | 'status' | 'sentDate'>) => void;
}

const AddLeadCampaignModal: React.FC<AddLeadCampaignModalProps> = ({ isOpen, onClose, onAddCampaign }) => {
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
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Lead Campaign</h2>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="lead-campaign-name" className="block text-sm font-medium text-slate-700">Campaign Name (Internal)</label>
                                <input type="text" id="lead-campaign-name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
                            </div>
                            <div>
                                <label htmlFor="lead-subject" className="block text-sm font-medium text-slate-700">Subject Line</label>
                                <input type="text" id="lead-subject" value={subject} onChange={e => setSubject(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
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
                                <label htmlFor="lead-body" className="block text-sm font-medium text-slate-700">Email Body</label>
                                <textarea id="lead-body" value={body} onChange={e => setBody(e.target.value)} rows={8} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50 px-6 py-3 flex justify-end">
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Send to All Leads</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

interface LeadsPageProps {
    leads: Lead[];
    campaigns: LeadCampaign[];
    onAddCampaign: (campaign: Omit<LeadCampaign, 'id' | 'status' | 'sentDate'>) => void;
}

export const LeadsPage: React.FC<LeadsPageProps> = ({ leads, campaigns, onAddCampaign }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  
  return (
    <>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Leads</h1>
            <p className="text-slate-500 mt-1">These are potential customers who subscribed to your newsletter.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <h2 className="text-xl font-semibold p-6 text-slate-900">Captured Leads ({leads.length})</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                    <thead className="bg-slate-50">
                        <tr>
                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Email Address</th>
                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Subscribed At</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {leads.map((lead) => (
                        <tr key={lead.id} className="hover:bg-slate-50">
                                <td className="p-4 font-medium text-slate-800">{lead.email}</td>
                                <td className="p-4 text-slate-500">{new Date(lead.subscribedAt).toLocaleString()}</td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                    {leads.length === 0 && (
                        <div className="p-6 text-center text-slate-500">No leads captured yet.</div>
                    )}
                </div>
            </div>

            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <div className="flex justify-between items-center p-6">
                    <h2 className="text-xl font-semibold text-slate-900">Past Lead Campaigns</h2>
                    <button 
                        onClick={() => setModalOpen(true)}
                        className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700"
                    >
                        <Icons.plus className="w-5 h-5 mr-2" />
                        Create Lead Campaign
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                    <thead className="bg-slate-50">
                        <tr>
                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Campaign</th>
                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Subject</th>
                        <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Date Sent</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {campaigns.map((campaign) => (
                        <tr key={campaign.id} className="hover:bg-slate-50">
                                <td className="p-4 font-medium text-slate-800">{campaign.name}</td>
                                <td className="p-4 text-slate-500">{campaign.subject}</td>
                                <td className="p-4 text-slate-500">{new Date(campaign.sentDate).toLocaleDateString()}</td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                    {campaigns.length === 0 && (
                        <div className="p-6 text-center text-slate-500">No lead campaigns sent yet.</div>
                    )}
                </div>
            </div>
        </div>
      </div>
      <AddLeadCampaignModal 
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        onAddCampaign={onAddCampaign}
      />
    </>
  );
};