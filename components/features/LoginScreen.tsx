import React, { useState } from 'react';
import type { User, Cleaner, TeamAdmin } from '../../types';
import { Icons } from '../ui/Icons';
import { ADMIN_PASSWORD, ADMIN_EMAIL } from '../../constants';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  onGoToHome: () => void;
  cleaners: Cleaner[];
  teamAdmins: TeamAdmin[];
}

const ForgotPasswordModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [isRequested, setIsRequested] = useState(false);

  const handleRequestReset = () => {
    if (!email) {
      alert('Please enter your email address.');
      return;
    }
    console.log(`Password reset requested for email: ${email}`);
    setIsRequested(true);
  };

  const handleClose = () => {
    setIsRequested(false);
    setEmail('');
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={handleClose}>
        <div className="bg-white rounded-lg shadow-xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="p-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Reset Password</h2>
                {isRequested ? (
                  <div>
                    <p className="text-slate-600">If an account exists for this email, a password reset link has been sent.</p>
                    <button onClick={handleClose} className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700">Close</button>
                  </div>
                ) : (
                  <>
                    <p className="text-slate-600 mb-4">Enter your email address to receive a password reset link.</p>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="block w-full bg-slate-100 border border-slate-300 rounded-md py-3 px-4 text-sm text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    />
                    <button onClick={handleRequestReset} className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700">Request Reset</button>
                  </>
                )}
            </div>
        </div>
    </div>
  )
};

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, onGoToHome, cleaners, teamAdmins }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isForgotModalOpen, setForgotModalOpen] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Check for Superadmin
    if (email.toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      onLoginSuccess({
        id: 'superadmin',
        name: 'Super Admin',
        email: ADMIN_EMAIL,
        role: 'superadmin'
      });
      return;
    }

    // Check for Team Admin
    const teamAdmin = teamAdmins.find(admin => admin.email.toLowerCase() === email.toLowerCase());
    if (teamAdmin && teamAdmin.password === password) {
      onLoginSuccess({
          id: teamAdmin.id,
          name: teamAdmin.name,
          email: teamAdmin.email,
          role: 'team_admin',
          teamId: teamAdmin.teamId
      });
      return;
    }

    // Check for Cleaner
    const cleaner = cleaners.find(c => c.email.toLowerCase() === email.toLowerCase());
    if (cleaner && cleaner.password === password) {
      onLoginSuccess({
        id: cleaner.id,
        name: cleaner.name,
        email: cleaner.email,
        role: 'cleaner',
        teamId: cleaner.teamId
      });
      return;
    }

    setError('Invalid credentials.');
  };

  return (
    <>
      <div className="flex items-center justify-center min-h-screen bg-slate-100">
        <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-2xl shadow-lg relative">
           <button onClick={onGoToHome} className="absolute top-4 left-4 text-sm text-slate-600 hover:text-brand-600 flex items-center">
             <Icons.chevronLeft className="w-5 h-5 mr-1" />
             Back to Home
           </button>
          <div className="text-center pt-8">
              <div className="flex items-center justify-center mb-4">
                  <img src="data:image/png;base64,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" alt="WorkGuru Logo" className="h-10 w-auto" />
              </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
              Sign in to your account
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Welcome back to your service business CRM.
            </p>
          </div>
          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            <div className="space-y-4 rounded-md shadow-sm">
              <div>
                <label htmlFor="email-address" className="sr-only">Email address</label>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="relative block w-full appearance-none rounded-t-md border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 placeholder-slate-500 focus:z-10 focus:border-brand-500 focus:outline-none focus:ring-brand-500 sm:text-sm"
                  placeholder="Email address"
                />
              </div>
              <div>
                <label htmlFor="password" className="sr-only">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="relative block w-full appearance-none rounded-b-md border border-slate-300 bg-slate-50 px-3 py-3 text-slate-900 placeholder-slate-500 focus:z-10 focus:border-brand-500 focus:outline-none focus:ring-brand-500 sm:text-sm"
                  placeholder="Password"
                />
              </div>
            </div>

            {error && <p className="text-sm text-red-500 text-center">{error}</p>}

            <div className="flex items-center justify-end">
              <div className="text-sm">
                <a href="#" onClick={(e) => { e.preventDefault(); setForgotModalOpen(true); }} className="font-medium text-brand-600 hover:text-brand-500">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="group relative flex w-full justify-center rounded-md border border-transparent bg-brand-600 py-3 px-4 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
              >
                Sign in
              </button>
            </div>
          </form>
        </div>
      </div>
      <ForgotPasswordModal 
        isOpen={isForgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
      />
    </>
  );
};
