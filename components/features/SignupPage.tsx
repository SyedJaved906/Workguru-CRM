import React, { useState, useMemo } from 'react';
import type { PricingPlan, Coupon, Plan } from '../../types';
import { Icons } from '../ui/Icons';

interface SignupPageProps {
    plan: PricingPlan;
    coupons: Coupon[];
    onCancel: () => void;
    onCompleteSignup: (signupData: {
        companyName: string;
        adminName: string;
        adminEmail: string;
        adminPassword: string;
        plan: PricingPlan;
        paymentAmount: number;
    }) => void;
    onCompleteFreeSignup: (signupData: {
        companyName: string;
        adminName: string;
        adminEmail: string;
        adminPassword: string;
        plan: PricingPlan;
    }) => void;
}

export const SignupPage: React.FC<SignupPageProps> = ({ plan, coupons, onCancel, onCompleteSignup, onCompleteFreeSignup }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

    const [companyName, setCompanyName] = useState('');
    const [adminName, setAdminName] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    
    const isFreePlan = plan.id === 'free';
    
    const finalPrice = useMemo(() => {
        if (isFreePlan) return 0;
        if (appliedCoupon) {
            return plan.price * (1 - appliedCoupon.discountPercentage / 100);
        }
        return plan.price;
    }, [plan, appliedCoupon, isFreePlan]);

    const handleApplyCoupon = () => {
        const foundCoupon = coupons.find(c => c.code.toUpperCase() === couponCode.toUpperCase() && c.isActive);
        if (foundCoupon) {
            setAppliedCoupon(foundCoupon);
        } else {
            alert("Invalid or expired coupon code.");
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!companyName || !adminName || !adminEmail || !adminPassword) {
            alert("Please fill out all account fields.");
            return;
        }

        setIsProcessing(true);
        // Simulate network request for signup
        setTimeout(() => {
            if (isFreePlan) {
                onCompleteFreeSignup({
                    companyName,
                    adminName,
                    adminEmail,
                    adminPassword,
                    plan,
                });
            } else {
                 onCompleteSignup({
                    companyName,
                    adminName,
                    adminEmail,
                    adminPassword,
                    plan,
                    paymentAmount: finalPrice,
                });
            }
        }, 2000);
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg flex flex-col md:flex-row relative overflow-hidden">
                <button onClick={onCancel} className="absolute top-4 left-4 text-sm text-slate-600 hover:text-brand-600 flex items-center z-10">
                    <Icons.chevronLeft className="w-5 h-5 mr-1" />
                    Back to {isFreePlan ? 'Home' : 'Pricing'}
                </button>
                
                {/* Info Section */}
                <div className="w-full md:w-1/2 bg-slate-50 p-8 flex flex-col justify-center rounded-l-xl">
                    <img src="data:image/png;base64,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" alt="WorkGuru Logo" className="h-10 w-auto mb-8" />
                    <h2 className="text-3xl font-bold text-slate-800">You're signing up for the <span className="text-brand-600">{plan.name}</span> plan.</h2>
                    <p className="mt-4 text-slate-600">
                        Join hundreds of businesses growing with WorkGuru. Complete the form to get instant access.
                    </p>
                    <div className="mt-8 border-t pt-4">
                        <ul className="mt-4 space-y-3 text-slate-600 text-left">
                            {plan.features.map((feature, index) => (
                                <li key={index} className="flex items-center text-sm">
                                    <Icons.check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" /> 
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Account Form Section */}
                <div className="w-full md:w-1/2 p-8 flex items-center bg-white rounded-r-xl">
                    <div className="w-full">
                        <h3 className="text-2xl font-bold text-slate-800 mb-6">Create Your Account</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-slate-700">Business Information</h4>
                                <div>
                                    <label htmlFor="company-name" className="block text-sm font-medium text-slate-700">Company Name</label>
                                    <input id="company-name" type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required />
                                </div>
                                <h4 className="text-lg font-semibold text-slate-700 pt-4">Your Admin Account</h4>
                                <div>
                                    <label htmlFor="admin-name" className="block text-sm font-medium text-slate-700">Full Name</label>
                                    <input id="admin-name" type="text" value={adminName} onChange={e => setAdminName(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required />
                                </div>
                                <div>
                                    <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700">Email Address</label>
                                    <input id="admin-email" type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required />
                                </div>
                                <div>
                                    <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700">Password</label>
                                    <input id="admin-password" type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required minLength={8} />
                                </div>

                                {!isFreePlan && (
                                <>
                                    <h4 className="text-lg font-semibold text-slate-700 pt-4">Payment Details</h4>
                                    <div>
                                        <label htmlFor="card-number" className="block text-sm font-medium text-slate-700">Card Number</label>
                                        <input id="card-number" type="text" placeholder="•••• •••• •••• 4242" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required />
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="flex-1">
                                            <label htmlFor="expiry-date" className="block text-sm font-medium text-slate-700">Expiry Date</label>
                                            <input id="expiry-date" type="text" placeholder="MM / YY" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required />
                                        </div>
                                        <div className="flex-1">
                                            <label htmlFor="cvc" className="block text-sm font-medium text-slate-700">CVC</label>
                                            <input id="cvc" type="text" placeholder="•••" className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" required />
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <label htmlFor="coupon-code" className="block text-sm font-medium text-slate-700">Coupon Code (Optional)</label>
                                        <div className="flex gap-2 mt-1">
                                            <input id="coupon-code" type="text" value={couponCode} onChange={e => setCouponCode(e.target.value)} className="block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500" disabled={!!appliedCoupon} />
                                            <button type="button" onClick={handleApplyCoupon} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-200 rounded-lg hover:bg-slate-300" disabled={!!appliedCoupon}>Apply</button>
                                        </div>
                                        {appliedCoupon && <p className="text-xs text-green-600 mt-2">"{appliedCoupon.code}" applied! You get {appliedCoupon.discountPercentage}% off.</p>}
                                    </div>
                                </>
                                )}
                            </div>
                            <button
                                type="submit"
                                className="mt-8 w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-brand-600 hover:bg-brand-700 disabled:bg-slate-400"
                                disabled={isProcessing}
                            >
                                {isProcessing 
                                ? <Icons.spinner className="w-6 h-6 animate-spin" /> 
                                : isFreePlan 
                                    ? 'Create Free Account'
                                    : `Sign Up & Pay $${finalPrice.toFixed(2)}`}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};