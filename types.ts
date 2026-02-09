
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  curp: string;
}

export interface Account {
  id:string;
  userId: string;
  balance: number;
  clabe: string;
  dailyLimit: number;
  perTransactionLimit: number;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: 'DEBIT' | 'CREDIT';
  amount: number;
  description: string;
  timestamp: string;
}

export interface Loan {
  id: string;
  userId: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
}

export interface VirtualCard {
  id: string;
  userId: string;
  pan: string; // Primary Account Number
  cvv: string;
  expiry: string;
  createdAt: string;
}
