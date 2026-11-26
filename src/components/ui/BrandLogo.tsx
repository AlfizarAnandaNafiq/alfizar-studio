import { Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  light?: boolean;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ light = false, compact = false, className }: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-electric-600 to-electric-500 text-white shadow-glow">
        <Layers className="h-5 w-5" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={cn(
              'block text-base font-extrabold tracking-tight',
              light ? 'text-white' : 'text-navy-900'
            )}
          >
            ALFIZAR <span className="text-electric-500">STUDIO</span>
          </span>
          <span
            className={cn(
              'block text-[10px] font-medium uppercase tracking-widest',
              light ? 'text-slate-300' : 'text-slate-500'
            )}
          >
            Digital Creative Agency
          </span>
        </div>
      )}
    </div>
  );
}
