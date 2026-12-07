import React, { useState } from 'react';
import { CheckCircle2, PhoneCall, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';

export const CallbackModal: React.FC = () => {
  const { callbackModalOpen, setCallbackModalOpen, data } = usePortal();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!callbackModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (!name.trim() || !/^[6-9]\d{9}$/.test(digits)) {
      setError('Please enter your name and a valid 10-digit mobile number.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: 'callback-request@casazamgarh.org.in',
          phone: digits,
          subject: `Admission Callback Request${course ? ` – ${course}` : ''}`,
          message: `Prospective student requested a counselling callback. Interested programme: ${
            course || 'Not specified'
          }.`,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Could not submit callback request.');
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const close = () => {
    setCallbackModalOpen(false);
    setSuccess(false);
    setError('');
    setName('');
    setPhone('');
    setCourse('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={close}
    >
      <div
        className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="font-display font-bold text-lg text-[#102A43]">
              Request an Admission Callback
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Our Azamgarh Admission Office will reach out during college hours.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {success ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="font-semibold text-[#102A43]">Callback Request Recorded</p>
            <p className="text-sm text-slate-600">
              Thank you, {name}. Your request has been logged for the CAS Admission Team.
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-2 px-5 py-2 rounded-lg bg-[#102A43] text-white text-sm font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                10-Digit Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 98XXXXXXXX"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Programme of Interest
              </label>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none bg-white"
              >
                <option value="">Select a programme (optional)</option>
                {data?.courses.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Submit Callback Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
