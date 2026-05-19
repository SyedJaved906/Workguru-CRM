import React from 'react';
import type { View, Role } from '../../types';
import { Icons } from '../ui/Icons';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  userRole: Role;
}

interface NavItemProps {
  viewName: View;
  currentView: View;
  setView: (view: View) => void;
  setSidebarOpen: (isOpen: boolean) => void;
  icon: React.ReactElement<{ className?: string }>;
  label: string;
}

const NavItem: React.FC<NavItemProps> = ({ viewName, currentView, setView, setSidebarOpen, icon, label }) => (
  <li>
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        setView(viewName);
        setSidebarOpen(false); 
      }}
      className={`flex items-center p-3 rounded-lg transition-colors duration-200 ${
        currentView === viewName
          ? 'bg-brand-600 text-white'
          : 'text-slate-300 hover:bg-slate-700 hover:text-white'
      }`}
    >
      {React.cloneElement(icon, { className: 'h-6 w-6' })}
      <span className="ml-3 font-medium">{label}</span>
    </a>
  </li>
);

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isSidebarOpen, setSidebarOpen, userRole }) => {
  const superadminNavItems = (
    <>
      <NavItem viewName="superadmin_dashboard" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.dashboard />} label="Dashboard" />
      <NavItem viewName="customer_management" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.contacts />} label="Customers" />
      {/* FIX: Add new sidebar item for the Leads page. */}
      <NavItem viewName="leads" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.users />} label="Leads" />
      <NavItem viewName="superadmin_emailMarketing" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.email />} label="Email Marketing" />
      <NavItem viewName="settings" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.settings />} label="Settings" />
    </>
  );

  const teamAdminNavItems = (
    <>
      <NavItem viewName="dashboard" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.dashboard />} label="Dashboard" />
      <NavItem viewName="jobs" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.deals />} label="Jobs" />
      <NavItem viewName="quoting" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.document />} label="Quoting" />
      <NavItem viewName="clients" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.contacts />} label="Clients" />
      <NavItem viewName="cleaners" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.users />} label="Cleaners" />
      <NavItem viewName="invoicing" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.receipt />} label="Invoicing" />
      <NavItem viewName="payments" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.creditCard />} label="Payments" />
      <NavItem viewName="emailMarketing" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.email />} label="Email Marketing" />
      <NavItem viewName="reports" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.chart />} label="Reports" />
      <NavItem viewName="billing" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.creditCard />} label="Billing" />
      <NavItem viewName="settings" currentView={currentView} setView={setView} setSidebarOpen={setSidebarOpen} icon={<Icons.settings />} label="Settings" />
    </>
  );

  return (
    <>
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden transition-opacity ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      ></div>
      <aside
        className={`absolute top-0 left-0 w-64 h-full bg-slate-800 text-white flex flex-col z-40 transition-transform transform md:relative md:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-center h-16 border-b border-slate-700 px-4">
          <img src="data:image/png;base64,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" alt="WorkGuru Logo" className="h-9 w-auto" />
        </div>
        <nav className="flex-1 px-4 py-6">
          <ul className="space-y-3">
            {userRole === 'superadmin' && superadminNavItems}
            {userRole === 'team_admin' && teamAdminNavItems}
          </ul>
        </nav>
      </aside>
    </>
  );
};