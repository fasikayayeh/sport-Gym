import React from 'react';

const StatsCard = ({ title, value, icon: Icon, description, trend, trendType = 'up' }) => {
  return (
    <div className="glass-card rounded-3xl p-6 transition-all duration-300 hover:scale-[1.02]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-extrabold tracking-tight">{value}</span>
        {trend && (
          <span className={`text-xs font-bold ${trendType === 'up' ? 'text-accent-500' : 'text-red-500'}`}>
            {trend}
          </span>
        )}
      </div>

      {description && (
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium">
          {description}
        </p>
      )}
    </div>
  );
};

export default StatsCard;
