
import React, { useState, useEffect, useCallback } from 'react';
import { Account, User } from '../types';
import { api } from '../services/mockApi';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'MXN' }).format(amount);

const TransfersPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'send' | 'receive'>('send');
    const [account, setAccount] = useState<Account | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Send form state
    const [recipientClabe, setRecipientClabe] = useState('');
    const [recipientName, setRecipientName] = useState('');
    const [amount, setAmount] = useState('');
    const [concept, setConcept] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
    const [copied, setCopied] = useState(false);
    
    // Bank verification state
    const [bankName, setBankName] = useState<string | null>(null);
    const [isVerifyingBank, setIsVerifyingBank] = useState(false);
    
    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);


    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const userAccount = await api.getAccount();
            const currentUser = api.getCurrentUser();
            setAccount(userAccount);
            setUser(currentUser);
        } catch (error) {
            console.error("Failed to fetch account", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        const handler = setTimeout(async () => {
            if (recipientClabe.length >= 3) {
                setIsVerifyingBank(true);
                setBankName(null);
                try {
                    const name = await api.getBankFromClabe(recipientClabe);
                    setBankName(name);
                } catch (error) {
                    setBankName('Invalid or unknown bank');
                } finally {
                    setIsVerifyingBank(false);
                }
            } else {
                setBankName(null);
            }
        }, 500); // Debounce for 500ms

        return () => {
            clearTimeout(handler);
        };
    }, [recipientClabe]);

    const handleCopyDetails = () => {
        if (account?.clabe && user?.name) {
            const details = `Beneficiary: ${user.name}\nCLABE: ${account.clabe}`;
            navigator.clipboard.writeText(details);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleSendTransfer = (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);
        if (!amount || Number(amount) <= 0) {
            setMessage({ type: 'error', text: 'Please enter a valid amount.' });
            return;
        }
        setIsModalOpen(true);
    };
    
    const handleConfirmTransfer = async () => {
        setIsSubmitting(true);
        try {
            await api.sendSpeiTransfer(recipientClabe, recipientName, Number(amount), concept);
            setMessage({ type: 'success', text: 'Transfer sent successfully!' });
            setRecipientClabe('');
            setRecipientName('');
            setAmount('');
            setConcept('');
            setBankName(null);
            fetchData(); // refresh balance
        } catch (error) {
            setMessage({ type: 'error', text: (error as Error).message });
        } finally {
            setIsSubmitting(false);
            setIsModalOpen(false);
        }
    };
    
    if (loading) {
        return <div className="text-center text-gold-400">Loading Transfer Center...</div>;
    }

    if (!account) {
        return <div className="text-center text-red-400">Could not load account information.</div>;
    }

    return (
        <div className="space-y-8">
            <Card>
                <h2 className="text-2xl font-bold text-gold-400 mb-4">SPEI Transfers</h2>
                <div className="flex border-b border-gold-800">
                    <button onClick={() => { setActiveTab('send'); setMessage(null); }} className={`py-2 px-4 font-semibold transition-colors ${activeTab === 'send' ? 'text-gold-400 border-b-2 border-gold-400' : 'text-gray-400'}`}>Send</button>
                    <button onClick={() => { setActiveTab('receive'); setMessage(null); }} className={`py-2 px-4 font-semibold transition-colors ${activeTab === 'receive' ? 'text-gold-400 border-b-2 border-gold-400' : 'text-gray-400'}`}>Receive</button>
                </div>

                <div className="pt-6">
                    {activeTab === 'send' && (
                        <form onSubmit={handleSendTransfer} className="space-y-4">
                            <h3 className="text-lg font-semibold text-white">Transfer Details</h3>
                            <div>
                                <Input id="recipientClabe" label="Beneficiary CLABE (18 digits)" type="text" value={recipientClabe} onChange={e => setRecipientClabe(e.target.value)} maxLength={18} pattern="\d{18}" required />
                                {(isVerifyingBank || bankName) && (
                                <div className="text-sm h-5 mt-2 ml-1">
                                    {isVerifyingBank && (
                                    <div className="flex items-center text-gray-400">
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Identifying bank...
                                    </div>
                                    )}
                                    {!isVerifyingBank && bankName && (
                                    <p className={`font-semibold ${bankName.includes('Invalid') ? 'text-yellow-500' : 'text-gold-300'}`}>
                                        {bankName}
                                    </p>
                                    )}
                                </div>
                                )}
                            </div>
                            <Input id="recipientName" label="Beneficiary Full Name" type="text" value={recipientName} onChange={e => setRecipientName(e.target.value)} required />
                            <Input id="amount" label={`Amount (MXN) - Balance: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'MXN' }).format(account.balance)}`} type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required />
                            <Input id="concept" label="Concept" type="text" value={concept} onChange={e => setConcept(e.target.value)} maxLength={50} required />
                            
                            {message && <p className={`text-sm text-center ${message.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>{message.text}</p>}
                            
                            <div className="pt-2">
                                <Button type="submit">Send Transfer</Button>
                            </div>
                        </form>
                    )}

                    {activeTab === 'receive' && (
                        <div className="text-center space-y-4 max-w-md mx-auto">
                            <h3 className="text-lg font-semibold text-white">Receive Transfers to Your Account</h3>
                            <p className="text-gray-400">Share these details to receive a SPEI transfer from any bank in Mexico.</p>
                            <div className="bg-dark p-6 rounded-lg border border-gold-800 text-left">
                                <div className="mb-4">
                                  <p className="text-sm text-gold-300">Beneficiary</p>
                                  <p className="text-xl text-white">{user?.name}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-gold-300">CLABE Account</p>
                                  <p className="text-xl md:text-2xl font-mono text-white tracking-wider break-all">{account.clabe}</p>
                                </div>
                                <div className="mt-4">
                                  <p className="text-sm text-gold-300">Bank</p>
                                  <p className="text-xl text-white">GoldPayments (via STP)</p>
                                </div>
                            </div>
                            <div className="pt-2">
                                <Button variant="secondary" onClick={handleCopyDetails} className="w-auto px-8">{copied ? 'Copied!' : 'Copy Details'}</Button>
                            </div>
                        </div>
                    )}
                </div>
            </Card>
            
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4 transition-opacity">
                    <Card className="max-w-md w-full">
                        <h3 className="text-2xl font-bold text-gold-400">Confirm Transfer</h3>
                        <p className="text-gray-400 mt-2">Please review the details before sending.</p>
                        
                        <ul className="mt-6 text-sm text-gray-300 space-y-3">
                            <li className="flex justify-between border-b border-gold-900 pb-2">
                                <span className="font-medium text-gold-200">To:</span>
                                <span className="text-white text-right">{recipientName}</span>
                            </li>
                             <li className="flex justify-between border-b border-gold-900 pb-2">
                                <span className="font-medium text-gold-200">CLABE:</span>
                                <span className="text-white font-mono text-right">{recipientClabe}</span>
                            </li>
                            {bankName && !bankName.includes('Invalid') && (
                               <li className="flex justify-between border-b border-gold-900 pb-2">
                                    <span className="font-medium text-gold-200">Bank:</span>
                                    <span className="text-white text-right">{bankName}</span>
                                </li>
                            )}
                            <li className="flex justify-between border-b border-gold-900 pb-2">
                                <span className="font-medium text-gold-200">Concept:</span>
                                <span className="text-white text-right">{concept}</span>
                            </li>
                             <li className="flex justify-between pt-2">
                                <span className="font-medium text-gold-200 text-lg">Amount:</span>
                                <span className="text-white text-right font-bold text-lg">{formatCurrency(Number(amount))}</span>
                            </li>
                        </ul>

                        <div className="mt-8 flex justify-end space-x-4">
                            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
                                Cancel
                            </Button>
                            <Button onClick={handleConfirmTransfer} isLoading={isSubmitting} loadingText="Sending...">
                                Confirm & Send
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};
export default TransfersPage;
