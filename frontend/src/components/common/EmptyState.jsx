import React from 'react';
import { Sparkles } from 'lucide-react';

const EmptyState = ({
  icon: Icon = Sparkles,
  title = 'No records found',
  description = 'Get started by adding your first item.',
  action,
}) => {
  return (
    <div className="divine-card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E9A832]/25 bg-gradient-to-br from-[#3D1D56] to-[#1A0B26] shadow-gold">
        <Icon className="h-7 w-7 text-[#FEDB7A]" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#C8B6D8]/80">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};

export default EmptyState;
