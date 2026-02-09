
import React, { useState, useEffect, useCallback } from 'react';
import { Loan, Account } from '../types';
import { api } from '../services/mockApi';
import Card from '../components/Card';
import Button from '../components/Button';

const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'MXN' }).format(amount);

const LoansPage: React.FC = () => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [account, setAccount] = useState<Account | null>(null);
  const [isQualified, setIsQualified] = useState(false);
  const [loanAmount, setLoanAmount] = useState(50000000);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const userAccount = await api.getAccount();
      const userLoans = await api.getLoans();
      setAccount(userAccount);
      setLoans(userLoans);
      if (userAccount.balance > 100000) {
        setIsQualified(true);
      }
    } catch (error) {
      console.error("Failed to fetch loans data", error);
      setMessage('Error fetching data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApplyForLoan = async () => {
    setIsSubmitting(true);
    setMessage('');
    try {
      await api.requestLoan(loanAmount);
      setMessage('Loan request submitted successfully! It will be auto-approved shortly.');
      // Refetch data to show new loan
      fetchData();
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="text-center text-gold-400">Loading Loans...</div>;
  }
  
  return (
    <div className="space-y-8">
      <Card>
        <h2 className="text-2xl font-bold text-gold-400 mb-4">Loan Center</h2>
        {isQualified ? (
          <div>
            <p className="text-green-400 mb-4 font-semibold">Congratulations! You are qualified for a loan up to {formatCurrency(50000000)}.</p>
            <div className="space-y-4">
                <label htmlFor="loanAmount" className="block text-sm font-medium text-gold-200">
                    Loan Amount (up to 50,000,000 MXN)
                </label>
                <input
                    type="range"
                    id="loanAmount"
                    min="1000000"
                    max="50000000"
                    step="1000000"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="w-full h-2 bg-gold-900 rounded-lg appearance-none cursor-pointer"
                />
                <div className="text-center text-xl font-bold text-white">{formatCurrency(loanAmount)}</div>
                <Button onClick={handleApplyForLoan} isLoading={isSubmitting}>Apply for Loan</Button>
            </div>
          </div>
        ) : (
          <p className="text-yellow-500">You need a balance of at least {formatCurrency(100000)} to qualify for a loan. Your current balance is {formatCurrency(account?.balance || 0)}.</p>
        )}
        {message && <p className="mt-4 text-center text-sm text-gold-300">{message}</p>}
      </Card>
      
      <Card>
          <h2 className="text-xl font-bold text-gold-400 mb-4">Loan History</h2>
          {loans.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="border-b border-gold-800">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white sm:pl-0">Amount</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-white">Status</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-white">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold-900">
                  {loans.map(loan => (
                    <tr key={loan.id}>
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-300 sm:pl-0">{formatCurrency(loan.amount)}</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${loan.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {loan.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{new Date(loan.requestedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
              <p className="text-gray-400">No loan history.</p>
          )}
      </Card>
    </div>
  );
};

export default LoansPage;
