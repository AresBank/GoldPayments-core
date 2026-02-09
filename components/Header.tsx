
import React from 'react';
import { User } from '../types';
import Logo from './Logo';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onNavigate: (page: 'dashboard' | 'loans' | 'cards' | 'transfers' | 'settings') => void;
  activePage: 'dashboard' | 'loans' | 'cards' | 'transfers' | 'settings';
}

const NavItem: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive ? 'bg-gold-500 text-dark' : 'text-gold-200 hover:bg-dark-secondary hover:text-gold-400'
    }`}
  >
    {label}
  </button>
);

const Header: React.FC<HeaderProps> = ({ user, onLogout, onNavigate, activePage }) => {
  return (
    <header className="bg-dark border-b border-gold-900 p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Logo />
        <nav className="hidden md:flex items-center space-x-4">
            <NavItem label="Dashboard" isActive={activePage === 'dashboard'} onClick={() => onNavigate('dashboard')} />
            <NavItem label="Transfers" isActive={activePage === 'transfers'} onClick={() => onNavigate('transfers')} />
            <NavItem label="Loans" isActive={activePage === 'loans'} onClick={() => onNavigate('loans')} />
            <NavItem label="Cards" isActive={activePage === 'cards'} onClick={() => onNavigate('cards')} />
            <NavItem label="Settings" isActive={activePage === 'settings'} onClick={() => onNavigate('settings')} />
        </nav>
        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-white font-medium">{user.name}</p>
            <p className="text-xs text-gold-400">{user.email}</p>
          </div>
          <button
            onClick={onLogout}
            className="p-2 rounded-full hover:bg-dark-secondary transition-colors"
            title="Logout"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gold-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
