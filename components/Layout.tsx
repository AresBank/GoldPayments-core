
import React from 'react';
import Header from './Header';
import { User } from '../types';

interface LayoutProps {
  user: User;
  onLogout: () => void;
  onNavigate: (page: 'dashboard' | 'loans' | 'cards' | 'transfers' | 'settings') => void;
  activePage: 'dashboard' | 'loans' | 'cards' | 'transfers' | 'settings';
  children: React.ReactNode;
}

const BottomNavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors ${isActive ? 'text-gold-400' : 'text-gray-400 hover:text-gold-300'}`}>
        {icon}
        <span className="text-xs mt-1">{label}</span>
    </button>
);


const Layout: React.FC<LayoutProps> = ({ user, onLogout, onNavigate, activePage, children }) => {
  return (
    <div className="min-h-screen bg-dark text-gray-100 flex flex-col">
      <Header user={user} onLogout={onLogout} onNavigate={onNavigate} activePage={activePage} />
      <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 pb-20 md:pb-8">
        {children}
      </main>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-dark-secondary border-t border-gold-900 flex justify-around">
          <BottomNavItem label="Dashboard" isActive={activePage === 'dashboard'} onClick={() => onNavigate('dashboard')} icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
          } />
          <BottomNavItem label="Transfers" isActive={activePage === 'transfers'} onClick={() => onNavigate('transfers')} icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
          } />
          <BottomNavItem label="Loans" isActive={activePage === 'loans'} onClick={() => onNavigate('loans')} icon={
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>
          } />
          <BottomNavItem label="Cards" isActive={activePage === 'cards'} onClick={() => onNavigate('cards')} icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
          } />
           <BottomNavItem label="Settings" isActive={activePage === 'settings'} onClick={() => onNavigate('settings')} icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          } />
      </nav>
    </div>
  );
};

export default Layout;
