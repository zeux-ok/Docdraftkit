import { Download, Plus, Trash2 } from 'lucide-react';
import type {
  CashMemoItem,
  ReceiptMode,
  RentFrequency,
  RentReceiptState,
} from '../types/documents';
import { formatReadableDate } from '../data/templates';
import {
  formatInr,
  generateRentPeriods,
  numberToIndianWords,
} from '../utils/numberToWords';
import { A4PreviewFrame } from './A4PreviewFrame';
import { SelectInput, TextAreaInput, TextInput } from './FormControls';

interface RentReceiptBuilderProps {
  data: RentReceiptState;
  onChange: (next: RentReceiptState) => void;
  onDownloadPdf: () => void;
  mobileView: 'edit' | 'preview';
}

export function RentReceiptBuilder({
  data,
  onChange,
  onDownloadPdf,
  mobileView,
}: RentReceiptBuilderProps) {
  const update = <K extends keyof RentReceiptState>(key: K, value: RentReceiptState[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updateItem = (id: string, patch: Partial<CashMemoItem>) => {
    update(
      'items',
      data.items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const addItem = () => {
    update('items', [
      ...data.items,
      { id: `item-${Date.now()}`, description: '', quantity: 1, rate: 0 },
    ]);
  };

  const removeItem = (id: string) => {
    if (data.items.length <= 1) return;
    update(
      'items',
      data.items.filter((item) => item.id !== id)
    );
  };

  const periods = generateRentPeriods(
    data.periodStartMonth,
    data.frequency,
    data.receiptCount,
    data.monthlyRent
  );
  const previewPeriods = periods.slice(0, 3);
  const annualEstimate = (Number(data.monthlyRent) || 0) * 12;

  const subtotal = data.items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0),
    0
  );
  const taxAmt = subtotal * ((Number(data.taxPercent) || 0) / 100);
  const discAmt = Math.max(0, Number(data.discountAmount) || 0);
  const grandTotal = Math.max(0, subtotal + taxAmt - discAmt);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Editor Column */}
      <section
        aria-label="Receipt Editor"
        className={`lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 ${
          mobileView === 'preview' ? 'hidden lg:block' : 'block'
        }`}
      >
        <div className="pb-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Receipt Type &amp; Details</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Switch between HRA tax proofs and simple INR cash memos.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: 'hra-rent', label: 'HRA Rent Receipt' },
              { id: 'cash-memo', label: 'Cash Memo / Bill' },
            ] as Array<{ id: ReceiptMode; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => update('mode', tab.id)}
              className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                data.mode === tab.id
                  ? 'bg-white text-indigo-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {data.mode === 'hra-rent' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <TextInput
                id="hra-tenant"
                label="Tenant Name"
                value={data.tenantName}
                onChange={(e) => update('tenantName', e.target.value)}
              />
              <TextInput
                id="hra-landlord"
                label="Landlord Name"
                value={data.landlordName}
                onChange={(e) => update('landlordName', e.target.value)}
              />
              <TextInput
                id="hra-pan"
                label="Landlord PAN"
                hint={annualEstimate > 100000 ? 'Required > ₹1L/yr' : 'Optional'}
                value={data.landlordPan}
                onChange={(e) => update('landlordPan', e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="uppercase font-mono"
              />
              <TextInput
                id="hra-rent"
                label="Monthly Rent (₹)"
                type="number"
                min={0}
                step={500}
                value={data.monthlyRent || ''}
                onChange={(e) => update('monthlyRent', Math.max(0, Number(e.target.value) || 0))}
                className="tabular-nums font-mono"
              />
            </div>

            {annualEstimate > 100000 && !data.landlordPan.trim() && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Annual rent exceeds ₹1,00,000 ({formatInr(annualEstimate)}/year). Add Landlord PAN
                for valid Income Tax HRA proof.
              </p>
            )}

            <TextAreaInput
              id="hra-address"
              label="Rented Property Address"
              rows={2}
              value={data.propertyAddress}
              onChange={(e) => update('propertyAddress', e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SelectInput
                id="hra-freq"
                label="Frequency"
                value={data.frequency}
                onChange={(e) => {
                  const freq = e.target.value as RentFrequency;
                  onChange({
                    ...data,
                    frequency: freq,
                    receiptCount: freq === 'quarterly' ? Math.min(data.receiptCount, 4) : data.receiptCount,
                  });
                }}
                options={[
                  { value: 'monthly', label: 'Monthly' },
                  { value: 'quarterly', label: 'Quarterly' },
                ]}
              />
              <TextInput
                id="hra-start"
                label="Start Month"
                type="month"
                value={data.periodStartMonth}
                onChange={(e) => update('periodStartMonth', e.target.value)}
              />
              <SelectInput
                id="hra-count"
                label="No. of Receipts"
                value={String(data.receiptCount)}
                onChange={(e) => update('receiptCount', Number(e.target.value))}
                options={
                  data.frequency === 'quarterly'
                    ? [1, 2, 3, 4].map((n) => ({
                        value: String(n),
                        label: `${n} Quarter${n > 1 ? 's' : ''}`,
                      }))
                    : [1, 2, 3, 6, 9, 12].map((n) => ({
                        value: String(n),
                        label: `${n} Month${n > 1 ? 's' : ''}`,
                      }))
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <TextInput
                id="hra-mode"
                label="Payment Mode"
                value={data.paymentMode}
                onChange={(e) => update('paymentMode', e.target.value)}
                placeholder="UPI / NEFT / Cash"
              />
              <TextInput
                id="hra-date"
                label="Receipt Date"
                type="date"
                value={data.receiptDate}
                onChange={(e) => update('receiptDate', e.target.value)}
              />
              <TextInput
                id="hra-city"
                label="City"
                value={data.receiptCity}
                onChange={(e) => update('receiptCity', e.target.value)}
              />
            </div>

            <button
              type="button"
              onClick={onDownloadPdf}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-lg bg-indigo-700 text-white text-sm font-semibold hover:bg-indigo-800 transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                Download {periods.length} HRA Receipt{periods.length > 1 ? 's' : ''} PDF
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <TextInput
              id="cm-bname"
              label="Shop / Business / Freelancer Name"
              value={data.businessName}
              onChange={(e) => update('businessName', e.target.value)}
            />
            <TextInput
              id="cm-btag"
              label="Tagline / Services"
              hint="Optional"
              value={data.businessTagline}
              onChange={(e) => update('businessTagline', e.target.value)}
            />
            <TextInput
              id="cm-baddr"
              label="Business Address"
              value={data.businessAddress}
              onChange={(e) => update('businessAddress', e.target.value)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <TextInput
                id="cm-bphone"
                label="Business Phone"
                value={data.businessPhone}
                onChange={(e) => update('businessPhone', e.target.value)}
              />
              <TextInput
                id="cm-gst"
                label="GSTIN"
                hint="Optional"
                value={data.businessGstin}
                onChange={(e) => update('businessGstin', e.target.value.toUpperCase())}
                className="uppercase font-mono"
              />
              <TextInput
                id="cm-no"
                label="Memo / Receipt No."
                value={data.memoNumber}
                onChange={(e) => update('memoNumber', e.target.value)}
                className="font-mono"
              />
              <TextInput
                id="cm-date"
                label="Date"
                type="date"
                value={data.memoDate}
                onChange={(e) => update('memoDate', e.target.value)}
              />
            </div>

            <div className="pt-4 border-t border-slate-200/80 space-y-3">
              <h3 className="text-xs font-semibold text-slate-800">Customer Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                  id="cm-cname"
                  label="Customer Name"
                  value={data.customerName}
                  onChange={(e) => update('customerName', e.target.value)}
                />
                <TextInput
                  id="cm-cphone"
                  label="Phone"
                  value={data.customerPhone}
                  onChange={(e) => update('customerPhone', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                  id="cm-caddr"
                  label="Address"
                  hint="Optional"
                  value={data.customerAddress}
                  onChange={(e) => update('customerAddress', e.target.value)}
                />
                <TextInput
                  id="cm-pmode"
                  label="Payment Mode"
                  value={data.cashPaymentMode}
                  onChange={(e) => update('cashPaymentMode', e.target.value)}
                  placeholder="Cash / UPI / Card"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-800">Items / Services (INR ₹)</h3>
                <button
                  type="button"
                  onClick={addItem}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-900"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add Row
                </button>
              </div>
              <div className="space-y-2.5">
                {data.items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 gap-2 items-end"
                  >
                    <div className="col-span-6">
                      <TextInput
                        id={`item-desc-${item.id}`}
                        label="Description"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        placeholder="Item or service"
                      />
                    </div>
                    <div className="col-span-2">
                      <TextInput
                        id={`item-qty-${item.id}`}
                        label="Qty"
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, { quantity: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="tabular-nums font-mono px-2"
                      />
                    </div>
                    <div className="col-span-3">
                      <TextInput
                        id={`item-rate-${item.id}`}
                        label="Rate (₹)"
                        type="number"
                        min={0}
                        value={item.rate}
                        onChange={(e) =>
                          updateItem(item.id, { rate: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="tabular-nums font-mono px-2"
                      />
                    </div>
                    <div className="col-span-1 flex justify-end pb-1">
                      <button
                        type="button"
                        aria-label="Remove item row"
                        disabled={data.items.length <= 1}
                        onClick={() => removeItem(item.id)}
                        className="min-h-[38px] min-w-[32px] flex items-center justify-center rounded-md text-slate-400 hover:text-rose-700 disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <TextInput
                  id="cm-tax"
                  label="GST (%)"
                  type="number"
                  min={0}
                  max={28}
                  value={data.taxPercent}
                  onChange={(e) => update('taxPercent', Math.max(0, Number(e.target.value) || 0))}
                  className="tabular-nums font-mono"
                />
                <TextInput
                  id="cm-disc"
                  label="Discount (₹)"
                  type="number"
                  min={0}
                  value={data.discountAmount}
                  onChange={(e) =>
                    update('discountAmount', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="tabular-nums font-mono"
                />
              </div>
              <TextAreaInput
                id="cm-notes"
                label="Terms / Notes"
                rows={2}
                value={data.memoNotes}
                onChange={(e) => update('memoNotes', e.target.value)}
              />
            </div>

            <button
              type="button"
              onClick={onDownloadPdf}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-lg bg-indigo-700 text-white text-sm font-semibold hover:bg-indigo-800 transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Cash Memo A4 PDF</span>
            </button>
          </div>
        )}
      </section>

      {/* Live Preview Column */}
      <aside
        aria-label="Live Receipt A4 Preview"
        className={`lg:col-span-7 lg:sticky lg:top-20 ${
          mobileView === 'edit' ? 'hidden lg:block' : 'block'
        }`}
      >
        <A4PreviewFrame
          caption={
            data.mode === 'hra-rent'
              ? `HRA Sheet Preview · Showing ${previewPeriods.length} of ${periods.length} Receipt${periods.length > 1 ? 's' : ''}`
              : 'Live Cash Memo Preview · INR (₹)'
          }
        >
          {data.mode === 'hra-rent' ? (
            <div className="min-h-[1123px] p-[46px] bg-white space-y-6 font-sans">
              {previewPeriods.map((entry, idx) => (
                <div key={entry.receiptNo}>
                  <div className="border border-slate-400 rounded-lg overflow-hidden">
                    <div className="bg-slate-100 border-b border-slate-300 px-5 py-3 flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[17px] font-bold tracking-tight text-slate-900">
                          RENT RECEIPT
                        </span>
                        <span className="text-[11.5px] text-slate-600 ml-2.5">
                          (Under Section 10(13A) of Income Tax Act)
                        </span>
                      </div>
                      <div className="text-right text-[11.5px] tabular-nums">
                        <p className="font-semibold text-indigo-800">
                          Receipt No: {entry.receiptNo}
                        </p>
                        <p className="text-slate-600">
                          Date: {formatReadableDate(data.receiptDate)}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 space-y-5">
                      <p className="text-[13.5px] leading-[1.7] text-slate-800">
                        Received with thanks from{' '}
                        <strong className="font-semibold text-slate-950">
                          Mr./Ms. {data.tenantName || '[Tenant Name]'}
                        </strong>{' '}
                        a sum of{' '}
                        <strong className="font-semibold text-slate-950 tabular-nums">
                          ₹{formatInr(entry.amount)}/-
                        </strong>{' '}
                        ({numberToIndianWords(entry.amount)}) towards House Rent for the period
                        from{' '}
                        <strong className="font-semibold text-slate-950">
                          {entry.startStr}
                        </strong>{' '}
                        to{' '}
                        <strong className="font-semibold text-slate-950">
                          {entry.endStr}
                        </strong>{' '}
                        for the property situated at{' '}
                        <strong className="font-semibold text-slate-950">
                          {data.propertyAddress || '[Property Address]'}
                        </strong>
                        .
                      </p>

                      <div className="flex items-end justify-between gap-4 pt-1">
                        <div className="grid grid-cols-[118px_1fr] gap-y-1.5 text-[12.5px] text-slate-800">
                          <span className="font-semibold text-slate-600">Payment Mode:</span>
                          <span>{data.paymentMode || 'UPI / Bank Transfer'}</span>
                          <span className="font-semibold text-slate-600">Amount Paid:</span>
                          <span className="tabular-nums font-semibold">
                            ₹{formatInr(entry.amount)}/-
                          </span>
                          <span className="font-semibold text-slate-600">Landlord PAN:</span>
                          <span className="font-mono">
                            {data.landlordPan ? data.landlordPan.toUpperCase() : 'Not Provided'}
                          </span>
                          <span className="font-semibold text-slate-600">Place / City:</span>
                          <span>{data.receiptCity || '-'}</span>
                        </div>

                        <div className="flex items-end gap-5 shrink-0">
                          <div className="w-[82px] h-[82px] border border-dashed border-slate-400 flex flex-col items-center justify-center text-center text-[10px] leading-tight text-slate-500 px-1">
                            <span>Affix ₹1</span>
                            <span>Revenue Stamp</span>
                            <span className="text-[9px] mt-0.5">(Cash &gt; ₹5,000)</span>
                          </div>
                          <div className="w-[155px] text-center">
                            <div className="h-[46px]" />
                            <div className="border-t border-slate-400 pt-1.5">
                              <p className="text-[12px] font-bold text-slate-900">
                                {data.landlordName || 'Landlord Name'}
                              </p>
                              <p className="text-[10.5px] text-slate-500">
                                Signature of Landlord
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {idx < previewPeriods.length - 1 && (
                    <div className="border-t border-dashed border-slate-300 mt-6" />
                  )}
                </div>
              ))}
              {periods.length > 3 && (
                <p className="text-center text-xs text-slate-500">
                  + {periods.length - 3} additional receipt{periods.length - 3 > 1 ? 's' : ''} will
                  be added automatically on subsequent A4 pages when you download the PDF.
                </p>
              )}
            </div>
          ) : (
            <div className="min-h-[1123px] p-[46px] bg-white font-sans">
              <div className="border border-slate-900 min-h-[1030px] flex flex-col justify-between">
                <div>
                  {/* Memo Header */}
                  <div className="bg-slate-50 border-b border-slate-300 px-7 py-6 flex items-start justify-between gap-6">
                    <div>
                      <h2 className="text-[22px] font-bold tracking-tight text-slate-950">
                        {data.businessName || 'Business / Shop Name'}
                      </h2>
                      {data.businessTagline && (
                        <p className="text-[12px] text-slate-600 mt-0.5">{data.businessTagline}</p>
                      )}
                      <p className="text-[12px] text-slate-600 mt-1.5 max-w-[420px]">
                        {[
                          data.businessAddress,
                          data.businessPhone ? `Ph: ${data.businessPhone}` : '',
                          data.businessGstin ? `GSTIN: ${data.businessGstin}` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[14px] font-bold tracking-[0.06em] text-indigo-800 uppercase">
                        Cash Memo
                      </p>
                      <p className="text-[12.5px] font-mono text-slate-800 mt-1.5 tabular-nums">
                        No: {data.memoNumber || '-'}
                      </p>
                      <p className="text-[12px] text-slate-600 mt-0.5">
                        Date: {formatReadableDate(data.memoDate)}
                      </p>
                    </div>
                  </div>

                  {/* Customer Block */}
                  <div className="px-7 py-5 flex items-start justify-between gap-6 border-b border-slate-200">
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-500">
                        Bill To
                      </p>
                      <p className="text-[15px] font-bold text-slate-900 mt-0.5">
                        {data.customerName || 'Walk-in Customer'}
                      </p>
                      {(data.customerAddress || data.customerPhone) && (
                        <p className="text-[12px] text-slate-600 mt-0.5">
                          {[data.customerAddress, data.customerPhone].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-500">
                        Payment Mode
                      </p>
                      <p className="text-[13.5px] font-semibold text-slate-900 mt-0.5">
                        {data.cashPaymentMode || 'Cash'}
                      </p>
                    </div>
                  </div>

                  {/* Item Table */}
                  <div className="px-7 pt-6">
                    <table className="w-full border-collapse text-[13px]">
                      <thead>
                        <tr className="bg-slate-900 text-white">
                          <th className="py-2.5 px-3 text-left w-10">#</th>
                          <th className="py-2.5 px-3 text-left">Description</th>
                          <th className="py-2.5 px-3 text-right w-16">Qty</th>
                          <th className="py-2.5 px-3 text-right w-28">Rate (₹)</th>
                          <th className="py-2.5 px-3 text-right w-32">Amount (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.items.map((item, idx) => {
                          const total = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
                          return (
                            <tr
                              key={item.id}
                              className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}
                            >
                              <td className="py-3 px-3 border-b border-slate-200 tabular-nums">
                                {idx + 1}
                              </td>
                              <td className="py-3 px-3 border-b border-slate-200 text-slate-900">
                                {item.description || 'Item / Service'}
                              </td>
                              <td className="py-3 px-3 border-b border-slate-200 text-right tabular-nums">
                                {item.quantity || 0}
                              </td>
                              <td className="py-3 px-3 border-b border-slate-200 text-right tabular-nums">
                                {formatInr(item.rate || 0)}
                              </td>
                              <td className="py-3 px-3 border-b border-slate-200 text-right font-medium tabular-nums">
                                {formatInr(total)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {/* Totals */}
                    <div className="mt-6 flex justify-end">
                      <div className="w-[270px] space-y-2 text-[13px] tabular-nums">
                        <div className="flex justify-between text-slate-600">
                          <span>Subtotal</span>
                          <span>₹{formatInr(subtotal)}</span>
                        </div>
                        {Number(data.taxPercent) > 0 && (
                          <div className="flex justify-between text-slate-600">
                            <span>GST ({data.taxPercent}%)</span>
                            <span>₹{formatInr(taxAmt)}</span>
                          </div>
                        )}
                        {discAmt > 0 && (
                          <div className="flex justify-between text-slate-600">
                            <span>Discount</span>
                            <span>− ₹{formatInr(discAmt)}</span>
                          </div>
                        )}
                        <div className="flex justify-between bg-indigo-50 px-3 py-2.5 rounded text-[15px] font-bold text-indigo-900">
                          <span>Grand Total</span>
                          <span>₹{formatInr(grandTotal)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Words */}
                    <div className="mt-7 pt-4 border-t border-slate-200">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-500">
                        Amount in Words
                      </p>
                      <p className="text-[13.5px] font-medium text-slate-900 mt-1">
                        {numberToIndianWords(grandTotal)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Terms & Signatory */}
                <div className="px-7 py-6 border-t border-slate-300 flex items-end justify-between gap-8">
                  <div className="max-w-[380px]">
                    {data.memoNotes.trim() && (
                      <>
                        <p className="text-[11px] font-bold text-slate-600 uppercase tracking-[0.05em]">
                          Terms &amp; Notes
                        </p>
                        <p className="text-[12px] text-slate-600 mt-1 leading-relaxed">
                          {data.memoNotes}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[12.5px] font-bold text-slate-900">
                      For {data.businessName || 'Business'}
                    </p>
                    <div className="h-[52px]" />
                    <div className="border-t border-slate-400 w-[180px] pt-1.5 text-center">
                      <p className="text-[11.5px] text-slate-600">Authorized Signatory</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </A4PreviewFrame>
      </aside>
    </div>
  );
}
