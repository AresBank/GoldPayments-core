
import React, { useState, useEffect, useCallback } from 'react';
import { Account, Transaction } from '../types';
import { api } from '../services/mockApi';
import Card from '../components/Card';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
};

const DashboardPage: React.FC = () => {
  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const userAccount = await api.getAccount();
      const userTransactions = await api.getTransactions();
      setAccount(userAccount);
      setTransactions(userTransactions);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCopyClabe = () => {
    if (account?.clabe) {
        navigator.clipboard.writeText(account.clabe);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return <div className="text-center text-gold-400">Loading Dashboard...</div>;
  }

  if (!account) {
    return <div className="text-center text-red-400">Could not load account information.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <h2 className="text-sm font-medium text-gold-300">Total Balance</h2>
          <p className="text-4xl md:text-5xl font-bold text-white mt-2">
            {formatCurrency(account.balance)}
          </p>
          <p className="text-lg text-gold-400">MXN</p>
        </Card>
        <Card>
          <div className="flex justify-between items-center h-full">
              <div>
                  <h2 className="text-sm font-medium text-gold-300">Your CLABE Account</h2>
                  <p className="text-lg md:text-xl font-mono text-white mt-2">{account.clabe.replace(/(.{3})/g, '$1 ').trim()}</p>
              </div>
              <button
                  onClick={handleCopyClabe}
                  className="p-2 rounded-md hover:bg-dark transition-colors"
                  title="Copy CLABE"
              >
                  {copied ? (
                      <span className="text-xs text-green-400">Copied!</span>
                  ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gold-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  )}
              </button>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-xl font-bold text-gold-400 mb-4">Recent Transactions</h2>
        <div className="flow-root">
          <ul role="list" className="-mb-8">
            {transactions.map((transaction, transactionIdx) => (
              <li key={transaction.id}>
                <div className="relative pb-8">
                  {transactionIdx !== transactions.length - 1 ? (
                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gold-800" aria-hidden="true" />
                  ) : null}
                  <div className="relative flex space-x-3">
                    <div>
                      <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-dark-secondary ${transaction.type === 'CREDIT' ? 'bg-green-500' : 'bg-red-500'}`}>
                        {transaction.type === 'CREDIT' ? 
                          <svg className="h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> :
                          <svg className="h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>
                        }
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p className="text-sm text-gray-300">{transaction.description}</p>
                        <p className="text-xs text-gray-500">{new Date(transaction.timestamp).toLocaleString()}</p>
                      </div>
                      <div className={`text-right text-sm font-medium ${transaction.type === 'CREDIT' ? 'text-green-400' : 'text-red-400'}`}>
                        {transaction.type === 'CREDIT' ? '+' : '-'} {formatCurrency(transaction.amount)}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;
