'use client';

import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { ArrowRight, BookOpen, Browser, CaretDown, Certificate, ClockCounterClockwise, Cookie, DownloadSimple, FileText, IdentificationCard, Lifebuoy, List, PawPrint, Pulse, Question, ShieldCheck, Trash, X } from '@phosphor-icons/react';
import { OrbitBrandLogo } from '@/components/ui/BrandIcons';
import { WinterToggle } from '@/components/winter/WinterToggle';
import { Wordmark } from '@/components/ui/Wordmark';
import { APP_URL, SUPPORT_URL, buildLocaleUrl } from '@/lib/site';
import { saveLocalePreference } from '@/lib/locale-preference';

interface HeaderProps {
  onLocaleChange?: () => void;
  documentNavigation?: boolean;
}
type HeaderLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {
  documentNavigation?: boolean;
  prefetch?: boolean;
  href: string;
};
function HeaderLink({ documentNavigation, href, prefetch, ...props }: HeaderLinkProps) {
  return documentNavigation || href.endsWith("/wiki/provider") ? <a href={href} {...props} /> : <Link href={href} prefetch={prefetch} {...props} />;
}

export const Header = ({ onLocaleChange, documentNavigation }: HeaderProps) => {
  const t = useTranslations('Navigation');
  const locale = useLocale();
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState({ pathname, section: '', mobile: false });
  const section = menu.pathname === pathname ? menu.section : '';
  const mobileOpen = menu.pathname === pathname && menu.mobile;
  const targetLocale = locale === 'en' ? 'uk' : 'en';
  const [scrolled, setScrolled] = useState(false);
  const sections: { id: string; label: string; items: { href: string; label: string; description: string; icon: ReactNode }[] }[] = [
    { id: 'product', label: t('productSection'), items: [
      { href: `/${locale}/getting-started`, label: t('gettingStarted'), description: t('gettingStartedDescription'), icon: <BookOpen weight="bold" className="h-5 w-5" /> },
      { href: APP_URL, label: t('openApp'), description: t('openAppDescription'), icon: <Browser weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/download`, label: t('download'), description: t('downloadDescription'), icon: <DownloadSimple weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/orbit`, label: t('orbit'), description: t('orbitDescription'), icon: <OrbitBrandLogo className="h-6 w-6" /> },
      { href: `/${locale}/characters`, label: t('characters'), description: t('charactersDescription'), icon: <PawPrint weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/updates`, label: t('updates'), description: t('updatesDescription'), icon: <ClockCounterClockwise weight="bold" className="h-5 w-5" /> },
    ] },
    { id: 'support', label: t('supportSection'), items: [
      { href: `/${locale}#faq`, label: t('faq'), description: t('faqDescription'), icon: <Question weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/status`, label: t('status'), description: t('statusDescription'), icon: <Pulse weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/wiki/delete`, label: t('delete'), description: t('deleteDescription'), icon: <Trash weight="bold" className="h-5 w-5" /> },
      { href: SUPPORT_URL, label: t('support'), description: t('supportDescription'), icon: <Lifebuoy weight="bold" className="h-5 w-5" /> },
    ] },
    { id: 'documents', label: t('documentsSection'), items: [
      { href: `/${locale}/wiki/terms`, label: t('terms'), description: t('termsDescription'), icon: <FileText weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/wiki/privacy`, label: t('privacy'), description: t('privacyDescription'), icon: <ShieldCheck weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/wiki/cookies`, label: t('cookies'), description: t('cookiesDescription'), icon: <Cookie weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/wiki/provider`, label: t('provider'), description: t('providerDescription'), icon: <IdentificationCard weight="bold" className="h-5 w-5" /> },
      { href: `/${locale}/wiki/licenses`, label: t('licenses'), description: t('licensesDescription'), icon: <Certificate weight="bold" className="h-5 w-5" /> },
    ] },
  ];

  function closeMenu() { setMenu({ pathname, section: '', mobile: false }); }

  useEffect(() => {
    if (!section && !mobileOpen) return;
    function dismiss(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMenu({ pathname, section: '', mobile: false });
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setMenu({ pathname, section: '', mobile: false });
      (mobileOpen ? mobileTriggerRef.current : triggerRef.current)?.focus();
    }
    function resize() { setMenu({ pathname, section: '', mobile: false }); }
    const media = window.matchMedia('(min-width: 1024px)');
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    media.addEventListener('change', resize);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
      media.removeEventListener('change', resize);
    };
  }, [pathname, section, mobileOpen]);

  useEffect(() => {
    let frame = 0;
    function measure() {
      frame = 0;
      const actions = document.querySelector('[data-hero-actions]');
      setScrolled(Boolean(actions && actions.getBoundingClientRect().bottom < 64));
    }
    function schedule() { frame ||= requestAnimationFrame(measure); }
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);

  function changeLocale(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    saveLocalePreference(targetLocale);
    window.location.assign(buildLocaleUrl(pathname, window.location.search, window.location.hash, targetLocale));
  }

  function links(items: (typeof sections)[number]['items']) {
    return items.map(item => (
      <HeaderLink key={item.href} documentNavigation={documentNavigation} href={item.href}
        aria-current={pathname === item.href ? 'page' : undefined} onClick={closeMenu}
        className="flex min-h-11 items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-site-surface-muted aria-[current=page]:bg-brand-soft">
        <span aria-hidden="true" className="mt-0.5 flex w-6 shrink-0 justify-center self-start text-brand-strong">{item.icon}</span>
        <span className="min-w-0"><span className="block text-base font-bold leading-6 text-site-text">{item.label}</span>
          <span className="mt-0.5 block text-sm leading-5 text-site-muted">{item.description}</span></span>
      </HeaderLink>
    ));
  }

  return (
    <header data-site-header ref={headerRef} className={`sticky top-0 w-full border-b border-site-border/70 bg-site-bg/90 backdrop-blur-xl ${mobileOpen || section ? "z-[70]" : "z-50"}`}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) closeMenu(); }}>
      <a href="#main-content" className="skip-link">{t('skipContent')}</a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <HeaderLink documentNavigation={documentNavigation} href={`/${locale}`} prefetch={pathname === `/${locale}` ? false : undefined} className="inline-flex min-h-11 items-center text-2xl font-black tracking-tight text-site-text transition-opacity hover:opacity-75"><Wordmark /></HeaderLink>
          <nav aria-label={t('globalNavigation')} className="hidden items-center gap-1 text-sm font-bold text-site-muted lg:flex">
            {sections.map(group => {
              const open = !mobileOpen && section === group.id;
              const active = group.items.some(item => item.href === pathname);
              return <div key={group.id} className="relative">
                <button type="button" aria-expanded={open} aria-controls={`header-${group.id}`} data-active={active || undefined}
                  onClick={event => { triggerRef.current = event.currentTarget; setMenu({ pathname, section: open ? '' : group.id, mobile: false }); }}
                  className="flex min-h-11 items-center gap-1.5 rounded-2xl px-4 transition-colors hover:bg-site-surface-muted hover:text-site-text aria-expanded:bg-brand-soft aria-expanded:text-brand-strong data-[active=true]:text-brand-strong">
                  {group.label}<CaretDown aria-hidden="true" weight="bold" className={`h-3.5 w-3.5 ${open ? 'rotate-180' : ''}`} />
                </button>
                <div id={`header-${group.id}`} hidden={!open} className="absolute left-0 top-full w-[22rem] pt-3">
                  <div className="max-h-[calc(100dvh-6rem)] menu-surface overflow-y-auto rounded-3xl border border-site-border bg-site-surface p-2 shadow-[0_24px_70px_-32px_var(--site-surface-shadow)]">{links(group.items)}</div>
                </div>
              </div>;
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <HeaderLink documentNavigation={documentNavigation} href={APP_URL} className="hidden min-h-11 items-center justify-center gap-2 rounded-full bg-site-text px-4 text-sm font-bold text-site-bg hover:opacity-85 sm:inline-flex">
            {t('openApp')}<ArrowRight aria-hidden="true" weight="bold" className="h-4 w-4" />
          </HeaderLink>
          {/* On a phone the main action takes the place of the two switches once the first screen is gone. */}
          {scrolled && !mobileOpen && <HeaderLink documentNavigation={documentNavigation} href={APP_URL} className="planit-press inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-site-text px-4 text-sm font-bold text-site-bg sm:hidden">
            {t('try')}<ArrowRight aria-hidden="true" weight="bold" className="h-4 w-4 max-[350px]:hidden" />
          </HeaderLink>}
          {onLocaleChange ? <button type="button" onClick={onLocaleChange} aria-label={t('switchLanguage')} className="inline-flex header-icon">{t('language')}</button>
            : <a href={buildLocaleUrl(pathname, '', '', targetLocale)} hrefLang={targetLocale} onClick={changeLocale} aria-label={t('switchLanguage')} className="inline-flex header-icon">{t('language')}</a>}
          <noscript>
            <a href={`/${locale}/getting-started`} className="inline-flex min-h-11 items-center text-sm font-bold text-brand-strong">{t('gettingStarted')}</a>
          </noscript>
          <div className={`flex items-center gap-2 max-[350px]:gap-1 sm:gap-3 ${scrolled && !mobileOpen ? 'max-sm:hidden' : ''}`}>
            {!documentNavigation && <WinterToggle />}
            <ThemeToggle />
          </div>
          <button ref={mobileTriggerRef} type="button" className="inline-flex header-icon lg:hidden" aria-label={t(mobileOpen ? 'closeMenu' : 'openMenu')} aria-expanded={mobileOpen} aria-controls="mobile-navigation"
            onClick={() => setMenu({ pathname, section: '', mobile: !mobileOpen })}>{mobileOpen ? <X aria-hidden="true" size={22} /> : <List aria-hidden="true" size={22} />}</button>
        </div>
      </div>
      <nav id="mobile-navigation" aria-label={t('globalNavigation')} hidden={!mobileOpen} className="menu-surface absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain rounded-b-3xl border-b border-site-border bg-site-surface px-4 py-3 shadow-lg lg:hidden">
        {sections.map(group => {
          const open = mobileOpen && section === group.id;
          return <div key={group.id} className="mx-auto max-w-xl border-b border-site-border last:border-0">
            <button type="button" data-active={group.items.some(item => item.href === pathname) || undefined} aria-expanded={open} aria-controls={`mobile-${group.id}`}
              className="flex min-h-13 w-full items-center justify-between gap-2 rounded-2xl px-3 text-base font-bold hover:bg-site-surface-muted aria-expanded:text-brand-strong"
              onClick={() => setMenu({ pathname, section: open ? '' : group.id, mobile: true })}>
              {group.label}<CaretDown aria-hidden="true" size={18} weight="bold" className={open ? 'rotate-180' : ''} />
            </button>
            <div id={`mobile-${group.id}`} hidden={!open} className="menu-surface pb-2 [&_a]:items-center [&_a]:py-2 [&_a>span:last-child>span:last-child]:hidden">
              {links(group.items)}
            </div>
          </div>;
        })}
        <HeaderLink documentNavigation={documentNavigation} href={APP_URL} onClick={closeMenu}
          className="planit-press mx-auto mt-3 flex min-h-12 max-w-xl items-center justify-center gap-2 rounded-2xl bg-site-text px-4 text-sm font-bold text-site-bg sm:hidden">
          {t('openApp')}<ArrowRight size={18} weight="bold" aria-hidden="true" />
        </HeaderLink>
      </nav>
    </header>
  );
};
