"use client";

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
import Footer from "@/components/Footer";

export default function DMCAPage() {
  return (
    <>
      <Navbar searchEnabled={false} />

      <main className="page-main subpage-main">
        <section className="subpage-hero">
          <p className="subpage-eyebrow">LEGAL</p>
          <h1>DMCA Policy</h1>
          <p className="subpage-subtitle">Copyright Takedown Requests 🛡️</p>
        </section>

        <section className="subpage-section">
          <div className="card subpage-card dmca-overview-card">
            <h2>DMCA Overview</h2>
            <p>
              We take intellectual property rights seriously and comply with the
              Digital Millennium Copyright Act (DMCA).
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

        <section className="subpage-section">
          <h2 className="subpage-section-title">How We Handle DMCA Requests</h2>

          <div className="dmca-steps">
            <div className="card dmca-step">
              <span>1</span>
              <CheckCircle size={18} />
              <h3>Review</h3>
              <p>
                We review all DMCA requests submitted through the appropriate
                channel.
              </p>
            </div>

            <div className="card dmca-step">
              <span>2</span>
              <ShieldCheck size={18} />
              <h3>Verify</h3>
              <p>We verify that all required information is included.</p>
            </div>

            <div className="card dmca-step">
              <span>3</span>
              <AlertCircle size={18} />
              <h3>Action</h3>
              <p>
                We review the claim and take appropriate action when necessary.
              </p>
            </div>

            <div className="card dmca-step">
              <span>4</span>
              <Mail size={18} />
              <h3>Notify</h3>
              <p>We notify you of the action taken on your request.</p>
            </div>
          </div>
        </section>

        <section className="subpage-section">
          <h2 className="subpage-section-title">DMCA Copyright Requirements</h2>

          <div className="card dmca-requirements">
            <div className="dmca-requirement">
              <FileText size={15} />
              <div>
                <h3>Description of Copyrighted Work</h3>
                <p>
                  A description of the copyrighted work that you claim is being
                  infringed.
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
                  A statement that you have a good faith belief that the use of
                  the copyrighted material is not authorized by the copyright
                  owner, its agent, or the law.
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
                  A statement confirming that you understand legal accountability
                  for submitting an inaccurate or fraudulent claim.
                </p>
              </div>
            </div>

            <div className="dmca-requirement">
              <PenLine size={15} />
              <div>
                <h3>Signature</h3>
                <p>
                  An electronic or physical signature of the copyright owner or
                  an authorized agent.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="subpage-section">
          <div className="card dmca-submit">
            <h2>Submit DMCA Request</h2>
            <p>Please send your complete DMCA takedown notice to:</p>

            <a
              href="mailto:rawatakash82181@gmail.com"
              className="pill dmca-email-link"
              data-active="true"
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

      <Footer />
    </>
  );
}
