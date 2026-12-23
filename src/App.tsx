import { useCallback, useEffect, useState } from 'react';
import type {
  ApplicationLetterState,
  BioDataState,
  FresherResumeState,
  RentReceiptState,
  ToolSlug,
} from './types/documents';
import {
  buildFaqJsonLd,
  getCanonicalUrlForTool,
  TOOL_ORDER,
  TOOL_SEO_CONTENT,
} from './data/seoContent';
import {
  DEFAULT_BIODATA_STATE,
  DEFAULT_LETTER_STATE,
  DEFAULT_RENT_RECEIPT_STATE,
  DEFAULT_RESUME_STATE,
} from './data/templates';
import {
  generateApplicationLetterPdf,
  generateBioDataPdf,
  generateFresherResumePdf,
  generateRentReceiptPdf,
} from './utils/pdfGenerators';
import { Header } from './components/Header';
import { BioDataBuilder } from './components/BioDataBuilder';
import { ApplicationLetterBuilder } from './components/ApplicationLetterBuilder';
import { FresherResumeBuilder } from './components/FresherResumeBuilder';
import { RentReceiptBuilder } from './components/RentReceiptBuilder';
import { GuideAndFaq } from './components/GuideAndFaq';
import { Footer } from './components/Footer';
import { LegalModal, type LegalModalType } from './components/LegalModal';

const STORAGE_KEYS = {
  biodata: 'docdraftkit_biodata_v1',
  letter: 'docdraftkit_letter_v1',
  resume: 'docdraftkit_resume_v1',
  receipt: 'docdraftkit_receipt_v1',
};

function readInitialState<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<T>;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function getToolFromLocation(): { slug: ToolSlug; explicit: boolean } {
  if (typeof window === 'undefined') return { slug: 'biodata', explicit: false };
  const param = new URLSearchParams(window.location.search).get('tool');
  if (param && TOOL_ORDER.includes(param as ToolSlug)) {
    return { slug: param as ToolSlug, explicit: true };
  }
  return { slug: 'biodata', explicit: false };
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertFaqJsonLd(slug: ToolSlug) {
  const id = 'docdraftkit-faq-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(buildFaqJsonLd(TOOL_SEO_CONTENT[slug].faqs));
}

export default function App() {
  const initialRoute = getToolFromLocation();
  const [activeTool, setActiveTool] = useState<ToolSlug>(initialRoute.slug);
  const [hasExplicitParam, setHasExplicitParam] = useState<boolean>(initialRoute.explicit);
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string>('');

  const [bioData, setBioData] = useState<BioDataState>(() =>
    readInitialState(STORAGE_KEYS.biodata, DEFAULT_BIODATA_STATE)
  );
  const [letterData, setLetterData] = useState<ApplicationLetterState>(() =>
    readInitialState(STORAGE_KEYS.letter, DEFAULT_LETTER_STATE)
  );
  const [resumeData, setResumeData] = useState<FresherResumeState>(() =>
    readInitialState(STORAGE_KEYS.resume, DEFAULT_RESUME_STATE)
  );
  const [receiptData, setReceiptData] = useState<RentReceiptState>(() =>
    readInitialState(STORAGE_KEYS.receipt, DEFAULT_RENT_RECEIPT_STATE)
  );

  // Persist locally so refresh never clears user typing (zero server upload)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.biodata, JSON.stringify(bioData));
    } catch {
      // Ignore quota errors (e.g., very large photo data URL)
    }
  }, [bioData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.letter, JSON.stringify(letterData));
    } catch {
      // Ignore storage errors
    }
  }, [letterData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.resume, JSON.stringify(resumeData));
    } catch {
      // Ignore storage errors
    }
  }, [resumeData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.receipt, JSON.stringify(receiptData));
    } catch {
      // Ignore storage errors
    }
  }, [receiptData]);

  // Sync dynamic document metadata, canonical URL, OpenGraph URL, and FAQPage JSON-LD
  useEffect(() => {
    const content = TOOL_SEO_CONTENT[activeTool];
    const canonical = getCanonicalUrlForTool(activeTool, hasExplicitParam);

    document.title = content.metaTitle;
    upsertMetaTag('name', 'description', content.metaDescription);
    upsertMetaTag('property', 'og:title', content.metaTitle);
    upsertMetaTag('property', 'og:description', content.metaDescription);
    upsertMetaTag('property', 'og:url', canonical);
    upsertMetaTag('name', 'twitter:title', content.metaTitle);
    upsertMetaTag('name', 'twitter:description', content.metaDescription);
    upsertCanonical(canonical);
    upsertFaqJsonLd(activeTool);
  }, [activeTool, hasExplicitParam]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const route = getToolFromLocation();
      setActiveTool(route.slug);
      setHasExplicitParam(route.explicit);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? '' : curr));
    }, 2800);
  }, []);

  const handleSelectTool = useCallback((slug: ToolSlug) => {
    const nextUrl = `${window.location.pathname}?tool=${slug}`;
    window.history.pushState({ tool: slug }, '', nextUrl);
    setActiveTool(slug);
    setHasExplicitParam(true);
    setMobileView('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDownloadPdf = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      if (activeTool === 'biodata') {
        await generateBioDataPdf(bioData);
        notify('Marriage Bio-Data A4 PDF downloaded locally.');
      } else if (activeTool === 'application-letter') {
        generateApplicationLetterPdf(letterData);
        notify('Formal Application Letter A4 PDF downloaded.');
      } else if (activeTool === 'fresher-resume') {
        generateFresherResumePdf(resumeData);
        notify('ATS Fresher Resume A4 PDF downloaded.');
      } else {
        generateRentReceiptPdf(receiptData);
        notify(
          receiptData.mode === 'hra-rent'
            ? 'HRA Rent Receipt A4 PDF downloaded.'
            : 'Cash Memo A4 PDF downloaded.'
        );
      }
    } catch {
      notify('Unable to generate PDF. Please check your inputs and try again.');
    } finally {
      setIsExporting(false);
    }
  }, [activeTool, bioData, isExporting, letterData, notify, receiptData, resumeData]);

  const activeContent = TOOL_SEO_CONTENT[activeTool];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTool={activeTool}
        onSelectTool={handleSelectTool}
        onDownloadPdf={() => void handleDownloadPdf()}
        isExporting={isExporting}
      />

      {/* Hidden-by-default top ad slot placeholder for zero layout shift */}
      <div
        id="docdraftkit-ad-slot-top"
        data-ad-slot="top-leaderboard"
        className="hidden max-w-7xl mx-auto px-4 sm:px-6 pt-4"
        aria-hidden="true"
      />

      <main className="flex-1">
        {/* Compact Hero + Mobile Tool Switcher */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-5 sm:pt-8 sm:pb-6">
          {/* Mobile horizontal single-tap tool switcher */}
          <nav
            aria-label="Mobile document builders"
            className="flex md:hidden items-center gap-1.5 overflow-x-auto no-scrollbar pb-4"
          >
            {TOOL_ORDER.map((slug) => {
              const item = TOOL_SEO_CONTENT[slug];
              const isActive = activeTool === slug;
              return (
                <a
                  key={slug}
                  href={`?tool=${slug}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectTool(slug);
                  }}
                  className={`min-h-[40px] inline-flex items-center px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                    isActive
                      ? 'bg-indigo-700 text-white border-indigo-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {item.navLabel}
                </a>
              );
            })}
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <p className="text-xs font-medium text-indigo-700 tracking-wide">
                {activeContent.heroEyebrow}
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance">
                {activeContent.heroHeading}
              </h1>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl">
                {activeContent.heroSubtitle}
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 shrink-0 pb-1">
              <span>100% browser-based</span>
              <span aria-hidden="true">·</span>
              <span>Zero login</span>
              <span aria-hidden="true">·</span>
              <span>Watermark-free A4</span>
            </div>
          </div>

          {/* Mobile Edit / Live Preview Toggle */}
          <div className="lg:hidden mt-5 grid grid-cols-2 gap-1 p-1 bg-slate-200/80 rounded-lg">
            <button
              type="button"
              onClick={() => setMobileView('edit')}
              className={`min-h-[44px] text-sm font-medium rounded-md transition-colors ${
                mobileView === 'edit'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Edit Details
            </button>
            <button
              type="button"
              onClick={() => setMobileView('preview')}
              className={`min-h-[44px] text-sm font-medium rounded-md transition-colors ${
                mobileView === 'preview'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Live A4 Preview
            </button>
          </div>
        </section>

        {/* Active Generator Workspace */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
          {activeTool === 'biodata' && (
            <BioDataBuilder
              data={bioData}
              onChange={setBioData}
              onDownloadPdf={() => void handleDownloadPdf()}
              mobileView={mobileView}
              isExporting={isExporting}
            />
          )}

          {activeTool === 'application-letter' && (
            <ApplicationLetterBuilder
              data={letterData}
              onChange={setLetterData}
              onDownloadPdf={() => void handleDownloadPdf()}
              onNotify={notify}
              mobileView={mobileView}
            />
          )}

          {activeTool === 'fresher-resume' && (
            <FresherResumeBuilder
              data={resumeData}
              onChange={setResumeData}
              onDownloadPdf={() => void handleDownloadPdf()}
              mobileView={mobileView}
            />
          )}

          {activeTool === 'rent-receipt' && (
            <RentReceiptBuilder
              data={receiptData}
              onChange={setReceiptData}
              onDownloadPdf={() => void handleDownloadPdf()}
              mobileView={mobileView}
            />
          )}
        </section>

        {/* Hidden-by-default mid-content ad slot placeholder */}
        <div
          id="docdraftkit-ad-slot-mid"
          data-ad-slot="mid-content"
          className="hidden max-w-7xl mx-auto px-4 sm:px-6 pt-8"
          aria-hidden="true"
        />

        {/* Tool-Specific 250-word Guide + Collapsible FAQ Accordion */}
        <GuideAndFaq content={activeContent} />
      </main>

      <Footer
        activeTool={activeTool}
        onSelectTool={handleSelectTool}
        onOpenLegal={setLegalModal}
      />

      <LegalModal activeModal={legalModal} onClose={() => setLegalModal(null)} />

      {/* Subtle transient feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-xs px-4 py-3 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
