import React, { useState } from 'react';
import type { Team, PricingPlan, SubscriptionPayment, Plan } from '../../types';
import { Icons } from '../ui/Icons';

interface UpdatePaymentMethodModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentMethod: Team['paymentMethodOnFile'];
    onUpdate: (newMethod: Team['paymentMethodOnFile']) => void;
}

const UpdatePaymentMethodModal: React.FC<UpdatePaymentMethodModalProps> = ({ isOpen, onClose, currentMethod, onUpdate }) => {
    const [cardType, setCardType] = useState(currentMethod.type);
    const [last4, setLast4] = useState(currentMethod.last4);
    const [expiry, setExpiry] = useState(currentMethod.expiry);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!cardType || !last4 || !expiry) {
            alert("Please fill out all fields.");
            return;
        }
        onUpdate({ type: cardType, last4, expiry });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Update Payment Method</h2>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="card-type" className="block text-sm font-medium text-slate-700">Card Type</label>
                                <select id="card-type" value={cardType} onChange={(e) => setCardType(e.target.value as 'Visa' | 'Mastercard')} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required>
                                    <option>Visa</option>
                                    <option>Mastercard</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="last4" className="block text-sm font-medium text-slate-700">Last 4 Digits</label>
                                <input id="last4" type="text" value={last4} onChange={(e) => setLast4(e.target.value)} maxLength={4} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
                            </div>
                             <div>
                                <label htmlFor="expiry" className="block text-sm font-medium text-slate-700">Expiry Date (MM/YY)</label>
                                <input id="expiry" type="text" value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="MM/YY" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" required />
                            </div>
                        </div>
                    </div>
                     <div className="bg-slate-50 px-6 py-3 flex justify-end">
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


interface BillingPageProps {
  activeTeam?: Team;
  plans: PricingPlan[];
  subscriptionPayments: SubscriptionPayment[];
  onUpgradeClick: () => void;
  onUpdatePaymentMethod: (newMethod: Team['paymentMethodOnFile']) => void;
}

const CurrentPlanCard: React.FC<{ team: Team, plan: PricingPlan, onUpgradeClick: () => void }> = ({ team, plan, onUpgradeClick }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Current Plan</h2>
        <div className="flex justify-between items-start">
            <div>
                <p className="text-3xl font-bold text-slate-900">{plan.name}</p>
                <p className="mt-1">
                    <span className="text-4xl font-extrabold text-slate-900">${plan.price.toFixed(2)}</span>
                    <span className="text-lg font-medium text-slate-500">/month</span>
                </p>
            </div>
            <button 
                onClick={onUpgradeClick}
                className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700"
            >
                Change Plan
            </button>
        </div>
         <ul className="mt-6 space-y-3 text-slate-600 text-sm border-t pt-4">
            {plan.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                    <Icons.check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" /> 
                    <span>{feature}</span>
                </li>
            ))}
        </ul>
    </div>
);

const PaymentMethodCard: React.FC<{ team: Team, onUpdateClick: () => void }> = ({ team, onUpdateClick }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Payment Method</h2>
        <div className="flex justify-between items-center">
            <div className="flex items-center">
                <Icons.creditCard className="h-8 w-8 text-slate-400 mr-4" />
                <div>
                    <p className="font-medium text-slate-800">{team.paymentMethodOnFile.type} ending in {team.paymentMethodOnFile.last4}</p>
                    <p className="text-sm text-slate-500">Expires {team.paymentMethodOnFile.expiry}</p>
                </div>
            </div>
             <button 
                onClick={onUpdateClick}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
                Update
            </button>
        </div>
    </div>
);


export const BillingPage: React.FC<BillingPageProps> = ({ activeTeam, plans, subscriptionPayments, onUpgradeClick, onUpdatePaymentMethod }) => {
    const [isUpdateModalOpen, setUpdateModalOpen] = useState(false);

    if (!activeTeam) {
        return <div>Loading billing information...</div>;
    }

    const currentPlan = plans.find(p => p.name === activeTeam.plan);

    if (!currentPlan) {
         return <div>Error: Current plan not found.</div>;
    }

    return (
        <>
            <div className="space-y-8">
                <h1 className="text-3xl font-bold text-slate-900">Billing</h1>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    <CurrentPlanCard team={activeTeam} plan={currentPlan} onUpgradeClick={onUpgradeClick} />
                    <PaymentMethodCard team={activeTeam} onUpdateClick={() => setUpdateModalOpen(true)} />
                </div>

                <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                    <h2 className="text-xl font-semibold p-6 text-slate-900">Billing History</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                                    <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                                    <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                                    <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {subscriptionPayments.length > 0 ? subscriptionPayments
                                    .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                                    .map(payment => (
                                    <tr key={payment.id}>
                                        <td className="p-4 text-slate-500">{new Date(payment.date).toLocaleDateString()}</td>
                                        <td className="p-4 font-medium text-slate-800">Subscription Payment ({currentPlan.name} Plan)</td>
                                        <td className="p-4 font-medium text-slate-600">${payment.amount.toFixed(2)}</td>
                                        <td className="p-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${payment.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{payment.status}</span></td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={4} className="p-6 text-center text-slate-500">No billing history found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <UpdatePaymentMethodModal
                isOpen={isUpdateModalOpen}
                onClose={() => setUpdateModalOpen(false)}
                currentMethod={activeTeam.paymentMethodOnFile}
                onUpdate={onUpdatePaymentMethod}
            />
        </>
    );
};