import React, { useState } from 'react';
import type { Job, Client, Cleaner, Review } from '../../types';
import { JobCard, JobPreviewModal } from './DealCard';
import { Icons } from '../ui/Icons';

interface CleanerViewProps {
  cleaner: Cleaner;
  jobs: Job[];
  clients: Map<string, Client>;
  onUpdateJob: (job: Job) => void;
}

type CleanerTab = 'upcoming' | 'completed';

export const CleanerView: React.FC<CleanerViewProps> = ({ cleaner, jobs, clients, onUpdateJob }) => {
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [activeTab, setActiveTab] = useState<CleanerTab>('upcoming');

  const upcomingJobs = jobs.filter(j => j.status === 'Scheduled' || j.status === 'In Progress');
  const completedJobs = jobs.filter(j => j.status === 'Completed' || j.status === 'Invoiced');
  
  const handleUpdateJob = (updatedJob: Job) => {
    onUpdateJob(updatedJob);
    if (previewJob?.id === updatedJob.id) {
        setPreviewJob(updatedJob);
    }
  };
  
  const selectedClient = previewJob ? clients.get(previewJob.clientId) : undefined;
  
  return (
    <div>
      <h1 className="text-3xl font-bold mb-2 text-slate-900">Welcome, {cleaner.name}</h1>
      <p className="text-slate-500 mb-6">Here are your jobs for today. Let's make it sparkle!</p>
      
      <div className="border-b border-slate-200 mb-6">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'upcoming'
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            Upcoming ({upcomingJobs.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'completed'
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            Completed ({completedJobs.length})
          </button>
        </nav>
      </div>

      <div>
        {activeTab === 'upcoming' && (
          <div>
            {upcomingJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingJobs.sort((a, b) => new Date(a.jobDate).getTime() - new Date(b.jobDate).getTime()).map(job => (
                  <JobCard 
                    key={job.id} 
                    job={job}
                    client={clients.get(job.clientId)}
                    viewMode="cleaner"
                    onUpdateJob={handleUpdateJob}
                    onPreview={setPreviewJob}
                  />
                ))}
              </div>
            ) : (
              <p className="text-slate-500">No upcoming jobs. Time for a coffee!</p>
            )}
          </div>
        )}

        {activeTab === 'completed' && (
           <div>
            {completedJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedJobs.sort((a, b) => new Date(b.jobDate).getTime() - new Date(a.jobDate).getTime()).map(job => (
                  <JobCard 
                    key={job.id} 
                    job={job}
                    client={clients.get(job.clientId)}
                    viewMode="cleaner"
                    onUpdateJob={handleUpdateJob}
                    onPreview={setPreviewJob}
                  />
                ))}
              </div>
            ) : (
              <p className="text-slate-500">No jobs completed yet.</p>
            )}
          </div>
        )}
      </div>

      {previewJob && (
        <JobPreviewModal 
            job={previewJob}
            client={selectedClient}
            cleaner={cleaner}
            onClose={() => setPreviewJob(null)}
            onUpdateJob={handleUpdateJob}
            viewMode="cleaner"
        />
      )}
    </div>
  );
};

const ClientRow: React.FC<{ client: Client, onClick: () => void }> = ({ client, onClick }) => (
  <tr onClick={onClick} className="border-b border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer">
    <td className="p-4">
      <div className="flex items-center">
        <img className="h-10 w-10 rounded-full" src={client.avatarUrl} alt={client.name} />
        <div className="ml-4">
          <div className="text-sm font-medium text-slate-900">{client.name}</div>
        </div>
      </div>
    </td>
    <td className="p-4 text-sm text-slate-500">{client.email}</td>
    <td className="p-4 text-sm text-slate-500">{client.address}</td>
    <td className="p-4 text-sm text-slate-500">{client.cleaningFrequency}</td>
  </tr>
);

interface AddClientModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddClient: (newClientData: Omit<Client, 'id' | 'avatarUrl' | 'teamId'>) => void;
}

const AddClientModal: React.FC<AddClientModalProps> = ({ isOpen, onClose, onAddClient }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const [cleaningFrequency, setCleaningFrequency] = useState<'One-Time' | 'Weekly' | 'Bi-Weekly' | 'Monthly'>('One-Time');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !address) {
            alert('Please fill out all fields.');
            return;
        }
        onAddClient({ name, email, address, cleaningFrequency });
        setName('');
        setEmail('');
        setAddress('');
        setCleaningFrequency('One-Time');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Add New Client</h2>
                        <div className="space-y-4">
                             <div>
                                <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
                                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
                                <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                            </div>
                            <div>
                                <label htmlFor="address" className="block text-sm font-medium text-slate-700">Address</label>
                                <input type="text" id="address" value={address} onChange={e => setAddress(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                            </div>
                            <div>
                                <label htmlFor="frequency" className="block text-sm font-medium text-slate-700">Cleaning Frequency</label>
                                <select id="frequency" value={cleaningFrequency} onChange={e => setCleaningFrequency(e.target.value as any)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required>
                                    <option>One-Time</option>
                                    <option>Weekly</option>
                                    <option>Bi-Weekly</option>
                                    <option>Monthly</option>
                                </select>
                            </div>
                        </div>
                    </div>
                     <div className="bg-slate-50 px-6 py-3 flex justify-end">
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300">Add Client</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

interface ClientListProps {
  clients: Client[];
  onAddNewClient: (client: Omit<Client, 'id' | 'avatarUrl' | 'teamId'>) => void;
  jobs: Job[];
  cleanerMap: Map<string, Cleaner>;
}

export const ClientList: React.FC<ClientListProps> = ({ clients, onAddNewClient, jobs, cleanerMap }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const handleExport = () => {
    console.log("Simulating export of all client data...");
    alert("Exporting client data (simulation)... Check the console.");
  };

  const handleImport = () => {
    console.log("Simulating import of client data...");
    alert("Importing client data (simulation)...");
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Clients</h1>
        <div className="flex items-center space-x-2">
          <button 
            onClick={handleImport}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <Icons.upload className="w-5 h-5 mr-2" /> Import
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <Icons.download className="w-5 h-5 mr-2" /> Export
          </button>
          <button 
            onClick={() => setModalOpen(true)}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300"
          >
            <Icons.plus className="w-5 h-5 mr-2" /> Add Client
          </button>
        </div>
      </div>
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Email</th>
                <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Address</th>
                <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Frequency</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {clients.map(client => (
                <ClientRow key={client.id} client={client} onClick={() => setSelectedClient(client)} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <AddClientModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} onAddClient={onAddNewClient} />
      {selectedClient && (
        <ClientProfileModal
          client={selectedClient}
          jobs={jobs}
          cleanerMap={cleanerMap}
          onClose={() => setSelectedClient(null)}
        />
      )}
    </div>
  );
};

interface AddCleanerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddCleaner: (newCleanerData: Omit<Cleaner, 'id' | 'teamId' | 'role'>) => void;
}

const AddCleanerModal: React.FC<AddCleanerModalProps> = ({ isOpen, onClose, onAddCleaner }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !phone || !password) {
            alert('Please fill out all fields.');
            return;
        }
        if (password.length < 6) {
            alert('Password must be at least 6 characters long.');
            return;
        }
        onAddCleaner({ name, email, phone, password, avatarUrl });
        setName('');
        setEmail('');
        setPhone('');
        setPassword('');
        setAvatarUrl('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Add New Cleaner</h2>
                        <div className="space-y-4">
                             <div>
                                <label htmlFor="cleaner-name" className="block text-sm font-medium text-slate-700">Full Name</label>
                                <input type="text" id="cleaner-name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                            </div>
                            <div>
                                <label htmlFor="cleaner-email" className="block text-sm font-medium text-slate-700">Email</label>
                                <input type="email" id="cleaner-email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                            </div>
                            <div>
                                <label htmlFor="cleaner-phone" className="block text-sm font-medium text-slate-700">Phone</label>
                                <input type="tel" id="cleaner-phone" value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                            </div>
                            <div>
                                <label htmlFor="cleaner-password" className="block text-sm font-medium text-slate-700">Password</label>
                                <input type="password" id="cleaner-password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required minLength={6} />
                            </div>
                             <div>
                                <label htmlFor="cleaner-avatar" className="block text-sm font-medium text-slate-700">Avatar Image URL (Optional)</label>
                                <input type="text" id="cleaner-avatar" value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} placeholder="https://example.com/image.png" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" />
                            </div>
                        </div>
                    </div>
                     <div className="bg-slate-50 px-6 py-3 flex justify-end">
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300">Add Cleaner</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const CleanerRow: React.FC<{ cleaner: Cleaner, onClick: () => void }> = ({ cleaner, onClick }) => (
  <tr onClick={onClick} className="border-b border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer">
    <td className="p-4">
      <div className="flex items-center">
        <img className="h-10 w-10 rounded-full" src={cleaner.avatarUrl} alt={cleaner.name} />
        <div className="ml-4">
          <div className="text-sm font-medium text-slate-900">{cleaner.name}</div>
        </div>
      </div>
    </td>
    <td className="p-4 text-sm text-slate-500">{cleaner.email}</td>
    <td className="p-4 text-sm text-slate-500">{cleaner.phone}</td>
  </tr>
);

interface CleanerListProps {
  cleaners: Cleaner[];
  onAddNewCleaner: (cleaner: Omit<Cleaner, 'id' | 'teamId' | 'role'>) => void;
  jobs: Job[];
  clientMap: Map<string, Client>;
}

export const CleanerList: React.FC<CleanerListProps> = ({ cleaners, onAddNewCleaner, jobs, clientMap }) => {
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [selectedCleaner, setSelectedCleaner] = useState<Cleaner | null>(null);

  const handleExport = () => {
    console.log("Simulating export of all cleaner data...");
    alert("Exporting cleaner data (simulation)... Check the console.");
  };

  const handleImport = () => {
    console.log("Simulating import of cleaner data...");
    alert("Importing cleaner data (simulation)...");
  };

  return (
    <div>
       <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Cleaners</h1>
        <div className="flex items-center space-x-2">
          <button 
            onClick={handleImport}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <Icons.upload className="w-5 h-5 mr-2" /> Import
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <Icons.download className="w-5 h-5 mr-2" /> Export
          </button>
          <button 
            onClick={() => setAddModalOpen(true)}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300"
          >
            <Icons.plus className="w-5 h-5 mr-2" /> Add Cleaner
          </button>
        </div>
      </div>
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Email</th>
                <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Phone</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {cleaners.map(cleaner => (
                <CleanerRow key={cleaner.id} cleaner={cleaner} onClick={() => setSelectedCleaner(cleaner)} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
       <AddCleanerModal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} onAddCleaner={onAddNewCleaner} />
       {selectedCleaner && (
        <CleanerProfileModal
          cleaner={selectedCleaner}
          jobs={jobs}
          clientMap={clientMap}
          onClose={() => setSelectedCleaner(null)}
        />
      )}
    </div>
  );
};

interface CleanerProfileModalProps {
  cleaner: Cleaner;
  jobs: Job[];
  clientMap: Map<string, Client>;
  onClose: () => void;
}

const CleanerProfileModal: React.FC<CleanerProfileModalProps> = ({ cleaner, jobs, clientMap, onClose }) => {
  const completedJobs = jobs.filter(
    job => job.assignedCleanerId === cleaner.id && (job.status === 'Completed' || job.status === 'Invoiced')
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center">
              <img src={cleaner.avatarUrl} alt={cleaner.name} className="h-16 w-16 rounded-full" />
              <div className="ml-4">
                <h2 className="text-2xl font-bold text-slate-900">{cleaner.name}</h2>
                <p className="text-sm text-slate-500">{cleaner.email}</p>
                <p className="text-sm text-slate-500">{cleaner.phone}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">&times;</button>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4">
            <h3 className="text-lg font-semibold mb-2 text-slate-900">Completed Job History</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Job Title</th>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Client</th>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date Completed</th>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Value</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {completedJobs.length > 0 ? completedJobs
                    .sort((a, b) => new Date(b.jobDate).getTime() - new Date(a.jobDate).getTime())
                    .map(job => (
                    <tr key={job.id}>
                      <td className="p-4 text-sm text-slate-900">{job.title}</td>
                      <td className="p-4 text-sm text-slate-500">{clientMap.get(job.clientId)?.name || 'N/A'}</td>
                      <td className="p-4 text-sm text-slate-500">{new Date(job.jobDate).toLocaleDateString()}</td>
                      <td className="p-4 text-sm font-medium text-slate-600">${job.value.toLocaleString()}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-sm text-slate-500">No completed jobs found.</td>
                    </tr>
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

interface ClientProfileModalProps {
  client: Client;
  jobs: Job[];
  cleanerMap: Map<string, Cleaner>;
  onClose: () => void;
}

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center">
    {[...Array(5)].map((_, i) => (
      <Icons.star
        key={i}
        className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-slate-300'}`}
      />
    ))}
  </div>
);

const ClientProfileModal: React.FC<ClientProfileModalProps> = ({ client, jobs, cleanerMap, onClose }) => {
  const clientJobs = jobs.filter(job => job.clientId === client.id);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center">
              <img src={client.avatarUrl} alt={client.name} className="h-16 w-16 rounded-full" />
              <div className="ml-4">
                <h2 className="text-2xl font-bold text-slate-900">{client.name}</h2>
                <p className="text-sm text-slate-500">{client.email}</p>
                <p className="text-sm text-slate-500">{client.address}</p>
                <p className="text-sm text-slate-500">Frequency: <span className="font-medium text-slate-700">{client.cleaningFrequency}</span></p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">&times;</button>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4">
            <h3 className="text-lg font-semibold mb-2 text-slate-900">Service History</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Job</th>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Cleaner</th>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                    <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Value</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {clientJobs.length > 0 ? clientJobs
                    .sort((a, b) => new Date(b.jobDate).getTime() - new Date(a.jobDate).getTime())
                    .map(job => (
                    <tr key={job.id}>
                      <td className="p-4 text-sm text-slate-900">{job.title}</td>
                      <td className="p-4 text-sm text-slate-500">{new Date(job.jobDate).toLocaleDateString()}</td>
                      <td className="p-4 text-sm text-slate-500">{cleanerMap.get(job.assignedCleanerId)?.name || 'N/A'}</td>
                      <td className="p-4 text-sm text-slate-500">{job.status}</td>
                      <td className="p-4 text-sm font-medium text-slate-600">${job.value.toLocaleString()}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-sm text-slate-500">No jobs found for this client.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4">
            <h3 className="text-lg font-semibold mb-2 text-slate-900">Client Reviews</h3>
            <div className="space-y-4">
              {client.reviews && client.reviews.length > 0 ? client.reviews
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((review, index) => (
                  <div key={index} className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-center mb-1">
                      <StarRating rating={review.rating} />
                      <span className="text-xs text-slate-400">{new Date(review.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-slate-600">{review.comment}</p>
                  </div>
              )) : (
                <p className="text-sm text-slate-500">No reviews from this client yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};