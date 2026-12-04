interface BrandAssetProps {
  height?: number;
  className?: string;
  title?: string;
  variant?: 'dark' | 'light';
  orientation?: 'symbol' | 'horizontal' | 'vertical';
}

const assetPaths = {
  dark: {
    symbol: '/brand/ante-delta-symbol-dark.svg',
    horizontal: '/brand/ante-delta-horizontal-dark.svg',
    vertical: '/brand/ante-delta-vertical-dark.svg'
  },
  light: {
    symbol: '/brand/ante-delta-symbol-light.svg',
    horizontal: '/brand/ante-delta-horizontal-light.svg',
    vertical: '/brand/ante-delta-vertical-dark.svg'
  }
} as const;

export function BrandAsset({
  height = 28,
  className = '',
  title = 'Ante Delta',
  variant = 'dark',
  orientation = 'horizontal'
}: BrandAssetProps) {
  return (
    <img
      className={`brand-logo-image brand-logo-${orientation} ${className}`.trim()}
      src={assetPaths[variant][orientation]}
      alt={title}
      height={height}
      draggable={false}
    />
  );
}

interface BrandMarkProps {
  size?: number;
  className?: string;
  title?: string;
  variant?: 'dark' | 'light';
}

export function BrandMark({ size = 28, className = '', title = 'Ante Delta', variant = 'dark' }: BrandMarkProps) {
  return <BrandAsset orientation="symbol" height={size} className={className} title={title} variant={variant} />;
}

interface BrandLockupProps {
  markSize?: number;
  className?: string;
  hideWordmark?: boolean;
  variant?: 'dark' | 'light';
  orientation?: 'horizontal' | 'vertical';
}

export function BrandLockup({
  markSize = 26,
  className = '',
  hideWordmark = false,
  variant = 'dark',
  orientation = 'horizontal'
}: BrandLockupProps) {
  if (hideWordmark) {
    return <BrandMark size={markSize} className={className} variant={variant} />;
  }

  return (
    <BrandAsset
      orientation={orientation}
      height={markSize}
      className={className}
      variant={variant}
    />
  );
}
