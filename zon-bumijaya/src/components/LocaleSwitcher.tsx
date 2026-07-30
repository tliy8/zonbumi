'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { routing } from '@/i18n/routing';

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();

  const segments = pathname.split('/').filter(Boolean);
  const hasLocaleSegment = segments[0] && routing.locales.includes(segments[0] as (typeof routing.locales)[number]);
  const pathWithoutLocale = hasLocaleSegment ? segments.slice(1).join('/') : segments.join('/');

  const buildHref = (nextLocale: string) => {
    const normalizedPath = pathWithoutLocale ? `/${pathWithoutLocale}` : '';
    return `/${nextLocale}${normalizedPath}`;
  };

  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-background/70 px-2 py-1 backdrop-blur">
      {routing.locales.map((option) => {
        const isActive = option === locale;

        return (
          <Link
            key={option}
            href={buildHref(option)}
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors ${
              isActive ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-white'
            }`}
          >
            {option}
          </Link>
        );
      })}
    </div>
  );
}
