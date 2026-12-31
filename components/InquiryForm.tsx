"use client";

import { useState, type FormEvent } from "react";

export interface InquiryFormProps {
  /** Compact variant embeds inside homepage; full variant includes preferred viewing date. */
  variant?: "compact" | "full";
}

interface FormValues {
  name: string;
  email: string;
  interest: string;
  preferredDate: string;
  requestDossier: boolean;
  message: string;
}

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  interest: "Private Estate Walkthrough",
  preferredDate: "",
  requestDossier: true,
  message: "",
};

/**
 * Architectural consultation & private viewing inquiry form shared across
 * the homepage consultation section and the dedicated `/contact` page.
 */
export function InquiryForm({ variant = "compact" }: InquiryFormProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = values.name.trim();
    const trimmedEmail = values.email.trim();
    if (!trimmedName || !trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("Please enter your full name and a valid email address.");
      return;
    }

    setErrorMessage(null);
    setSubmittedName(trimmedName);
    setValues(INITIAL_VALUES);
  };

  if (submittedName) {
    return (
      <div className="relative overflow-hidden rounded-lg border border-[#C8A97E]/35 bg-[#12110F]/95 p-8 text-[#F4EFE6] backdrop-blur-xl sm:p-10">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t border-l border-[#C8A97E]"
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
          Private Office Confirmation
        </span>
        <h3 className="mt-4 font-serif text-3xl font-light tracking-wide text-[#F4EFE6]">
          Thank you, <span className="italic">{submittedName}</span>.
        </h3>
        <p className="mt-3 max-w-md font-sans text-sm leading-relaxed text-[#C4BCB0]">
          Your private inquiry has been registered with our estate concierge. We respond
          personally within one business day to coordinate viewing availability and dossier access.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedName(null)}
          className="mt-7 inline-flex cursor-pointer items-center rounded-full border border-[#F4EFE6]/20 px-6 py-2.5 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F4EFE6] transition-colors duration-300 hover:border-[#C8A97E] hover:text-[#C8A97E]"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative overflow-hidden rounded-lg border border-[#F4EFE6]/12 bg-[#12110F]/85 p-6 backdrop-blur-xl sm:p-9"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C8A97E]/45 to-transparent"
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`inquiry-name-${variant}`}
            className="block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8A8277]"
          >
            Full Name
          </label>
          <input
            id={`inquiry-name-${variant}`}
            name="name"
            type="text"
            required
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            placeholder="Julian Mercer"
            className="mt-2 w-full border-b border-[#F4EFE6]/18 bg-transparent px-0 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#8A8277]/60 transition-colors focus:border-[#C8A97E] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`inquiry-email-${variant}`}
            className="block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8A8277]"
          >
            Email Address
          </label>
          <input
            id={`inquiry-email-${variant}`}
            name="email"
            type="email"
            required
            value={values.email}
            onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
            placeholder="julian@mercer-arch.com"
            className="mt-2 w-full border-b border-[#F4EFE6]/18 bg-transparent px-0 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#8A8277]/60 transition-colors focus:border-[#C8A97E] focus:outline-none"
          />
        </div>
      </div>

      <div
        className={`mt-6 grid grid-cols-1 gap-6 ${
          variant === "full" ? "sm:grid-cols-2" : ""
        }`}
      >
        <div>
          <label
            htmlFor={`inquiry-interest-${variant}`}
            className="block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8A8277]"
          >
            Inquiry Focus
          </label>
          <select
            id={`inquiry-interest-${variant}`}
            name="interest"
            value={values.interest}
            onChange={(e) => setValues((v) => ({ ...v, interest: e.target.value }))}
            className="mt-2 w-full border-b border-[#F4EFE6]/18 bg-[#12110F] px-0 py-2.5 text-sm text-[#F4EFE6] transition-colors focus:border-[#C8A97E] focus:outline-none"
          >
            <option value="Private Estate Walkthrough">Private Estate Walkthrough</option>
            <option value="Acquisition Dossier & Valuation">
              Acquisition Dossier &amp; Valuation
            </option>
            <option value="Architectural Plans & Material Schedule">
              Architectural Plans &amp; Material Schedule
            </option>
            <option value="Press & Editorial Feature">Press &amp; Editorial Feature</option>
          </select>
        </div>

        {variant === "full" && (
          <div>
            <label
              htmlFor={`inquiry-date-${variant}`}
              className="block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8A8277]"
            >
              Preferred Date
            </label>
            <input
              id={`inquiry-date-${variant}`}
              name="preferredDate"
              type="date"
              value={values.preferredDate}
              onChange={(e) =>
                setValues((v) => ({ ...v, preferredDate: e.target.value }))
              }
              className="mt-2 w-full border-b border-[#F4EFE6]/18 bg-transparent px-0 py-2.5 text-sm text-[#F4EFE6] transition-colors focus:border-[#C8A97E] focus:outline-none"
            />
          </div>
        )}
      </div>

      <div className="mt-6">
        <label
          htmlFor={`inquiry-message-${variant}`}
          className="block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8A8277]"
        >
          Message &amp; Viewing Preferences
        </label>
        <textarea
          id={`inquiry-message-${variant}`}
          name="message"
          rows={variant === "full" ? 4 : 3}
          value={values.message}
          onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
          placeholder="Indicate preferred sunset or morning window, representation details, or specific wings of interest..."
          className="mt-2 w-full resize-none border-b border-[#F4EFE6]/18 bg-transparent px-0 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#8A8277]/60 transition-colors focus:border-[#C8A97E] focus:outline-none"
        />
      </div>

      <label className="mt-5 flex cursor-pointer items-center gap-3 text-xs text-[#C4BCB0]">
        <input
          type="checkbox"
          checked={values.requestDossier}
          onChange={(e) =>
            setValues((v) => ({ ...v, requestDossier: e.target.checked }))
          }
          className="h-3.5 w-3.5 accent-[#C8A97E]"
        />
        <span>Include the private architectural monograph &amp; floorplan PDF</span>
      </label>

      {errorMessage && (
        <p role="alert" className="mt-4 text-xs text-[#E5987E]">
          {errorMessage}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#F4EFE6]/10 pt-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8277]">
          Discreet Representation
        </span>

        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-3 rounded-full bg-[#C8A97E] px-7 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#0C0B0A] transition-all duration-300 hover:bg-[#D9BE97] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A97E]"
        >
          <span>Request Private Viewing</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}

export default InquiryForm;
