import React from 'react';
import { Sprout } from 'lucide-react';
import { Card } from './Card';

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-24 w-full' }) => (
  <div
    className={`animate-pulse rounded-xl border-2 border-ink/20 bg-muted ${className}`}
    aria-hidden="true"
  />
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <Card tone="muted" padding="lg" className="text-center">
    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border-2.5 border-ink bg-marigold shadow-brutal-sm">
      <Sprout className="h-7 w-7 text-ink" aria-hidden="true" />
    </div>
    <h3 className="font-display text-xl font-extrabold">{title}</h3>
    <p className="mx-auto mt-1.5 max-w-md text-sm font-medium text-ink/80">{description}</p>
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </Card>
);
