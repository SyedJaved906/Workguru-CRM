import React, { useState, useMemo } from 'react';
import type { Quote, Client, QuoteLineItem } from '../../types';
import { QuoteStatus } from '../../types';
import { Icons } from '../ui/Icons';

interface AddQuoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    clients: Client[];
    onAddQuote: (quoteData: Omit<Quote, 'id' | 'status' | 'teamId'>) => void;
}

const AddQuoteModal: React.FC<AddQuoteModalProps> = ({ isOpen, onClose, clients, onAddQuote }) => {
    const [clientId, setClientId] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [lineItems, setLineItems] = useState<Omit<QuoteLineItem, 'id'>[]>([{ description: '', quantity: 1, unitPrice: 0 }]);

    const totalAmount = useMemo(() => {
        return lineItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    }, [lineItems]);

    const handleLineItemChange = (index: number, field: keyof Omit<QuoteLineItem, 'id'>, value: string | number) => {
        const updatedItems = [...lineItems];
        const numericValue = typeof value === 'string' && value !== '' ? parseFloat(value) : value;
        updatedItems[index] = { ...updatedItems[index], [field]: numericValue };
        setLineItems(updatedItems);
    };

    const addLineItem = () => {
        setLineItems([...lineItems, { description: '', quantity: 1, unitPrice: 0 }]);
    };

    const removeLineItem = (index: number) => {
        setLineItems(lineItems.filter((_, i) => i !== index));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!clientId || !expiryDate || lineItems.some(item => !item.description || item.quantity <= 0 )) {
            alert('Please fill all required fields and ensure line items are valid.');
            return;
        }
        onAddQuote({
            clientId,
            issueDate: new Date().toISOString(),
            expiryDate: new Date(expiryDate).toISOString(),
            lineItems: lineItems.map((li, index) => ({ ...li, id: `li-${Date.now()}-${index}`})),
            totalAmount,
        });
        onClose();
    };
    
    const handleClose = () => {
        setClientId('');
        setExpiryDate('');
        setLineItems([{ description: '', quantity: 1, unitPrice: 0 }]);
        onClose();
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={handleClose}>
            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 flex-grow overflow-y-auto">
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Quote</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="client" className="block text-sm font-medium text-slate-700 mb-1">Client</label>
                            <select id="client" value={clientId} onChange={e => setClientId(e.target.value)} className="block w-full bg-white border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required>
                                <option value="" disabled>Select a client</option>
                                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="expiryDate" className="block text-sm font-medium text-slate-700 mb-1">Expiry Date</label>
                            <input type="date" id="expiryDate" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className="block w-full bg-white border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                        </div>
                    </div>
                    <div className="mt-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-3">Line Items</h3>
                        <div className="space-y-3">
                            {lineItems.map((item, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <input type="text" placeholder="Description" value={item.description} onChange={e => handleLineItemChange(index, 'description', e.target.value)} className="flex-grow bg-slate-50 border-slate-300 rounded p-2 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required/>
                                    <input type="number" placeholder="Qty" value={item.quantity} onChange={e => handleLineItemChange(index, 'quantity', e.target.value)} className="w-20 bg-slate-50 border-slate-300 rounded p-2 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required min="1"/>
                                    <input type="number" placeholder="Price" value={item.unitPrice} onChange={e => handleLineItemChange(index, 'unitPrice', e.target.value)} className="w-24 bg-slate-50 border-slate-300 rounded p-2 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required min="0" step="0.01"/>
                                    <button type="button" onClick={() => removeLineItem(index)} className="text-slate-400 hover:text-red-500 p-2">
                                        <Icons.x className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button type="button" onClick={addLineItem} className="mt-3 flex items-center text-sm text-brand-600 hover:text-brand-800 font-medium">
                            <Icons.plus className="w-4 h-4 mr-1" /> Add Item
                        </button>
                    </div>
                </div>
                <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-t border-slate-200 flex-shrink-0">
                    <div className="text-xl font-bold text-slate-800">Total: ${totalAmount.toFixed(2)}</div>
                    <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Save Quote</button>
                </div>
            </form>
        </div>
    );
};

interface QuoteDetailModalProps {
    quote: Quote;
    client?: Client;
    onClose: () => void;
    onUpdateStatus: (quoteId: string, status: QuoteStatus) => void;
    onConvertToJob: (quote: Quote) => void;
}

const QuoteDetailModal: React.FC<QuoteDetailModalProps> = ({ quote, client, onClose, onUpdateStatus, onConvertToJob }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-8">
                    <div className="flex justify-between items-start">
                         <div>
                            {quote.companyLogo && <img src={quote.companyLogo} alt="Company Logo" className="h-12 w-auto mb-4" />}
                            <h2 className="text-3xl font-bold text-slate-900">Quote {quote.id}</h2>
                         </div>
                         <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">&times;</button>
                    </div>
                    <div className="grid grid-cols-2 gap-8 mt-8">
                        <div>
                            <h3 className="font-semibold text-slate-600">From: WorkGuru Inc.</h3>
                            <p className="text-sm text-slate-500">123 Service St.<br />Busytown, USA</p>
                        </div>
                         <div className="text-right">
                            <h3 className="font-semibold text-slate-600">To: {client?.name}</h3>
                            <p className="text-sm text-slate-500">{client?.address}</p>
                        </div>
                    </div>
                     <div className="mt-8">
                        <table className="min-w-full">
                            <thead className="border-b border-slate-200">
                                <tr>
                                    <th className="p-2 text-left text-sm font-medium text-slate-500">Description</th>
                                    <th className="p-2 text-center text-sm font-medium text-slate-500">Quantity</th>
                                    <th className="p-2 text-right text-sm font-medium text-slate-500">Unit Price</th>
                                    <th className="p-2 text-right text-sm font-medium text-slate-500">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quote.lineItems.map(item => (
                                    <tr key={item.id} className="border-b border-slate-200">
                                        <td className="p-2 text-sm text-slate-800">{item.description}</td>
                                        <td className="p-2 text-center text-sm text-slate-500">{item.quantity}</td>
                                        <td className="p-2 text-right text-sm text-slate-500">${item.unitPrice.toFixed(2)}</td>
                                        <td className="p-2 text-right font-medium text-slate-800">${(item.quantity * item.unitPrice).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="font-bold">
                                <tr>
                                    <td colSpan={3} className="p-2 text-right text-lg text-slate-800">Total</td>
                                    <td className="p-2 text-right text-lg text-slate-800">${quote.totalAmount.toFixed(2)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
                 <div className="bg-slate-50 px-6 py-4 flex justify-end items-center space-x-3">
                     {quote.status === QuoteStatus.Draft && (
                        <button onClick={() => onUpdateStatus(quote.id, QuoteStatus.Sent)} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">Send Quote</button>
                     )}
                     {(quote.status === QuoteStatus.Sent || quote.status === QuoteStatus.Accepted) && (
                        <button onClick={() => onConvertToJob(quote)} className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">Convert to Job</button>
                     )}
                </div>
            </div>
        </div>
    );
}

interface QuotingPageProps {
    quotes: Quote[];
    clients: Client[];
    clientMap: Map<string, Client>;
    onAddQuote: (quoteData: Omit<Quote, 'id' | 'status' | 'teamId'>) => void;
    onUpdateQuoteStatus: (quoteId: string, status: QuoteStatus) => void;
    onConvertQuoteToJob: (quote: Quote) => void;
}

const statusColors: Record<QuoteStatus, string> = {
    [QuoteStatus.Draft]: 'bg-yellow-100 text-yellow-800',
    [QuoteStatus.Sent]: 'bg-blue-100 text-blue-800',
    [QuoteStatus.Accepted]: 'bg-green-100 text-green-800',
    [QuoteStatus.Declined]: 'bg-red-100 text-red-800',
};

export const QuotingPage: React.FC<QuotingPageProps> = ({ quotes, clients, clientMap, onAddQuote, onUpdateQuoteStatus, onConvertQuoteToJob }) => {
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-900">Quoting</h1>
                <button onClick={() => setAddModalOpen(true)} className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
                    <Icons.plus className="w-5 h-5 mr-2" /> Create New Quote
                </button>
            </div>

            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Quote #</th>
                                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Client</th>
                                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Issued</th>
                                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Total</th>
                                <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {quotes.sort((a,b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()).map(quote => (
                                <tr key={quote.id} onClick={() => setSelectedQuote(quote)} className="hover:bg-slate-50 cursor-pointer">
                                    <td className="p-4 font-medium text-slate-900">{quote.id}</td>
                                    <td className="p-4 text-slate-500">{clientMap.get(quote.clientId)?.name || 'N/A'}</td>
                                    <td className="p-4 text-slate-500">{new Date(quote.issueDate).toLocaleDateString()}</td>
                                    <td className="p-4 font-semibold text-slate-700">${quote.totalAmount.toFixed(2)}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[quote.status]}`}>{quote.status}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <AddQuoteModal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} clients={clients} onAddQuote={onAddQuote} />
            {selectedQuote && (
                <QuoteDetailModal
                    quote={selectedQuote}
                    client={clientMap.get(selectedQuote.clientId)}
                    onClose={() => setSelectedQuote(null)}
                    onUpdateStatus={onUpdateQuoteStatus}
                    onConvertToJob={onConvertQuoteToJob}
                />
            )}
        </div>
    );
};