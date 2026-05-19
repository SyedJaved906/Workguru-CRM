import React, { useState, useMemo } from 'react';
import type { Invoice, Client, Payment, PaymentMethod, InvoiceLineItem } from '../../types';
import { InvoiceStatus } from '../../types';
import { Icons } from '../ui/Icons';
import { DEFAULT_FROM_ADDRESS } from '../../constants';

interface AddInvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    clients: Client[];
    onAddNewInvoice: (invoiceData: Omit<Invoice, 'id' | 'status' | 'teamId'>) => void;
}

const AddInvoiceModal: React.FC<AddInvoiceModalProps> = ({ isOpen, onClose, clients, onAddNewInvoice }) => {
    const [fromAddress, setFromAddress] = useState(DEFAULT_FROM_ADDRESS);
    const [clientId, setClientId] = useState('');
    const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState(new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0]);
    const [lineItems, setLineItems] = useState<Omit<InvoiceLineItem, 'id'>[]>([{ description: '', quantity: 1, unitPrice: 0 }]);

    const totalAmount = useMemo(() => {
        return lineItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    }, [lineItems]);

    const handleLineItemChange = (index: number, field: keyof Omit<InvoiceLineItem, 'id'>, value: string | number) => {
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
        if (!clientId || !issueDate || !dueDate || !fromAddress || lineItems.some(item => !item.description || item.quantity <= 0 )) {
            alert('Please fill all required fields and ensure line items are valid.');
            return;
        }
        onAddNewInvoice({
            clientId,
            fromAddress,
            issueDate: new Date(issueDate).toISOString(),
            dueDate: new Date(dueDate).toISOString(),
            lineItems,
            amount: totalAmount,
        });
        onClose();
    };
    
    const handleClose = () => {
        setClientId('');
        setFromAddress(DEFAULT_FROM_ADDRESS);
        setIssueDate(new Date().toISOString().split('T')[0]);
        setDueDate(new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0]);
        setLineItems([{ description: '', quantity: 1, unitPrice: 0 }]);
        onClose();
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={handleClose}>
            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 flex-grow overflow-y-auto">
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Invoice</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="fromAddress" className="block text-sm font-medium text-slate-700 mb-1">From</label>
                            <textarea id="fromAddress" value={fromAddress} onChange={e => setFromAddress(e.target.value)} rows={3} className="block w-full bg-white border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                        </div>
                        <div>
                            <label htmlFor="client" className="block text-sm font-medium text-slate-700 mb-1">To (Client)</label>
                            <select id="client" value={clientId} onChange={e => setClientId(e.target.value)} className="block w-full bg-white border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required>
                                <option value="" disabled>Select a client</option>
                                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                            <label htmlFor="issueDate" className="block text-sm font-medium text-slate-700 mb-1">Issue Date</label>
                            <input type="date" id="issueDate" value={issueDate} onChange={e => setIssueDate(e.target.value)} className="block w-full bg-white border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
                        </div>
                         <div>
                            <label htmlFor="dueDate" className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                            <input type="date" id="dueDate" value={dueDate} onChange={e => setDueDate(e.target.value)} className="block w-full bg-white border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" required />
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
                    <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Create Invoice</button>
                </div>
            </form>
        </div>
    );
};

interface ReceivePaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    invoice: Invoice;
    onReceivePayment: (invoice: Invoice, paymentData: Omit<Payment, 'id'|'invoiceId'|'clientId'|'amount'|'teamId'>) => void;
}

const ReceivePaymentModal: React.FC<ReceivePaymentModalProps> = ({ isOpen, onClose, invoice, onReceivePayment }) => {
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank Transfer');
    const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
    const [transactionId, setTransactionId] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onReceivePayment(invoice, {
            paymentDate: new Date(paymentDate).toISOString(),
            paymentMethod,
            transactionId: transactionId || undefined,
        });
        onClose();
    };

    const handleDownload = () => {
        console.log(`Simulating download of Invoice ${invoice.id}.pdf`);
        alert(`Downloading Invoice ${invoice.id}.pdf (simulation)`);
    };

    if (!isOpen) return null;

    return (
         <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Receive Payment for Invoice {invoice.id}</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Amount</label>
                                <p className="text-lg font-semibold text-slate-800">${invoice.amount.toLocaleString()}</p>
                            </div>
                            <div>
                                <label htmlFor="payment-date" className="block text-sm font-medium text-slate-700">Payment Date</label>
                                <input type="date" id="payment-date" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
                            </div>
                            <div>
                                <label htmlFor="payment-method" className="block text-sm font-medium text-slate-700">Payment Method</label>
                                <select id="payment-method" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required>
                                    <option>Bank Transfer</option>
                                    <option>Cash</option>
                                    <option>Check</option>
                                    <option>Venmo</option>
                                </select>
                            </div>
                             <div>
                                <label htmlFor="transaction-id" className="block text-sm font-medium text-slate-700">Transaction ID (Optional)</label>
                                <input type="text" id="transaction-id" value={transactionId} onChange={e => setTransactionId(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50 px-6 py-3 flex justify-between items-center">
                        <button 
                            type="button"
                            onClick={handleDownload}
                            className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                        >
                            <Icons.download className="w-4 h-4 mr-2" />
                            Download Invoice
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Record Payment</button>
                    </div>
                </form>
            </div>
        </div>
    )
}

interface InvoiceDetailModalProps {
    invoice: Invoice;
    client?: Client;
    onClose: () => void;
    onUpdateStatus: (invoiceId: string, status: InvoiceStatus) => void;
    onReceivePayment: (invoice: Invoice, paymentData: Omit<Payment, 'id'|'invoiceId'|'clientId'|'amount'|'teamId'>) => void;
    onInitiateCheckout: (invoice: Invoice) => void;
}

const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({ invoice, client, onClose, onUpdateStatus, onReceivePayment, onInitiateCheckout }) => {
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
    
    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
                <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                    <div className="p-8">
                        <div className="flex justify-between items-start">
                             <div>
                                {invoice.companyLogo && <img src={invoice.companyLogo} alt="Company Logo" className="h-12 w-auto mb-4" />}
                                <h2 className="text-3xl font-bold text-slate-900">Invoice {invoice.id}</h2>
                                {invoice.jobId && <p className="text-sm text-slate-500">Job ID: {invoice.jobId}</p>}
                             </div>
                             <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">&times;</button>
                        </div>

                        <div className="grid grid-cols-2 gap-8 mt-8">
                            <div>
                                <h3 className="font-semibold text-slate-600">From:</h3>
                                <p className="text-sm text-slate-800 whitespace-pre-wrap">{invoice.fromAddress}</p>
                            </div>
                             <div className="text-right">
                                <h3 className="font-semibold text-slate-600">To:</h3>
                                <p className="text-sm text-slate-800">{client?.name}</p>
                                <p className="text-sm text-slate-500">{client?.address}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-8 mt-8">
                            <div>
                                <h3 className="text-sm font-medium text-slate-500">Issue Date</h3>
                                <p className="font-semibold text-slate-800">{new Date(invoice.issueDate).toLocaleDateString()}</p>
                            </div>
                             <div>
                                <h3 className="text-sm font-medium text-slate-500">Due Date</h3>
                                <p className="font-semibold text-slate-800">{new Date(invoice.dueDate).toLocaleDateString()}</p>
                            </div>
                             <div>
                                <h3 className="text-sm font-medium text-slate-500">Status</h3>
                                <p className={`font-semibold ${invoice.status === 'Paid' ? 'text-green-500' : 'text-orange-500'}`}>{invoice.status}</p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <table className="min-w-full">
                                <thead className="border-b border-slate-200">
                                    <tr>
                                        <th className="p-2 text-left text-sm font-medium text-slate-500">Description</th>
                                        <th className="p-2 text-center text-sm font-medium text-slate-500">Qty</th>
                                        <th className="p-2 text-right text-sm font-medium text-slate-500">Unit Price</th>
                                        <th className="p-2 text-right text-sm font-medium text-slate-500">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoice.lineItems.map((item, i) => (
                                        <tr key={i} className="border-b border-slate-200">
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
                                        <td className="p-2 text-right text-lg text-slate-800">${invoice.amount.toFixed(2)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                     <div className="bg-slate-50 px-6 py-4 flex justify-end items-center space-x-3">
                         {invoice.status === InvoiceStatus.Pending && (
                           <>
                             <button 
                                onClick={() => onInitiateCheckout(invoice)}
                                className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700"
                             >
                                Pay Online
                             </button>
                             <button 
                                onClick={() => setPaymentModalOpen(true)}
                                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                             >
                                Record Manual Payment
                             </button>
                           </>
                         )}
                         {invoice.status === InvoiceStatus.Paid && (
                             <p className="text-sm font-medium text-green-600 flex items-center"><Icons.checkCircle className="w-5 h-5 mr-2" /> Payment Recorded</p>
                         )}
                    </div>
                </div>
            </div>
            <ReceivePaymentModal 
                isOpen={isPaymentModalOpen}
                onClose={() => setPaymentModalOpen(false)}
                invoice={invoice}
                onReceivePayment={onReceivePayment}
            />
        </>
    );
};

interface InvoicingPageProps {
    invoices: Invoice[];
    clients: Client[];
    clientMap: Map<string, Client>;
    onUpdateStatus: (invoiceId: string, status: InvoiceStatus) => void;
    onReceivePayment: (invoice: Invoice, paymentData: Omit<Payment, 'id'|'invoiceId'|'clientId'|'amount'|'teamId'>) => void;
    onAddNewInvoice: (invoiceData: Omit<Invoice, 'id' | 'status' | 'teamId'>) => void;
    onInitiateCheckout: (invoice: Invoice) => void;
}

const statusColors: Record<InvoiceStatus, string> = {
    [InvoiceStatus.Pending]: 'bg-orange-100 text-orange-800',
    [InvoiceStatus.Paid]: 'bg-green-100 text-green-800',
    [InvoiceStatus.Overdue]: 'bg-red-100 text-red-800',
};

const InvoiceRow: React.FC<{ invoice: Invoice, clientName: string, onClick: () => void }> = ({ invoice, clientName, onClick }) => (
  <tr onClick={onClick} className="border-b border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer">
    <td className="p-4 text-sm font-medium text-slate-900">{invoice.id}</td>
    <td className="p-4 text-sm text-slate-500">{clientName}</td>
    <td className="p-4 text-sm text-slate-500">{new Date(invoice.issueDate).toLocaleDateString()}</td>
    <td className="p-4 text-sm text-slate-500">{new Date(invoice.dueDate).toLocaleDateString()}</td>
    <td className="p-4 text-sm font-semibold text-slate-700">${invoice.amount.toLocaleString()}</td>
    <td className="p-4 text-sm">
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[invoice.status]}`}>
            {invoice.status}
        </span>
    </td>
  </tr>
);

export const InvoicingPage: React.FC<InvoicingPageProps> = ({ invoices, clients, clientMap, onUpdateStatus, onReceivePayment, onAddNewInvoice, onInitiateCheckout }) => {
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [isAddModalOpen, setAddModalOpen] = useState(false);

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-900">Invoicing</h1>
                <button 
                  onClick={() => setAddModalOpen(true)}
                  className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 focus:ring-4 focus:outline-none focus:ring-brand-300"
                >
                  <Icons.plus className="w-5 h-5 mr-2" /> Create New Invoice
                </button>
            </div>


             <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                        <tr>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Invoice #</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Client</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Issued</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Due</th>
                             <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                        {invoices
                            .sort((a,b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
                            .map(invoice => (
                                <InvoiceRow
                                    key={invoice.id}
                                    invoice={invoice}
                                    clientName={clientMap.get(invoice.clientId)?.name || 'N/A'}
                                    onClick={() => setSelectedInvoice(invoice)}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {selectedInvoice && (
                <InvoiceDetailModal 
                    invoice={selectedInvoice}
                    client={clientMap.get(selectedInvoice.clientId)}
                    onClose={() => setSelectedInvoice(null)}
                    onUpdateStatus={onUpdateStatus}
                    onReceivePayment={onReceivePayment}
                    onInitiateCheckout={onInitiateCheckout}
                />
            )}
            <AddInvoiceModal
                isOpen={isAddModalOpen}
                onClose={() => setAddModalOpen(false)}
                clients={clients}
                onAddNewInvoice={onAddNewInvoice}
            />
        </div>
    );
};
