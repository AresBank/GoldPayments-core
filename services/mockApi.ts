
import { User, Account, Transaction, Loan, VirtualCard } from '../types';

const MOCK_DELAY = 500;

// Helper to simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

const getDb = () => {
    const db = localStorage.getItem('goldPaymentsDb');
    if (db) {
        return JSON.parse(db);
    }
    return {
        users: [],
        accounts: [],
        transactions: [],
        loans: [],
        virtualCards: [],
    };
};

const saveDb = (db: any) => {
    localStorage.setItem('goldPaymentsDb', JSON.stringify(db));
};

const getCurrentUserId = (): string | null => {
    return localStorage.getItem('goldPaymentsSession');
};

const setCurrentUserId = (userId: string | null) => {
    if (userId) {
        localStorage.setItem('goldPaymentsSession', userId);
    } else {
        localStorage.removeItem('goldPaymentsSession');
    }
};

const calculateClabeControlDigit = (clabeWithoutDigit: string): number => {
    const weights = [3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7];
    let sum = 0;
    for (let i = 0; i < 17; i++) {
        const digit = parseInt(clabeWithoutDigit.charAt(i), 10);
        const weight = weights[i];
        sum = (sum + ((digit * weight) % 10)) % 10;
    }
    const controlDigit = (10 - sum) % 10;
    return controlDigit;
};

const generateClabe = (): string => {
    const bankCode = '646'; // GoldPayments Bank Code
    const branchCode = '180'; // Mexico City Branch
    const accountNumber = Array.from({length: 11}, () => Math.floor(Math.random() * 10)).join('');
    const clabeWithoutDigit = `${bankCode}${branchCode}${accountNumber}`;
    const controlDigit = calculateClabeControlDigit(clabeWithoutDigit);
    return `${clabeWithoutDigit}${controlDigit}`;
};

const BANK_CODES: { [key: string]: string } = {
    '002': 'Citibanamex',
    '012': 'BBVA Bancomer',
    '014': 'Santander',
    '021': 'HSBC',
    '030': 'Banorte',
    '044': 'Scotiabank',
    '058': 'Banregio',
    '072': 'Banorte',
    '127': 'Banco Azteca',
    '138': 'Bancoppel',
    '147': 'Intercam Banco',
    '646': 'STP (Sistema de Transferencias y Pagos)',
};


async function _verifySpei(recipientClabe: string): Promise<boolean> {
    console.log(`Verifying SPEI for CLABE: ${recipientClabe}`);
    await delay(1500); // Simulate external service call
    
    if (recipientClabe.length !== 18) {
        console.error('Verification failed: CLABE length is not 18.');
        return false;
    }
    const controlDigit = parseInt(recipientClabe.charAt(17), 10);
    const calculatedDigit = calculateClabeControlDigit(recipientClabe.substring(0, 17));
    if(controlDigit !== calculatedDigit) {
        console.error('Verification failed: Invalid CLABE control digit.');
        return false;
    }

    if (recipientClabe.startsWith('000')) {
        console.error('Verification failed: Recipient bank is blocklisted.');
        return false; 
    }
    
    if (!recipientClabe.startsWith('646')) {
        if (Math.random() < 0.1) {
            console.error('Verification failed: Random validation error from external bank.');
            return false;
        }
    }

    console.log('Verification successful.');
    return true;
}

export const api = {
    async getBankFromClabe(clabe: string): Promise<string> {
        await delay(300); // Simulate a quick lookup
        if (clabe.length < 3) {
            throw new Error('CLABE is too short to identify the bank.');
        }
        const bankCode = clabe.substring(0, 3);
        const bankName = BANK_CODES[bankCode];

        if (!bankName) {
            throw new Error('Invalid or unknown bank code.');
        }

        if (bankCode === '646') {
             return 'GoldPayments (via STP)';
        }

        return bankName;
    },
    
    async signUp(name: string, email: string, password: string, phone: string, curp: string): Promise<User> {
        await delay(MOCK_DELAY);
        const db = getDb();

        if (db.users.find((u: User) => u.email === email)) {
            throw new Error('User with this email already exists.');
        }
        if (!/^\d{10}$/.test(phone)) {
            throw new Error('Invalid phone number. Must be 10 digits.');
        }
        const curpRegex = /^[A-Z]{1}[AEIOU]{1}[A-Z]{2}[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|1[0-9]|2[0-9]|3[0-1])[HM]{1}(AS|BC|BS|CC|CS|CH|CL|CM|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE)[B-DF-HJ-NP-TV-Z]{3}[A-Z0-9]{1}[0-9]{1}$/i;
        if (!curpRegex.test(curp.toUpperCase())) {
            throw new Error('Invalid CURP format.');
        }

        const newUser: User = {
            id: `user_${Date.now()}`,
            name,
            email,
            phone,
            curp: curp.toUpperCase(),
        };
        db.users.push(newUser);

        const newAccount: Account = {
            id: `acc_${Date.now()}`,
            userId: newUser.id,
            balance: 10000000,
            clabe: generateClabe(),
            dailyLimit: 100000,
            perTransactionLimit: 50000,
        };
        db.accounts.push(newAccount);

        const welcomeTransaction: Transaction = {
            id: `txn_${Date.now()}`,
            accountId: newAccount.id,
            type: 'CREDIT',
            amount: 10000000,
            description: 'Welcome Bonus',
            timestamp: new Date().toISOString(),
        };
        db.transactions.push(welcomeTransaction);
        
        saveDb(db);
        setCurrentUserId(newUser.id);
        return newUser;
    },

    async login(email: string, password: string): Promise<User> {
        await delay(MOCK_DELAY);
        const db = getDb();
        const user = db.users.find((u: User) => u.email === email);
        if (!user) {
            throw new Error('Invalid email or password.');
        }
        setCurrentUserId(user.id);
        return user;
    },

    logout() {
        setCurrentUserId(null);
    },

    getCurrentUser(): User | null {
        const userId = getCurrentUserId();
        if (!userId) return null;
        const db = getDb();
        return db.users.find((u: User) => u.id === userId) || null;
    },

    async getAccount(): Promise<Account> {
        await delay(MOCK_DELAY);
        const userId = getCurrentUserId();
        if (!userId) throw new Error('Not authenticated');
        const db = getDb();
        const account = db.accounts.find((a: Account) => a.userId === userId);
        if (!account) throw new Error('Account not found');
        return account;
    },
    
    async updateLimits(dailyLimit: number, perTransactionLimit: number): Promise<Account> {
        await delay(MOCK_DELAY);
        if (perTransactionLimit > dailyLimit) {
            throw new Error('Per-transaction limit cannot be higher than the daily limit.');
        }
        
        const account = await this.getAccount();
        const db = getDb();
        const accountIndex = db.accounts.findIndex((a: Account) => a.id === account.id);
        
        db.accounts[accountIndex].dailyLimit = dailyLimit;
        db.accounts[accountIndex].perTransactionLimit = perTransactionLimit;
        
        saveDb(db);
        return db.accounts[accountIndex];
    },

    async sendSpeiTransfer(recipientClabe: string, recipientName: string, amount: number, concept: string): Promise<Transaction> {
        const account = await this.getAccount();
        
        if (amount > account.perTransactionLimit) {
            throw new Error(`Amount exceeds your per-transaction limit of ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'MXN' }).format(account.perTransactionLimit)}.`);
        }
        
        const db = getDb();
        const now = new Date();
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        
        const dailyTotal = db.transactions
            .filter((t: Transaction) => 
                t.accountId === account.id &&
                t.type === 'DEBIT' &&
                t.description.startsWith('SPEI Transfer') &&
                new Date(t.timestamp) > twentyFourHoursAgo
            )
            .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

        if (dailyTotal + amount > account.dailyLimit) {
            throw new Error(`This transaction would exceed your daily limit of ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'MXN' }).format(account.dailyLimit)}.`);
        }

        const isVerified = await _verifySpei(recipientClabe);
        if (!isVerified) {
            throw new Error('SPEI verification failed. The recipient account could not be validated. Please check the details and try again.');
        }

        if (account.balance < amount) {
            throw new Error('Insufficient funds for this transfer.');
        }

        const accountIndex = db.accounts.findIndex((a: Account) => a.id === account.id);
        db.accounts[accountIndex].balance -= amount;

        const speiTransaction: Transaction = {
            id: `txn_${Date.now()}`,
            accountId: account.id,
            type: 'DEBIT',
            amount,
            description: `SPEI Transfer to: ${recipientName} - ${concept}`,
            timestamp: new Date().toISOString(),
        };
        db.transactions.push(speiTransaction);

        saveDb(db);
        return speiTransaction;
    },

    async getTransactions(): Promise<Transaction[]> {
        await delay(MOCK_DELAY);
        const account = await this.getAccount();
        const db = getDb();
        return db.transactions
            .filter((t: Transaction) => t.accountId === account.id)
            .sort((a: Transaction, b: Transaction) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },

    async getLoans(): Promise<Loan[]> {
        await delay(MOCK_DELAY);
        const userId = getCurrentUserId();
        if (!userId) throw new Error('Not authenticated');
        const db = getDb();
        return db.loans.filter((l: Loan) => l.userId === userId)
            .sort((a: Loan, b: Loan) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
    },
    
    async requestLoan(amount: number): Promise<Loan> {
        await delay(MOCK_DELAY);
        const account = await this.getAccount();
        if(account.balance <= 100000) {
            throw new Error('Insufficient balance to qualify for a loan.');
        }
        if(amount > 50000000) {
            throw new Error('Loan amount exceeds the maximum limit.');
        }

        const db = getDb();
        const newLoan: Loan = {
            id: `loan_${Date.now()}`,
            userId: account.userId,
            amount,
            status: 'APPROVED', 
            requestedAt: new Date().toISOString(),
        };
        db.loans.push(newLoan);
        
        const accountIndex = db.accounts.findIndex((a: Account) => a.id === account.id);
        db.accounts[accountIndex].balance += amount;

        const loanTransaction: Transaction = {
            id: `txn_${Date.now()}`,
            accountId: account.id,
            type: 'CREDIT',
            amount,
            description: 'Loan Disbursement',
            timestamp: new Date().toISOString(),
        };
        db.transactions.push(loanTransaction);

        saveDb(db);
        return newLoan;
    },
    
    async getVirtualCards(): Promise<VirtualCard[]> {
        await delay(MOCK_DELAY);
        const userId = getCurrentUserId();
        if (!userId) throw new Error('Not authenticated');
        const db = getDb();
        return db.virtualCards.filter((c: VirtualCard) => c.userId === userId)
          .sort((a: VirtualCard, b: VirtualCard) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    
    async issueVirtualCard(): Promise<VirtualCard> {
        await delay(MOCK_DELAY);
        const userId = getCurrentUserId();
        if (!userId) throw new Error('Not authenticated');
        
        const db = getDb();

        const newCard: VirtualCard = {
            id: `card_${Date.now()}`,
            userId,
            pan: Array.from({length: 16}, () => Math.floor(Math.random() * 10)).join(''),
            cvv: Array.from({length: 3}, () => Math.floor(Math.random() * 10)).join(''),
            expiry: `${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}/${new Date().getFullYear() + 5 - 2000}`,
            createdAt: new Date().toISOString(),
        };
        db.virtualCards.push(newCard);
        
        saveDb(db);
        return newCard;
    }
};

if (!localStorage.getItem('goldPaymentsDb')) {
    const db = getDb();
    const testUser: User = { id: 'test_user', name: 'Test User', email: 'test@gold.io', phone: '5512345678', curp: 'TEST010101HDFLNA01' };
    const testAccount: Account = { id: 'test_account', userId: testUser.id, balance: 250000, clabe: generateClabe(), dailyLimit: 100000, perTransactionLimit: 50000 };
    const testTransaction: Transaction = { id: 'test_txn', accountId: testAccount.id, type: 'CREDIT', amount: 250000, description: 'Initial Deposit', timestamp: new Date().toISOString() };
    db.users.push(testUser);
    db.accounts.push(testAccount);
    db.transactions.push(testTransaction);
    saveDb(db);
}
