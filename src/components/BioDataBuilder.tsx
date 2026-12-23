import { useRef, useState } from 'react';
import { Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { BioDataState, BioDataTheme, PhotoFrameShape } from '../types/documents';
import { DEFAULT_BIODATA_STATE, EMPTY_BIODATA_STATE } from '../data/templates';
import { processPortraitFile } from '../utils/photoCrop';
import { A4PreviewFrame } from './A4PreviewFrame';
import { TextAreaInput, TextInput } from './FormControls';

interface BioDataBuilderProps {
  data: BioDataState;
  onChange: (next: BioDataState) => void;
  onDownloadPdf: () => void;
  mobileView: 'edit' | 'preview';
  isExporting: boolean;
}

const THEME_OPTIONS: Array<{
  id: BioDataTheme;
  label: string;
  swatch: string;
  accent: string;
}> = [
  {
    id: 'maroon-gold',
    label: 'Classic Gold / Maroon',
    swatch: '#731622',
    accent: '#B8860B',
  },
  {
    id: 'royal-blue',
    label: 'Modern Royal Blue',
    swatch: '#183676',
    accent: '#436CC0',
  },
  {
    id: 'emerald',
    label: 'Clean Emerald Border',
    swatch: '#0F5C44',
    accent: '#1C8A66',
  },
];

const PREVIEW_THEME_STYLES: Record<
  BioDataTheme,
  {
    sheetBg: string;
    outerBorder: string;
    innerBorder: string;
    primary: string;
    accent: string;
    divider: string;
    label: string;
    fontClass: string;
  }
> = {
  'maroon-gold': {
    sheetBg: '#FFFCF5',
    outerBorder: '#731622',
    innerBorder: '#B8860B',
    primary: '#731622',
    accent: '#9A6F09',
    divider: '#DEC694',
    label: '#5A413D',
    fontClass: 'font-serif',
  },
  'royal-blue': {
    sheetBg: '#FAFCFF',
    outerBorder: '#183676',
    innerBorder: '#436CC0',
    primary: '#183676',
    accent: '#2F55A4',
    divider: '#C7D6F0',
    label: '#475569',
    fontClass: 'font-sans',
  },
  emerald: {
    sheetBg: '#F8FDFA',
    outerBorder: '#0F5C44',
    innerBorder: '#1C8A66',
    primary: '#0F5C44',
    accent: '#157153',
    divider: '#B8DCCE',
    label: '#40564E',
    fontClass: 'font-sans',
  },
};

export function BioDataBuilder({
  data,
  onChange,
  onDownloadPdf,
  mobileView,
  isExporting,
}: BioDataBuilderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState('');

  const update = <K extends keyof BioDataState>(key: K, value: BioDataState[K]) => {
    onChange({ ...data, [key]: value });
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError('');
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a JPG, PNG, or WebP portrait image.');
      return;
    }
    try {
      const cropped = await processPortraitFile(file, data.photoFrame, 480);
      update('photoDataUrl', cropped);
    } catch {
      setPhotoError('Could not process this image. Please try another photo.');
    }
  };

  const handleFrameChange = async (shape: PhotoFrameShape) => {
    update('photoFrame', shape);
  };

  const theme = PREVIEW_THEME_STYLES[data.theme];

  const personalRows: Array<[string, string]> = [
    ['Full Name', data.fullName],
    ['Date of Birth', data.dateOfBirth],
    ['Time of Birth', data.timeOfBirth],
    ['Place of Birth', data.placeOfBirth],
    ['Height', data.height],
    ['Complexion', data.complexion],
    ['Religion / Caste', data.religionCaste],
    ['Mother Tongue', data.motherTongue],
    ['Marital Status', data.maritalStatus],
    ['Education', data.education],
    ['Occupation', data.occupation],
    ['Company / Org.', data.companyName],
    ['Annual Income', data.annualIncome],
    ['Work Location', data.workLocation],
  ].filter(([, val]) => Boolean(val && val.trim())) as Array<[string, string]>;

  const familyRows: Array<[string, string]> = [
    ["Father's Name", data.fatherName],
    ["Father's Occupation", data.fatherOccupation],
    ["Mother's Name", data.motherName],
    ["Mother's Occupation", data.motherOccupation],
    ['Siblings', data.siblings],
    ['Family Type', data.familyType],
    ['Native Place', data.nativePlace],
  ].filter(([, val]) => Boolean(val && val.trim())) as Array<[string, string]>;

  const horoRows: Array<[string, string]> = [
    ['Rashi (Moon Sign)', data.rashi],
    ['Nakshatra', data.nakshatra],
    ['Gotra', data.gotra],
    ['Manglik', data.manglik],
  ].filter(([, val]) => Boolean(val && val.trim())) as Array<[string, string]>;

  const contactRows: Array<[string, string]> = [
    ['Contact Person', data.contactPerson],
    ['Phone Number', data.contactPhone],
    ['Email Address', data.contactEmail],
    ['Residential Address', data.residentialAddress],
  ].filter(([, val]) => Boolean(val && val.trim())) as Array<[string, string]>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Editor Column */}
      <section
        aria-label="Bio-Data Editor"
        className={`lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6 ${
          mobileView === 'preview' ? 'hidden lg:block' : 'block'
        }`}
      >
        {/* Top utility row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Bio-Data Details</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Saved locally in your browser. Zero uploads.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_BIODATA_STATE, photoDataUrl: data.photoDataUrl })}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Sample
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...EMPTY_BIODATA_STATE, theme: data.theme, showHoroscope: data.showHoroscope })}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        {/* Border Theme Picker */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-slate-800">Border &amp; Theme Template</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {THEME_OPTIONS.map((opt) => {
              const active = data.theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update('theme', opt.id)}
                  className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-lg border text-left text-xs font-medium transition-all ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-sm shrink-0 border"
                    style={{
                      backgroundColor: opt.swatch,
                      borderColor: opt.accent,
                    }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Profile Photo Upload */}
        <div className="pt-5 border-t border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-800">Profile Photo (Optional)</p>
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg">
              {(['rounded', 'circle'] as PhotoFrameShape[]).map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => handleFrameChange(shape)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    data.photoFrame === shape
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {shape === 'circle' ? 'Circle' : 'Rounded'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handlePhotoUpload(e.target.files?.[0]);
                e.currentTarget.value = '';
              }}
            />
            {data.photoDataUrl ? (
              <img
                src={data.photoDataUrl}
                alt="Selected profile portrait preview"
                className={`w-14 object-cover border border-slate-200 shrink-0 ${
                  data.photoFrame === 'circle' ? 'h-14 rounded-full' : 'h-16 rounded-lg'
                }`}
              />
            ) : (
              <div
                className={`w-14 bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-[10px] text-slate-400 shrink-0 ${
                  data.photoFrame === 'circle' ? 'h-14 rounded-full' : 'h-16 rounded-lg'
                }`}
              >
                Photo
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {data.photoDataUrl ? 'Change Photo' : 'Upload Photo'}
              </button>
              {data.photoDataUrl && (
                <button
                  type="button"
                  onClick={() => update('photoDataUrl', '')}
                  className="min-h-[40px] px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-700 rounded-lg transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
          {photoError && <p className="text-xs text-rose-700">{photoError}</p>}
        </div>

        {/* Personal Details */}
        <div className="pt-5 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Personal Details</h3>
          <TextInput
            id="bd-heading"
            label="Document Heading"
            placeholder="e.g., MARRIAGE BIO-DATA or || SHREE GANESHAY NAMAH ||"
            value={data.headingTitle}
            onChange={(e) => update('headingTitle', e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="bd-name"
              label="Full Name"
              value={data.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              placeholder="e.g., Ananya Deshmukh"
            />
            <TextInput
              id="bd-dob"
              label="Date of Birth"
              value={data.dateOfBirth}
              onChange={(e) => update('dateOfBirth', e.target.value)}
              placeholder="e.g., 14 August 1998"
            />
            <TextInput
              id="bd-tob"
              label="Time of Birth"
              hint="Optional"
              value={data.timeOfBirth}
              onChange={(e) => update('timeOfBirth', e.target.value)}
              placeholder="e.g., 06:45 AM"
            />
            <TextInput
              id="bd-pob"
              label="Place of Birth"
              value={data.placeOfBirth}
              onChange={(e) => update('placeOfBirth', e.target.value)}
              placeholder="e.g., Pune, Maharashtra"
            />
            <TextInput
              id="bd-height"
              label="Height"
              value={data.height}
              onChange={(e) => update('height', e.target.value)}
              placeholder={`e.g., 5' 4" (163 cm)`}
            />
            <TextInput
              id="bd-complexion"
              label="Complexion"
              value={data.complexion}
              onChange={(e) => update('complexion', e.target.value)}
              placeholder="e.g., Fair"
            />
            <TextInput
              id="bd-religion"
              label="Religion / Caste"
              value={data.religionCaste}
              onChange={(e) => update('religionCaste', e.target.value)}
              placeholder="e.g., Hindu – Brahmin"
            />
            <TextInput
              id="bd-tongue"
              label="Mother Tongue"
              value={data.motherTongue}
              onChange={(e) => update('motherTongue', e.target.value)}
              placeholder="e.g., Marathi"
            />
            <TextInput
              id="bd-marital"
              label="Marital Status"
              value={data.maritalStatus}
              onChange={(e) => update('maritalStatus', e.target.value)}
              placeholder="Never Married"
            />
            <TextInput
              id="bd-income"
              label="Annual Income"
              value={data.annualIncome}
              onChange={(e) => update('annualIncome', e.target.value)}
              placeholder="e.g., ₹18.5 LPA"
            />
          </div>
          <TextInput
            id="bd-edu"
            label="Highest Education"
            value={data.education}
            onChange={(e) => update('education', e.target.value)}
            placeholder="e.g., M.Tech in Computer Science"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="bd-occ"
              label="Occupation / Designation"
              value={data.occupation}
              onChange={(e) => update('occupation', e.target.value)}
              placeholder="e.g., Senior Software Engineer"
            />
            <TextInput
              id="bd-company"
              label="Company / Organization"
              value={data.companyName}
              onChange={(e) => update('companyName', e.target.value)}
              placeholder="e.g., Persistent Systems"
            />
          </div>
          <TextInput
            id="bd-location"
            label="Work Location"
            value={data.workLocation}
            onChange={(e) => update('workLocation', e.target.value)}
            placeholder="e.g., Pune, Maharashtra"
          />
        </div>

        {/* Family Details */}
        <div className="pt-5 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Family Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="bd-fname"
              label="Father's Name"
              value={data.fatherName}
              onChange={(e) => update('fatherName', e.target.value)}
              placeholder="Mr. Rajesh Deshmukh"
            />
            <TextInput
              id="bd-focc"
              label="Father's Occupation"
              value={data.fatherOccupation}
              onChange={(e) => update('fatherOccupation', e.target.value)}
              placeholder="e.g., Bank Manager"
            />
            <TextInput
              id="bd-mname"
              label="Mother's Name"
              value={data.motherName}
              onChange={(e) => update('motherName', e.target.value)}
              placeholder="Mrs. Vandana Deshmukh"
            />
            <TextInput
              id="bd-mocc"
              label="Mother's Occupation"
              value={data.motherOccupation}
              onChange={(e) => update('motherOccupation', e.target.value)}
              placeholder="e.g., Homemaker"
            />
          </div>
          <TextInput
            id="bd-siblings"
            label="Siblings"
            value={data.siblings}
            onChange={(e) => update('siblings', e.target.value)}
            placeholder="e.g., 1 Younger Brother (B.Tech)"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="bd-ftype"
              label="Family Type / Values"
              value={data.familyType}
              onChange={(e) => update('familyType', e.target.value)}
              placeholder="Nuclear, Moderate Values"
            />
            <TextInput
              id="bd-native"
              label="Native Place"
              value={data.nativePlace}
              onChange={(e) => update('nativePlace', e.target.value)}
              placeholder="e.g., Satara, Maharashtra"
            />
          </div>
        </div>

        {/* Optional Horoscope Toggle */}
        <div className="pt-5 border-t border-slate-200/80 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="bd-horo-toggle" className="text-xs font-semibold text-slate-800">
              Include Horoscope / Rashi Details
            </label>
            <input
              id="bd-horo-toggle"
              type="checkbox"
              checked={data.showHoroscope}
              onChange={(e) => update('showHoroscope', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-700 focus:ring-indigo-600"
            />
          </div>
          {data.showHoroscope && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <TextInput
                id="bd-rashi"
                label="Rashi (Moon Sign)"
                value={data.rashi}
                onChange={(e) => update('rashi', e.target.value)}
                placeholder="e.g., Tula (Libra)"
              />
              <TextInput
                id="bd-nakshatra"
                label="Nakshatra"
                value={data.nakshatra}
                onChange={(e) => update('nakshatra', e.target.value)}
                placeholder="e.g., Swati"
              />
              <TextInput
                id="bd-gotra"
                label="Gotra"
                value={data.gotra}
                onChange={(e) => update('gotra', e.target.value)}
                placeholder="e.g., Kashyap"
              />
              <TextInput
                id="bd-manglik"
                label="Manglik"
                value={data.manglik}
                onChange={(e) => update('manglik', e.target.value)}
                placeholder="No / Yes / Anshik"
              />
            </div>
          )}
        </div>

        {/* Contact Details */}
        <div className="pt-5 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Contact Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="bd-cperson"
              label="Contact Person"
              value={data.contactPerson}
              onChange={(e) => update('contactPerson', e.target.value)}
              placeholder="Father / Self"
            />
            <TextInput
              id="bd-cphone"
              label="Phone Number"
              value={data.contactPhone}
              onChange={(e) => update('contactPhone', e.target.value)}
              placeholder="+91 98XXX XXXXX"
            />
          </div>
          <TextInput
            id="bd-cemail"
            label="Email Address"
            hint="Optional"
            value={data.contactEmail}
            onChange={(e) => update('contactEmail', e.target.value)}
            placeholder="family@example.com"
          />
          <TextAreaInput
            id="bd-address"
            label="Residential Address"
            rows={2}
            value={data.residentialAddress}
            onChange={(e) => update('residentialAddress', e.target.value)}
            placeholder="Flat / House No., Area, City, PIN"
          />
          <TextAreaInput
            id="bd-expect"
            label="Partner Preferences"
            hint="Optional"
            rows={2}
            value={data.partnerExpectation}
            onChange={(e) => update('partnerExpectation', e.target.value)}
            placeholder="Brief note about education, location, or family values..."
          />
        </div>

        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isExporting}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-lg bg-indigo-700 text-white text-sm font-semibold hover:bg-indigo-800 active:scale-[0.99] transition-all"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>{isExporting ? 'Generating PDF...' : 'Download Bio-Data A4 PDF'}</span>
        </button>
      </section>

      {/* Live Preview Column */}
      <aside
        aria-label="Live Bio-Data A4 Preview"
        className={`lg:col-span-7 lg:sticky lg:top-20 ${
          mobileView === 'edit' ? 'hidden lg:block' : 'block'
        }`}
      >
        <A4PreviewFrame caption="Live Bio-Data Preview · Zero Watermark">
          <div
            className={`min-h-[1123px] p-[34px] relative ${theme.fontClass}`}
            style={{ backgroundColor: theme.sheetBg }}
          >
            {/* Double Border Frame */}
            <div
              className="min-h-[1055px] p-[10px] border-[3px]"
              style={{ borderColor: theme.outerBorder }}
            >
              <div
                className="min-h-[1029px] px-9 py-8 border relative"
                style={{ borderColor: theme.innerBorder }}
              >
                {/* Ornamental Corner Marks for Classic Gold/Maroon */}
                {data.theme === 'maroon-gold' && (
                  <>
                    <span
                      aria-hidden="true"
                      className="absolute top-2 left-2 w-7 h-7 border-t-2 border-l-2"
                      style={{ borderColor: theme.innerBorder }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-2 right-2 w-7 h-7 border-t-2 border-r-2"
                      style={{ borderColor: theme.innerBorder }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 left-2 w-7 h-7 border-b-2 border-l-2"
                      style={{ borderColor: theme.innerBorder }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 right-2 w-7 h-7 border-b-2 border-r-2"
                      style={{ borderColor: theme.innerBorder }}
                    />
                  </>
                )}

                {/* Document Heading */}
                <div className="text-center mb-6">
                  <p
                    className="text-xs font-bold tracking-[0.22em] uppercase"
                    style={{ color: theme.accent }}
                  >
                    {data.headingTitle || 'MARRIAGE BIO-DATA'}
                  </p>
                  <h2
                    className="text-[32px] font-bold tracking-tight mt-1.5 leading-tight"
                    style={{ color: theme.primary }}
                  >
                    {data.fullName || 'Your Full Name'}
                  </h2>
                  <div
                    className="mx-auto mt-3 h-[2px] w-44"
                    style={{ backgroundColor: theme.innerBorder }}
                  />
                </div>

                {/* Personal Details + Photo */}
                <div className="flex items-start justify-between gap-6 mb-6">
                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-[14px] font-bold tracking-[0.08em] uppercase pb-1.5 mb-3 border-b"
                      style={{ color: theme.primary, borderColor: theme.divider }}
                    >
                      Personal Details
                    </h3>
                    <div className="space-y-1.5 text-[13.5px] leading-snug">
                      {personalRows.map(([label, value]) => (
                        <div key={label} className="grid grid-cols-[152px_12px_1fr] gap-1 items-start">
                          <span className="font-semibold" style={{ color: theme.label }}>
                            {label}
                          </span>
                          <span style={{ color: theme.label }}>:</span>
                          <span className="text-slate-900">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {data.photoDataUrl && (
                    <div className="shrink-0 mt-1">
                      <div
                        className={`p-1.5 border-2 bg-white ${
                          data.photoFrame === 'circle' ? 'rounded-full' : 'rounded-xl'
                        }`}
                        style={{ borderColor: theme.innerBorder }}
                      >
                        <img
                          src={data.photoDataUrl}
                          alt={data.fullName || 'Profile'}
                          className={`w-[138px] object-cover ${
                            data.photoFrame === 'circle'
                              ? 'h-[138px] rounded-full'
                              : 'h-[164px] rounded-lg'
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Family Background */}
                {familyRows.length > 0 && (
                  <div className="mb-6">
                    <h3
                      className="text-[14px] font-bold tracking-[0.08em] uppercase pb-1.5 mb-3 border-b"
                      style={{ color: theme.primary, borderColor: theme.divider }}
                    >
                      Family Background
                    </h3>
                    <div className="space-y-1.5 text-[13.5px] leading-snug">
                      {familyRows.map(([label, value]) => (
                        <div key={label} className="grid grid-cols-[164px_12px_1fr] gap-1 items-start">
                          <span className="font-semibold" style={{ color: theme.label }}>
                            {label}
                          </span>
                          <span style={{ color: theme.label }}>:</span>
                          <span className="text-slate-900">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Horoscope Details */}
                {data.showHoroscope && horoRows.length > 0 && (
                  <div className="mb-6">
                    <h3
                      className="text-[14px] font-bold tracking-[0.08em] uppercase pb-1.5 mb-3 border-b"
                      style={{ color: theme.primary, borderColor: theme.divider }}
                    >
                      Horoscope Details
                    </h3>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-[13.5px] leading-snug">
                      {horoRows.map(([label, value]) => (
                        <div key={label} className="grid grid-cols-[120px_10px_1fr] gap-1 items-start">
                          <span className="font-semibold" style={{ color: theme.label }}>
                            {label}
                          </span>
                          <span style={{ color: theme.label }}>:</span>
                          <span className="text-slate-900">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contact Details */}
                {contactRows.length > 0 && (
                  <div className="mb-6">
                    <h3
                      className="text-[14px] font-bold tracking-[0.08em] uppercase pb-1.5 mb-3 border-b"
                      style={{ color: theme.primary, borderColor: theme.divider }}
                    >
                      Contact Details
                    </h3>
                    <div className="space-y-1.5 text-[13.5px] leading-snug">
                      {contactRows.map(([label, value]) => (
                        <div key={label} className="grid grid-cols-[164px_12px_1fr] gap-1 items-start">
                          <span className="font-semibold" style={{ color: theme.label }}>
                            {label}
                          </span>
                          <span style={{ color: theme.label }}>:</span>
                          <span className="text-slate-900">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Partner Preferences */}
                {data.partnerExpectation.trim() && (
                  <div>
                    <h3
                      className="text-[14px] font-bold tracking-[0.08em] uppercase pb-1.5 mb-2.5 border-b"
                      style={{ color: theme.primary, borderColor: theme.divider }}
                    >
                      Partner Preferences
                    </h3>
                    <p className="text-[13.5px] leading-relaxed text-slate-800">
                      {data.partnerExpectation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </A4PreviewFrame>
      </aside>
    </div>
  );
}
