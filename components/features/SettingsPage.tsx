import React, { useState, useRef, useEffect } from 'react';
import type { PaymentGatewaySettings, EmailSettings, TeamSettings, PlatformSettings, Role, PricingPlan, Coupon } from '../../types';
import { EmailProvider } from '../../types';
import { Icons } from '../ui/Icons';

interface SettingsPageProps {
    userRole: Role;
    teamSettings?: TeamSettings;
    onUpdateTeamSettings?: (settings: TeamSettings) => void;
    platformSettings?: PlatformSettings;
    onSavePlatformSettings?: (settings: PlatformSettings) => void;
    plans?: PricingPlan[];
    onUpdatePlans?: (plans: PricingPlan[]) => void;
    coupons?: Coupon[];
    onAddCoupon?: (coupon: Coupon) => void;
}

const SuperadminSettings: React.FC<{
    platformSettings: PlatformSettings;
    onSavePlatformSettings: (settings: PlatformSettings) => void;
    plans: PricingPlan[];
    onUpdatePlans: (plans: PricingPlan[]) => void;
    coupons: Coupon[];
    onAddCoupon: (coupon: Coupon) => void;
}> = (props) => {
    
    const [billingSettings, setBillingSettings] = useState(props.platformSettings.billing);
    const [editablePlans, setEditablePlans] = useState(props.plans);
    const [newCouponCode, setNewCouponCode] = useState('');
    const [newCouponDiscount, setNewCouponDiscount] = useState(0);

    const handleBillingChange = (gateway: 'stripe' | 'paypal' | 'venmo', field: string, value: string) => {
        setBillingSettings(prev => ({ ...prev, [gateway]: { ...prev[gateway], [field]: value } }));
    };
    
    // FIX: Updated planId type to include 'free' to match the PricingPlan interface.
    const handlePlanChange = (planId: 'basic' | 'pro' | 'premium' | 'free', field: keyof PricingPlan, value: string | number | null) => {
        setEditablePlans(prev => prev.map(p => p.id === planId ? {...p, [field]: value} : p));
    };

    const handleBillingSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        props.onSavePlatformSettings({ billing: billingSettings });
    };

    const handlePlanSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        props.onUpdatePlans(editablePlans);
    };

    const handleCouponSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!newCouponCode || newCouponDiscount <= 0 || newCouponDiscount > 100) {
            alert("Please enter a valid code and discount percentage (1-100).");
            return;
        }
        props.onAddCoupon({
            id: `C${Date.now()}`,
            code: newCouponCode.toUpperCase(),
            discountPercentage: newCouponDiscount,
            isActive: true,
        });
        setNewCouponCode('');
        setNewCouponDiscount(0);
    };

    return (
      <>
        <div className="bg-white shadow-sm rounded-lg mb-8">
            <form onSubmit={handleBillingSubmit}>
                <div className="p-6">
                    <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-200 pb-4 mb-6">Platform Billing Configuration</h2>
                    <p className="text-sm text-slate-500 mb-6">Configure the payment gateways used to charge your customers for their subscriptions.</p>
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-slate-600">Stripe Publishable Key</label>
                        <input type="text" value={billingSettings.stripe.publishableKey} onChange={e => handleBillingChange('stripe', 'publishableKey', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                        <label className="block text-sm font-medium text-slate-600">Stripe Secret Key</label>
                        <input type="password" value={billingSettings.stripe.secretKey} onChange={e => handleBillingChange('stripe', 'secretKey', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                    </div>
                </div>
                <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end">
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
                        Save Platform Settings
                    </button>
                </div>
            </form>
        </div>
        
        <div className="bg-white shadow-sm rounded-lg mb-8">
            <form onSubmit={handlePlanSubmit}>
                <div className="p-6">
                    <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-200 pb-4 mb-6">Plan Management</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {editablePlans.filter(p => p.id !== 'free').map(plan => (
                            <div key={plan.id} className="space-y-4 p-4 border border-slate-200 rounded-lg">
                                <h3 className="font-bold text-lg text-slate-800">{plan.name} Plan</h3>
                                <div>
                                    <label className="text-sm font-medium text-slate-600">Price ($)</label>
                                    <input type="number" value={plan.price} onChange={e => handlePlanChange(plan.id, 'price', parseFloat(e.target.value))} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900"/>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-slate-600">Cleaner Limit (null for unlimited)</label>
                                    <input type="number" value={plan.cleanerLimit ?? ''} onChange={e => handlePlanChange(plan.id, 'cleanerLimit', e.target.value ? parseInt(e.target.value) : null)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900"/>
                                </div>
                                 <div>
                                    <label className="text-sm font-medium text-slate-600">Client Limit (null for unlimited)</label>
                                    <input type="number" value={plan.clientLimit ?? ''} onChange={e => handlePlanChange(plan.id, 'clientLimit', e.target.value ? parseInt(e.target.value) : null)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900"/>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                 <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end">
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
                        Save Plan Changes
                    </button>
                </div>
            </form>
        </div>

        <div className="bg-white shadow-sm rounded-lg mb-8">
            <div className="p-6">
                <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-200 pb-4 mb-6">Coupon Management</h2>
                <form onSubmit={handleCouponSubmit} className="flex items-end gap-4 mb-6">
                    <div>
                        <label className="text-sm font-medium text-slate-600">New Coupon Code</label>
                        <input type="text" value={newCouponCode} onChange={e => setNewCouponCode(e.target.value)} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900"/>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-slate-600">Discount (%)</label>
                        <input type="number" value={newCouponDiscount} onChange={e => setNewCouponDiscount(parseInt(e.target.value))} className="mt-1 block w-full bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900"/>
                    </div>
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Create Coupon</button>
                </form>
                 <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Code</th>
                            <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Discount</th>
                            <th className="p-4 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {props.coupons.map(coupon => (
                            <tr key={coupon.id}>
                                <td className="p-4 font-medium text-slate-800">{coupon.code}</td>
                                <td className="p-4 text-slate-600">{coupon.discountPercentage}%</td>
                                <td className="p-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${coupon.isActive ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>{coupon.isActive ? 'Active' : 'Inactive'}</span></td>
                            </tr>
                        ))}
                    </tbody>
                 </table>
            </div>
        </div>
      </>
    );
};

const TeamAdminSettings: React.FC<{
    settings: TeamSettings;
    onSave: (settings: TeamSettings) => void;
}> = ({ settings, onSave }) => {
    const [currentSettings, setCurrentSettings] = useState(settings);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setCurrentSettings(settings);
    }, [settings]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setCurrentSettings(prev => ({...prev, companyLogo: result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handlePaymentSettingsChange = (gateway: 'stripe' | 'paypal' | 'venmo', field: string, value: string) => {
        setCurrentSettings(prev => ({
            ...prev,
            paymentGateways: {
                ...prev.paymentGateways,
                [gateway]: {
                    ...prev.paymentGateways[gateway],
                    [field]: value
                }
            }
        }));
    };

    const handleEmailSettingsChange = (provider: 'smtp' | 'gmail', field: string, value: string) => {
        setCurrentSettings(prev => ({
            ...prev,
            email: {
                ...prev.email,
                [provider]: {
                    ...prev.email[provider],
                    [field]: value
                }
            }
        }));
    };

    const handleProviderChange = (provider: EmailProvider) => {
        setCurrentSettings(prev => ({
            ...prev,
            email: {
                ...prev.email,
                provider
            }
        }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(currentSettings);
    };

    return (
        <form onSubmit={handleSave}>
            {/* Branding Card */}
            <div className="bg-white shadow-sm rounded-lg mb-8">
                <div className="p-6">
                    <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-200 pb-4">Branding</h2>
                    <div className="mt-6 flex flex-col md:flex-row items-start gap-8">
                        <div className="flex-shrink-0">
                            <h3 className="text-sm font-medium text-slate-600 mb-2">Company Logo</h3>
                            <div className="w-48 h-24 bg-slate-100 rounded-md flex items-center justify-center border-2 border-dashed border-slate-300">
                                {currentSettings.companyLogo ? (
                                    <img src={currentSettings.companyLogo} alt="Company Logo Preview" className="max-w-full max-h-full object-contain" />
                                ) : (
                                    <span className="text-xs text-slate-500">No logo uploaded</span>
                                )}
                            </div>
                        </div>
                        <div className="flex-grow">
                            <h3 className="text-sm font-medium text-slate-600 mb-2">Upload New Logo</h3>
                            <p className="text-sm text-slate-500 mb-4">
                                Upload a logo to display on your invoices and quotes. Recommended size: 200x100 pixels.
                            </p>
                            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                            <button type="button" onClick={handleUploadClick} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
                                Choose File
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Gateways Card */}
            <div className="bg-white shadow-sm rounded-lg mb-8">
                <div className="p-6">
                     <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-200 pb-4 mb-6">Payment Gateways</h2>
                     <div className="mb-6 border-b border-slate-200 pb-6">
                        <h3 className="text-lg font-semibold text-slate-700 mb-4">Stripe</h3>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="stripe-pk" className="block text-sm font-medium text-slate-600">Publishable Key</label>
                                <input type="text" id="stripe-pk" value={currentSettings.paymentGateways.stripe.publishableKey} onChange={e => handlePaymentSettingsChange('stripe', 'publishableKey', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor="stripe-sk" className="block text-sm font-medium text-slate-600">Secret Key</label>
                                <input type="password" id="stripe-sk" value={currentSettings.paymentGateways.stripe.secretKey} onChange={e => handlePaymentSettingsChange('stripe', 'secretKey', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                        </div>
                     </div>
                     <div className="mb-6 border-b border-slate-200 pb-6">
                        <h3 className="text-lg font-semibold text-slate-700 mb-4">PayPal</h3>
                         <div className="space-y-4">
                            <div>
                                <label htmlFor="paypal-cid" className="block text-sm font-medium text-slate-600">Client ID</label>
                                <input type="text" id="paypal-cid" value={currentSettings.paymentGateways.paypal.clientId} onChange={e => handlePaymentSettingsChange('paypal', 'clientId', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor="paypal-secret" className="block text-sm font-medium text-slate-600">Client Secret</label>
                                <input type="password" id="paypal-secret" value={currentSettings.paymentGateways.paypal.clientSecret} onChange={e => handlePaymentSettingsChange('paypal', 'clientSecret', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                        </div>
                     </div>
                     <div>
                        <h3 className="text-lg font-semibold text-slate-700 mb-4">Venmo</h3>
                         <div className="space-y-4">
                            <div>
                                <label htmlFor="venmo-token" className="block text-sm font-medium text-slate-600">Access Token</label>
                                <input type="password" id="venmo-token" value={currentSettings.paymentGateways.venmo.accessToken} onChange={e => handlePaymentSettingsChange('venmo', 'accessToken', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor="venmo-merchant" className="block text-sm font-medium text-slate-600">Merchant ID</label>
                                <input type="text" id="venmo-merchant" value={currentSettings.paymentGateways.venmo.merchantId} onChange={e => handlePaymentSettingsChange('venmo', 'merchantId', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                        </div>
                     </div>
                </div>
            </div>
            
            <div className="bg-white shadow-sm rounded-lg mb-8">
                <div className="p-6">
                     <h2 className="text-xl font-semibold text-slate-800 border-b border-slate-200 pb-4 mb-6">Email Configuration</h2>
                     <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-600 mb-2">Email Provider</label>
                        <div className="flex space-x-6">
                            <label className="flex items-center cursor-pointer">
                                <input type="radio" name="emailProvider" value={EmailProvider.SMTP} checked={currentSettings.email.provider === EmailProvider.SMTP} onChange={() => handleProviderChange(EmailProvider.SMTP)} className="h-4 w-4 text-brand-600 border-slate-300 focus:ring-brand-500" />
                                <span className="ml-2 text-sm font-medium text-slate-900">SMTP</span>
                            </label>
                            <label className="flex items-center cursor-pointer">
                                <input type="radio" name="emailProvider" value={EmailProvider.Gmail} checked={currentSettings.email.provider === EmailProvider.Gmail} onChange={() => handleProviderChange(EmailProvider.Gmail)} className="h-4 w-4 text-brand-600 border-slate-300 focus:ring-brand-500"/>
                                <span className="ml-2 text-sm font-medium text-slate-900">Gmail</span>
                            </label>
                        </div>
                     </div>
                     {currentSettings.email.provider === EmailProvider.SMTP && (
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="smtp-host" className="block text-sm font-medium text-slate-600">SMTP Host</label>
                                <input type="text" id="smtp-host" value={currentSettings.email.smtp.host} onChange={e => handleEmailSettingsChange('smtp', 'host', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor="smtp-port" className="block text-sm font-medium text-slate-600">SMTP Port</label>
                                <input type="text" id="smtp-port" value={currentSettings.email.smtp.port} onChange={e => handleEmailSettingsChange('smtp', 'port', e.target.value)} className="mt-1 block w-full md:w-1/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor="smtp-encryption" className="block text-sm font-medium text-slate-600">Encryption</label>
                                <select id="smtp-encryption" value={currentSettings.email.smtp.encryption} onChange={e => handleEmailSettingsChange('smtp', 'encryption', e.target.value as 'tls' | 'ssl')} className="mt-1 block w-full md:w-1/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900">
                                    <option value="tls">TLS</option>
                                    <option value="ssl">SSL</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="smtp-username" className="block text-sm font-medium text-slate-600">SMTP Username</label>
                                <input type="text" id="smtp-username" value={currentSettings.email.smtp.username} onChange={e => handleEmailSettingsChange('smtp', 'username', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor="smtp-password" className="block text-sm font-medium text-slate-600">SMTP Password</label>
                                <input type="password" id="smtp-password" value={currentSettings.email.smtp.password} onChange={e => handleEmailSettingsChange('smtp', 'password', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                        </div>
                     )}
                     {currentSettings.email.provider === EmailProvider.Gmail && (
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="gmail-email" className="block text-sm font-medium text-slate-600">Gmail Address</label>
                                <input type="email" id="gmail-email" value={currentSettings.email.gmail.email} onChange={e => handleEmailSettingsChange('gmail', 'email', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor="gmail-app-pass" className="block text-sm font-medium text-slate-600">App Password</label>
                                <input type="password" id="gmail-app-pass" value={currentSettings.email.gmail.appPassword} onChange={e => handleEmailSettingsChange('gmail', 'appPassword', e.target.value)} className="mt-1 block w-full md:w-2/3 bg-slate-100 border border-slate-300 rounded-md py-2 px-3 text-sm text-slate-900" />
                                <p className="mt-2 text-xs text-slate-500">You must use a Google App Password, not your regular password. <a href="https://support.google.com/accounts/answer/185833" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">Learn more</a>.</p>
                            </div>
                        </div>
                     )}
                </div>
            </div>
            <div className="bg-slate-50 px-6 py-4 flex justify-end">
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
                    Save All Settings
                </button>
            </div>
        </form>
    );
};

export const SettingsPage: React.FC<SettingsPageProps> = (props) => {
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
            {props.userRole === 'superadmin' && props.platformSettings && props.onSavePlatformSettings && props.plans && props.onUpdatePlans && props.coupons && props.onAddCoupon && (
                <SuperadminSettings 
                    platformSettings={props.platformSettings}
                    onSavePlatformSettings={props.onSavePlatformSettings}
                    plans={props.plans}
                    onUpdatePlans={props.onUpdatePlans}
                    coupons={props.coupons}
                    onAddCoupon={props.onAddCoupon}
                />
            )}
            {props.userRole === 'team_admin' && props.teamSettings && props.onUpdateTeamSettings && (
                <TeamAdminSettings settings={props.teamSettings} onSave={props.onUpdateTeamSettings} />
            )}
        </div>
    );
};