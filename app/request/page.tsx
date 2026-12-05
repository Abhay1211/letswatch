"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Copy,
  Check,
  Globe,
  Link2,
  FolderOpen,
  FileText,
  CheckCircle2,
  XCircle,
  MapPin,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { REGIONS, useRegion } from "@/components/RegionProvider";
import {
  isValidRequestCategory,
  normalizeSubmittedUrl,
  REQUEST_CATEGORIES,
  REQUEST_LIMITS,
  sanitizeRequestName,
  sanitizeRequestNotes,
  type RequestFieldErrors,
} from "@/lib/request-validation";

type SubmittedRequest = {
  id?: string;
  name: string;
  url: string;
  category: string;
  region: string;
  notes: string;
};

export default function RequestPage() {
  const { region: activeRegion, isHydrated } = useRegion();

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<string>(REQUEST_CATEGORIES[0]);
  const [regionOverride, setRegionOverride] = useState<string | null>(null);
  const selectedRegion =
    regionOverride ?? (isHydrated ? activeRegion.id : "us");
  const [notes, setNotes] = useState("");
  const [websiteConfirm, setWebsiteConfirm] = useState("");

  const [errors, setErrors] = useState<RequestFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedRequest | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors: RequestFieldErrors = {};
    const trimmedName = sanitizeRequestName(name);
    const trimmedNotes = sanitizeRequestNotes(notes);

    if (
      trimmedName.length < REQUEST_LIMITS.NAME_MIN ||
      trimmedName.length > REQUEST_LIMITS.NAME_MAX
    ) {
      nextErrors.name = `Website name must be between ${REQUEST_LIMITS.NAME_MIN} and ${REQUEST_LIMITS.NAME_MAX} characters.`;
    }

    const urlResult = normalizeSubmittedUrl(url);
    if (!urlResult.ok) {
      nextErrors.url = urlResult.error;
    }

    if (!isValidRequestCategory(category)) {
      nextErrors.category = "Please select a valid category.";
    }

    if (!REGIONS.some((item) => item.id === selectedRegion)) {
      nextErrors.region = "Please select a valid region.";
    }

    if (trimmedNotes.length > REQUEST_LIMITS.NOTES_MAX) {
      nextErrors.notes = `Notes must be ${REQUEST_LIMITS.NOTES_MAX} characters or fewer.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !urlResult.ok) {
      setSubmitted(null);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          url: urlResult.url,
          category,
          region: selectedRegion,
          notes: trimmedNotes,
          websiteConfirm,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: RequestFieldErrors;
        request?: {
          id?: string;
          name?: string;
          url?: string;
          category?: string;
          region?: string;
        };
      } | null;

      if (!response.ok) {
        if (payload?.fieldErrors) {
          setErrors(payload.fieldErrors);
        }
        setSubmitError(
          payload?.error ||
            "Unable to submit your request right now. Please try again."
        );
        setSubmitted(null);
        return;
      }

      setSubmitted({
        id: payload?.request?.id,
        name: payload?.request?.name ?? trimmedName,
        url: payload?.request?.url ?? urlResult.url,
        category: payload?.request?.category ?? category,
        region: payload?.request?.region ?? selectedRegion,
        notes: trimmedNotes,
      });
      setCopiedSummary(false);
      setName("");
      setUrl("");
      setNotes("");
      setWebsiteConfirm("");
      setErrors({});
    } catch {
      setSubmitError(
        "Network error while submitting your request. Please try again."
      );
      setSubmitted(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!submitted) return;
    const regionLabel =
      REGIONS.find((item) => item.id === submitted.region)?.name ??
      submitted.region.toUpperCase();

    const summary = [
      `Website Name: ${submitted.name}`,
      `Website URL: ${submitted.url}`,
      `Category: ${submitted.category}`,
      `Region: ${regionLabel}`,
      submitted.notes ? `Notes: ${submitted.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
    } catch {
      setCopiedSummary(false);
    }
  };

  const submittedRegionName = submitted
    ? (REGIONS.find((item) => item.id === submitted.region)?.name ??
      submitted.region.toUpperCase())
    : "";

  return (
    <>
      <Navbar searchEnabled={false} />

      <main className="page-main subpage-main">
        <section className="subpage-hero">
          <p className="subpage-eyebrow">DIRECTORY SUGGESTION</p>
          <h1>Request a Website</h1>
          <p className="subpage-subtitle">
            Suggest a streaming platform, anime site, manga library, or live TV
            service for review and inclusion in LetsWatch.
          </p>
        </section>

        <section className="subpage-section request-stack">
          <div className="guidelines-grid">
            <div className="card guideline-card guideline-do">
              <h3>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Recommended</span>
              </h3>
              <ul>
                <li>Active streaming, anime, manga, or live TV sites</li>
                <li>Valid HTTPS URLs with working playback</li>
                <li>Clear category and region selection</li>
              </ul>
            </div>

            <div className="card guideline-card guideline-dont">
              <h3>
                <XCircle size={16} aria-hidden="true" />
                <span>Not Accepted</span>
              </h3>
              <ul>
                <li>Broken domains or redirect loops</li>
                <li>Malicious or non-HTTP(S) links</li>
                <li>Duplicate mirrors of already-listed domains</li>
              </ul>
            </div>
          </div>

          <form
            className="card request-form"
            onSubmit={handleSubmit}
            noValidate
            aria-label="Website request form"
          >
            {submitError && (
              <div
                className="form-error-box"
                role="alert"
                style={{ marginBottom: "16px", padding: "12px 14px" }}
              >
                <AlertCircle size={16} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "-9999px",
                width: "1px",
                height: "1px",
                overflow: "hidden",
              }}
            >
              <label htmlFor="request-website-confirm">
                Leave this field empty
              </label>
              <input
                id="request-website-confirm"
                name="websiteConfirm"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteConfirm}
                onChange={(event) => setWebsiteConfirm(event.target.value)}
              />
            </div>

            <div className="request-field">
              <label htmlFor="request-name">
                <Globe size={15} className="field-icon" aria-hidden="true" />
                <span>Website Name *</span>
              </label>
              <input
                id="request-name"
                type="text"
                className="card form-input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. ExampleStream"
                maxLength={REQUEST_LIMITS.NAME_MAX}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "request-name-error" : undefined}
                required
              />
              {errors.name && (
                <p id="request-name-error" className="form-error-box" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div className="request-field">
              <label htmlFor="request-url">
                <Link2 size={15} className="field-icon" aria-hidden="true" />
                <span>Website URL (HTTP / HTTPS) *</span>
              </label>
              <input
                id="request-url"
                type="url"
                className="card form-input"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://example.com"
                maxLength={REQUEST_LIMITS.URL_MAX}
                aria-invalid={Boolean(errors.url)}
                aria-describedby={errors.url ? "request-url-error" : undefined}
                required
              />
              {errors.url && (
                <p id="request-url-error" className="form-error-box" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.url}</span>
                </p>
              )}
            </div>

            <div className="request-field">
              <label htmlFor="request-category">
                <FolderOpen size={15} className="field-icon" aria-hidden="true" />
                <span>Category</span>
              </label>
              <select
                id="request-category"
                className="card form-input"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={
                  errors.category ? "request-category-error" : undefined
                }
              >
                {REQUEST_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p
                  id="request-category-error"
                  className="form-error-box"
                  role="alert"
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.category}</span>
                </p>
              )}
            </div>

            <div className="request-field">
              <label htmlFor="request-region">
                <MapPin size={15} className="field-icon" aria-hidden="true" />
                <span>Region</span>
              </label>
              <select
                id="request-region"
                className="card form-input"
                value={selectedRegion}
                onChange={(event) => {
                  setRegionOverride(event.target.value);
                }}
                aria-invalid={Boolean(errors.region)}
                aria-describedby={
                  errors.region ? "request-region-error" : undefined
                }
              >
                {REGIONS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.flag} {item.name}
                  </option>
                ))}
              </select>
              {errors.region && (
                <p
                  id="request-region-error"
                  className="form-error-box"
                  role="alert"
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.region}</span>
                </p>
              )}
            </div>

            <div className="request-field">
              <label htmlFor="request-notes">
                <FileText size={15} className="field-icon" aria-hidden="true" />
                <span>Notes (optional)</span>
              </label>
              <textarea
                id="request-notes"
                rows={3}
                className="card form-input"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                maxLength={REQUEST_LIMITS.NOTES_MAX}
                placeholder="Optional: language support, content focus, or additional context."
                aria-invalid={Boolean(errors.notes)}
                aria-describedby={
                  errors.notes ? "request-notes-error" : undefined
                }
              />
              {errors.notes && (
                <p
                  id="request-notes-error"
                  className="form-error-box"
                  role="alert"
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.notes}</span>
                </p>
              )}
            </div>

            <div className="request-actions">
              <button
                type="submit"
                className="form-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </form>

          {submitted && (
            <div
              className="card request-preview"
              role="region"
              aria-label="Submitted request confirmation"
            >
              <div className="request-preview-header">
                <div>
                  <h2>Request Submitted for Review</h2>
                  <p>
                    Thank you! Your suggestion has been queued with status{" "}
                    <strong>pending</strong> for moderator review.
                  </p>
                </div>
                <button
                  type="button"
                  className="pill request-copy-btn"
                  onClick={handleCopySummary}
                >
                  {copiedSummary ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedSummary ? "Copied" : "Copy details"}</span>
                </button>
              </div>

              <dl className="request-preview-list">
                <div>
                  <dt>Website Name</dt>
                  <dd>{submitted.name}</dd>
                </div>
                <div>
                  <dt>Website URL</dt>
                  <dd>{submitted.url}</dd>
                </div>
                <div>
                  <dt>Category</dt>
                  <dd>{submitted.category}</dd>
                </div>
                <div>
                  <dt>Region</dt>
                  <dd>{submittedRegionName}</dd>
                </div>
                {submitted.notes && (
                  <div>
                    <dt>Notes</dt>
                    <dd>{submitted.notes}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
