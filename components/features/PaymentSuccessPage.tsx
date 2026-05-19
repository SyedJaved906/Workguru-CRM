import React from 'react';
import type { Invoice, Payment } from '../../types';
import { Icons } from '../ui/Icons';

interface PaymentSuccessPageProps {
    invoice: Invoice;
    payment: Payment;
    onReturn: () => void;
}

export const PaymentSuccessPage: React.FC<PaymentSuccessPageProps> = ({ invoice, payment, onReturn }) => {
    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white rounded-xl shadow-lg p-8 text-center">
                <div className="flex justify-center mb-4">
                    <Icons.checkCircle className="w-16 h-16 text-green-500" />
                </div>
                <h1 className="text-3xl font-extrabold text-slate-900">Payment Successful!</h1>
                <p className="mt-2 text-slate-600">Thank you for your payment. Your invoice has been marked as paid.</p>

                <div className="mt-8 text-left bg-slate-50 rounded-lg p-6 space-y-3 border border-slate-200">
                    <div className="flex justify-between">
                        <span className="text-slate-500">Amount Paid:</span>
                        <span className="font-bold text-slate-800">${payment.amount.toFixed(2)}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-slate-500">Date:</span>
                        <span className="font-medium text-slate-800">{new Date(payment.paymentDate).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500">Invoice #:</span>
                        <span className="font-medium text-slate-800">{payment.invoiceId}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-slate-500">Transaction ID:</span>
                        <span className="font-mono text-xs text-slate-600 bg-slate-200 px-2 py-1 rounded">{payment.transactionId}</span>
                    </div>
                </div>

                <button
                    onClick={onReturn}
                    className="mt-8 w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-brand-600 hover:bg-brand-700"
                >
                    Return to Dashboard
                </button>
            </div>
        </div>
    );
};
