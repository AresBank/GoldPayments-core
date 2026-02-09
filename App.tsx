
import React, { useState, useEffect, useCallback } from 'react';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import DashboardPage from './pages/DashboardPage';
import LoansPage from './pages/LoansPage';
import CardsPage from './pages/CardsPage';
import TransfersPage from './pages/TransfersPage';
import SettingsPage from './pages/SettingsPage';
import Layout from './components/Layout';
import { User } from './types';
import { api } from './services/mockApi';

type Page = 'dashboard' | 'loans' | 'cards' | 'transfers' | 'settings' | 'login' | 'signup';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('login');
  const [loading, setLoading] = useState(true);

  const handleLogout = useCallback(() => {
    api.logout();
    setUser(null);
    setPage('login');
  }, []);
  
  const checkSession = useCallback(() => {
    setLoading(true);
    const sessionUser = api.getCurrentUser();
    if (sessionUser) {
      setUser(sessionUser);
      setPage('dashboard');
    } else {
      handleLogout();
    }
    setLoading(false);
  }, [handleLogout]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setPage('dashboard');
  };

  const handleSignUp = (signedUpUser: User) => {
    setUser(signedUpUser);
    setPage('dashboard');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dark text-gold-400">
        Loading...
      </div>
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <DashboardPage />;
      case 'loans':
        return <LoansPage />;
      case 'cards':
        return <CardsPage />;
      case 'transfers':
        return <TransfersPage />;
       case 'settings':
        return <SettingsPage />;
      case 'login':
        return <LoginPage onLogin={handleLogin} onNavigateToSignUp={() => setPage('signup')} />;
      case 'signup':
        return <SignUpPage onSignUp={handleSignUp} onNavigateToLogin={() => setPage('login')} />;
      default:
        return <LoginPage onLogin={handleLogin} onNavigateToSignUp={() => setPage('signup')} />;
    }
  };

  return user ? (
    <Layout user={user} onLogout={handleLogout} onNavigate={setPage} activePage={page}>
      {renderPage()}
    </Layout>
  ) : (
    renderPage()
  );
};

export default App;
