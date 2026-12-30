import { FaDownload, FaEnvelope, FaLinkedin } from 'react-icons/fa';
import {
  CERTIFICATES_LIST,
  EDUCATION_LIST,
  PORTFOLIO_PROFILE,
  PROJECTS_LIST,
  SKILLS_LIST,
} from '../data/portfolioData';
import { downloadResumePdf } from '../utils/resumeGenerator';

export function WebglFallback() {
  return (
    <div className="min-h-screen w-full overflow-y-auto bg-gradient-to-b from-[#16241c] via-[#0d1511] to-[#1a1813] text-[#f3ede0] px-5 py-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="temple-panel rounded-xl p-6 sm:p-8 text-center">
          <p className="text-xs font-medium text-[#f0be59]">
            {PORTFOLIO_PROFILE.role} · {PORTFOLIO_PROFILE.education}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#f8d88e] mt-2">
            Pooja&apos;s Adventure
          </h1>
          <p className="text-sm text-[#d6cec0] mt-2">
            3D WebGL rendering is unavailable on this device. You can explore Pooja Nalakuravi&apos;s complete developer portfolio below.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href={`mailto:${PORTFOLIO_PROFILE.email}`}
              className="px-4 py-2 rounded-lg bg-[#d9a036] text-[#101813] text-xs font-semibold flex items-center gap-2"
            >
              <FaEnvelope /> Send Email
            </a>
            <a
              href={PORTFOLIO_PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-lg border border-[#e7dfd0]/30 text-[#f3ede0] text-xs font-semibold flex items-center gap-2"
            >
              <FaLinkedin /> LinkedIn
            </a>
            <button
              type="button"
              onClick={downloadResumePdf}
              className="px-4 py-2 rounded-lg border border-[#e7dfd0]/30 text-[#f3ede0] text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <FaDownload /> Download Resume
            </button>
          </div>
        </header>

        <section className="temple-panel rounded-xl p-6">
          <h2 className="font-display text-xl font-bold text-[#f8d88e]">About Me</h2>
          <p className="text-sm text-[#d6cec0] leading-relaxed mt-2">{PORTFOLIO_PROFILE.intro}</p>
        </section>

        <section className="temple-panel rounded-xl p-6">
          <h2 className="font-display text-xl font-bold text-[#f8d88e]">Skills</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
            {SKILLS_LIST.map((s) => (
              <div key={s.id} className="border border-white/10 rounded-lg p-3">
                <div className="font-semibold text-sm text-[#f3ede0]">{s.name}</div>
                <div className="text-xs text-[#c9bfa9] mt-1">{s.shortDesc}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="temple-panel rounded-xl p-6">
          <h2 className="font-display text-xl font-bold text-[#f8d88e]">Projects</h2>
          <div className="space-y-4 mt-4">
            {PROJECTS_LIST.map((p) => (
              <div key={p.id} className="border border-white/10 rounded-lg p-4">
                <h3 className="font-semibold text-base text-[#f3ede0]">{p.title}</h3>
                <p className="text-xs text-[#f0be59] mt-1">{p.technologies.join(' · ')}</p>
                <p className="text-sm text-[#d6cec0] mt-2">{p.description}</p>
                <p className="text-xs text-[#c9bfa9] mt-2">Contribution: {p.contribution}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="temple-panel rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#f8d88e]">Education</h2>
            <div className="space-y-3 mt-3">
              {EDUCATION_LIST.map((e) => (
                <div key={e.id}>
                  <div className="font-semibold text-sm text-[#f3ede0]">
                    {e.degree} – {e.year}
                  </div>
                  <div className="text-xs text-[#c9bfa9]">{e.summary}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#f8d88e]">Certifications</h2>
            <div className="space-y-3 mt-3">
              {CERTIFICATES_LIST.map((c) => (
                <div key={c.id}>
                  <div className="font-semibold text-sm text-[#f3ede0]">{c.title}</div>
                  <div className="text-xs text-[#c9bfa9]">{c.description}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
