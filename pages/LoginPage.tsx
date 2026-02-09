
import React, { useState } from 'react';
import { User } from '../types';
import { api } from '../services/mockApi';
import Button from '../components/Button';
import Input from '../components/Input';
import Logo from '../components/Logo';

interface LoginPageProps {
  onLogin: (user: User) => void;
  onNavigateToSignUp: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onNavigateToSignUp }) => {
  const [email, setEmail] = useState('test@gold.io');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const user = await api.login(email, password);
      onLogin(user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <Logo />
            <p className="mt-2 text-gray-400">Sign in to access your account</p>
        </div>
        
        <form onSubmit={handleSubmit} className="bg-dark-secondary border border-gold-900 rounded-lg shadow-lg p-8 space-y-6">
          {error && <p className="text-red-400 text-center">{error}</p>}
          <Input id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input id="password" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button type="submit" isLoading={isLoading}>Sign In</Button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-400">
          Don't have an account?{' '}
          <button onClick={onNavigateToSignUp} className="font-medium text-gold-400 hover:text-gold-300">
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
