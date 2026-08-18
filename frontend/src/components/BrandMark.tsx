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
  horizontal: 'w-full max-w-[160px] sm:max-w-[200px]',
  stacked: 'w-full max-w-[150px] sm:max-w-[190px]',
  icon: 'w-9 h-9 sm:w-10 sm:h-10',
  monogram: 'w-10 h-10 sm:w-12 sm:h-12',
};

export default function BrandMark({
  variant = 'horizontal',
  tone = 'dark',
  className = '',
  alt = 'BatePontosPadrao',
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
