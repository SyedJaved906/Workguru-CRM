import React, { useState } from 'react';
import type { Invoice, TeamSettings } from '../../types';
import { Icons } from '../ui/Icons';

interface CheckoutPageProps {
    invoice: Invoice;
    teamSettings: TeamSettings | null;
    onProcessPayment: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ invoice, teamSettings, onProcessPayment }) => {
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsProcessing(true);
        // Simulate network request for payment processing
        setTimeout(() => {
            onProcessPayment();
            // The App component will handle the state change to the success page
        }, 2000);
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg flex flex-col md:flex-row">
                {/* Invoice Summary Section */}
                <div className="w-full md:w-1/2 bg-slate-50 p-8 rounded-l-xl">
                    <div className="flex items-center justify-center mb-8">
                        {teamSettings?.companyLogo ? (
                             <img src={teamSettings.companyLogo} alt="Company Logo" className="h-12 w-auto" />
                        ) : (
                             <h2 className="text-xl font-bold text-slate-700">Your Company</h2>
                        )}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-4">Invoice Summary</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between text-slate-600">
                            <span>Invoice #:</span>
                            <span className="font-medium text-slate-800">{invoice.id}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                            <span>Due Date:</span>
                            <span className="font-medium text-slate-800">{new Date(invoice.dueDate).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <div className="mt-6 border-t pt-4">
                        {invoice.lineItems.map((item, index) => (
                             <div key={index} className="flex justify-between items-center text-sm py-2">
                                <span className="text-slate-600">{item.description} (x{item.quantity})</span>
                                <span className="font-medium text-slate-800">${(item.quantity * item.unitPrice).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                     <div className="mt-6 border-t-2 border-dashed pt-4">
                        <div className="flex justify-between text-xl font-bold text-slate-900">
                            <span>Total Due</span>
                            <span>${invoice.amount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Payment Form Section */}
                <div className="w-full md:w-1/2 p-8">
                    <h3 className="text-2xl font-bold text-slate-800 mb-6">Secure Payment</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="card-number" className="block text-sm font-medium text-slate-700">Card Number</label>
                                <input id="card-number" type="text" placeholder="•••• •••• •••• 4242" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900" required />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label htmlFor="expiry-date" className="block text-sm font-medium text-slate-700">Expiry Date</label>
                                    <input id="expiry-date" type="text" placeholder="MM / YY" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900" required />
                                </div>
                                <div className="flex-1">
                                    <label htmlFor="cvc" className="block text-sm font-medium text-slate-700">CVC</label>
                                    <input id="cvc" type="text" placeholder="•••" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900" required />
                                </div>
                            </div>
                             <div>
                                <label htmlFor="card-name" className="block text-sm font-medium text-slate-700">Name on Card</label>
                                <input id="card-name" type="text" placeholder="John Doe" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900" required />
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="mt-8 w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-brand-600 hover:bg-brand-700 disabled:bg-slate-400"
                            disabled={isProcessing}
                        >
                            {isProcessing ? <Icons.spinner className="w-6 h-6 animate-spin" /> : `Pay $${invoice.amount.toFixed(2)} Securely`}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};