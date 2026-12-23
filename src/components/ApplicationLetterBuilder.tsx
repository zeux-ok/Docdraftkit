import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { ApplicationLetterState, LetterPresetId } from '../types/documents';
import {
  formatReadableDate,
  getPlainTextLetter,
  getResolvedLetterBody,
  LETTER_PRESET_ORDER,
  LETTER_PRESETS,
} from '../data/templates';
import { A4PreviewFrame } from './A4PreviewFrame';
import { SelectInput, TextAreaInput, TextInput } from './FormControls';

interface ApplicationLetterBuilderProps {
  data: ApplicationLetterState;
  onChange: (next: ApplicationLetterState) => void;
  onDownloadPdf: () => void;
  onNotify: (message: string) => void;
  mobileView: 'edit' | 'preview';
}

export function ApplicationLetterBuilder({
  data,
  onChange,
  onDownloadPdf,
  onNotify,
  mobileView,
}: ApplicationLetterBuilderProps) {
  const [copied, setCopied] = useState(false);

  const preset = LETTER_PRESETS[data.presetId];
  const resolvedBody = getResolvedLetterBody(data);

  const update = <K extends keyof ApplicationLetterState>(
    key: K,
    value: ApplicationLetterState[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const applyPreset = (presetId: LetterPresetId) => {
    const nextPreset = LETTER_PRESETS[presetId];
    onChange({
      ...data,
      presetId,
      recipientTitle: nextPreset.defaultRecipientTitle,
      recipientInstitution: nextPreset.defaultRecipientInstitution,
      recipientAddress: nextPreset.defaultRecipientAddress,
      subject: nextPreset.defaultSubject,
      reasonDetails: nextPreset.defaultReason,
      useCustomBody: false,
      customBody: '',
    });
  };

  const handleCopy = async () => {
    const text = getPlainTextLetter(data);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify('Letter text copied to clipboard for email or WhatsApp.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      onNotify('Letter text copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Form Column */}
      <section
        aria-label="Application Letter Editor"
        className={`lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 ${
          mobileView === 'preview' ? 'hidden lg:block' : 'block'
        }`}
      >
        <div className="pb-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Letter Configuration</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a preset Indian format and fill in your particulars.
          </p>
        </div>

        <SelectInput
          id="letter-preset"
          label="Ready-to-Use Indian Template"
          value={data.presetId}
          onChange={(e) => applyPreset(e.target.value as LetterPresetId)}
          options={LETTER_PRESET_ORDER.map((id) => ({
            value: id,
            label: LETTER_PRESETS[id].label,
          }))}
        />

        {/* Sender Details */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Sender (Your Details)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="lt-sender-name"
              label="Full Name"
              value={data.senderName}
              onChange={(e) => update('senderName', e.target.value)}
              placeholder="e.g., Rohan Kulkarni"
            />
            <TextInput
              id="lt-date"
              label="Application Date"
              type="date"
              value={data.date}
              onChange={(e) => update('date', e.target.value)}
            />
          </div>
          <TextInput
            id="lt-sender-details"
            label={preset.defaultReferenceLabel}
            value={data.senderDetails}
            onChange={(e) => update('senderDetails', e.target.value)}
            placeholder={preset.defaultReferencePlaceholder}
          />
          <TextInput
            id="lt-sender-addr"
            label="Your Address / Class / Hostel"
            value={data.senderAddress}
            onChange={(e) => update('senderAddress', e.target.value)}
            placeholder="Area, City – PIN"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="lt-sender-phone"
              label="Phone Number"
              value={data.senderPhone}
              onChange={(e) => update('senderPhone', e.target.value)}
              placeholder="+91 98XXX XXXXX"
            />
            <TextInput
              id="lt-sender-email"
              label="Email"
              hint="Optional"
              value={data.senderEmail}
              onChange={(e) => update('senderEmail', e.target.value)}
              placeholder="name@example.com"
            />
          </div>
        </div>

        {/* Recipient Details */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Recipient</h3>
          <TextInput
            id="lt-rec-title"
            label="Recipient Title"
            value={data.recipientTitle}
            onChange={(e) => update('recipientTitle', e.target.value)}
            placeholder="e.g., The Branch Manager / The Principal"
          />
          <TextInput
            id="lt-rec-inst"
            label="Institution / Bank / Company Name"
            value={data.recipientInstitution}
            onChange={(e) => update('recipientInstitution', e.target.value)}
          />
          <TextInput
            id="lt-rec-addr"
            label="Branch / Office Address"
            value={data.recipientAddress}
            onChange={(e) => update('recipientAddress', e.target.value)}
          />
        </div>

        {/* Subject & Reason */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Subject &amp; Reason</h3>
          <TextInput
            id="lt-subject"
            label="Subject Line"
            value={data.subject}
            onChange={(e) => update('subject', e.target.value)}
          />
          <TextAreaInput
            id="lt-reason"
            label="Reason / Dates / Specific Request"
            rows={3}
            value={data.reasonDetails}
            onChange={(e) => update('reasonDetails', e.target.value)}
          />
          <TextInput
            id="lt-extra"
            label="Supporting Note / Enclosed Reference"
            hint="Optional"
            value={data.additionalReference}
            onChange={(e) => update('additionalReference', e.target.value)}
          />

          <div className="pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={data.useCustomBody}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onChange({
                    ...data,
                    useCustomBody: checked,
                    customBody: checked && !data.customBody ? resolvedBody : data.customBody,
                  });
                }}
                className="w-4 h-4 rounded border-slate-300 text-indigo-700 focus:ring-indigo-600"
              />
              Edit full letter body text manually
            </label>
          </div>

          {data.useCustomBody && (
            <TextAreaInput
              id="lt-custom-body"
              label="Custom Letter Body"
              rows={7}
              value={data.customBody}
              onChange={(e) => update('customBody', e.target.value)}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="lt-salutation"
              label="Salutation"
              value={data.salutation}
              onChange={(e) => update('salutation', e.target.value)}
            />
            <TextInput
              id="lt-closing"
              label="Sign-Off Phrase"
              value={data.closingPhrase}
              onChange={(e) => update('closingPhrase', e.target.value)}
            />
          </div>
        </div>

        {/* 1-Tap Export Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>Copied Text</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Copy Text</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onDownloadPdf}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-lg bg-indigo-700 text-white text-sm font-semibold hover:bg-indigo-800 transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download A4 PDF</span>
          </button>
        </div>
      </section>

      {/* Live Preview Column */}
      <aside
        aria-label="Live Letter A4 Preview"
        className={`lg:col-span-7 lg:sticky lg:top-20 ${
          mobileView === 'edit' ? 'hidden lg:block' : 'block'
        }`}
      >
        <A4PreviewFrame caption="Live Formal Letter Preview · Print Ready">
          <div className="min-h-[1123px] px-[72px] py-[68px] font-serif text-slate-900 flex flex-col justify-between">
            <div>
              {/* Sender Header */}
              <div className="pb-4 border-b border-slate-300">
                <p className="text-[18px] font-bold text-slate-950">
                  {data.senderName || 'Applicant Name'}
                </p>
                {data.senderDetails && (
                  <p className="text-[14px] text-slate-700 mt-0.5">{data.senderDetails}</p>
                )}
                {data.senderAddress && (
                  <p className="text-[14px] text-slate-700">{data.senderAddress}</p>
                )}
                {(data.senderPhone || data.senderEmail) && (
                  <p className="text-[13.5px] text-slate-600 mt-0.5">
                    {[
                      data.senderPhone ? `Phone: ${data.senderPhone}` : '',
                      data.senderEmail ? `Email: ${data.senderEmail}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>

              {/* Date */}
              <p className="text-[15px] mt-7 mb-7">
                <span className="font-semibold">Date:</span> {formatReadableDate(data.date)}
              </p>

              {/* Recipient */}
              <div className="text-[15px] leading-[1.6] mb-7">
                <p>To,</p>
                <p className="font-bold">{data.recipientTitle || 'The Authority'}</p>
                {data.recipientInstitution && <p>{data.recipientInstitution}</p>}
                {data.recipientAddress && <p>{data.recipientAddress}</p>}
              </div>

              {/* Subject */}
              <p className="text-[15.5px] font-bold underline underline-offset-4 mb-7 leading-snug">
                Subject: {data.subject}
              </p>

              {/* Salutation */}
              <p className="text-[15.5px] mb-5">{data.salutation || 'Respected Sir / Madam,'}</p>

              {/* Paragraphs */}
              <div className="space-y-4 text-[15.5px] leading-[1.72] text-slate-900">
                {resolvedBody
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((para, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                      {para}
                    </p>
                  ))}
              </div>

              {/* Closing */}
              <div className="mt-8 text-[15.5px] leading-[1.6]">
                <p>Thanking you,</p>
                <p className="mt-6">{data.closingPhrase || 'Yours faithfully,'}</p>
                <div className="mt-12 pt-2 border-t border-slate-400 w-64">
                  <p className="font-bold">{data.senderName || 'Applicant Signature'}</p>
                  {data.senderDetails && (
                    <p className="text-[13.5px] text-slate-700">{data.senderDetails}</p>
                  )}
                  {data.senderPhone && (
                    <p className="text-[13.5px] text-slate-700">Contact: {data.senderPhone}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </A4PreviewFrame>
      </aside>
    </div>
  );
}
