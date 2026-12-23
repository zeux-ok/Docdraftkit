import type { ToolSlug } from '../types/documents';
import { TOOL_ORDER, TOOL_SEO_CONTENT } from '../data/seoContent';
import type { LegalModalType } from './LegalModal';
import { LogoMark } from './Logo';

interface FooterProps {
  activeTool: ToolSlug;
  onSelectTool: (slug: ToolSlug) => void;
  onOpenLegal: (modal: Exclude<LegalModalType, null>) => void;
}

export function Footer({ activeTool, onSelectTool, onOpenLegal }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white mt-8">
      {/* Hidden-by-default ad slot placeholder for zero layout shift when enabled later */}
      <div
        id="docdraftkit-ad-slot-footer"
        data-ad-slot="footer-horizontal"
        className="hidden max-w-7xl mx-auto px-4 sm:px-6 pt-6"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3">
            <a
              href="?tool=biodata"
              onClick={(e) => {
                e.preventDefault();
                onSelectTool('biodata');
              }}
              className="inline-flex items-center gap-2.5 text-slate-900"
            >
              <LogoMark className="w-7 h-7" />
              <span className="font-display font-bold text-lg tracking-tight">DocDraftKit</span>
            </a>
            <p className="text-sm leading-relaxed text-slate-600 max-w-sm">
              Free Indian Bio-Data Maker, Application Letter &amp; Fresher Resume PDF Builder 2027.
              100% browser-based A4 PDF export with zero login and zero server uploads.
            </p>
          </div>

          {/* Crawler-friendly real anchor links for all 4 tools */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900">Document Builders</h3>
            <ul className="space-y-2 text-sm">
              {TOOL_ORDER.map((slug) => {
                const item = TOOL_SEO_CONTENT[slug];
                return (
                  <li key={slug}>
                    <a
                      href={`?tool=${slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTool(slug);
                      }}
                      className={`transition-colors hover:text-indigo-700 ${
                        activeTool === slug ? 'text-indigo-700 font-medium' : 'text-slate-600'
                      }`}
                    >
                      {item.shortTitle}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Legal & Support */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900">Information</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('about')}
                  className="hover:text-indigo-700 transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-indigo-700 transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('contact')}
                  className="hover:text-indigo-700 transition-colors"
                >
                  Contact Us (support@docdraftkit.in)
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>© 2027 DocDraftKit. All PDF processing happens locally inside your browser.</p>
          <p>Zero uploads · Zero watermarks · Free A4 export</p>
        </div>
      </div>
    </footer>
  );
}
