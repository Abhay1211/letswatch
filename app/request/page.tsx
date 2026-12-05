"use client";

import { useState, type FormEvent } from "react";
import {
  Info,
  AlertCircle,
  Copy,
  Check,
  Globe,
  Link2,
  FolderOpen,
  FileText,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type FormErrors = {
  name?: string;
  url?: string;
  category?: string;
};

type ValidatedPreview = {
  name: string;
  url: string;
  category: string;
  notes: string;
};

const CATEGORIES = [
  "Movies & Shows",
  "Anime",
  "Manga",
  "Live TV & Sports",
  "Paid",
  "Apps",
  "Other",
] as const;

function validateHttpUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return "Website URL is required.";
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return "Enter a valid URL starting with http:// or https://.";
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "Only http:// and https:// URLs are allowed.";
  }

  if (!parsed.hostname || !parsed.hostname.includes(".")) {
    return "Enter a valid domain name (for example, https://example.com).";
  }

  return null;
}

export default function RequestPage() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [preview, setPreview] = useState<ValidatedPreview | null>(null);
  const [copiedPreview, setCopiedPreview] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedUrl = url.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = "Website name must be at least 2 characters.";
    }

    const urlError = validateHttpUrl(trimmedUrl);
    if (urlError) {
      nextErrors.url = urlError;
    }

    if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      nextErrors.category = "Please select a valid category.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setPreview(null);
      return;
    }

    setPreview({
      name: trimmedName,
      url: trimmedUrl,
      category,
      notes: notes.trim(),
    });
    setCopiedPreview(false);
  };

  const handleCopyPreview = async () => {
    if (!preview) return;
    const summary = [
      `Website Name: ${preview.name}`,
      `Website URL: ${preview.url}`,
      `Category: ${preview.category}`,
      preview.notes ? `Notes: ${preview.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedPreview(true);
    } catch {
      setCopiedPreview(false);
    }
  };

  return (
    <>
      <Navbar searchEnabled={false} />

      <main className="page-main subpage-main">
        <section className="subpage-hero">
          <p className="subpage-eyebrow">DIRECTORY SUGGESTION</p>
          <h1>Request a Website</h1>
          <p className="subpage-subtitle">
            Suggest a streaming platform, anime site, manga library, or live TV
            service for future inclusion in LetsWatch.
          </p>
        </section>

        <section className="subpage-section request-stack">
          <div className="card request-notice" role="status">
            <Info size={18} aria-hidden="true" />
            <div>
              <strong>Automated submission is not yet connected.</strong>
              <p>
                This form validates your suggestion locally, but no backend
                submission endpoint is currently configured. Validated details
                are not saved or transmitted to a server.
              </p>
            </div>
          </div>

          <div className="guidelines-grid">
            <div className="card guideline-card guideline-do">
              <h3>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Recommended</span>
              </h3>
              <ul>
                <li>Active streaming, anime, manga, or live TV sites</li>
                <li>Valid HTTPS URLs with working playback</li>
                <li>Clear category and region context</li>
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
                {CATEGORIES.map((item) => (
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
              <label htmlFor="request-notes">
                <FileText size={15} className="field-icon" aria-hidden="true" />
                <span>Region or Notes (optional)</span>
              </label>
              <textarea
                id="request-notes"
                rows={3}
                className="card form-input"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Optional: supported regions, language, or notes."
              />
            </div>

            <div className="request-actions">
              <button type="submit" className="form-submit-btn">
                Validate Request
              </button>
            </div>
          </form>

          {preview && (
            <div
              className="card request-preview"
              role="region"
              aria-label="Validated request preview"
            >
              <div className="request-preview-header">
                <div>
                  <h2>Request Format Validated (Not Submitted)</h2>
                  <p>
                    No backend endpoint is connected, so this entry was not
                    sent. You can copy the formatted details below.
                  </p>
                </div>
                <button
                  type="button"
                  className="pill request-copy-btn"
                  onClick={handleCopyPreview}
                >
                  {copiedPreview ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedPreview ? "Copied" : "Copy details"}</span>
                </button>
              </div>

              <dl className="request-preview-list">
                <div>
                  <dt>Website Name</dt>
                  <dd>{preview.name}</dd>
                </div>
                <div>
                  <dt>Website URL</dt>
                  <dd>{preview.url}</dd>
                </div>
                <div>
                  <dt>Category</dt>
                  <dd>{preview.category}</dd>
                </div>
                {preview.notes && (
                  <div>
                    <dt>Notes</dt>
                    <dd>{preview.notes}</dd>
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
