"use client";

import { useState } from "react";
import {
  AlertCircle,
  FileText,
  MapPin,
  Mail,
  CheckCircle,
  ShieldCheck,
  PenLine,
} from "lucide-react";
import Navbar from "@/components/Navbar";

export default function DMCAPage() {
  const [search, setSearch] = useState("");

  return (
    <main className="dmca-page">
      {/* NAVBAR */}
      <Navbar
        search={search}
        setSearch={setSearch}
        data={[]}
        favorites={[]}
        searchEnabled={false}
      />

      {/* HERO */}
      <section className="dmca-hero">
        <p className="dmca-eyebrow">LEGAL</p>

        <h1>DMCA Policy</h1>

        <p>
          Copyright Takedown Requests 🛡️
        </p>
      </section>

      {/* OVERVIEW */}
      <section className="dmca-section">
        <div className="dmca-card dmca-overview-card">
          <h2>DMCA Overview</h2>

          <p>
            We take intellectual property rights seriously and comply with
            the Digital Millennium Copyright Act (DMCA).
          </p>

          <p>
            If you believe content linked from our site infringes your
            copyright, please follow the procedure outlined below.
          </p>

          <p>
            <strong>Please Note:</strong> LetsWatch is a directory service
            that provides links to third-party sites. We do not host, store,
            or control any content. All content is hosted by independent
            third-party websites.
          </p>
        </div>
      </section>

      {/* HOW WE HANDLE DMCA REQUESTS */}
      <section className="dmca-section">
        <h2 className="dmca-section-title">
          How We Handle DMCA Requests
        </h2>

        <div className="dmca-steps">
          <div className="dmca-card dmca-step">
            <span>1</span>

            <CheckCircle size={18} />

            <h3>Review</h3>

            <p>
              We review all DMCA requests submitted through the appropriate
              channel.
            </p>
          </div>

          <div className="dmca-card dmca-step">
            <span>2</span>

            <ShieldCheck size={18} />

            <h3>Verify</h3>

            <p>
              We verify that all required information is included.
            </p>
          </div>

          <div className="dmca-card dmca-step">
            <span>3</span>

            <AlertCircle size={18} />

            <h3>Action</h3>

            <p>
              We review the claim and take appropriate action when necessary.
            </p>
          </div>

          <div className="dmca-card dmca-step">
            <span>4</span>

            <Mail size={18} />

            <h3>Notify</h3>

            <p>
              We notify you of the action taken on your request.
            </p>
          </div>
        </div>
      </section>

      {/* REQUIREMENTS */}
      <section className="dmca-section">
        <h2 className="dmca-section-title">
          DMCA Copyright Requirements
        </h2>

        <div className="dmca-card dmca-requirements">
          <div className="dmca-requirement">
            <FileText size={15} />

            <div>
              <h3>Description of Copyrighted Work</h3>

              <p>
                A description of the copyrighted work that you claim is
                being infringed.
              </p>
            </div>
          </div>

          <div className="dmca-requirement">
            <MapPin size={15} />

            <div>
              <h3>Location of Infringing Material</h3>

              <p>
                The URL(s) or location of the material you claim is
                infringing, with enough detail to locate it.
              </p>
            </div>
          </div>

          <div className="dmca-requirement">
            <Mail size={15} />

            <div>
              <h3>Your Contact Information</h3>

              <p>
                Your name, email address, and other contact information
                necessary to respond to your request.
              </p>
            </div>
          </div>

          <div className="dmca-requirement">
            <CheckCircle size={15} />

            <div>
              <h3>Good Faith Statement</h3>

              <p>
                A statement that you have a good faith belief that the use
                of the copyrighted material is not authorized by the
                copyright owner, its agent, or the law.
              </p>
            </div>
          </div>

          <div className="dmca-requirement">
            <ShieldCheck size={15} />

            <div>
              <h3>Accuracy Statement</h3>

              <p>
                A statement that the information in your notice is accurate
                and, under penalty of perjury, that you are the owner or
                authorized to act on behalf of the copyright owner.
              </p>
            </div>
          </div>

          <div className="dmca-requirement">
            <AlertCircle size={15} />

            <div>
              <h3>Legal Accountability Statement</h3>

              <p>
                A statement confirming that you understand legal
                accountability for submitting an inaccurate or fraudulent
                claim.
              </p>
            </div>
          </div>

          <div className="dmca-requirement">
            <PenLine size={15} />

            <div>
              <h3>Signature</h3>

              <p>
                An electronic or physical signature of the copyright owner
                or an authorized agent.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SUBMIT */}
      <section className="dmca-section">
        <div className="dmca-submit">
          <h2>Submit DMCA Request</h2>

          <p>
            Please send your complete DMCA takedown notice to:
          </p>

          <a
            href="mailto:rawatakash82181@gmail.com"
            className="dmca-email-placeholder dmca-email-link"
          >
            rawatakash82181@gmail.com
          </a>

          <small>
            We will promptly investigate and take appropriate action in
            accordance with the DMCA.
          </small>
        </div>
      </section>
    </main>
  );
}