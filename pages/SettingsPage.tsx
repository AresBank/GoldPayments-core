
import React, { useState, useEffect, useCallback } from 'react';
import { Account, User } from '../types';
import { api } from '../services/mockApi';
import Card from '../components/Card';
import Button from '../components/Button';

const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'MXN' }).format(amount);

const SettingsPage: React.FC = () => {
    const [account, setAccount] = useState<Account | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [dailyLimit, setDailyLimit] = useState(0);
    const [perTransactionLimit, setPerTransactionLimit] = useState(0);
    
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userAccount = await api.getAccount();
            const currentUser = api.getCurrentUser();
            setAccount(userAccount);
            setUser(currentUser);
            setDailyLimit(userAccount.dailyLimit);
            setPerTransactionLimit(userAccount.perTransactionLimit);
        } catch (error) {
            console.error("Failed to fetch settings data", error);
            setMessage({ type: 'error', text: 'Failed to load settings.' });
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleDailyLimitChange = (value: number) => {
        setDailyLimit(value);
        if (value < perTransactionLimit) {
            setPerTransactionLimit(value);
        }
    };
    
    const handleSaveLimits = async () => {
        setIsSubmitting(true);
        setMessage(null);
        try {
            const updatedAccount = await api.updateLimits(dailyLimit, perTransactionLimit);
            setAccount(updatedAccount);
            setMessage({ type: 'success', text: 'Limits updated successfully!' });
        } catch (error) {
            setMessage({ type: 'error', text: (error as Error).message });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <div className="text-center text-gold-400">Loading Settings...</div>;
    }

    if (!account || !user) {
        return <div className="text-center text-red-400">Could not load user information.</div>;
    }
    
    const hasChanges = account.dailyLimit !== dailyLimit || account.perTransactionLimit !== perTransactionLimit;

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <Card>
                <h2 className="text-2xl font-bold text-gold-400 mb-2">Account Settings</h2>
                <p className="text-gray-400">Manage your profile and security settings.</p>
            </Card>
            
            <Card>
                <h3 className="text-xl font-bold text-gold-400 mb-4">User Profile</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    <div>
                        <label className="text-sm font-medium text-gold-200">Full Name</label>
                        <p className="text-white mt-1">{user.name}</p>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-gold-200">Email</label>
                        <p className="text-white mt-1">{user.email}</p>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-gold-200">Phone</label>
                        <p className="text-white mt-1">{user.phone}</p>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-gold-200">CURP</label>
                        <p className="text-white mt-1 font-mono">{user.curp}</p>
                    </div>
                </div>
            </Card>

            <Card>
                <h3 className="text-xl font-bold text-gold-400 mb-6">Transfer Limits</h3>
                <div className="space-y-6">
                    <div>
                        <label htmlFor="dailyLimit" className="block text-sm font-medium text-gold-200">Daily Limit</label>
                        <input
                            type="range"
                            id="dailyLimit"
                            min="1000"
                            max="500000"
                            step="1000"
                            value={dailyLimit}
                            onChange={(e) => handleDailyLimitChange(Number(e.target.value))}
                            className="w-full h-2 bg-gold-900 rounded-lg appearance-none cursor-pointer mt-2"
                        />
                        <div className="text-center text-lg font-bold text-white mt-2">{formatCurrency(dailyLimit)}</div>
                    </div>
                    <div>
                        <label htmlFor="perTransactionLimit" className="block text-sm font-medium text-gold-200">Per-Transaction Limit</label>
                         <input
                            type="range"
                            id="perTransactionLimit"
                            min="500"
                            max={dailyLimit}
                            step="500"
                            value={perTransactionLimit}
                            onChange={(e) => setPerTransactionLimit(Number(e.target.value))}
                            className="w-full h-2 bg-gold-900 rounded-lg appearance-none cursor-pointer mt-2"
                        />
                        <div className="text-center text-lg font-bold text-white mt-2">{formatCurrency(perTransactionLimit)}</div>
                    </div>

                    {message && <p className={`text-sm text-center ${message.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>{message.text}</p>}

                    <div className="pt-2">
                        <Button onClick={handleSaveLimits} isLoading={isSubmitting} disabled={!hasChanges || isSubmitting}>Save Changes</Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default SettingsPage;
