import React from 'react';

export type CardTheme =
  | 'lavender'
  | 'pink'
  | 'mint'
  | 'sky'
  | 'cream'
  | 'peach'
  | 'emerald'
  | 'violet';

interface IconCardProps {
  title: string;
  description?: string;
  icon: React.ReactNode;
  theme?: CardTheme;
  countBadge?: string | number;
  badgeVariant?: 'warning' | 'info' | 'success' | 'danger';
  onClick?: () => void;
  active?: boolean;
  className?: string;
}

export const IconCard: React.FC<IconCardProps> = ({
  title,
  description,
  icon,
  theme = 'sky',
  countBadge,
  badgeVariant = 'info',
  onClick,
  active = false,
  className = '',
}) => {
  const themeAccents: Record<
    CardTheme,
    {
      iconBg: string;
      iconColor: string;
      hoverBorder: string;
    }
  > = {
    // Navy family (Leadership / Academic core)
    sky: {
      iconBg: 'bg-[#161938]/6 text-[#161938] border-[#161938]/15',
      iconColor: 'text-[#161938]',
      hoverBorder: 'group-hover:border-[#161938]/40',
    },
    violet: {
      iconBg: 'bg-[#161938]/6 text-[#161938] border-[#161938]/15',
      iconColor: 'text-[#161938]',
      hoverBorder: 'group-hover:border-[#161938]/40',
    },
    lavender: {
      iconBg: 'bg-[#161938]/6 text-[#161938] border-[#161938]/15',
      iconColor: 'text-[#161938]',
      hoverBorder: 'group-hover:border-[#161938]/40',
    },
    // Gold family (Honors / Billing / Achievements)
    cream: {
      iconBg: 'bg-amber-50 text-amber-900 border-amber-200/80',
      iconColor: 'text-amber-900',
      hoverBorder: 'group-hover:border-amber-400',
    },
    peach: {
      iconBg: 'bg-amber-50 text-amber-900 border-amber-200/80',
      iconColor: 'text-amber-900',
      hoverBorder: 'group-hover:border-amber-400',
    },
    // Olive / Chartreuse family (Academic progress / Stores / Inventory)
    mint: {
      iconBg: 'bg-[#657b0c]/10 text-[#4c5c07] border-[#657b0c]/20',
      iconColor: 'text-[#4c5c07]',
      hoverBorder: 'group-hover:border-[#657b0c]/40',
    },
    emerald: {
      iconBg: 'bg-[#657b0c]/10 text-[#4c5c07] border-[#657b0c]/20',
      iconColor: 'text-[#4c5c07]',
      hoverBorder: 'group-hover:border-[#657b0c]/40',
    },
    // Crimson family (Reports / Urgent duties)
    pink: {
      iconBg: 'bg-[#851010]/8 text-[#7a0e10] border-[#851010]/20',
      iconColor: 'text-[#7a0e10]',
      hoverBorder: 'group-hover:border-[#851010]/40',
    },
  };

  const accent = themeAccents[theme];

  const badgeStyles: Record<string, string> = {
    warning: 'bg-amber-50 text-amber-900 border-amber-200',
    danger: 'bg-rose-50 text-rose-900 border-rose-200',
    success: 'bg-[#657b0c]/10 text-[#4c5c07] border-[#657b0c]/20',
    info: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex flex-col text-left p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer w-full focus:outline-none focus:ring-2 focus:ring-slate-900/15 ${
        active ? 'border-slate-900 ring-1 ring-slate-900 bg-slate-50/50' : accent.hoverBorder
      } ${className}`}
    >
      <div className="flex items-start justify-between w-full mb-3.5">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center border ${accent.iconBg} shadow-2xs transition-transform duration-150 group-hover:scale-105 shrink-0`}
        >
          {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: 20 }) : icon}
        </div>

        {countBadge !== undefined && countBadge !== null && (
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold border tabular-nums ${
              badgeStyles[badgeVariant] || 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {countBadge}
          </span>
        )}
      </div>

      <h3 className="text-sm font-bold text-slate-900 tracking-tight group-hover:text-emerald-800 transition-colors leading-snug mb-1">
        {title}
      </h3>

      {description && (
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
          {description}
        </p>
      )}
    </button>
  );
};
