type BrandVariant = 'horizontal' | 'stacked' | 'icon' | 'monogram';

type BrandTone = 'light' | 'dark';

interface BrandMarkProps {
  variant?: BrandVariant;
  tone?: BrandTone;
  className?: string;
  alt?: string;
}

const SOURCES: Record<BrandVariant, Record<BrandTone, string>> = {
  horizontal: {
    light: '/brand/svg/logo-horizontal.svg',
    dark: '/brand/svg/logo-horizontal-dark-bg.svg',
  },
  stacked: {
    light: '/brand/svg/logo-stacked.svg',
    dark: '/brand/svg/logo-stacked-dark-bg.svg',
  },
  icon: {
    light: '/brand/svg/icon-square.svg',
    dark: '/brand/svg/favicon.svg',
  },
  monogram: {
    light: '/brand/svg/monogram-circle.svg',
    dark: '/brand/svg/monogram-circle.svg',
  },
};

const SIZES: Record<BrandVariant, string> = {
  horizontal: 'w-full max-w-[320px] sm:max-w-[360px]',
  stacked: 'w-full max-w-[220px] sm:max-w-[260px]',
  icon: 'w-16 h-16 sm:w-20 sm:h-20',
  monogram: 'w-12 h-12 sm:w-14 sm:h-14',
};

export default function BrandMark({
  variant = 'horizontal',
  tone = 'dark',
  className = '',
  alt = 'Educore',
}: BrandMarkProps) {
  return (
    <img
      src={SOURCES[variant][tone]}
      alt={alt}
      className={`${SIZES[variant]} object-contain ${className}`.trim()}
      draggable={false}
    />
  );
}
