import Link from 'next/link';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Check,
  CircleDollarSign,
  Clock3,
  Info,
  ShieldCheck,
  SlidersHorizontal,
  TriangleAlert,
  Building2,
  CarFront,
  House,
  Music2,
  Shield
} from 'lucide-react';
import type { RiskLevel } from '@/data/mock';

export const riskContent: Record<RiskLevel, { label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }> = {
  protected: { label: 'Protected', icon: ShieldCheck },
  flexible: { label: 'Flexible', icon: SlidersHorizontal },
  cost: { label: 'Cost / inconvenience', icon: Clock3 },
  material: { label: 'Material risk', icon: AlertTriangle },
  severe: { label: 'Severe risk', icon: TriangleAlert },
  underway: { label: 'Consequence underway', icon: CircleDollarSign }
};

export function StatusChip({ risk, label, small = false }: { risk?: RiskLevel; label?: string; small?: boolean }) {
  const content = risk ? riskContent[risk] : null;
  const Icon = content?.icon ?? Info;
  const text = label ?? content?.label ?? 'Information';
  return (
    <span className={`status-chip ${risk ? `risk-${risk}` : 'neutral'} ${small ? 'small' : ''}`}>
      <Icon size={small ? 12 : 13} strokeWidth={2} />
      {text}
    </span>
  );
}

export function SectionHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="section-header">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="section-action">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="page-header-actions">{children}</div>}
    </div>
  );
}

export function MetricCard({ label, value, supporting, trend, trendDirection = 'up', tone = 'neutral' }: {
  label: string;
  value: string;
  supporting?: string;
  trend?: string;
  trendDirection?: 'up' | 'down';
  tone?: 'neutral' | 'positive' | 'brand' | 'warning';
}) {
  const TrendIcon = trendDirection === 'up' ? ArrowUpRight : ArrowDownRight;
  return (
    <div className={`card metric-card tone-${tone}`}>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <div className="metric-footer">
        {supporting && <span>{supporting}</span>}
        {trend && (
          <span className={`metric-trend ${trendDirection}`}>
            <TrendIcon size={14} /> {trend}
          </span>
        )}
      </div>
    </div>
  );
}

export function PrimaryButton({ children, href, className = '' }: { children: React.ReactNode; href?: string; className?: string }) {
  if (href) return <Link href={href} className={`button button-primary ${className}`}>{children}</Link>;
  return <button className={`button button-primary ${className}`}>{children}</button>;
}

export function SecondaryButton({ children, href, className = '', onClick }: { children: React.ReactNode; href?: string; className?: string; onClick?: () => void }) {
  if (href) return <Link href={href} className={`button button-secondary ${className}`}>{children}</Link>;
  return <button className={`button button-secondary ${className}`} onClick={onClick}>{children}</button>;
}

export function TextButton({ children, href }: { children: React.ReactNode; href: string }) {
  return <Link href={href} className="text-button">{children}</Link>;
}

export function InstitutionMark({ name, tone = 'blue', size = 'normal' }: { name: string; tone?: string; size?: 'small' | 'normal' | 'large' }) {
  const normalized = name.toLowerCase();
  let content: React.ReactNode = name.slice(0, 2).toUpperCase();
  let brand = 'generic';

  if (normalized.includes('chase')) {
    content = <><span className="chase-symbol" /><span className="brand-word compact-brand-word">CHASE</span></>;
    brand = 'chase';
  } else if (normalized.includes('amex') || normalized.includes('american express')) {
    content = <span className="brand-word amex-word">AMEX</span>;
    brand = 'amex';
  } else if (normalized.includes('revolut')) {
    content = <span className="brand-word revolut-word">R</span>;
    brand = 'revolut';
  } else if (normalized === 'sg' || normalized.includes('société') || normalized.includes('societe')) {
    content = <><span className="sg-bars" /><span className="brand-word compact-brand-word">SG</span></>;
    brand = 'sg';
  } else if (normalized.includes('lendbuzz')) {
    content = <span className="brand-word lendbuzz-word">lendbuzz</span>;
    brand = 'lendbuzz';
  } else if (normalized.includes('spotify')) {
    content = <Music2 size={size === 'small' ? 17 : 20} />;
    brand = 'spotify';
  } else if (normalized.includes('building') || normalized.includes('rent')) {
    content = <House size={size === 'small' ? 17 : 20} />;
    brand = 'housing';
  } else if (normalized.includes('insurance')) {
    content = <Shield size={size === 'small' ? 17 : 20} />;
    brand = 'insurance';
  } else if (normalized.includes('loan') || normalized.includes('auto')) {
    content = <CarFront size={size === 'small' ? 17 : 20} />;
    brand = 'auto';
  } else if (normalized.includes('bank')) {
    content = <Building2 size={size === 'small' ? 17 : 20} />;
  }

  return <span className={`institution-mark tone-${tone} brand-${brand} size-${size}`} aria-label={name}>{content}</span>;
}

export function ConfidenceLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="confidence-label">
      <Check size={12} /> {children}
    </span>
  );
}
