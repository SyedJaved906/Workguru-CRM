import React from 'react';
import type { Payment, Client, Invoice } from '../../types';

interface PaymentsPageProps {
    payments: Payment[];
    clientMap: Map<string, Client>;
    invoiceMap: Map<string, Invoice>;
}

const PaymentRow: React.FC<{ payment: Payment, clientName: string }> = ({ payment, clientName }) => (
  <tr className="border-b border-slate-200">
    <td className="p-4 text-sm font-medium text-slate-900">{payment.id}</td>
    <td className="p-4 text-sm text-slate-500">{payment.invoiceId}</td>
    <td className="p-4 text-sm text-slate-500">{clientName}</td>
    <td className="p-4 text-sm text-slate-500">{new Date(payment.paymentDate).toLocaleDateString()}</td>
    <td className="p-4 text-sm font-semibold text-slate-700">${payment.amount.toLocaleString()}</td>
    <td className="p-4 text-sm text-slate-500">{payment.paymentMethod}</td>
     <td className="p-4 text-sm text-slate-500">{payment.transactionId || 'N/A'}</td>
  </tr>
);


export const PaymentsPage: React.FC<PaymentsPageProps> = ({ payments, clientMap, invoiceMap }) => {
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-slate-900">Payments Received</h1>

            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                        <tr>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Payment ID</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Invoice #</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Client</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Method</th>
                            <th scope="col" className="p-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Transaction ID</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                        {payments
                            .sort((a,b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
                            .map(payment => (
                                <PaymentRow
                                    key={payment.id}
                                    payment={payment}
                                    clientName={clientMap.get(payment.clientId)?.name || 'N/A'}
                                />
                            ))}
                        </tbody>
                    </table>
                     {payments.length === 0 && (
                        <div className="p-6 text-center text-slate-500">No payments have been recorded yet.</div>
                    )}
                </div>
            </div>
        </div>
    );
};