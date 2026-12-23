import { Download } from 'lucide-react';
import type { ToolSlug } from '../types/documents';
import { TOOL_ORDER, TOOL_SEO_CONTENT } from '../data/seoContent';
import { LogoMark } from './Logo';

interface HeaderProps {
  activeTool: ToolSlug;
  onSelectTool: (slug: ToolSlug) => void;
  onDownloadPdf: () => void;
  isExporting?: boolean;
}

export function Header({
  activeTool,
  onSelectTool,
  onDownloadPdf,
  isExporting = false,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <a
          href="?tool=biodata"
          onClick={(e) => {
            e.preventDefault();
            onSelectTool('biodata');
          }}
          className="flex items-center gap-2.5 text-slate-900 whitespace-nowrap shrink-0 focus-visible:rounded-md"
        >
          <LogoMark className="w-7 h-7 shrink-0" />
          <span className="font-display font-bold text-lg tracking-tight">DocDraftKit</span>
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Document builders"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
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
                  onSelectTool(slug);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.navLabel}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-indigo-700"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isExporting}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-indigo-700 text-white text-sm font-medium hover:bg-indigo-800 active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isExporting ? 'Exporting...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
