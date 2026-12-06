"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import {
  isLegalDocumentKind,
  legalDocumentOrder,
  sanitizeLegalHtml,
  type LegalDocumentKind,
  type LegalDocumentLocale,
} from "@/content/legal-documents";
import { AccentRule } from "@/components/ui/AccentRule";
import { SUPPORT_URL } from "@/lib/site";
import {
  LegalCalendarIcon,
  LegalDocumentIcon,
  LegalSupportArrow,
} from "./LegalIcons";
import { LegalDocumentSkeletonBody } from "./LegalDocumentSkeleton";
import styles from "./LegalDocument.module.css";

export interface LegalWikiNavDocument {
  kind: LegalDocumentKind;
  navTitle: string;
  navSummary: string;
  title: string;
  effectiveDateLabel: string;
  effectiveDate: string;
  effectiveDateDisplay: string;
  version: string;
  loadingPath: string;
}

export interface LegalWikiShellLabels {
  eyebrow: string;
  navigation: string;
  version: string;
  loading: string;
  readingProgress: string;
  copySectionLink: string;
  sectionLinkCopied: string;
  supportLabel: string;
  support: string;
  supportAction: string;
}

interface LegalWikiShellProps {
  locale: string;
  documentLocale: LegalDocumentLocale;
  documents: Record<LegalDocumentKind, LegalWikiNavDocument>;
  labels: LegalWikiShellLabels;
  children: ReactNode;
}

const skeletonCache = new Map<string, string>();
const skeletonRequests = new Map<string, Promise<string | null>>();

function getSkeletonKey(locale: string, kind: LegalDocumentKind) {
  return `${locale}:${kind}`;
}

function loadLegalSkeleton(
  locale: string,
  kind: LegalDocumentKind,
  loadingPath: string,
): Promise<string | null> {
  const key = getSkeletonKey(locale, kind);
  const cached = skeletonCache.get(key);
  if (cached !== undefined) return Promise.resolve(cached);

  const inFlight = skeletonRequests.get(key);
  if (inFlight) return inFlight;

  const request = fetch(loadingPath, { cache: "force-cache" })
    .then(async (response) => {
      if (!response.ok) return null;
      const source = await response.text();
      const html = sanitizeLegalHtml(source, locale, false).trim();
      if (!html) return null;
      skeletonCache.set(key, html);
      return html;
    })
    .catch(() => null)
    .finally(() => {
      skeletonRequests.delete(key);
    });

  skeletonRequests.set(key, request);
  return request;
}

function isPlainLeftClick(event: {
  defaultPrevented: boolean;
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function parseWikiDocumentUrl(
  rawHref: string,
  locale: string,
): { kind: LegalDocumentKind; url: URL } | null {
  try {
    const url = new URL(rawHref, window.location.href);
    if (url.origin !== window.location.origin) return null;
    const match = new RegExp(
      `^/${locale}/wiki/(privacy|cookies|terms|licenses|delete)/?$`,
    ).exec(url.pathname);
    if (!match || !isLegalDocumentKind(match[1])) return null;
    return { kind: match[1], url };
  } catch {
    return null;
  }
}

export function LegalWikiShell({
  locale,
  documentLocale,
  documents,
  labels,
  children,
}: LegalWikiShellProps) {
  const router = useRouter();
  const segment = useSelectedLayoutSegment();
  const activeKind = segment && isLegalDocumentKind(segment) ? segment : null;

  const detailsRef = useRef<HTMLDetailsElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const copyFeedbackTimerRef = useRef<number | null>(null);

  const [pending, setPending] = useState<{
    from: LegalDocumentKind | null;
    target: LegalDocumentKind;
  } | null>(null);
  const [loadedSkeletons, setLoadedSkeletons] = useState<
    Partial<Record<string, string>>
  >({});
  const [copyAnnouncement, setCopyAnnouncement] = useState("");

  const pendingKind =
    pending && pending.from === activeKind && pending.target !== activeKind
      ? pending.target
      : null;
  const highlightedKind = pendingKind ?? activeKind;

  const warmDocument = useCallback(
    (kind: LegalDocumentKind, prefetchRoute = true) => {
      const target = documents[kind];
      if (!target) return;
      if (prefetchRoute) {
        router.prefetch(`/${locale}/wiki/${kind}`);
      }
      const key = getSkeletonKey(locale, kind);
      if (skeletonCache.has(key)) return;
      void loadLegalSkeleton(locale, kind, target.loadingPath).then((html) => {
        if (!html) return;
        setLoadedSkeletons((current) =>
          current[key] === html ? current : { ...current, [key]: html },
        );
      });
    },
    [documents, locale, router],
  );

  const warmSiblings = useCallback(() => {
    const prefetchRoutes = process.env.NODE_ENV === "production";
    for (const kind of legalDocumentOrder) {
      if (kind !== activeKind) {
        warmDocument(kind, prefetchRoutes);
      }
    }
  }, [activeKind, warmDocument]);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (
        callback: () => void,
        options?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(warmSiblings, { timeout: 600 });
      return () => win.cancelIdleCallback?.(idleId);
    }

    const timeoutId = window.setTimeout(warmSiblings, 120);
    return () => window.clearTimeout(timeoutId);
  }, [warmSiblings]);

  useEffect(() => {
    if (!pendingKind) return;
    const key = getSkeletonKey(locale, pendingKind);
    if (skeletonCache.has(key)) return;

    let cancelled = false;
    void loadLegalSkeleton(
      locale,
      pendingKind,
      documents[pendingKind].loadingPath,
    ).then((html) => {
      if (cancelled || !html) return;
      setLoadedSkeletons((current) =>
        current[key] === html ? current : { ...current, [key]: html },
      );
    });

    return () => {
      cancelled = true;
    };
  }, [documents, locale, pendingKind]);

  useEffect(() => {
    const handlePopState = () => {
      setPending(null);
      if (detailsRef.current) detailsRef.current.open = false;
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!pendingKind) return;
    const timer = window.setTimeout(() => {
      setPending(null);
    }, 15_000);
    return () => window.clearTimeout(timer);
  }, [pendingKind]);

  useEffect(() => {
    const handleDocumentClick = (event: globalThis.MouseEvent) => {
      if (!isPlainLeftClick(event)) return;
      const targetNode = event.target as Element | null;
      const anchor = targetNode?.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download")
      ) {
        return;
      }
      if (
        sidebarRef.current?.contains(anchor) ||
        contentRef.current?.contains(anchor)
      ) {
        return;
      }
      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;
      const parsed = parseWikiDocumentUrl(rawHref, locale);
      if (!parsed || parsed.kind === activeKind) return;

      if (detailsRef.current) detailsRef.current.open = false;
      setPending({ from: activeKind, target: parsed.kind });
      if (!parsed.url.hash && window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [activeKind, locale]);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const bar = progressBarRef.current;
      const content = contentRef.current;
      if (!bar || !content) return;
      const rect = content.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight * 0.65);
      const traveled = Math.max(0, -rect.top);
      const ratio = Math.min(1, traveled / scrollable);
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [activeKind, pendingKind]);

  useEffect(() => {
    if (pendingKind) return;
    const container = contentRef.current;
    if (!container) return;

    const injected: HTMLButtonElement[] = [];
    const headings = container.querySelectorAll<HTMLHeadingElement>(
      "article section[id] > h2, article h2[id]",
    );

    for (const heading of headings) {
      const sectionId =
        heading.id || heading.closest("section[id]")?.id || "";
      if (!sectionId) continue;

      heading.classList.add(styles.headingWithAnchor);
      const button = document.createElement("button");
      button.type = "button";
      button.className = styles.sectionAnchorButton;
      button.setAttribute("aria-label", labels.copySectionLink);
      button.setAttribute("title", labels.copySectionLink);
      button.dataset.copied = "false";
      button.textContent = "#";

      button.addEventListener("click", () => {
        const shareUrl = `${window.location.origin}${window.location.pathname}#${sectionId}`;
        const markCopied = () => {
          button.dataset.copied = "true";
          button.textContent = labels.sectionLinkCopied;
          setCopyAnnouncement(labels.sectionLinkCopied);
          if (copyFeedbackTimerRef.current !== null) {
            window.clearTimeout(copyFeedbackTimerRef.current);
          }
          copyFeedbackTimerRef.current = window.setTimeout(() => {
            button.dataset.copied = "false";
            button.textContent = "#";
            setCopyAnnouncement("");
          }, 1800);
        };

        if (navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText(shareUrl).then(markCopied, () => {
            window.history.replaceState(null, "", `#${sectionId}`);
            markCopied();
          });
        } else {
          window.history.replaceState(null, "", `#${sectionId}`);
          markCopied();
        }
      });

      heading.appendChild(button);
      injected.push(button);
    }

    return () => {
      if (copyFeedbackTimerRef.current !== null) {
        window.clearTimeout(copyFeedbackTimerRef.current);
        copyFeedbackTimerRef.current = null;
      }
      for (const button of injected) {
        button.parentElement?.classList.remove(styles.headingWithAnchor);
        button.remove();
      }
    };
  }, [activeKind, pendingKind, labels.copySectionLink, labels.sectionLinkCopied]);

  function handleNavClick(
    event: MouseEvent<HTMLAnchorElement>,
    targetKind: LegalDocumentKind,
  ) {
    if (!isPlainLeftClick(event)) return;
    if (detailsRef.current) detailsRef.current.open = false;

    if (targetKind === activeKind) {
      setPending(null);
      return;
    }

    setPending({ from: activeKind, target: targetKind });
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  function handleContentClick(event: MouseEvent<HTMLDivElement>) {
    if (!isPlainLeftClick(event)) return;
    const targetNode = event.target as Element | null;
    const anchor = targetNode?.closest("a[href]");
    if (!(anchor instanceof HTMLAnchorElement)) return;
    if (
      (anchor.target && anchor.target !== "_self") ||
      anchor.hasAttribute("download")
    ) {
      return;
    }
    const rawHref = anchor.getAttribute("href");
    if (!rawHref) return;
    const parsed = parseWikiDocumentUrl(rawHref, locale);
    if (!parsed) return;

    if (parsed.kind === activeKind) {
      if (!parsed.url.hash) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    event.preventDefault();
    if (detailsRef.current) detailsRef.current.open = false;
    setPending({ from: activeKind, target: parsed.kind });
    if (!parsed.url.hash && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    router.push(`${parsed.url.pathname}${parsed.url.search}${parsed.url.hash}`);
  }

  const documentLinks = legalDocumentOrder.map((documentKind) => {
    const item = documents[documentKind];
    const isActive = highlightedKind === documentKind;
    return (
      <Link
        key={documentKind}
        href={`/${locale}/wiki/${documentKind}`}
        prefetch={process.env.NODE_ENV === "production" ? true : undefined}
        aria-current={isActive ? "page" : undefined}
        onPointerEnter={() => warmDocument(documentKind)}
        onFocus={() => warmDocument(documentKind)}
        onClick={(event) => handleNavClick(event, documentKind)}
        className={`group relative flex min-h-11 w-full items-start gap-3 rounded-[6px] p-3 text-left transition-colors ${
          isActive
            ? "bg-site-text text-site-bg"
            : "text-site-muted hover:bg-site-surface-muted hover:text-site-text"
        }`}
      >
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-brand"
          />
        )}
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] ${
            isActive ? "bg-site-bg/10" : "bg-site-surface-muted"
          }`}
        >
          <LegalDocumentIcon
            kind={documentKind}
            className="h-5 w-5"
            weight="bold"
          />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-bold leading-6">
            {item.navTitle}
          </span>
          <span
            className={`mt-1 block text-sm leading-6 ${
              isActive ? "text-site-bg" : "text-site-muted"
            }`}
          >
            {item.navSummary}
          </span>
        </span>
      </Link>
    );
  });

  const pendingDocument = pendingKind ? documents[pendingKind] : null;
  const pendingSkeletonKey = pendingKind
    ? getSkeletonKey(locale, pendingKind)
    : null;
  const pendingSkeletonHtml = pendingSkeletonKey
    ? (skeletonCache.get(pendingSkeletonKey) ??
      loadedSkeletons[pendingSkeletonKey])
    : undefined;

  return (
    <div
      className={`${styles.wikiPage} relative isolate min-h-screen overflow-x-clip bg-site-bg`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 z-40 h-[2px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          aria-label={labels.readingProgress}
          className="h-full w-full origin-left scale-x-0 bg-brand transition-transform duration-75 ease-out motion-reduce:transition-none"
        />
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copyAnnouncement}
      </span>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 border-b border-site-border/70 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--brand)_8%,transparent),transparent_72%)]"
      />

      <div className={styles.wikiLayout}>
        <aside ref={sidebarRef} className={styles.wikiSidebar}>
          <div className="rounded-[8px] border border-site-border bg-site-surface/88 p-2 shadow-[0_18px_60px_-42px_var(--site-surface-shadow)] backdrop-blur-xl">
            <div className="hidden px-3 pb-3 pt-2 lg:block">
              <p className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.1em] text-site-muted">
                <AccentRule />
                {labels.eyebrow}
              </p>
              <h2 className="mt-2 text-xl font-black tracking-tight text-site-text">
                {labels.navigation}
              </h2>
            </div>
            <nav
              aria-label={labels.navigation}
              className="hidden gap-1 lg:grid"
            >
              {documentLinks}
            </nav>
            <details
              ref={detailsRef}
              data-document-navigation
              className="group lg:hidden"
              onToggle={(event) => {
                if (event.currentTarget.open) warmSiblings();
              }}
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-[6px] px-3 py-2 text-base font-bold text-site-text marker:content-none [&::-webkit-details-marker]:hidden">
                {labels.navigation}
                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="size-6 shrink-0 text-brand-strong group-open:rotate-45"
                >
                  <path d="M12 6v12M6 12h12" />
                </svg>
              </summary>
              <nav
                aria-label={labels.navigation}
                className="grid max-h-[60svh] gap-1 overflow-y-auto pt-2"
              >
                {documentLinks}
              </nav>
            </details>
          </div>
        </aside>

        <div
          ref={contentRef}
          id="legal-main-content"
          tabIndex={-1}
          onClick={handleContentClick}
          className={`${styles.wikiContent} min-w-0 scroll-mt-28`}
        >
          {pendingDocument ? (
            <>
              <header className="mb-6 rounded-[8px] border border-site-border bg-site-surface/86 p-5 shadow-[0_20px_70px_-48px_var(--site-surface-shadow)] backdrop-blur-xl sm:p-7 lg:p-8">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[6px] border border-site-border bg-site-surface-muted text-site-muted shadow-[0_18px_46px_-38px_var(--site-surface-shadow)]">
                  <LegalDocumentIcon
                    kind={pendingDocument.kind}
                    className="h-7 w-7"
                    weight="duotone"
                  />
                </div>
                <h1
                  lang={documentLocale}
                  className="text-balance text-4xl font-black tracking-tight text-site-text sm:text-5xl lg:text-6xl"
                >
                  {pendingDocument.title}
                </h1>
                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-start gap-2 rounded-[6px] border border-site-border bg-site-surface-muted px-3 py-2 text-sm leading-6 text-site-muted">
                    <LegalCalendarIcon className="mt-1 h-4 w-4 shrink-0 text-site-muted" />
                    <span>
                      <strong lang={documentLocale}>
                        {pendingDocument.effectiveDateLabel}
                      </strong>{" "}
                      <time
                        lang={documentLocale}
                        dateTime={pendingDocument.effectiveDate}
                      >
                        {pendingDocument.effectiveDateDisplay}
                      </time>{" "}
                      &middot; {labels.version} {pendingDocument.version}
                    </span>
                  </span>
                </div>
              </header>

              {pendingSkeletonHtml ? (
                <article
                  lang={documentLocale}
                  aria-busy="true"
                  aria-label={labels.loading}
                  className={`${styles.prose} ${styles.loadingProse}`}
                  dangerouslySetInnerHTML={{ __html: pendingSkeletonHtml }}
                />
              ) : (
                <LegalDocumentSkeletonBody loadingLabel={labels.loading} />
              )}
            </>
          ) : (
            children
          )}

          <div className="mt-6 flex flex-col items-start gap-6 rounded-[8px] border border-site-border bg-site-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="min-w-0">
              <p className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.1em] text-site-muted">
                <AccentRule />
                {labels.supportLabel}
              </p>
              <p className="mt-3 text-pretty text-2xl font-black tracking-tight text-site-text">
                {labels.support}
              </p>
            </div>
            <a
              href={SUPPORT_URL}
              className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-[14px] bg-site-text px-6 py-3.5 font-bold text-site-bg transition-opacity hover:opacity-85"
            >
              {labels.supportAction}
              <LegalSupportArrow className="h-5 w-5 transition-transform motion-safe:group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
