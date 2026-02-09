
import React, { useState } from 'react';
import { User } from '../types';
import { api } from '../services/mockApi';
import Button from '../components/Button';
import Input from '../components/Input';
import Logo from '../components/Logo';

interface SignUpPageProps {
  onSignUp: (user: User) => void;
  onNavigateToLogin: () => void;
}

const SignUpPage: React.FC<SignUpPageProps> = ({ onSignUp, onNavigateToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [curp, setCurp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const user = await api.signUp(name, email, password, phone, curp);
      onSignUp(user);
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
            <p className="mt-2 text-gray-400">Create your account to receive a $10M bonus</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-dark-secondary border border-gold-900 rounded-lg shadow-lg p-8 space-y-4">
          {error && <p className="text-red-400 text-center text-sm mb-4">{error}</p>}
          <Input id="name" label="Full Name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input id="phone" label="Phone Number (10 digits)" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required pattern="\d{10}" title="Phone number must be 10 digits." />
          <Input id="curp" label="CURP (18 characters)" type="text" value={curp} onChange={(e) => setCurp(e.target.value)} required pattern="[A-Z0-9]{18}" title="CURP must be 18 alphanumeric characters." className="uppercase" />
          <Input id="password" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <div className="pt-4">
            <Button type="submit" isLoading={isLoading}>Create Account</Button>
          </div>
        </form>
        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{' '}
          <button onClick={onNavigateToLogin} className="font-medium text-gold-400 hover:text-gold-300">
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignUpPage;
