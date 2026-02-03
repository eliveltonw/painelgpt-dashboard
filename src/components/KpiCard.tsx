import { Card, CardContent } from './ui/Card';
import { cn, formatNumber } from '../lib/utils';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  onClick?: () => void;
  isActive?: boolean;
}

export function KpiCard({ title, value, icon: Icon, variant = 'default', onClick, isActive }: KpiCardProps) {
  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all",
        isActive && "ring-2 ring-blue-500 ring-offset-2"
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center",
            {
              'bg-gray-100 text-gray-600': variant === 'default',
              'bg-green-100 text-green-600': variant === 'success',
              'bg-yellow-100 text-yellow-600': variant === 'warning',
              'bg-red-100 text-red-600': variant === 'danger',
              'bg-blue-100 text-blue-600': variant === 'info',
            }
          )}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{formatNumber(value)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
