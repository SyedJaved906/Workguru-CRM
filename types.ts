export type Role = 'superadmin' | 'team_admin' | 'cleaner';

// FIX: Add 'leads' to the View type for the new leads page.
export type View = 'dashboard' | 'jobs' | 'quoting' | 'clients' | 'cleaners' | 'emailMarketing' | 'invoicing' | 'payments' | 'settings' | 'teams' | 'superadmin_dashboard' | 'customer_management' | 'superadmin_emailMarketing' | 'reports' | 'leads' | 'billing';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamId?: string; // Optional for superadmin
}

export type Plan = 'Basic' | 'Pro' | 'Premium' | 'Free';

export enum SubscriptionStatus {
    Active = 'Active',
    Canceled = 'Canceled',
    PastDue = 'Past Due',
}

export interface Team {
  id: string;
  name: string;
  signupDate: string;
  plan: Plan;
  subscriptionStatus: SubscriptionStatus;
  cancellationDate?: string;
  paymentMethodOnFile: {
    type: 'Visa' | 'Mastercard';
    last4: string;
    expiry: string;
  };
}

export interface TeamAdmin extends User {
  role: 'team_admin';
  teamId: string;
  password: string;
}

export enum JobStatus {
  Scheduled = 'Scheduled',
  InProgress = 'In Progress',
  Completed = 'Completed',
  Invoiced = 'Invoiced',
}

export enum InvoiceStatus {
  Pending = 'Pending',
  Paid = 'Paid',
  Overdue = 'Overdue',
}

export enum QuoteStatus {
  Draft = 'Draft',
  Sent = 'Sent',
  Accepted = 'Accepted',
  Declined = 'Declined',
}

export type PaymentMethod = 'Credit Card Online' | 'Bank Transfer' | 'Cash' | 'Check' | 'Venmo';

export interface Review {
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  address: string;
  avatarUrl: string;
  cleaningFrequency: 'One-Time' | 'Weekly' | 'Bi-Weekly' | 'Monthly';
  reviews?: Review[];
  teamId: string;
}

export interface Cleaner extends User {
  role: 'cleaner';
  teamId: string;
  phone: string;
  avatarUrl: string;
  password: string;
}

export interface Job {
  id: string;
  title: string;
  clientId: string;
  assignedCleanerId: string;
  value: number;
  status: JobStatus;
  jobDate: string;
  proofImageUrls?: string[];
  teamId: string;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  jobId?: string;
  clientId: string;
  fromAddress: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  companyLogo?: string | null;
  teamId: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  clientId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  teamId: string;
}

export interface QuoteLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Quote {
  id: string;
  clientId: string;
  status: QuoteStatus;
  issueDate: string;
  expiryDate: string;
  lineItems: QuoteLineItem[];
  totalAmount: number;
  companyLogo?: string | null;
  teamId: string;
}

export interface SuperadminCampaign {
    id: string;
    name: string;
    subject: string;
    body: string;
    status: 'Sent' | 'Draft';
    sentDate?: string;
    headerImageUrl?: string | null;
}

export interface TeamCampaign {
  id: string;
  teamId: string;
  name: string;
  subject: string;
  body: string;
  status: 'Sent' | 'Draft';
  sent: number;
  openRate: string;
  headerImageUrl?: string | null;
}

// FIX: Add Lead and LeadCampaign types for the new lead management feature.
export interface Lead {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface LeadCampaign {
  id: string;
  name: string;
  subject: string;
  body: string;
  status: 'Sent' | 'Draft';
  sentDate: string;
  headerImageUrl?: string | null;
}

export interface PaymentGatewaySettings {
  stripe: {
    publishableKey: string;
    secretKey: string;
  };
  paypal: {
    clientId: string;
    clientSecret: string;
  };
  venmo: {
    accessToken: string;
    merchantId: string;
  };
}

export enum EmailProvider {
    SMTP = 'smtp',
    Gmail = 'gmail'
}

export interface SmtpConfig {
    host: string;
    port: string;
    username: string;
    password: string;
    encryption: 'tls' | 'ssl';
}

export interface GmailConfig {
    email: string;
    appPassword: string;
}

export interface EmailSettings {
    provider: EmailProvider;
    smtp: SmtpConfig;
    gmail: GmailConfig;
}

export interface TeamSettings {
    companyLogo: string | null;
    paymentGateways: PaymentGatewaySettings;
    email: EmailSettings;
}

export interface PlatformSettings {
    billing: PaymentGatewaySettings;
}

export interface PricingPlan {
    id: 'basic' | 'pro' | 'premium' | 'free';
    name: Plan;
    price: number;
    cleanerLimit: number | null;
    clientLimit: number | null;
    features: string[];
}

export interface Coupon {
    id: string;
    code: string;
    discountPercentage: number;
    isActive: boolean;
}

export interface SubscriptionPayment {
    id: string;
    teamId: string;
    amount: number;
    date: string;
    status: 'Paid' | 'Failed';
}

export type CheckoutState = 
  | { active: false }
  | { active: true; stage: 'checkout'; invoice: Invoice }
  | { active: true; stage: 'success'; invoice: Invoice; payment: Payment };

export type SignupState = 
  | { active: false }
  | { active: true; selectedPlan: PricingPlan };
  
export type UpgradeModalState = {
  isOpen: boolean;
  featureName?: string;
};