import React, { useState, useMemo } from 'react';
import type { Job, Client, Cleaner, Invoice } from '../../types';
import { JobStatus } from '../../types';
import { JobCard, JobPreviewModal } from './DealCard';
import { Icons } from '../ui/Icons';
import { JOB_STATUS_ORDERED } from '../../constants';

interface JobBoardProps {
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
  clients: Map<string, Client>;
  cleaners: Map<string, Cleaner>;
  clientList: Client[];
  cleanerList: Cleaner[];
  onAddNewJob: (newJobData: Omit<Job, 'id' | 'status' | 'teamId'>) => void;
  onGenerateInvoice: (job: Job) => void;
}

const statusColors: Record<JobStatus, string> = {
    [JobStatus.Scheduled]: 'bg-blue-400',
    [JobStatus.InProgress]: 'bg-orange-400',
    [JobStatus.Completed]: 'bg-green-500',
    [JobStatus.Invoiced]: 'bg-purple-500',
};

const JobColumn: React.FC<{
  status: JobStatus;
  jobs: Job[];
  clients: Map<string, Client>;
  cleaners: Map<string, Cleaner>;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>, status: JobStatus) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, jobId: string) => void;
  onPreview: (job: Job) => void;
}> = ({ status, jobs, clients, cleaners, onDragOver, onDrop, onDragStart, onPreview }) => {
  const columnJobs = jobs.filter(job => job.status === status);

  return (
    <div
      className="flex flex-col bg-slate-50 rounded-lg p-3 h-full"
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, status)}
    >
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center">
          <span className={`h-2 w-2 rounded-full ${statusColors[status]} mr-2`}></span>
          <h3 className="font-semibold text-slate-800">{status}</h3>
        </div>
        <span className="text-sm font-medium bg-slate-200 text-slate-600 rounded-full px-2 py-1">
          {columnJobs.length}
        </span>
      </div>
      <div className="space-y-3 flex-1 overflow-y-auto">
        {columnJobs.sort((a, b) => new Date(a.jobDate).getTime() - new Date(b.jobDate).getTime()).map(job => (
          <JobCard
            key={job.id}
            job={job}
            client={clients.get(job.clientId)}
            cleaner={cleaners.get(job.assignedCleanerId)}
            onDragStart={onDragStart}
            onPreview={onPreview}
            viewMode="admin"
          />
        ))}
        <div className="h-1"></div>
      </div>
    </div>
  );
};

interface AddJobModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddJob: (newJobData: Omit<Job, 'id' | 'status' | 'teamId'>) => void;
    clients: Client[];
    cleaners: Cleaner[];
}

const AddJobModal: React.FC<AddJobModalProps> = ({ isOpen, onClose, onAddJob, clients, cleaners }) => {
    const [title, setTitle] = useState('');
    const [clientId, setClientId] = useState('');
    const [assignedCleanerId, setAssignedCleanerId] = useState('');
    const [value, setValue] = useState('');
    const [jobDate, setJobDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !clientId || !assignedCleanerId || !value || !jobDate) {
            alert('Please fill out all fields.');
            return;
        }
        onAddJob({
            title,
            clientId,
            assignedCleanerId,
            value: parseFloat(value),
            jobDate: new Date(jobDate).toISOString(),
        });
        // Reset form and close modal
        setTitle('');
        setClientId('');
        setAssignedCleanerId('');
        setValue('');
        setJobDate('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity" onClick={onClose}>
            <div 
                className="bg-white rounded-lg shadow-xl w-full max-w-lg"
                onClick={e => e.stopPropagation()}
            >
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-slate-900">Add New Job</h2>
                            <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">&times;</button>
                        </div>
                        
                        <div className="mt-6 space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-slate-700">Job Title</label>
                                <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                            </div>
                            <div>
                                <label htmlFor="client" className="block text-sm font-medium text-slate-700">Client</label>
                                <select id="client" value={clientId} onChange={e => setClientId(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required>
                                    <option value="" disabled>Select a client</option>
                                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="cleaner" className="block text-sm font-medium text-slate-700">Assign Cleaner</label>
                                <select id="cleaner" value={assignedCleanerId} onChange={e => setAssignedCleanerId(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required>
                                    <option value="" disabled>Select a cleaner</option>
                                    {cleaners.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                             <div>
                                <label htmlFor="value" className="block text-sm font-medium text-slate-700">Job Value ($)</label>
                                <input type="number" id="value" value={value} onChange={e => setValue(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required min="0" />
                            </div>
                            <div>
                                <label htmlFor="jobDate" className="block text-sm font-medium text-slate-700">Job Date & Time</label>
                                <input type="datetime-local" id="jobDate" value={jobDate} onChange={e => setJobDate(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50 px-6 py-3 flex justify-end">
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300">Add Job</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const JobBoard: React.FC<JobBoardProps> = ({ jobs, setJobs, clients, cleaners, clientList, cleanerList, onAddNewJob, onGenerateInvoice }) => {
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('All Months');

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    jobs.forEach(job => {
        const month = new Date(job.jobDate).toLocaleString('default', { month: 'long', year: 'numeric' });
        months.add(month);
    });
    const sortedMonths = Array.from(months).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    return ['All Months', ...sortedMonths];
  }, [jobs]);

  const filteredJobs = useMemo(() => {
      if (selectedMonth === 'All Months') {
          return jobs;
      }
      return jobs.filter(job => {
          const jobMonth = new Date(job.jobDate).toLocaleString('default', { month: 'long', year: 'numeric' });
          return jobMonth === selectedMonth;
      });
  }, [jobs, selectedMonth]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, jobId: string) => {
    setDraggedJobId(jobId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: JobStatus) => {
    e.preventDefault();
    if (!draggedJobId) return;
    
    setJobs(prevJobs =>
      prevJobs.map(job =>
        job.id === draggedJobId ? { ...job, status: newStatus } : job
      )
    );
    setDraggedJobId(null);
  };

  const handleUpdateJob = (updatedJob: Job) => {
    const newJobs = jobs.map(j => j.id === updatedJob.id ? updatedJob : j);
    setJobs(newJobs);
    if (previewJob?.id === updatedJob.id) {
        setPreviewJob(updatedJob);
    }
  };

  const selectedClient = previewJob ? clients.get(previewJob.clientId) : undefined;
  const selectedCleaner = previewJob ? cleaners.get(previewJob.assignedCleanerId) : undefined;


  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-slate-900">Job Board</h1>
            <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-white border border-slate-300 rounded-md py-2 px-3 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-slate-900"
                aria-label="Filter jobs by month"
            >
                {availableMonths.map(month => (
                    <option key={month} value={month}>{month}</option>
                ))}
            </select>
        </div>
        <button 
          onClick={() => setAddModalOpen(true)}
          className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300"
        >
          <Icons.plus className="w-5 h-5 mr-2" /> Add Job
        </button>
      </div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
         {JOB_STATUS_ORDERED.map(status => (
           <JobColumn
              key={status}
              status={status}
              jobs={filteredJobs}
              clients={clients}
              cleaners={cleaners}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onPreview={setPreviewJob}
            />
         ))}
      </div>
      {previewJob && (
        <JobPreviewModal 
            job={previewJob}
            client={selectedClient}
            cleaner={selectedCleaner}
            onClose={() => setPreviewJob(null)}
            onUpdateJob={handleUpdateJob}
            viewMode="admin"
            onGenerateInvoice={onGenerateInvoice}
        />
      )}
      <AddJobModal 
        isOpen={isAddModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddJob={onAddNewJob}
        clients={clientList}
        cleaners={cleanerList}
      />
    </div>
  );
};