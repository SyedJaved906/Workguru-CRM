import React, { useState } from 'react';
import { Icons } from '../ui/Icons';
import type { PricingPlan, Plan } from '../../types';

interface LandingPageProps {
    onGoToLogin: () => void;
    onInitiateSignup: (plan: Plan) => void;
    onInitiateFreeSignup: () => void;
    plans: PricingPlan[];
    // FIX: Add onAddNewLead prop to handle newsletter signups.
    onAddNewLead: (email: string) => void;
}

const FeatureCard: React.FC<{ icon: React.ReactElement<{ className?: string }>; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm text-center">
        <div className="flex justify-center mb-4">
            <div className="bg-brand-100 p-4 rounded-full">
                {React.cloneElement(icon, { className: "h-8 w-8 text-brand-600" })}
            </div>
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>
        <p className="text-slate-600">{description}</p>
    </div>
);

const FAQItem: React.FC<{ question: string; answer: string; isOpen: boolean; onClick: () => void; }> = ({ question, answer, isOpen, onClick }) => (
  <div className="border-b border-slate-200 py-4">
    <button
      onClick={onClick}
      className="w-full flex justify-between items-center text-left text-lg font-medium text-slate-800 hover:text-brand-600 focus:outline-none"
    >
      <span>{question}</span>
      {isOpen ? <Icons.minus className="h-6 w-6 flex-shrink-0" /> : <Icons.plus className="h-6 w-6 flex-shrink-0" />}
    </button>
    {isOpen && (
      <div className="mt-4 text-slate-600">
        <p>{answer}</p>
      </div>
    )}
  </div>
);

interface PricingCardProps {
  plan: PricingPlan;
  isPopular?: boolean;
  onGetStarted: (plan: Plan) => void;
  description: string;
}

const PricingCard: React.FC<PricingCardProps> = ({ plan, isPopular, onGetStarted, description }) => (
    <div className={`bg-white rounded-lg p-8 w-full text-center flex flex-col ${isPopular ? 'border-2 border-brand-500 relative shadow-2xl' : 'border border-slate-200 shadow-lg'}`}>
        {isPopular && (
            <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Most Popular
            </div>
        )}
        <h3 className="text-2xl font-semibold text-slate-800">{plan.name}</h3>
        <p className="mt-2 text-slate-500">{description}</p>
        <p className="mt-6">
            <span className="text-5xl font-extrabold text-slate-900">${plan.price.toFixed(2)}</span>
            <span className="text-lg font-medium text-slate-500">/month</span>
        </p>
        <ul className="mt-8 space-y-4 text-slate-600 text-left flex-grow">
            {plan.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                    <Icons.check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" /> 
                    <span>{feature}</span>
                </li>
            ))}
        </ul>
        <button onClick={() => onGetStarted(plan.name)} className={`mt-8 w-full px-6 py-3 text-lg font-medium text-white rounded-lg transition-colors ${isPopular ? 'bg-brand-600 hover:bg-brand-700' : 'bg-slate-800 hover:bg-slate-900'}`}>
            Get Started Today
        </button>
    </div>
);


export const LandingPage: React.FC<LandingPageProps> = ({ onGoToLogin, onInitiateSignup, onInitiateFreeSignup, plans, onAddNewLead }) => {
    const [activeFaq, setActiveFaq] = useState<number | null>(null);
    // FIX: Add state and handler for the new newsletter signup form.
    const [leadEmail, setLeadEmail] = useState('');

    const handleLeadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (leadEmail) {
            onAddNewLead(leadEmail);
            setLeadEmail('');
        }
    };

    const faqItems = [
      {
        question: "What is WorkGuru?",
        answer: "WorkGuru is an all-in-one CRM platform designed specifically for service-based businesses. It helps you manage your entire workflow, from quoting and scheduling jobs to invoicing and receiving payments, all in one place."
      },
      {
        question: "Who is this for?",
        answer: "WorkGuru is perfect for any small to medium-sized service business, such as cleaning services, landscaping, handymen, HVAC technicians, and more. If you manage clients, schedule jobs, and send invoices, WorkGuru is for you."
      },
      {
        question: "Can I accept payments through the app?",
        answer: "Yes! WorkGuru allows you to record manual payments and is built to integrate with major payment gateways like Stripe and PayPal, allowing your clients to pay invoices online directly. (Online payment is a simulated feature in this prototype)."
      },
      {
        question: "Is my data secure?",
        answer: "Absolutely. We take data security very seriously. In a production environment, all data is encrypted and stored securely using industry-best practices. This prototype uses local data and does not transmit information over the internet."
      },
    ];
    
    const planDescriptions = {
        Free: "Explore the platform with our core features.",
        Basic: "For small teams just getting started.",
        Pro: "For growing businesses that need more capacity.",
        Premium: "For large operations and unlimited growth."
    };

    return (
        <div className="bg-slate-50 min-h-screen">
            <header className="bg-white shadow-sm sticky top-0 z-50">
                <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center">
                        <img src="data:image/png;base64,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" alt="WorkGuru Logo" className="h-8 w-auto" />
                    </div>
                    <div>
                        <button onClick={onGoToLogin} className="px-4 py-2 text-sm font-medium text-brand-600 hover:text-brand-700">Sign In</button>
                        <button onClick={() => onInitiateSignup('Pro')} className="ml-2 px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">Get Started</button>
                    </div>
                </nav>
            </header>

            <main>
                <section className="text-center bg-white py-20 sm:py-24">
                  <div className="container mx-auto px-6">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">
                        The All-In-One CRM for Your Service Business
                    </h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
                        Manage jobs, create quotes, send invoices, and get paid faster. WorkGuru helps you organize your entire operation from a single platform.
                    </p>
                    <button onClick={onInitiateFreeSignup} className="px-8 py-3 text-lg font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
                        Get Started for Free
                    </button>
                  </div>
                </section>

                <section id="features" className="py-20">
                  <div className="container mx-auto px-6">
                    <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Powerful Features to Grow Your Business</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <FeatureCard 
                            icon={<Icons.deals />} 
                            title="Job Management" 
                            description="Track jobs from scheduling to completion with our intuitive Kanban board." 
                        />
                        <FeatureCard 
                            icon={<Icons.document />} 
                            title="Quoting & Invoicing" 
                            description="Create and send professional quotes and invoices in minutes." 
                        />
                         <FeatureCard 
                            icon={<Icons.contacts />} 
                            title="Client Management" 
                            description="Keep all your client information, history, and communication in one place." 
                        />
                        <FeatureCard 
                            icon={<Icons.calendar />} 
                            title="Smart Scheduling" 
                            description="Visualize your upcoming bookings with our interactive calendar view." 
                        />
                        <FeatureCard 
                            icon={<Icons.creditCard />} 
                            title="Online Payments" 
                            description="Get paid faster by accepting online payments directly through the app." 
                        />
                        <FeatureCard 
                            icon={<Icons.chart />} 
                            title="Business Insights" 
                            description="Understand your revenue, job statuses, and client trends with our dashboard." 
                        />
                    </div>
                  </div>
                </section>

                <section className="bg-white py-20">
                    <div className="container mx-auto px-6">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold text-slate-900">Get Up and Running in Minutes</h2>
                            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">A simple, streamlined process to manage your business from quote to cash.</p>
                        </div>
                        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                            <div className="p-6">
                                <div className="flex items-center justify-center h-16 w-16 mx-auto bg-brand-100 text-brand-600 rounded-full text-2xl font-bold">1</div>
                                <h3 className="mt-6 text-xl font-semibold text-slate-800">Quote & Win Jobs</h3>
                                <p className="mt-2 text-slate-500">Create and send professional, multi-line item quotes. Convert accepted quotes into jobs with a single click.</p>
                            </div>
                             <div className="p-6">
                                <div className="flex items-center justify-center h-16 w-16 mx-auto bg-brand-100 text-brand-600 rounded-full text-2xl font-bold">2</div>
                                <h3 className="mt-6 text-xl font-semibold text-slate-800">Schedule & Manage</h3>
                                <p className="mt-2 text-slate-500">Assign jobs to your team and manage your schedule on a visual Kanban board or calendar. Your team can check-in and out from their mobile view.</p>
                            </div>
                             <div className="p-6">
                                <div className="flex items-center justify-center h-16 w-16 mx-auto bg-brand-100 text-brand-600 rounded-full text-2xl font-bold">3</div>
                                <h3 className="mt-6 text-xl font-semibold text-slate-800">Invoice & Get Paid</h3>
                                <p className="mt-2 text-slate-500">Automatically generate invoices from completed jobs and accept online payments through Stripe, PayPal, and Venmo to get paid faster.</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="pricing" className="py-20">
                    <div className="container mx-auto px-6">
                        <h2 className="text-3xl font-bold text-center text-slate-900 mb-4">Simple, Transparent Pricing</h2>
                        <p className="text-center text-slate-600 mb-12 max-w-xl mx-auto">Choose the plan that's right for your business. All plans include all features, with limits scaling to your needs.</p>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto items-start">
                           {plans.filter(p => p.id !== 'free').map((plan) => (
                                <PricingCard
                                    key={plan.id}
                                    plan={plan}
                                    description={planDescriptions[plan.name as keyof typeof planDescriptions]}
                                    isPopular={plan.id === 'pro'}
                                    onGetStarted={onInitiateSignup}
                                />
                           ))}
                        </div>
                    </div>
                </section>

                <section id="faq" className="bg-white py-20">
                  <div className="container mx-auto px-6 max-w-3xl">
                    <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Frequently Asked Questions</h2>
                    <div className="space-y-2">
                      {faqItems.map((item, index) => (
                        <FAQItem 
                            key={index}
                            question={item.question}
                            answer={item.answer}
                            isOpen={activeFaq === index}
                            onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                        />
                      ))}
                    </div>
                  </div>
                </section>
            </main>

            <footer className="bg-slate-800 text-white">
                 {/* FIX: Add a newsletter signup form to the footer. */}
                <div className="container mx-auto px-6 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                        <div>
                            <h3 className="text-lg font-semibold text-white mb-4">WorkGuru</h3>
                            <p className="text-slate-400">The All-In-One CRM for Your Service Business.</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white mb-4">Quick Links</h3>
                            <ul className="space-y-2">
                                <li><a href="#features" className="text-slate-400 hover:text-white">Features</a></li>
                                <li><a href="#pricing" className="text-slate-400 hover:text-white">Pricing</a></li>
                                <li><a href="#faq" className="text-slate-400 hover:text-white">FAQs</a></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white mb-4">Subscribe to our Newsletter</h3>
                            <p className="text-slate-400 mb-4">Get the latest updates and special offers.</p>
                            <form onSubmit={handleLeadSubmit} className="flex">
                                <input 
                                    type="email" 
                                    placeholder="Enter your email" 
                                    value={leadEmail}
                                    onChange={(e) => setLeadEmail(e.target.value)}
                                    className="w-full bg-slate-700 text-white rounded-l-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
                                    required
                                />
                                <button type="submit" className="bg-brand-600 text-white px-4 py-2 rounded-r-md hover:bg-brand-700 flex-shrink-0">Subscribe</button>
                            </form>
                        </div>
                    </div>
                    <div className="mt-8 border-t border-slate-700 pt-8 text-center text-slate-400">
                        <p>&copy; {new Date().getFullYear()} WorkGuru. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};