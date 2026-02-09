
import React from 'react';

const Logo: React.FC = () => {
  return (
    <div className="flex items-center space-x-2">
       <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gold-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01M12 6v-1h4v1m-4 0H8v-1h4v1zm0 14v-1h4v1m-4 0H8v-1h4v1zM8 9H7a2 2 0 00-2 2v4a2 2 0 002 2h1" />
        </svg>
      <h1 className="text-2xl font-bold text-gold-400">GoldPayments</h1>
    </div>
  );
};

export default Logo;
