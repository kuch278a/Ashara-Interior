import React, { useState, useRef, useEffect } from 'react';
import { submitConsultation } from '../services/firebaseService';
import { Loader2, CheckCircle2, AlertCircle, Phone, Mail, MessageSquare, MapPin } from 'lucide-react';
import FormField from '../components/FormField';

const CONTACT_INFO = [
  { icon: Phone, label: 'Telephone', value: '+251 959 444 546', href: 'tel:+251959444546' },
  { icon: Phone, label: 'Telephone', value: '+251 910 362 425', href: 'tel:+251910362425' },
  { icon: Mail, label: 'Email', value: 'asharainteriorplc@gmail.com', href: 'mailto:asharainteriorplc@gmail.com' },
  { icon: MessageSquare, label: 'WhatsApp', value: '+251 959 444 546', href: 'https://wa.me/251959444546' },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [honeypot, setHoneypot] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', telephone: '', enquiry: '' });
  
  // Refs for focus management
  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const telephoneRef = useRef(null);
  const enquiryRef = useRef(null);

  // Focus first error field when validation errors change
  useEffect(() => {
    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = ['fullName', 'email', 'telephone', 'enquiry'].find(field => validationErrors[field]);
      if (firstErrorField) {
        const refMap = {
          fullName: fullNameRef,
          email: emailRef,
          telephone: telephoneRef,
          enquiry: enquiryRef
        };
        refMap[firstErrorField]?.current?.focus();
      }
    }
  }, [validationErrors]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});
    setSubmitError(false);

    if (honeypot) {
      setSubmitted(true);
      return;
    }

    const lastSubmitTime = Number(sessionStorage.getItem('ashara_last_contact_time') || 0);
    if (Date.now() - lastSubmitTime < 20000) {
      setValidationErrors({ form: 'Please wait a moment before sending another enquiry.' });
      return;
    }

    const clean = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      telephone: form.telephone.trim(),
      enquiry: form.enquiry.trim()
    };

    const errors = {};
    if (!clean.fullName || clean.fullName.length > 200) {
      errors.fullName = 'Please enter your full name (maximum 200 characters).';
    }
    if (!clean.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) {
      errors.email = 'Please provide a valid email address.';
    }
    if (clean.telephone.length > 40) {
      errors.telephone = 'Telephone number must not exceed 40 characters.';
    }
    if (!clean.enquiry || clean.enquiry.length > 5000) {
      errors.enquiry = 'Enquiry must be between 1 and 5000 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitConsultation(clean);
      if (result && result.success === false) {
        setSubmitError(true);
        return;
      }
      sessionStorage.setItem('ashara_last_contact_time', String(Date.now()));
      setSubmitted(true);
    } catch {
      setSubmitError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#EBF2F2] dark:bg-ashara-dark min-h-screen animate-fade-in transition-colors duration-300">
      <section aria-labelledby="contact-page-heading" className="w-full py-16 sm:py-24 lg:py-32 px-5 sm:px-6 lg:px-12 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <h1 id="contact-page-heading" className="font-serif text-3xl sm:text-4xl lg:text-5xl text-ashara-teal dark:text-white font-normal">Contact Us</h1>
          <p className="font-serif text-xl sm:text-2xl text-ashara-teal/80 dark:text-white/80 leading-relaxed">
            If you would like to discuss your project, schedule an appointment or arrange to view more of our extensive portfolio please contact us on the details below.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-16" aria-hidden="true">
        <div className="h-[1px] bg-gray-300 dark:bg-white/15 w-full mb-12" />
      </div>

      <section className="max-w-6xl mx-auto px-5 sm:px-10 lg:px-16 pb-16 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 sm:gap-12 lg:gap-20 items-start pt-4">
          {/* Left Column */}
          <div className="md:col-span-5 space-y-8">
            <h2 className="font-serif text-3xl sm:text-4xl text-ashara-teal dark:text-white font-normal tracking-wide">Contact</h2>
            <div className="space-y-5 text-[13px] sm:text-sm text-ashara-teal dark:text-white font-light">
              {CONTACT_INFO.map(({ icon: Icon, label, value, href }) => (
                <div key={href} className="flex items-start gap-3.5">
                  <Icon className="w-4 h-4 mt-1 shrink-0 stroke-[1.5]" aria-hidden="true" />
                  <p className="leading-snug">{label} <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold rounded-sm">{value}</a></p>
                </div>
              ))}
              <div className="flex items-start gap-3.5 pt-2">
                <MapPin className="w-4 h-4 mt-1 shrink-0 stroke-[1.5]" aria-hidden="true" />
                <div className="leading-relaxed">
                  <p className="font-medium">Ashara Interiors</p>
                  <p>Megenagna, In front of Ethio Ceramics</p>
                  <p>Bete Sahlite-Mihret Building, 4th Floor</p>
                  <p>Addis Ababa, Ethiopia</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Form */}
          <div className="md:col-span-7 space-y-8">
            <h2 className="font-serif text-3xl sm:text-4xl text-ashara-teal dark:text-white font-normal tracking-wide">Enquiries</h2>

            {submitted ? (
              <div role="status" aria-live="polite" className="bg-white/50 dark:bg-white/5 p-8 border border-ashara-teal/30 dark:border-ashara-gold/20 text-center space-y-4 shadow-sm animate-fade-in">
                <div className="w-12 h-12 bg-ashara-teal dark:bg-ashara-gold text-white dark:text-ashara-dark rounded-full flex items-center justify-center mx-auto" aria-hidden="true">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-2xl text-ashara-teal dark:text-white">Enquiry Submitted Successfully</h3>
                <p className="text-sm text-ashara-teal dark:text-white max-w-sm mx-auto font-light leading-relaxed">
                  Thank you, <strong>{form.fullName || 'Valued Client'}</strong>. We will review your requirements and respond promptly.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setForm({ fullName: '', email: '', telephone: '', enquiry: '' }); }}
                  className="mt-4 px-6 py-2 bg-ashara-teal dark:bg-ashara-gold text-white dark:text-ashara-dark text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-ashara-teal/90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold rounded-sm"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : submitError ? (
              <div role="alert" aria-live="assertive" className="bg-white/50 dark:bg-white/5 p-8 border border-red-300 dark:border-red-400/30 text-center space-y-4 shadow-sm animate-fade-in">
                <div className="w-12 h-12 bg-red-500 text-white rounded-full flex items-center justify-center mx-auto" aria-hidden="true">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-2xl text-ashara-teal dark:text-white">Enquiry Submission Failed</h3>
                <p className="text-sm text-ashara-teal dark:text-white max-w-sm mx-auto font-light leading-relaxed">
                  Something went wrong and your enquiry was not sent. Please check your connection and try again.
                </p>
                <button
                  onClick={() => setSubmitError(false)}
                  className="mt-4 px-6 py-2 bg-ashara-teal dark:bg-ashara-gold text-white dark:text-ashara-dark text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-ashara-teal/90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold rounded-sm"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Screen reader announcement for form submission */}
                <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                  {isSubmitting && 'Submitting your enquiry...'}
                </div>
                
                {validationErrors.form && (
                  <div role="alert" aria-live="assertive" className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs rounded-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{validationErrors.form}</span>
                  </div>
                )}

                <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
                  <label htmlFor="companyUrl">Leave Blank</label>
                  <input id="companyUrl" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </div>

                <FormField
                  ref={fullNameRef}
                  id="fullName"
                  name="fullName"
                  label="Full Name"
                  hideLabel
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={200}
                  placeholder="Full Name"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  error={validationErrors.fullName}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    ref={emailRef}
                    id="email"
                    name="email"
                    label="Email Address"
                    hideLabel
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={320}
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    error={validationErrors.email}
                  />
                  <FormField
                    ref={telephoneRef}
                    id="telephone"
                    name="telephone"
                    label="Telephone"
                    hideLabel
                    type="tel"
                    autoComplete="tel"
                    maxLength={40}
                    placeholder="Telephone"
                    value={form.telephone}
                    onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                    error={validationErrors.telephone}
                  />
                </div>

                <FormField
                  ref={enquiryRef}
                  id="enquiry"
                  name="enquiry"
                  label="Enquiry"
                  hideLabel
                  as="textarea"
                  rows={6}
                  autoComplete="off"
                  required
                  maxLength={5000}
                  placeholder="Tell us about your enquiry - New construction / renovation / remodel."
                  value={form.enquiry}
                  onChange={(e) => setForm({ ...form, enquiry: e.target.value })}
                  error={validationErrors.enquiry}
                />

                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={isSubmitting} className="btn-ashara-primary">
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>SUBMITTING...</span>
                      </>
                    ) : (
                      <span>SUBMIT ENQUIRY</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
