import React from 'react';
import type { PricingPlan, Plan } from '../../types';
import { Icons } from '../ui/Icons';

interface UpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
    featureName: string;
    plans: PricingPlan[];
    onSelectPlan: (plan: Plan) => void;
}

const planDescriptions: Record<string, string> = {
    Basic: "For small teams just getting started.",
    Pro: "For growing businesses that need more capacity.",
    Premium: "For large operations and unlimited growth."
};

const PricingCard: React.FC<{
  plan: PricingPlan;
  isPopular?: boolean;
  onGetStarted: (plan: Plan) => void;
}> = ({ plan, isPopular, onGetStarted }) => (
    <div className={`bg-white rounded-lg p-6 w-full text-center flex flex-col ${isPopular ? 'border-2 border-brand-500 relative' : 'border border-slate-200'}`}>
        {isPopular && (
            <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Most Popular
            </div>
        )}
        <h3 className="text-xl font-semibold text-slate-800">{plan.name}</h3>
        <p className="mt-2 text-sm text-slate-500">{planDescriptions[plan.name]}</p>
        <p className="mt-4">
            <span className="text-4xl font-extrabold text-slate-900">${plan.price.toFixed(2)}</span>
            <span className="text-md font-medium text-slate-500">/month</span>
        </p>
        <ul className="mt-6 space-y-3 text-slate-600 text-left text-sm flex-grow">
            {plan.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                    <Icons.check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" /> 
                    <span>{feature}</span>
                </li>
            ))}
        </ul>
        <button onClick={() => onGetStarted(plan.name)} className={`mt-6 w-full px-4 py-2 text-md font-medium text-white rounded-lg transition-colors ${isPopular ? 'bg-brand-600 hover:bg-brand-700' : 'bg-slate-800 hover:bg-slate-900'}`}>
            Upgrade to {plan.name}
        </button>
    </div>
);

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, featureName, plans, onSelectPlan }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-8 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="bg-brand-100 p-4 rounded-full">
                            <Icons.deals className="h-10 w-10 text-brand-600" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Upgrade to Unlock This Feature</h2>
                    <p className="mt-2 text-slate-600 max-w-xl mx-auto">
                        The <span className="font-semibold text-brand-600">"{featureName}"</span> feature is not available on the Free Plan. Please upgrade to a paid plan to continue.
                    </p>
                </div>
                <div className="px-8 pb-8">
                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                        {plans.map((plan) => (
                            <PricingCard
                                key={plan.id}
                                plan={plan}
                                isPopular={plan.id === 'pro'}
                                onGetStarted={onSelectPlan}
                            />
                        ))}
                    </div>
                </div>
                 <div className="bg-slate-50 px-6 py-4 flex justify-end border-t">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
                        Continue with Free Plan
                    </button>
                </div>
            </div>
        </div>
    );
};
