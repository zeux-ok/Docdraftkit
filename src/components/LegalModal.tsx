import { useEffect } from 'react';
import { X } from 'lucide-react';

export type LegalModalType = 'about' | 'privacy' | 'contact' | null;

interface LegalModalProps {
  activeModal: LegalModalType;
  onClose: () => void;
}

export function LegalModal({ activeModal, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-2xl p-6 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 id="legal-modal-title" className="text-lg font-bold text-slate-900">
            {activeModal === 'about' && 'About DocDraftKit'}
            {activeModal === 'privacy' && 'Privacy Policy'}
            {activeModal === 'contact' && 'Contact Us'}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-4 space-y-3.5 text-sm leading-relaxed text-slate-700">
          {activeModal === 'about' && (
            <>
              <p>
                <strong>DocDraftKit</strong> is a free, zero-login Indian document PDF suite built
                for families, students, job seekers, salaried employees, and local shopkeepers.
              </p>
              <p>
                Whether you need a dignified Indian marriage bio-data, a ready-to-submit college or
                bank application letter, a selectable-text ATS fresher resume, or tax-ready HRA
                rent receipts and INR cash memos, every tool outputs clean, watermark-free A4 PDFs
                in seconds.
              </p>
              <p>
                All tools are designed to load instantaneously on mobile phones as well as desktop
                browsers without forcing sign-ups, subscriptions, or confusing popups.
              </p>
            </>
          )}

          {activeModal === 'privacy' && (
            <>
              <p className="font-semibold text-slate-900">
                100% Local Browser PDF Generation — Zero Server Uploads.
              </p>
              <p>
                Your privacy is built into the architecture of DocDraftKit. Every personal detail
                you type—including names, phone numbers, family addresses, bank account numbers,
                Landlord PAN details, and uploaded bio-data photographs—is processed strictly inside
                your own web browser using HTML5 Canvas and jsPDF.
              </p>
              <p>
                Your documents, inputs, and photos <strong>never leave your device</strong> and are
                never uploaded, stored, or shared with any remote backend server, cloud database,
                or third party.
              </p>
              <p>
                Draft data may be stored temporarily inside your browser’s local storage purely so
                you do not lose your typed entries when refreshing the tab. You can wipe saved
                drafts at any time using the Clear button inside each generator or by clearing your
                browser site data.
              </p>
            </>
          )}

          {activeModal === 'contact' && (
            <>
              <p>
                Have feedback, spotted a formatting improvement for an Indian bank or university
                letter, or want to suggest a new document template? Reach out to our team directly.
              </p>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <p className="text-xs font-medium text-slate-500">Email Support</p>
                <a
                  href="mailto:support@docdraftkit.in"
                  className="text-base font-semibold text-indigo-700 hover:underline"
                >
                  support@docdraftkit.in
                </a>
              </div>
              <p className="text-xs text-slate-500">
                Please do not email sensitive personal documents, Aadhaar copies, PAN numbers, or
                bank statements.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
