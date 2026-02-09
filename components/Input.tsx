
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

const Input: React.FC<InputProps> = ({ label, id, ...props }) => {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gold-200 mb-2">
        {label}
      </label>
      <input
        id={id}
        className="w-full bg-dark border border-gold-700 text-gray-200 rounded-md py-3 px-4 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500 placeholder-gray-500"
        {...props}
      />
    </div>
  );
};

export default Input;
