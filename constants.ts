import type { Client, Cleaner, Job, Invoice, Quote, Team, TeamAdmin, Payment, TeamSettings, SuperadminCampaign, TeamCampaign, PricingPlan, Coupon, SubscriptionPayment, Lead, LeadCampaign } from './types';
import { JobStatus, InvoiceStatus, QuoteStatus, EmailProvider, SubscriptionStatus } from './types';

export const ADMIN_PASSWORD = 'adminpassword';
export const ADMIN_EMAIL = 'admin@workguru.com';

export const DEFAULT_FROM_ADDRESS = 'WorkGuru Inc.\n123 Service St.\nBusytown, USA';

export const JOB_STATUS_ORDERED: JobStatus[] = [
  JobStatus.Scheduled,
  JobStatus.InProgress,
  JobStatus.Completed,
  JobStatus.Invoiced,
];

export const MOCK_TEAMS: Team[] = [
  { id: 'T1', name: 'Alpha Cleaning Co.', signupDate: new Date(new Date().setMonth(new Date().getMonth() - 5)).toISOString(), plan: 'Pro', subscriptionStatus: SubscriptionStatus.Active, paymentMethodOnFile: { type: 'Visa', last4: '4242', expiry: '12/25' } },
  { id: 'T2', name: 'Beta Services', signupDate: new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString(), plan: 'Basic', subscriptionStatus: SubscriptionStatus.Active, paymentMethodOnFile: { type: 'Mastercard', last4: '5555', expiry: '08/26' } },
  { id: 'T3', name: 'Gamma Group', signupDate: new Date(new Date().setMonth(new Date().getMonth() - 8)).toISOString(), plan: 'Premium', subscriptionStatus: SubscriptionStatus.Active, paymentMethodOnFile: { type: 'Visa', last4: '1111', expiry: '02/24' } },
  { id: 'T4', name: 'Delta Domestic', signupDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(), plan: 'Basic', subscriptionStatus: SubscriptionStatus.Canceled, cancellationDate: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(), paymentMethodOnFile: { type: 'Visa', last4: '2345', expiry: '11/24' } },
];

export const MOCK_TEAM_ADMINS: TeamAdmin[] = [
    {
        id: 'TA1',
        name: 'Samantha Jones',
        email: 'samantha.j@alphaclean.com',
        role: 'team_admin',
        teamId: 'T1',
        password: 'teamadminpassword'
    },
    {
        id: 'TA2',
        name: 'Ben Carter',
        email: 'ben.c@betaservices.com',
        role: 'team_admin',
        teamId: 'T2',
        password: 'teamadminpassword'
    }
];

export const MOCK_TEAM_SETTINGS: Record<string, TeamSettings> = {
  'T1': {
    companyLogo: null,
    paymentGateways: {
      stripe: { publishableKey: 'pk_test_alpha', secretKey: 'sk_test_alpha' },
      paypal: { clientId: 'alpha_paypal_id', clientSecret: 'alpha_paypal_secret' },
      venmo: { accessToken: 'alpha_venmo_token', merchantId: 'alpha_venmo_merchant' },
    },
    email: {
      provider: EmailProvider.SMTP,
      smtp: { host: '', port: '', username: '', password: '', encryption: 'tls' },
      gmail: { email: '', appPassword: '' }
    }
  },
  'T2': {
    companyLogo: null,
    paymentGateways: {
      stripe: { publishableKey: 'pk_test_beta', secretKey: 'sk_test_beta' },
      paypal: { clientId: 'beta_paypal_id', clientSecret: 'beta_paypal_secret' },
      venmo: { accessToken: 'beta_venmo_token', merchantId: 'beta_venmo_merchant' },
    },
    email: {
      provider: EmailProvider.Gmail,
      smtp: { host: '', port: '', username: '', password: '', encryption: 'tls' },
      gmail: { email: 'beta.services@gmail.com', appPassword: '' }
    }
  }
};

export const FREE_PLAN: PricingPlan = {
    id: 'free',
    name: 'Free',
    price: 0,
    cleanerLimit: 3,
    clientLimit: 3,
    features: [
        "Up to 3 Cleaners",
        "Up to 3 Clients",
        "Unlimited Jobs",
        "Quoting & Invoicing",
        "Read-only access to all features"
    ]
};

export const MOCK_PLANS: PricingPlan[] = [
    FREE_PLAN,
    {
        id: 'basic',
        name: 'Basic',
        price: 29.99,
        cleanerLimit: 10,
        clientLimit: 10,
        features: [
            "Up to 10 Cleaners",
            "Up to 10 Clients",
            "Unlimited Jobs",
            "Quoting & Invoicing",
            "Email Marketing Tools"
        ]
    },
    {
        id: 'pro',
        name: 'Pro',
        price: 49.99,
        cleanerLimit: 30,
        clientLimit: 30,
        features: [
            "Up to 30 Cleaners",
            "Up to 30 Clients",
            "All features in Basic",
            "Priority Support",
            "Advanced Reporting"
        ]
    },
    {
        id: 'premium',
        name: 'Premium',
        price: 79.99,
        cleanerLimit: null,
        clientLimit: null,
        features: [
            "Unlimited Cleaners",
            "Unlimited Clients",
            "All features in Pro",
            "Dedicated Account Manager",
            "API Access"
        ]
    }
];

export const MOCK_COUPONS: Coupon[] = [
    { id: 'C1', code: 'SAVE20', discountPercentage: 20, isActive: true },
    { id: 'C2', code: 'LAUNCH50', discountPercentage: 50, isActive: false },
];

export const MOCK_SUBSCRIPTION_PAYMENTS: SubscriptionPayment[] = [
    { id: 'SP1', teamId: 'T1', amount: 49.99, date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(), status: 'Paid'},
    { id: 'SP2', teamId: 'T2', amount: 29.99, date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(), status: 'Paid'},
    { id: 'SP3', teamId: 'T1', amount: 49.99, date: new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString(), status: 'Paid'},
];


export const MOCK_CLIENTS: Client[] = [
  {
    id: 'C1',
    name: 'Alice Johnson',
    email: 'alice.j@example.com',
    address: '123 Maple St, Springfield',
    avatarUrl: 'https://i.pravatar.cc/150?u=alice',
    cleaningFrequency: 'Bi-Weekly',
    reviews: [
      { rating: 5, comment: 'David did an amazing job! The house has never been cleaner.', date: new Date(new Date().setDate(new Date().getDate() - 15)).toISOString() },
      { rating: 4, comment: 'Very professional and thorough service.', date: new Date(new Date().setDate(new Date().getDate() - 45)).toISOString() }
    ],
    teamId: 'T1',
  },
  {
    id: 'C2',
    name: 'Bob Williams',
    email: 'bob.w@example.com',
    address: '456 Oak Ave, Shelbyville',
    avatarUrl: 'https://i.pravatar.cc/150?u=bob',
    cleaningFrequency: 'Monthly',
    reviews: [
      { rating: 5, comment: 'Eva is fantastic. Always on time and does a wonderful job.', date: new Date(new Date().setDate(new Date().getDate() - 8)).toISOString() }
    ],
    teamId: 'T1',
  },
  {
    id: 'C3',
    name: 'Charlie Brown',
    email: 'charlie.b@example.com',
    address: '789 Pine Ln, Capital City',
    avatarUrl: 'https://i.pravatar.cc/150?u=charlie',
    cleaningFrequency: 'One-Time',
    teamId: 'T2',
  },
];

export const MOCK_CLEANERS: Cleaner[] = [
  {
    id: 'CL1',
    name: 'David Miller',
    email: 'david.m@geminiclean.com',
    phone: '555-0101',
    avatarUrl: 'https://i.pravatar.cc/150?u=david',
    password: 'password1',
    teamId: 'T1',
    role: 'cleaner',
  },
  {
    id: 'CL2',
    name: 'Eva Garcia',
    email: 'eva.g@geminiclean.com',
    phone: '555-0102',
    avatarUrl: 'https://i.pravatar.cc/150?u=eva',
    password: 'password2',
    teamId: 'T1',
    role: 'cleaner',
  },
  {
    id: 'CL3',
    name: 'Frank Thomas',
    email: 'frank.t@example.com',
    phone: '555-0103',
    avatarUrl: 'https://i.pravatar.cc/150?u=frank',
    password: 'password3',
    teamId: 'T2',
    role: 'cleaner',
  }
];

export const MOCK_JOBS: Job[] = [
  {
    id: 'J1',
    title: 'Standard Bi-Weekly Clean',
    clientId: 'C1',
    assignedCleanerId: 'CL1',
    value: 150,
    status: JobStatus.Scheduled,
    jobDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString(),
    teamId: 'T1',
  },
  {
    id: 'J2',
    title: 'Deep Clean Service',
    clientId: 'C2',
    assignedCleanerId: 'CL2',
    value: 300,
    status: JobStatus.Scheduled,
    jobDate: new Date(new Date().setDate(new Date().getDate() + 3)).toISOString(),
    teamId: 'T1',
  },
  {
    id: 'J3',
    title: 'Move-Out Cleaning',
    clientId: 'C3',
    assignedCleanerId: 'CL3',
    value: 450,
    status: JobStatus.InProgress,
    jobDate: new Date().toISOString(),
    teamId: 'T2',
  },
  {
    id: 'J4',
    title: 'Regular Monthly Tidy',
    clientId: 'C2',
    assignedCleanerId: 'CL2',
    value: 120,
    status: JobStatus.Completed,
    jobDate: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString(),
    proofImageUrls: [
        'https://images.unsplash.com/photo-1585421514219-ef681b6c50fb?q=80&w=2070&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1600724674931-355d0abe5963?q=80&w=2070&auto=format&fit=crop'
    ],
    teamId: 'T1',
  },
  {
    id: 'J5',
    title: 'First Bi-Weekly Clean',
    clientId: 'C1',
    assignedCleanerId: 'CL1',
    value: 150,
    status: JobStatus.Invoiced,
    jobDate: new Date(new Date().setDate(new Date().getDate() - 14)).toISOString(),
    proofImageUrls: ['https://images.unsplash.com/photo-1528605248644-14dd04022da1?q=80&w=2070&auto=format&fit=crop'],
    teamId: 'T1',
  },
];

export const MOCK_INVOICES: Invoice[] = [
  {
    id: 'INV-0001',
    jobId: 'J5',
    clientId: 'C1',
    fromAddress: DEFAULT_FROM_ADDRESS,
    issueDate: new Date(new Date().setDate(new Date().getDate() - 13)).toISOString(),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 17)).toISOString(),
    amount: 150,
    status: InvoiceStatus.Paid,
    lineItems: [{ description: 'First Bi-Weekly Clean', quantity: 1, unitPrice: 150 }],
    teamId: 'T1',
  },
  {
    id: 'INV-0002',
    jobId: 'J3',
    clientId: 'C3',
    fromAddress: DEFAULT_FROM_ADDRESS,
    issueDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 29)).toISOString(),
    amount: 450,
    status: InvoiceStatus.Pending,
    lineItems: [{ description: 'Move-Out Cleaning', quantity: 1, unitPrice: 450 }],
    teamId: 'T2',
  }
];

export const MOCK_PAYMENTS: Payment[] = [
    ...Array.from({ length: 6 }, (_, i) => ({
        id: `HPAY-T1-${i}`,
        invoiceId: `HINV-T1-${i}`,
        clientId: 'C1',
        amount: 150 + Math.random() * 200,
        paymentDate: new Date(new Date().setMonth(new Date().getMonth() - (i + 1))).toISOString(),
        paymentMethod: 'Credit Card Online' as const,
        teamId: 'T1'
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
        id: `HPAY-T2-${i}`,
        invoiceId: `HINV-T2-${i}`,
        clientId: 'C3',
        amount: 300 + Math.random() * 150,
        paymentDate: new Date(new Date().setMonth(new Date().getMonth() - (i + 1))).toISOString(),
        paymentMethod: 'Bank Transfer' as const,
        teamId: 'T2'
    })),
    {
        id: `PAY-0001`,
        invoiceId: `INV-0001`,
        clientId: 'C1',
        amount: 150,
        paymentDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
        paymentMethod: 'Credit Card Online' as const,
        teamId: 'T1'
    }
];

export const MOCK_QUOTES: Quote[] = [
  {
    id: 'QT-0001',
    clientId: 'C3',
    status: QuoteStatus.Sent,
    issueDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    expiryDate: new Date(new Date().setDate(new Date().getDate() + 25)).toISOString(),
    lineItems: [
      { id: 'li1', description: 'Deep Kitchen Cleaning', quantity: 1, unitPrice: 150 },
      { id: 'li2', description: 'Window Cleaning (Interior)', quantity: 8, unitPrice: 10 },
    ],
    totalAmount: 230,
    teamId: 'T2',
  },
  {
    id: 'QT-0002',
    clientId: 'C2',
    status: QuoteStatus.Draft,
    issueDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
    expiryDate: new Date(new Date().setDate(new Date().getDate() + 29)).toISOString(),
    lineItems: [
      { id: 'li3', description: 'Standard Monthly Tidy', quantity: 1, unitPrice: 120 },
    ],
    totalAmount: 120,
    teamId: 'T1',
  },
];

export const MOCK_SUPERADMIN_CAMPAIGNS: SuperadminCampaign[] = [
    {
        id: 'SAC-1',
        name: 'Q2 Product Update',
        subject: 'New Features Now Live in WorkGuru!',
        body: 'We are excited to announce new features...',
        status: 'Sent',
        sentDate: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString()
    },
    {
        id: 'SAC-2',
        name: 'End of Summer Promo',
        subject: 'Get 20% Off Your Next Month',
        body: 'A special offer just for our valued customers...',
        status: 'Draft',
    }
];

export const MOCK_TEAM_CAMPAIGNS: TeamCampaign[] = [
    {
        id: 'TC-1',
        teamId: 'T1',
        name: 'Alpha Spring Promo',
        subject: '✨ Get Your Home Ready for Spring! ✨',
        body: 'Our spring cleaning promotion is here...',
        status: 'Sent',
        sent: 120,
        openRate: '25.5%',
    },
    {
        id: 'TC-2',
        teamId: 'T1',
        name: 'June Newsletter',
        subject: 'Tips for a Sparkling Summer',
        body: 'Check out our latest tips and offers...',
        status: 'Draft',
        sent: 0,
        openRate: '-',
    },
     {
        id: 'TC-3',
        teamId: 'T2',
        name: 'Beta Services Intro Offer',
        subject: 'Welcome to Beta Services!',
        body: 'Get 10% off your first service...',
        status: 'Sent',
        sent: 50,
        openRate: '30.1%',
    }
];

// FIX: Add mock data for leads and lead campaigns to support the new feature.
export const MOCK_LEADS: Lead[] = [
  { id: 'L1', email: 'potential.customer1@example.com', subscribedAt: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString() },
  { id: 'L2', email: 'lead2@example.com', subscribedAt: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString() },
  { id: 'L3', email: 'another.lead@example.com', subscribedAt: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString() },
];

export const MOCK_LEAD_CAMPAIGNS: LeadCampaign[] = [
  {
    id: 'LC1',
    name: 'Initial Welcome Email',
    subject: 'Welcome to the WorkGuru Newsletter!',
    body: 'Thanks for subscribing! Here\'s what to expect...',
    status: 'Sent',
    sentDate: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(),
  }
];