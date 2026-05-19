
import React, { useState, useMemo, useCallback } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Dashboard } from './components/features/Dashboard';
import { JobBoard } from './components/features/DealPipeline';
import { ClientList, CleanerView, CleanerList } from './components/features/ContactList';
import { LoginScreen } from './components/features/LoginScreen';
import { EmailMarketing } from './components/features/EmailMarketing';
import { InvoicingPage } from './components/features/InvoicingPage';
import { PaymentsPage } from './components/features/PaymentsPage';
import { QuotingPage } from './components/features/QuotingPage';
import { SettingsPage } from './components/features/SettingsPage';
import { LandingPage } from './components/features/LandingPage';
import { TeamsPage } from './components/features/TeamsPage';
import { SuperadminDashboard } from './components/features/SuperadminDashboard';
import { CustomerManagementPage } from './components/features/CustomerManagementPage';
import { SuperadminEmailMarketing } from './components/features/SuperadminEmailMarketing';
import { ReportsPage } from './components/features/ReportsPage';
import { CheckoutPage } from './components/features/CheckoutPage';
import { PaymentSuccessPage } from './components/features/PaymentSuccessPage';
import { SignupPage } from './components/features/SignupPage';
import { UpgradeModal } from './components/features/UpgradeModal';
import { LeadsPage } from './components/features/LeadsPage';
import { BillingPage } from './components/features/BillingPage';
import type { View, User, Client, Job, Cleaner, Invoice, Payment, Quote, Team, TeamAdmin, TeamSettings, SuperadminCampaign, TeamCampaign, PlatformSettings, PricingPlan, Coupon, SubscriptionPayment, CheckoutState, SignupState, Plan, UpgradeModalState, Lead, LeadCampaign } from './types';
import { JobStatus, InvoiceStatus, QuoteStatus, EmailProvider, SubscriptionStatus } from './types';
import { MOCK_CLIENTS, MOCK_JOBS, MOCK_CLEANERS, MOCK_INVOICES, MOCK_QUOTES, DEFAULT_FROM_ADDRESS, MOCK_TEAMS, MOCK_TEAM_ADMINS, MOCK_PAYMENTS, MOCK_TEAM_SETTINGS, MOCK_SUPERADMIN_CAMPAIGNS, MOCK_TEAM_CAMPAIGNS, MOCK_PLANS, MOCK_COUPONS, MOCK_SUBSCRIPTION_PAYMENTS, MOCK_LEADS, MOCK_LEAD_CAMPAIGNS } from './constants';

type AppState = 'landing' | 'login' | 'loggedIn';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('landing');
  const [checkoutState, setCheckoutState] = useState<CheckoutState>({ active: false });
  const [signupState, setSignupState] = useState<SignupState>({ active: false });
  const [upgradeModalState, setUpgradeModalState] = useState<UpgradeModalState>({ isOpen: false });
  const [view, setView] = useState<View>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  const [teams, setTeams] = useState<Team[]>(MOCK_TEAMS);
  const [teamAdmins, setTeamAdmins] = useState<TeamAdmin[]>(MOCK_TEAM_ADMINS);
  const [allClients, setAllClients] = useState<Client[]>(MOCK_CLIENTS);
  const [allJobs, setAllJobs] = useState<Job[]>(MOCK_JOBS);
  const [allCleaners, setAllCleaners] = useState<Cleaner[]>(MOCK_CLEANERS);
  const [allInvoices, setAllInvoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [allPayments, setAllPayments] = useState<Payment[]>(MOCK_PAYMENTS);
  const [allQuotes, setAllQuotes] = useState<Quote[]>(MOCK_QUOTES);
  
  const [teamSettings, setTeamSettings] = useState<Record<string, TeamSettings>>(MOCK_TEAM_SETTINGS);

  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>({
    billing: {
      stripe: { publishableKey: '', secretKey: '' },
      paypal: { clientId: '', clientSecret: '' },
      venmo: { accessToken: '', merchantId: '' },
    }
  });

  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>(MOCK_PLANS);
  const [coupons, setCoupons] = useState<Coupon[]>(MOCK_COUPONS);
  const [subscriptionPayments, setSubscriptionPayments] = useState<SubscriptionPayment[]>(MOCK_SUBSCRIPTION_PAYMENTS);

  const [superadminCampaigns, setSuperadminCampaigns] = useState<SuperadminCampaign[]>(MOCK_SUPERADMIN_CAMPAIGNS);
  const [teamCampaigns, setTeamCampaigns] = useState<TeamCampaign[]>(MOCK_TEAM_CAMPAIGNS);
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [leadCampaigns, setLeadCampaigns] = useState<LeadCampaign[]>(MOCK_LEAD_CAMPAIGNS);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [impersonatedUser, setImpersonatedUser] = useState<User | null>(null);
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);

  const handleGoToLogin = () => setAppState('login');
  const handleGoToHome = () => {
    setAppState('landing');
    setSignupState({ active: false });
  };
  
  const handleInitiateSignup = useCallback((plan: Plan) => {
    const selectedPlan = pricingPlans.find(p => p.name === plan);
    if (selectedPlan) {
      setSignupState({ active: true, selectedPlan });
      setAppState('login'); // Hide the main app UI to show signup page
    }
  }, [pricingPlans]);

  const handleInitiateFreeSignup = useCallback(() => {
    const freePlan = pricingPlans.find(p => p.id === 'free');
    if (freePlan) {
      setSignupState({ active: true, selectedPlan: freePlan });
      setAppState('login'); // Hide main app UI
    }
  }, [pricingPlans]);

  const handleCancelSignup = useCallback(() => {
    setSignupState({ active: false });
    setAppState('landing');
  }, []);

  const completeNewTeamOnboarding = useCallback((companyName: string, adminName: string, adminEmail: string, adminPassword: string, plan: PricingPlan) => {
     // 1. Create new Team
    const newTeam: Team = {
      id: `T${Date.now()}`,
      name: companyName,
      signupDate: new Date().toISOString(),
      plan: plan.name,
      subscriptionStatus: SubscriptionStatus.Active,
      paymentMethodOnFile: {
        type: 'Visa',
        last4: '4242',
        expiry: '12/26'
      }
    };
    setTeams(prev => [...prev, newTeam]);
    
    // 2. Create new Team Admin
    const newTeamAdmin: TeamAdmin = {
      id: `TA${Date.now()}`,
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'team_admin',
      teamId: newTeam.id,
    };
    setTeamAdmins(prev => [...prev, newTeamAdmin]);

    // 3. Create default Team Settings
    setTeamSettings(prev => ({
      ...prev,
      [newTeam.id]: {
        companyLogo: null,
        paymentGateways: {
          stripe: { publishableKey: '', secretKey: '' },
          paypal: { clientId: '', clientSecret: '' },
          venmo: { accessToken: '', merchantId: '' },
        },
        email: {
          provider: EmailProvider.SMTP,
          smtp: { host: '', port: '', username: '', password: '', encryption: 'tls' },
          gmail: { email: '', appPassword: '' }
        }
      }
    }));

    return newTeamAdmin;
  }, []);


  const handleCompleteSignup = useCallback((signupData: {
    companyName: string;
    adminName: string;
    adminEmail: string;
    adminPassword: string;
    plan: PricingPlan;
    paymentAmount: number;
  }) => {
    const newTeamAdmin = completeNewTeamOnboarding(signupData.companyName, signupData.adminName, signupData.adminEmail, signupData.adminPassword, signupData.plan);

    // Record first subscription payment for paid plans
    const newSubPayment: SubscriptionPayment = {
      id: `SP-${Date.now()}`,
      teamId: newTeamAdmin.teamId,
      amount: signupData.paymentAmount,
      date: new Date().toISOString(),
      status: 'Paid',
    };
    setSubscriptionPayments(prev => [...prev, newSubPayment]);

    // Log the new admin in automatically
    setSignupState({ active: false });
    handleLoginSuccess(newTeamAdmin);
  }, [completeNewTeamOnboarding]);
  
  const handleCompleteFreeSignup = useCallback((signupData: {
    companyName: string;
    adminName: string;
    adminEmail: string;
    adminPassword: string;
    plan: PricingPlan;
  }) => {
    const newTeamAdmin = completeNewTeamOnboarding(signupData.companyName, signupData.adminName, signupData.adminEmail, signupData.adminPassword, signupData.plan);
     // Log the new admin in automatically
    setSignupState({ active: false });
    handleLoginSuccess(newTeamAdmin);
  }, [completeNewTeamOnboarding]);


  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'superadmin') {
      setView('superadmin_dashboard');
      setActiveTeamId(null);
    } else {
      setActiveTeamId(user.teamId!);
      setView('dashboard');
    }
    setAppState('loggedIn');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setImpersonatedUser(null);
    setActiveTeamId(null);
    setAppState('landing');
    setView('dashboard');
  };
  
  const effectiveUser = impersonatedUser || currentUser;
  const activeTeam = useMemo(() => teams.find(t => t.id === activeTeamId), [teams, activeTeamId]);

  // Gatekeeper function for free plan
  const isActionAllowed = (featureName: string): boolean => {
    if (effectiveUser?.role === 'team_admin' && activeTeam?.plan === 'Free') {
      setUpgradeModalState({ isOpen: true, featureName });
      return false;
    }
    return true;
  };

  const handleImpersonate = (teamId: string) => {
    const adminToImpersonate = teamAdmins.find(admin => admin.teamId === teamId);
    if (adminToImpersonate) {
        setImpersonatedUser(adminToImpersonate);
        setActiveTeamId(teamId);
        setView('dashboard');
    }
  };

  const handleStopImpersonating = () => {
    setImpersonatedUser(null);
    setActiveTeamId(null);
    setView('superadmin_dashboard');
  };

  const { activeClients, activeJobs, activeCleaners, activeInvoices, activePayments, activeQuotes, activeTeamSettings, activeTeamCampaigns } = useMemo(() => {
    if (!activeTeamId) {
        return { activeClients: [], activeJobs: [], activeCleaners: [], activeInvoices: [], activePayments: [], activeQuotes: [], activeTeamSettings: null, activeTeamCampaigns: [] };
    }
    return {
      activeClients: allClients.filter(c => c.teamId === activeTeamId),
      activeJobs: allJobs.filter(j => j.teamId === activeTeamId),
      activeCleaners: allCleaners.filter(cl => cl.teamId === activeTeamId),
      activeInvoices: allInvoices.filter(i => i.teamId === activeTeamId),
      activePayments: allPayments.filter(p => p.teamId === activeTeamId),
      activeQuotes: allQuotes.filter(q => q.teamId === activeTeamId),
      activeTeamSettings: teamSettings[activeTeamId] || null,
      activeTeamCampaigns: teamCampaigns.filter(c => c.teamId === activeTeamId),
    };
  }, [activeTeamId, allClients, allJobs, allCleaners, allInvoices, allPayments, allQuotes, teamSettings, teamCampaigns]);

  const dataMaps = useMemo(() => {
    return {
      clientMap: new Map(allClients.map(client => [client.id, client])),
      cleanerMap: new Map(allCleaners.map(cleaner => [cleaner.id, cleaner])),
      invoiceMap: new Map(allInvoices.map(invoice => [invoice.id, invoice])),
      teamMap: new Map(teams.map(team => [team.id, team])),
    };
  }, [allClients, allCleaners, allInvoices, teams]);

  const handleUpdateJob = useCallback((updatedJob: Job) => {
    if (!isActionAllowed(`Updating a Job`)) return;
    setAllJobs(prevJobs => prevJobs.map(job => job.id === updatedJob.id ? updatedJob : job));
  }, [activeTeam]);

  const handleAddNewJob = useCallback((newJobData: Omit<Job, 'id' | 'status' | 'teamId'>) => {
    if (!isActionAllowed('Creating a New Job')) return;
    if (!activeTeamId) throw new Error("No active team selected");
    const newJob: Job = {
      id: `job_${Date.now()}`,
      status: JobStatus.Scheduled,
      teamId: activeTeamId,
      ...newJobData,
    };
    setAllJobs(prevJobs => [newJob, ...prevJobs]);
    return newJob;
  }, [activeTeamId, activeTeam]);
  
  const handleAddNewClient = useCallback((newClientData: Omit<Client, 'id' | 'avatarUrl' | 'teamId'>) => {
    if (!isActionAllowed('Adding a New Client')) return;
    if (!activeTeamId) throw new Error("No active team selected");
    const newClient: Client = {
      id: `client_${Date.now()}`,
      avatarUrl: `https://i.pravatar.cc/150?u=${Date.now()}`,
      teamId: activeTeamId,
      ...newClientData,
    };
    setAllClients(prevClients => [newClient, ...prevClients]);
  }, [activeTeamId, activeTeam]);

  const handleAddNewCleaner = useCallback((newCleanerData: Omit<Cleaner, 'id' | 'teamId' | 'role'>) => {
     if (!isActionAllowed('Adding a New Cleaner')) return;
     if (!activeTeamId) throw new Error("No active team selected");
     const newCleaner: Cleaner = {
      id: `cleaner_${Date.now()}`,
      ...newCleanerData,
      role: 'cleaner',
      teamId: activeTeamId,
      avatarUrl: newCleanerData.avatarUrl || `https://i.pravatar.cc/150?u=${Date.now()}`,
    };
    setAllCleaners(prevCleaners => [newCleaner, ...prevCleaners]);
  }, [activeTeamId, activeTeam]);

  const handleUpdateInvoiceStatus = useCallback((invoiceId: string, status: InvoiceStatus) => {
    if (!isActionAllowed(`Updating an Invoice`)) return;
    setAllInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, status } : inv));
  }, [activeTeam]);

  const handleGenerateInvoice = useCallback((job: Job) => {
    if (!isActionAllowed('Generating an Invoice')) return;
    if (!activeTeamId || !activeTeamSettings) throw new Error("No active team or settings");
    const newInvoice: Invoice = {
      id: `INV-${String(allInvoices.length + 1).padStart(4, '0')}`,
      jobId: job.id,
      clientId: job.clientId,
      teamId: activeTeamId,
      fromAddress: DEFAULT_FROM_ADDRESS,
      issueDate: new Date().toISOString(),
      dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
      amount: job.value,
      status: InvoiceStatus.Pending,
      lineItems: [{ description: job.title, quantity: 1, unitPrice: job.value }],
      companyLogo: activeTeamSettings.companyLogo,
    };
    setAllInvoices(prev => [...prev, newInvoice]);
    setAllJobs(prevJobs => prevJobs.map(j => j.id === job.id ? { ...j, status: JobStatus.Invoiced } : j));
    alert(`Invoice ${newInvoice.id} generated for ${job.title}!`);
  }, [allInvoices.length, activeTeamSettings, activeTeamId, activeTeam]);
  
  const handleReceivePayment = useCallback((invoice: Invoice, paymentData: Omit<Payment, 'id' | 'invoiceId' | 'clientId' | 'amount' | 'teamId'>) => {
      if (!isActionAllowed('Receiving a Payment')) return;
      if (!activeTeamId) throw new Error("No active team selected");
      const newPayment: Payment = {
          id: `PAY-${Date.now()}`,
          invoiceId: invoice.id,
          clientId: invoice.clientId,
          teamId: activeTeamId,
          amount: invoice.amount,
          ...paymentData,
      };
      setAllPayments(prev => [...prev, newPayment]);
      handleUpdateInvoiceStatus(invoice.id, InvoiceStatus.Paid);
  }, [handleUpdateInvoiceStatus, activeTeamId, activeTeam]);
  
  const handleInitiateCheckout = useCallback((invoice: Invoice) => {
    if (!isActionAllowed('Paying an Invoice')) return;
    setCheckoutState({ active: true, stage: 'checkout', invoice });
  }, [activeTeam]);

  const handleProcessPayment = useCallback((invoice: Invoice) => {
    const paymentTeamId = invoice.teamId;
    const newPayment: Payment = {
      id: `PAY-ONLINE-${Date.now()}`,
      invoiceId: invoice.id,
      clientId: invoice.clientId,
      teamId: paymentTeamId,
      amount: invoice.amount,
      paymentDate: new Date().toISOString(),
      paymentMethod: 'Credit Card Online',
      transactionId: `txn_${Date.now()}`,
    };
    setAllPayments(prev => [...prev, newPayment]);
    setAllInvoices(prev => prev.map(inv => inv.id === invoice.id ? { ...inv, status: InvoiceStatus.Paid } : inv));
    setCheckoutState({ active: true, stage: 'success', invoice, payment: newPayment });
  }, []);

  const handleReturnToDashboard = useCallback(() => {
    setCheckoutState({ active: false });
  }, []);

  const handleAddNewQuote = useCallback((newQuoteData: Omit<Quote, 'id' | 'status' | 'teamId'>) => {
    if (!isActionAllowed('Creating a New Quote')) return;
    if (!activeTeamId || !activeTeamSettings) throw new Error("No active team or settings");
    const newQuote: Quote = {
      id: `QT-${String(allQuotes.length + 1).padStart(4, '0')}`,
      status: QuoteStatus.Draft,
      teamId: activeTeamId,
      ...newQuoteData,
      companyLogo: activeTeamSettings.companyLogo,
    };
    setAllQuotes(prev => [newQuote, ...prev]);
  }, [allQuotes.length, activeTeamSettings, activeTeamId, activeTeam]);

  const handleUpdateQuoteStatus = useCallback((quoteId: string, status: QuoteStatus) => {
    if (!isActionAllowed('Updating a Quote')) return;
    setAllQuotes(prev => prev.map(q => q.id === quoteId ? { ...q, status } : q));
  }, [activeTeam]);

  const handleConvertQuoteToJob = useCallback((quote: Quote) => {
    if (!isActionAllowed('Converting a Quote to a Job')) return;
    handleUpdateQuoteStatus(quote.id, QuoteStatus.Accepted);
    const newJob = handleAddNewJob({
      title: `Job from Quote ${quote.id}`,
      clientId: quote.clientId,
      assignedCleanerId: '', 
      value: quote.totalAmount,
      jobDate: new Date().toISOString(),
    });
    if(newJob) {
      alert(`Quote ${quote.id} accepted and Job ${newJob.id} has been created. Please schedule and assign a cleaner.`);
      setView('jobs');
    }
  }, [handleAddNewJob, handleUpdateQuoteStatus, activeTeam]);

  const handleAddNewInvoice = useCallback((newInvoiceData: Omit<Invoice, 'id' | 'status' | 'teamId'>) => {
    if (!isActionAllowed('Creating a New Invoice')) return;
    if (!activeTeamId || !activeTeamSettings) throw new Error("No active team or settings");
    const newInvoice: Invoice = {
      id: `INV-${String(allInvoices.length + 1).padStart(4, '0')}`,
      status: InvoiceStatus.Pending,
      teamId: activeTeamId,
      ...newInvoiceData,
      companyLogo: activeTeamSettings.companyLogo,
    };
    setAllInvoices(prev => [newInvoice, ...prev]);
  }, [allInvoices.length, activeTeamSettings, activeTeamId, activeTeam]);

  const handleUpdateTeamSettings = useCallback((settings: TeamSettings) => {
    if (!isActionAllowed('Saving Settings')) return;
    if (!activeTeamId) return;
    setTeamSettings(prev => ({ ...prev, [activeTeamId]: settings }));
    alert('Settings saved!');
  }, [activeTeamId, activeTeam]);

  const handleUpdateTeamPaymentMethod = useCallback((paymentMethod: Team['paymentMethodOnFile']) => {
    if (!isActionAllowed('Updating Payment Method')) return;
    if (!activeTeamId) return;
    setTeams(prevTeams => prevTeams.map(team => 
        team.id === activeTeamId ? { ...team, paymentMethodOnFile: paymentMethod } : team
    ));
    alert('Payment method updated successfully!');
  }, [activeTeamId, activeTeam]);

  const handleSavePlatformSettings = useCallback((settings: PlatformSettings) => {
    setPlatformSettings(settings);
    alert('Platform billing settings saved!');
  }, []);
  
  const handleAddSuperadminCampaign = useCallback((campaignData: Omit<SuperadminCampaign, 'id' | 'status' | 'sentDate'>) => {
    const newCampaign: SuperadminCampaign = {
      ...campaignData,
      id: `SAC-${Date.now()}`,
      status: 'Sent',
      sentDate: new Date().toISOString(),
    };
    setSuperadminCampaigns(prev => [newCampaign, ...prev]);
    alert(`Campaign "${newCampaign.name}" has been sent to all team admins.`);
  }, []);

  const handleAddNewTeamCampaign = useCallback((campaignData: Omit<TeamCampaign, 'id' | 'status' | 'sent' | 'openRate' | 'teamId'>) => {
    if (!isActionAllowed('Creating an Email Campaign')) return;
    if (!activeTeamId) return;
    const newCampaign: TeamCampaign = {
      ...campaignData,
      id: `TC-${Date.now()}`,
      teamId: activeTeamId,
      status: 'Draft',
      sent: 0,
      openRate: '-',
    };
    setTeamCampaigns(prev => [newCampaign, ...prev]);
  }, [activeTeamId, activeTeam]);
  
  const handleAddNewLead = useCallback((email: string) => {
    const newLead: Lead = {
      id: `L-${Date.now()}`,
      email,
      subscribedAt: new Date().toISOString(),
    };
    setLeads(prev => [newLead, ...prev]);
    alert(`Thank you for subscribing! ${email} has been added to our newsletter.`);
  }, []);
  
  const handleAddLeadCampaign = useCallback((campaignData: Omit<LeadCampaign, 'id' | 'status' | 'sentDate'>) => {
    const newCampaign: LeadCampaign = {
      ...campaignData,
      id: `LC-${Date.now()}`,
      status: 'Sent',
      sentDate: new Date().toISOString(),
    };
    setLeadCampaigns(prev => [newCampaign, ...prev]);
    alert(`Lead Campaign "${newCampaign.name}" has been sent to all leads.`);
  }, []);

  const handleUpdatePlans = useCallback((updatedPlans: PricingPlan[]) => {
    setPricingPlans(updatedPlans);
    alert('Pricing plans updated successfully!');
  }, []);

  const handleAddCoupon = useCallback((coupon: Coupon) => {
    setCoupons(prev => [coupon, ...prev]);
    alert(`Coupon "${coupon.code}" created!`);
  }, []);

  const handleUpdateTeamSubscription = useCallback((teamId: string, status: SubscriptionStatus) => {
    setTeams(prevTeams => prevTeams.map(team => {
      if (team.id === teamId) {
        return {
          ...team,
          subscriptionStatus: status,
          cancellationDate: status === SubscriptionStatus.Canceled ? new Date().toISOString() : undefined,
        };
      }
      return team;
    }));
  }, []);
  
  const handleCreateNewTrial = useCallback((trialData: {
    companyName: string;
    adminEmail: string;
    trialPlan: Plan;
    trialDuration: number;
  }) => {
    const uniqueLink = `https://workguru.com/signup?token=${Date.now()}&email=${encodeURIComponent(trialData.adminEmail)}`;
    console.log(`
      ---- SIMULATING TRIAL INVITATION ----
      To: ${trialData.adminEmail}
      Company: ${trialData.companyName}
      Plan: ${trialData.trialPlan}
      Duration: ${trialData.trialDuration} days
      Signup Link: ${uniqueLink}
      ------------------------------------
    `);
    alert(`Trial invitation for "${trialData.companyName}" has been sent to ${trialData.adminEmail}.`);
  }, []);
  
  if (signupState.active && signupState.selectedPlan) {
    return <SignupPage 
      plan={signupState.selectedPlan} 
      onCancel={handleCancelSignup}
      onCompleteSignup={handleCompleteSignup}
      onCompleteFreeSignup={handleCompleteFreeSignup}
      coupons={coupons}
    />;
  }
  
  if (checkoutState.active) {
    if (checkoutState.stage === 'checkout') {
      return <CheckoutPage 
        invoice={checkoutState.invoice}
        teamSettings={teamSettings[checkoutState.invoice.teamId]}
        onProcessPayment={() => handleProcessPayment(checkoutState.invoice)}
      />;
    }
    if (checkoutState.stage === 'success') {
      return <PaymentSuccessPage
        invoice={checkoutState.invoice}
        payment={checkoutState.payment}
        onReturn={handleReturnToDashboard}
      />
    }
  }

  if (appState === 'landing') return <LandingPage onGoToLogin={handleGoToLogin} onInitiateSignup={handleInitiateSignup} onInitiateFreeSignup={handleInitiateFreeSignup} plans={pricingPlans} onAddNewLead={handleAddNewLead} />;
  if (appState === 'login') return <LoginScreen onLoginSuccess={handleLoginSuccess} onGoToHome={handleGoToHome} cleaners={allCleaners} teamAdmins={teamAdmins} />;
  if (!effectiveUser) return <LoginScreen onLoginSuccess={handleLoginSuccess} onGoToHome={handleGoToHome} cleaners={allCleaners} teamAdmins={teamAdmins} />;

  const renderView = () => {
    switch (effectiveUser.role) {
      case 'superadmin':
        switch (view) {
          case 'superadmin_dashboard':
            return <SuperadminDashboard teams={teams} allUsers={[...allCleaners, ...teamAdmins]} allJobs={allJobs} allPayments={subscriptionPayments} />;
          case 'customer_management':
            return <CustomerManagementPage teams={teams} allUsers={[...allCleaners, ...teamAdmins]} allJobs={allJobs} onImpersonate={handleImpersonate} onUpdateSubscription={handleUpdateTeamSubscription} subscriptionPayments={subscriptionPayments} onCreateNewTrial={handleCreateNewTrial} />;
          case 'leads':
            return <LeadsPage leads={leads} campaigns={leadCampaigns} onAddCampaign={handleAddLeadCampaign} />;
          case 'superadmin_emailMarketing':
            return <SuperadminEmailMarketing campaigns={superadminCampaigns} onAddCampaign={handleAddSuperadminCampaign} />;
          case 'settings':
             return <SettingsPage userRole="superadmin" platformSettings={platformSettings} onSavePlatformSettings={handleSavePlatformSettings} plans={pricingPlans} onUpdatePlans={handleUpdatePlans} coupons={coupons} onAddCoupon={handleAddCoupon} />;
          default:
            return <SuperadminDashboard teams={teams} allUsers={[...allCleaners, ...teamAdmins]} allJobs={allJobs} allPayments={subscriptionPayments} />;
        }

      case 'team_admin':
        if (!activeTeamSettings) return <div>Loading team settings...</div>;
        switch (view) {
          case 'dashboard':
            // FIX: Removed unused onUpdateJob and onGenerateInvoice props from Dashboard component
            return <Dashboard jobs={activeJobs} clients={activeClients} cleaners={activeCleaners} clientMap={dataMaps.clientMap} cleanerMap={dataMaps.cleanerMap} />;
          case 'jobs':
            return <JobBoard jobs={activeJobs} setJobs={setAllJobs} clients={dataMaps.clientMap} cleaners={dataMaps.cleanerMap} clientList={activeClients} cleanerList={activeCleaners} onAddNewJob={handleAddNewJob} onGenerateInvoice={handleGenerateInvoice} />;
          case 'quoting':
            return <QuotingPage quotes={activeQuotes} clients={activeClients} clientMap={dataMaps.clientMap} onAddQuote={handleAddNewQuote} onUpdateQuoteStatus={handleUpdateQuoteStatus} onConvertQuoteToJob={handleConvertQuoteToJob} />;
          case 'clients':
            return <ClientList clients={activeClients} onAddNewClient={handleAddNewClient} jobs={activeJobs} cleanerMap={dataMaps.cleanerMap} />;
          case 'cleaners':
            return <CleanerList cleaners={activeCleaners} onAddNewCleaner={handleAddNewCleaner} jobs={activeJobs} clientMap={dataMaps.clientMap} />;
          case 'invoicing':
            return <InvoicingPage invoices={activeInvoices} clients={activeClients} clientMap={dataMaps.clientMap} onUpdateStatus={handleUpdateInvoiceStatus} onReceivePayment={handleReceivePayment} onAddNewInvoice={handleAddNewInvoice} onInitiateCheckout={handleInitiateCheckout} />;
          case 'payments':
            return <PaymentsPage payments={activePayments} clientMap={dataMaps.clientMap} invoiceMap={dataMaps.invoiceMap} />;
          case 'emailMarketing': 
            return <EmailMarketing campaigns={activeTeamCampaigns} onAddCampaign={handleAddNewTeamCampaign} />;
          case 'reports':
            return <ReportsPage jobs={activeJobs} payments={activePayments} clients={activeClients} cleaners={activeCleaners} />;
          case 'billing':
            return <BillingPage activeTeam={activeTeam} plans={pricingPlans} subscriptionPayments={subscriptionPayments.filter(p => p.teamId === activeTeamId)} onUpgradeClick={() => setUpgradeModalState({ isOpen: true, featureName: 'Changing your Plan' })} onUpdatePaymentMethod={handleUpdateTeamPaymentMethod} />;
          case 'settings':
            return <SettingsPage userRole="team_admin" teamSettings={activeTeamSettings} onUpdateTeamSettings={handleUpdateTeamSettings} />;
          case 'teams':
            return <TeamsPage activeTeam={activeTeam} teamCleaners={activeCleaners} />;
          default:
            // FIX: Removed unused onUpdateJob and onGenerateInvoice props from Dashboard component
            return <Dashboard jobs={activeJobs} clients={activeClients} cleaners={activeCleaners} clientMap={dataMaps.clientMap} cleanerMap={dataMaps.cleanerMap} />;
        }
        
      case 'cleaner':
        const cleaner = allCleaners.find(c => c.id === effectiveUser.id);
        if (!cleaner) return <div>Error: Cleaner not found.</div>;
        return (
          <CleanerView
            cleaner={cleaner}
            jobs={allJobs.filter(j => j.assignedCleanerId === cleaner.id)}
            clients={dataMaps.clientMap}
            onUpdateJob={handleUpdateJob}
          />
        );
    }
  };

  return (
    <>
      <div className="flex h-screen bg-white">
        {appState === 'loggedIn' && effectiveUser.role !== 'cleaner' && 
          <Sidebar 
            currentView={view} 
            setView={setView} 
            isSidebarOpen={isSidebarOpen} 
            setSidebarOpen={setSidebarOpen} 
            userRole={effectiveUser.role}
          />
        }
        <div className="flex-1 flex flex-col overflow-hidden">
          {appState === 'loggedIn' && 
            <Header 
              toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} 
              onLogout={handleLogout}
              user={effectiveUser}
              isImpersonating={!!impersonatedUser}
              onStopImpersonating={handleStopImpersonating}
              teamPlan={activeTeam?.plan}
              onUpgradeClick={() => setUpgradeModalState({ isOpen: true, featureName: 'Upgrading your Plan' })}
            />
          }
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 bg-slate-50">
            {renderView()}
          </main>
        </div>
      </div>
      <UpgradeModal 
        isOpen={upgradeModalState.isOpen}
        featureName={upgradeModalState.featureName || ''}
        onClose={() => setUpgradeModalState({ isOpen: false })}
        plans={pricingPlans.filter(p => p.id !== 'free')}
        onSelectPlan={(plan) => {
          setUpgradeModalState({ isOpen: false });
          // In a real app, this would lead to a checkout page for the new plan
          alert(`Upgrade to ${plan} plan! (This would lead to a checkout flow)`);
        }}
      />
    </>
  );
};

export default App;
