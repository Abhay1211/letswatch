"use client";

import { Code } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AboutPage() {
  return (
    <>
      <Navbar searchEnabled={false} />

      <main className="page-main subpage-main">
        <section className="subpage-hero">
          <p className="subpage-eyebrow">ABOUT</p>
          <h1>About LetsWatch</h1>
          <p className="subpage-subtitle">The Story Behind The List 💜</p>
        </section>

        <section className="subpage-section">
          <div className="card subpage-card mission-card">
            <h2>Our Mission</h2>
            <p>
              Welcome to <strong>LetsWatch</strong> — your guide to discovering
              streaming entertainment.
            </p>
            <p>
              We bring together streaming sites across movies, TV shows, anime,
              manga, and live TV into one clean and simple interface.
            </p>
            <p>
              Our goal is simple: make entertainment discovery fast, organized,
              and accessible without making you search through countless
              websites.
            </p>
          </div>
        </section>

        <section className="subpage-section">
          <h2 className="subpage-section-title">The Team</h2>

          <div className="about-team-grid">
            <div className="card about-team-card">
              <div className="about-team-info">
                <img
                  src="https://github.com/Abhay1211.png"
                  alt="Abhay Raghav"
                  className="about-team-avatar"
                />

                <div>
                  <h3>Abhay Raghav</h3>
                  <p className="about-team-role">FOUNDER & MAINTAINER</p>
                  <p className="about-team-description">
                    Building LetsWatch to simplify entertainment discovery.
                  </p>
                </div>
              </div>

              <a
                href="https://github.com/Abhay1211"
                target="_blank"
                rel="noreferrer noopener"
                className="about-github-link"
                aria-label="Abhay Raghav GitHub"
              >
                <Code size={20} />
              </a>
            </div>

            <div className="card about-team-card">
              <div className="about-team-info">
                <img
                  src="https://github.com/Rizwan-Raza.png"
                  alt="Rizwan Raza"
                  className="about-team-avatar"
                />

                <div>
                  <h3>Rizwan Raza</h3>
                  <p className="about-team-role">GUIDE / CONTRIBUTOR</p>
                  <p className="about-team-description">
                    Helping improve LetsWatch and guiding development decisions.
                  </p>
                </div>
              </div>

              <a
                href="https://github.com/Rizwan-Raza"
                target="_blank"
                rel="noreferrer noopener"
                className="about-github-link"
                aria-label="Rizwan Raza GitHub"
              >
                <Code size={20} />
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
