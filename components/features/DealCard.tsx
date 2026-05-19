import React, { useState, useCallback, useRef } from 'react';
import type { Job, Client, Cleaner } from '../../types';
import { JobStatus } from '../../types';
import { Icons } from '../ui/Icons';
import { generateJobSummary } from '../../services/geminiService';

interface JobCardProps {
  job: Job;
  client?: Client;
  cleaner?: Cleaner;
  onDragStart?: (e: React.DragEvent<HTMLDivElement>, jobId: string) => void;
  viewMode: 'admin' | 'cleaner';
  onUpdateJob?: (job: Job) => void;
  onPreview?: (job: Job) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, client, cleaner, onDragStart, viewMode, onUpdateJob, onPreview }) => {
    
    const handleStatusUpdate = (e: React.MouseEvent, newStatus: JobStatus) => {
        e.stopPropagation();
        onUpdateJob?.({ ...job, status: newStatus });
    };

    const isAdminView = viewMode === 'admin';
    const hasProofImages = job.proofImageUrls && job.proofImageUrls.length > 0;

  return (
    <div
      draggable={isAdminView}
      onDragStart={(e) => onDragStart?.(e, job.id)}
      onClick={() => onPreview?.(job)}
      className="bg-white rounded-lg p-4 shadow-sm border border-slate-200 hover:border-brand-500 hover:shadow-md transition-all cursor-pointer"
    >
      <h4 className="font-semibold text-sm text-slate-800">{job.title}</h4>
      
      {client && (
         <div className="flex items-center mt-2 text-xs text-slate-500">
            <Icons.contacts className="w-4 h-4 mr-2" />
            <span>{client.name}</span>
         </div>
      )}
      {cleaner && isAdminView && (
         <div className="flex items-center mt-2">
            <img src={cleaner.avatarUrl} alt={cleaner.name} className="h-6 w-6 rounded-full mr-2" />
            <p className="text-xs text-slate-500">{cleaner.name}</p>
         </div>
      )}
      
      <p className="text-lg font-bold text-brand-600 mt-2">${job.value.toLocaleString()}</p>
      
      {hasProofImages && (
          <div className="mt-3 relative">
              <img src={job.proofImageUrls![0]} alt="Proof of completion" className="rounded-md object-cover w-full h-20" />
              {job.proofImageUrls!.length > 1 && (
                <div className="absolute bottom-1 right-1 bg-black bg-opacity-60 text-white text-xs font-bold px-2 py-1 rounded-full">
                  +{job.proofImageUrls!.length - 1}
                </div>
              )}
          </div>
      )}

      <div className="mt-4">
        {!isAdminView && (
            <div className="flex space-x-2">
                 {job.status === JobStatus.Scheduled && (
                     <button onClick={(e) => handleStatusUpdate(e, JobStatus.InProgress)} className="w-full text-center px-3 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">Check-in</button>
                 )}
                 {job.status === JobStatus.InProgress && (
                    <button onClick={(e) => { e.stopPropagation(); onPreview?.(job); }} className="w-full text-center px-3 py-2 text-xs font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700">
                      Update Job
                    </button>
                 )}
            </div>
        )}
      </div>
    </div>
  );
};


interface JobPreviewModalProps {
    job: Job;
    client?: Client;
    cleaner?: Cleaner;
    onClose: () => void;
    onUpdateJob: (job: Job) => void;
    viewMode: 'admin' | 'cleaner';
    onGenerateInvoice?: (job: Job) => void;
}

const DetailRow: React.FC<{ label: string, value: string, icon?: React.ReactElement }> = ({ label, value, icon }) => (
    <div className="flex items-start py-2">
        <div className="flex items-center w-1/3 text-sm text-slate-500">
            {icon && <span className="mr-2">{icon}</span>}
            <span>{label}</span>
        </div>
        <div className="w-2/3 text-sm font-medium text-slate-800">{value}</div>
    </div>
);

const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="border-t border-slate-200 mt-4 pt-4">
        <h3 className="text-lg font-semibold mb-2 text-slate-900">{title}</h3>
        {children}
    </div>
);


export const JobPreviewModal: React.FC<JobPreviewModalProps> = ({ job, client, cleaner, onClose, onUpdateJob, viewMode, onGenerateInvoice }) => {
    const [isSummaryLoading, setSummaryLoading] = useState(false);
    const [summary, setSummary] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleGenerateSummary = useCallback(async () => {
        if (!client) {
            setError("Client details not found.");
            return;
        }
        setSummaryLoading(true);
        setError(null);
        try {
            const result = await generateJobSummary(job, client);
            setSummary(result);
        } catch (err) {
            setError("Failed to generate summary.");
            console.error(err);
        } finally {
            setSummaryLoading(false);
        }
    }, [job, client]);

    const handleStatusUpdate = (newStatus: JobStatus) => {
        onUpdateJob({ ...job, status: newStatus });
        if (newStatus === JobStatus.Completed) {
            onClose(); // Close modal after completing job
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            setIsUploading(true);
             const filePromises = Array.from(files).map((file: File) => {
                return new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });
            });

            Promise.all(filePromises).then(base64Strings => {
                onUpdateJob({ 
                    ...job, 
                    proofImageUrls: [...(job.proofImageUrls || []), ...base64Strings] 
                });
                setIsUploading(false);
            }).catch(error => {
                console.error("Error reading one or more files:", error);
                alert("An error occurred while uploading the images. Please try again.");
                setIsUploading(false);
            });
        }
    };
    
    const statusColors: Record<JobStatus, string> = {
        [JobStatus.Scheduled]: 'bg-blue-100 text-blue-800',
        [JobStatus.InProgress]: 'bg-orange-100 text-orange-800',
        [JobStatus.Completed]: 'bg-green-100 text-green-800',
        [JobStatus.Invoiced]: 'bg-purple-100 text-purple-800',
    };

    const handleGenerateInvoiceClick = () => {
        if (onGenerateInvoice) {
            onGenerateInvoice(job);
            onClose();
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity" onClick={onClose}>
            <div 
                className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col" 
                onClick={e => e.stopPropagation()}
            >
                <div className="p-6 flex-grow">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">{job.title}</h2>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[job.status]}`}>{job.status}</span>
                        </div>
                        <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">&times;</button>
                    </div>

                    <Section title="Job Details">
                        <DetailRow label="Value" value={`$${job.value.toLocaleString()}`} />
                        <DetailRow label="Scheduled Date" value={new Date(job.jobDate).toLocaleString()} />
                        {cleaner && <DetailRow label="Assigned Cleaner" value={cleaner.name} />}
                    </Section>

                    {client && (
                        <Section title="Client Information">
                            <DetailRow label="Name" value={client.name} />
                            <DetailRow label="Address" value={client.address} />
                            <DetailRow label="Email" value={client.email} />
                            <DetailRow label="Frequency" value={client.cleaningFrequency} />
                        </Section>
                    )}

                    {job.proofImageUrls && job.proofImageUrls.length > 0 && (
                        <Section title="Proof of Completion">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {job.proofImageUrls.map((url, index) => (
                                    <a key={index} href={url} target="_blank" rel="noopener noreferrer">
                                        <img src={url} alt={`Proof ${index + 1}`} className="rounded-lg object-cover w-full h-24 hover:opacity-80 transition-opacity" />
                                    </a>
                                ))}
                            </div>
                        </Section>
                    )}
                    
                    {viewMode === 'admin' && (
                        <Section title="Admin Actions">
                             {job.status === JobStatus.Completed && onGenerateInvoice && (
                                <button
                                    onClick={handleGenerateInvoiceClick}
                                    className="w-full flex items-center justify-center px-4 py-2 mb-4 text-sm font-medium text-center text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:ring-4 focus:outline-none focus:ring-indigo-300"
                                >
                                    <Icons.receipt className="w-5 h-5 mr-2" /> Generate Invoice
                                </button>
                            )}
                            <button
                                onClick={handleGenerateSummary}
                                disabled={isSummaryLoading}
                                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-center text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300 disabled:bg-slate-400 disabled:cursor-not-allowed"
                            >
                                {isSummaryLoading ? <><Icons.spinner className="w-5 h-5 mr-2 animate-spin" />Generating...</> : <><Icons.gemini className="w-5 h-5 mr-2" />Generate Job Summary</>}
                            </button>
                            {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
                            {summary && (
                                <div className="mt-4 p-3 bg-slate-100 rounded-md">
                                    <p className="text-sm text-slate-600 whitespace-pre-wrap">{summary}</p>
                                </div>
                            )}
                        </Section>
                    )}
                </div>
                {viewMode === 'cleaner' && job.status !== JobStatus.Completed && job.status !== JobStatus.Invoiced && (
                     <div className="bg-slate-50 p-4 border-t border-slate-200 flex space-x-2 flex-shrink-0">
                         {job.status === JobStatus.Scheduled && (
                             <button onClick={() => handleStatusUpdate(JobStatus.InProgress)} className="flex-1 text-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">Check-in</button>
                         )}
                         {job.status === JobStatus.InProgress && (
                            <>
                                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple disabled={isUploading} />
                                <button onClick={handleUploadClick} disabled={isUploading} className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:bg-slate-200">
                                   {isUploading ? (
                                       <Icons.spinner className="w-5 h-5 mr-2 animate-spin" />
                                   ) : (
                                       <Icons.camera className="w-5 h-5 mr-2" />
                                   )}
                                   {isUploading ? 'Uploading...' : 'Upload More Photos'}
                                </button>
                                <button 
                                    onClick={() => handleStatusUpdate(JobStatus.Completed)} 
                                    disabled={!job.proofImageUrls || job.proofImageUrls.length === 0}
                                    className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-slate-400 disabled:cursor-not-allowed"
                                >
                                   Done (Complete Job)
                                </button>
                            </>
                         )}
                    </div>
                )}
            </div>
        </div>
    );
};