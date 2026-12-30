import { useState } from 'react';
import {
  FaArrowRight,
  FaDownload,
  FaEnvelope,
  FaExternalLinkAlt,
  FaGithub,
  FaLinkedin,
  FaPlay,
  FaTimes,
} from 'react-icons/fa';
import {
  CERTIFICATES_LIST,
  CertificateItem,
  EDUCATION_LIST,
  EducationItem,
  PORTFOLIO_LEVELS,
  PORTFOLIO_PROFILE,
  PortfolioLevelId,
  PROJECTS_LIST,
  ProjectItem,
  SKILLS_LIST,
  SkillItem,
} from '../data/portfolioData';
import { downloadResumePdf } from '../utils/resumeGenerator';

interface LevelOverlayProps {
  level: PortfolioLevelId;
  selectedSkill: SkillItem | null;
  selectedProject: ProjectItem | null;
  selectedEducation: EducationItem | null;
  selectedCertificate: CertificateItem | null;
  onSelectSkill: (skill: SkillItem | null) => void;
  onSelectProject: (project: ProjectItem | null) => void;
  onSelectEducation: (edu: EducationItem | null) => void;
  onSelectCertificate: (cert: CertificateItem | null) => void;
  onNavigateLevel: (level: PortfolioLevelId) => void;
  onPlayGame: () => void;
  onSoundClick: () => void;
}

export function LevelOverlay({
  level,
  selectedSkill,
  selectedProject,
  selectedEducation,
  selectedCertificate,
  onSelectSkill,
  onSelectProject,
  onSelectEducation,
  onSelectCertificate,
  onNavigateLevel,
  onPlayGame,
  onSoundClick,
}: LevelOverlayProps) {
  const [resumeDownloaded, setResumeDownloaded] = useState(false);

  const meta = PORTFOLIO_LEVELS.find((l) => l.id === level)!;
  const currentIdx = PORTFOLIO_LEVELS.findIndex((l) => l.id === level);
  const nextLevel = PORTFOLIO_LEVELS[(currentIdx + 1) % PORTFOLIO_LEVELS.length];

  const handleDownloadResume = () => {
    onSoundClick();
    downloadResumePdf();
    setResumeDownloaded(true);
    window.setTimeout(() => setResumeDownloaded(false), 3000);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pt-16 sm:pt-[70px] pb-4 px-3 sm:px-6 overflow-y-auto md:overflow-hidden">
      {/* Top Level Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="temple-panel-subtle rounded-lg px-4 py-2.5 max-w-md">
          <div className="text-[11px] font-medium text-[#f0be59] tracking-wide">
            {meta.chamberSubtitle}
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#f3ede0] leading-tight">
            {meta.chamberTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={onPlayGame}
          className="pointer-events-auto temple-panel-subtle hover:border-[#f0be59]/60 rounded-lg px-4 py-2 text-xs font-semibold text-[#f8d88e] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FaPlay className="text-[10px]" /> Run Temple Game
        </button>
      </div>

      {/* Main Content Dock (leaves center 3D scene clearly visible on desktop) */}
      <div className="my-auto py-3 md:py-0 flex flex-col md:flex-row md:items-center md:justify-end gap-4">
        {/* LEVEL 1: ABOUT ME */}
        {level === 'about' && (
          <div className="pointer-events-auto temple-panel rounded-xl p-5 sm:p-6 w-full md:max-w-[460px] max-h-[68vh] overflow-y-auto temple-scroll">
            <p className="text-xs font-medium text-[#f0be59]">
              {PORTFOLIO_PROFILE.role} · {PORTFOLIO_PROFILE.education}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f3ede0] mt-1">
              {PORTFOLIO_PROFILE.name}
            </h3>
            <p className="text-sm text-[#e7dfd0] mt-2 font-medium">
              Career Goal: <span className="text-[#f8d88e]">{PORTFOLIO_PROFILE.careerGoal}</span>
            </p>
            <p className="text-sm text-[#d4cbb8] leading-relaxed mt-3.5">
              {PORTFOLIO_PROFILE.intro}
            </p>
            <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
              {PORTFOLIO_PROFILE.highlights.map((item) => (
                <p key={item} className="text-xs text-[#cfc6b4] leading-relaxed">
                  — {item}
                </p>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadResume}
                className="px-4 py-2 rounded-lg bg-[#d9a036] hover:bg-[#f0be59] text-[#101813] text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <FaDownload /> {resumeDownloaded ? 'Resume Downloaded' : 'Download Resume'}
              </button>
              <button
                type="button"
                onClick={() => onNavigateLevel('skills')}
                className="px-4 py-2 rounded-lg border border-[#e7dfd0]/25 hover:border-[#f0be59]/60 text-[#f3ede0] text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                Next Level <FaArrowRight className="text-[10px]" />
              </button>
            </div>
          </div>
        )}

        {/* LEVEL 2: MY SKILLS */}
        {level === 'skills' && (
          <div className="pointer-events-auto self-end md:self-auto w-full flex flex-col gap-3 items-stretch md:items-end">
            {selectedSkill && (
              <div className="temple-panel rounded-xl p-5 w-full md:max-w-[380px]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#f0be59] font-medium">
                      {selectedSkill.category}
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#f3ede0]">
                      {selectedSkill.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectSkill(null)}
                    aria-label="Close skill details"
                    className="p-1.5 text-[#b8af9c] hover:text-white cursor-pointer"
                  >
                    <FaTimes />
                  </button>
                </div>
                <p className="text-sm text-[#d6cec0] leading-relaxed mt-2">
                  {selectedSkill.shortDesc}
                </p>
              </div>
            )}
          </div>
        )}

        {/* LEVEL 3: MY PROJECTS */}
        {level === 'projects' && selectedProject && (
          <div className="pointer-events-auto temple-panel rounded-xl p-5 sm:p-6 w-full md:max-w-[460px] max-h-[68vh] overflow-y-auto temple-scroll">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[#f0be59]">{selectedProject.subtitle}</div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#f3ede0] mt-1 leading-snug">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                aria-label="Close project details"
                className="p-1.5 text-[#b8af9c] hover:text-white shrink-0 cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>
            <p className="text-sm text-[#d6cec0] leading-relaxed mt-3">
              {selectedProject.description}
            </p>
            <div className="mt-4 pt-3 border-t border-white/10">
              <div className="text-xs font-semibold text-[#f8d88e] mb-1.5">Technologies Used</div>
              <p className="text-xs text-[#e7dfd0]">{selectedProject.technologies.join(' · ')}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-white/10">
              <div className="text-xs font-semibold text-[#f8d88e] mb-1.5">My Contribution</div>
              <p className="text-xs text-[#d4cbb8] leading-relaxed">{selectedProject.contribution}</p>
            </div>
            {(selectedProject.githubUrl || selectedProject.liveDemoUrl) && (
              <div className="mt-4 flex flex-wrap gap-2.5">
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-lg border border-[#e7dfd0]/25 hover:border-[#f0be59] text-xs font-medium text-[#f3ede0] flex items-center gap-2"
                  >
                    <FaGithub /> GitHub
                  </a>
                )}
                {selectedProject.liveDemoUrl && (
                  <a
                    href={selectedProject.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-lg bg-[#d9a036] hover:bg-[#f0be59] text-xs font-semibold text-[#101813] flex items-center gap-2"
                  >
                    <FaExternalLinkAlt /> Live Demo
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {/* LEVEL 4: EDUCATION */}
        {level === 'education' && selectedEducation && (
          <div className="pointer-events-auto temple-panel rounded-xl p-5 sm:p-6 w-full md:max-w-[420px]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-[#52e0b0]">
                  Class of {selectedEducation.year}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#f3ede0]">
                  {selectedEducation.degree} — {selectedEducation.year}
                </h3>
                <p className="text-sm text-[#e7dfd0] mt-0.5">{selectedEducation.title}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectEducation(null)}
                aria-label="Close education details"
                className="p-1.5 text-[#b8af9c] hover:text-white cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>
            <p className="text-sm text-[#d6cec0] leading-relaxed mt-3">{selectedEducation.summary}</p>
            <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5">
              {selectedEducation.highlights.map((h) => (
                <p key={h} className="text-xs text-[#cfc6b4]">
                  — {h}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* LEVEL 5: CERTIFICATIONS */}
        {level === 'certificates' && selectedCertificate && (
          <div className="pointer-events-auto temple-panel rounded-xl p-5 sm:p-6 w-full md:max-w-[420px]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-[#f0be59]">
                  {selectedCertificate.issuer} · {selectedCertificate.focus}
                </div>
                <h3 className="font-display text-xl font-bold text-[#f3ede0] mt-1">
                  {selectedCertificate.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectCertificate(null)}
                aria-label="Close certificate details"
                className="p-1.5 text-[#b8af9c] hover:text-white cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>
            <p className="text-sm text-[#d6cec0] leading-relaxed mt-3">
              {selectedCertificate.description}
            </p>
            <div className="mt-3 pt-3 border-t border-white/10 text-xs text-[#e7dfd0]">
              Covered: {selectedCertificate.skillsCovered.join(' · ')}
            </div>
          </div>
        )}

        {/* LEVEL 6: CONTACT */}
        {level === 'contact' && (
          <div className="pointer-events-auto temple-panel rounded-xl p-5 sm:p-6 w-full md:max-w-[420px]">
            <p className="text-xs font-medium text-[#52e0b0]">Open to Software Developer Roles</p>
            <h3 className="font-display text-2xl font-bold text-[#f3ede0] mt-1">
              Let&apos;s Connect
            </h3>
            <p className="text-sm text-[#d6cec0] leading-relaxed mt-2.5">
              Reach out to discuss full-stack Python development opportunities, software engineering roles, or collaborations with {PORTFOLIO_PROFILE.name}.
            </p>
            <div className="mt-4 pt-3 border-t border-white/10 space-y-1.5 text-sm">
              <div className="text-[#cfc6b4]">
                Email: <a href={`mailto:${PORTFOLIO_PROFILE.email}`} className="text-[#f8d88e] hover:underline">{PORTFOLIO_PROFILE.email}</a>
              </div>
              <div className="text-[#cfc6b4]">
                Location: <span className="text-[#e7dfd0]">{PORTFOLIO_PROFILE.location}</span>
              </div>
            </div>
            <div className="mt-5 flex flex-col sm:flex-row flex-wrap gap-2.5">
              <a
                href={`mailto:${PORTFOLIO_PROFILE.email}?subject=Hello%20Pooja%20%E2%80%94%20Portfolio%20Inquiry`}
                onClick={onSoundClick}
                className="px-4 py-2.5 rounded-lg bg-[#d9a036] hover:bg-[#f0be59] text-[#101813] text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <FaEnvelope /> Send Email
              </a>
              <a
                href={PORTFOLIO_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                onClick={onSoundClick}
                className="px-4 py-2.5 rounded-lg border border-[#52e0b0]/40 hover:border-[#52e0b0] text-[#e7dfd0] text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <FaLinkedin className="text-[#52e0b0]" /> LinkedIn
              </a>
              <button
                type="button"
                onClick={handleDownloadResume}
                className="px-4 py-2.5 rounded-lg border border-[#e7dfd0]/25 hover:border-[#f0be59]/60 text-[#f3ede0] text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <FaDownload /> {resumeDownloaded ? 'Downloaded!' : 'Download Resume'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Interactive Dock — clean single horizontal bar matching the 3D scene */}
      <div className="pointer-events-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="temple-panel-subtle rounded-lg p-1.5 flex items-center gap-1.5 overflow-x-auto temple-scroll">
          {level === 'skills' &&
            SKILLS_LIST.map((skill) => (
              <button
                key={skill.id}
                type="button"
                onClick={() => {
                  onSoundClick();
                  onSelectSkill(skill);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedSkill?.id === skill.id
                    ? 'bg-[#d9a036] text-[#101813]'
                    : 'text-[#e7dfd0] hover:bg-white/10'
                }`}
              >
                {skill.name}
              </button>
            ))}

          {level === 'projects' &&
            PROJECTS_LIST.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  onSoundClick();
                  onSelectProject(proj);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedProject?.id === proj.id
                    ? 'bg-[#d9a036] text-[#101813]'
                    : 'text-[#e7dfd0] hover:bg-white/10'
                }`}
              >
                Project {idx + 1}: {idx === 0 ? 'Cervical Cancer Guidelines' : 'Cancer Detection System'}
              </button>
            ))}

          {level === 'education' &&
            EDUCATION_LIST.map((edu) => (
              <button
                key={edu.id}
                type="button"
                onClick={() => {
                  onSoundClick();
                  onSelectEducation(edu);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedEducation?.id === edu.id
                    ? 'bg-[#52e0b0] text-[#0d1511]'
                    : 'text-[#e7dfd0] hover:bg-white/10'
                }`}
              >
                {edu.degree} – {edu.year}
              </button>
            ))}

          {level === 'certificates' &&
            CERTIFICATES_LIST.map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => {
                  onSoundClick();
                  onSelectCertificate(cert);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCertificate?.id === cert.id
                    ? 'bg-[#d9a036] text-[#101813]'
                    : 'text-[#e7dfd0] hover:bg-white/10'
                }`}
              >
                {cert.title}
              </button>
            ))}

          {level === 'about' && (
            <span className="px-3 py-1.5 text-xs text-[#cfc6b4] whitespace-nowrap">
              Level 1 of 6 · Sanctuary of Identity
            </span>
          )}

          {level === 'contact' && (
            <span className="px-3 py-1.5 text-xs text-[#cfc6b4] whitespace-nowrap">
              Click the glowing portal or use the contact actions above.
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigateLevel(nextLevel.id)}
          className="temple-panel-subtle hover:border-[#f0be59]/60 rounded-lg px-4 py-2 text-xs font-medium text-[#f8d88e] flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Go to {nextLevel.navLabel} <FaArrowRight className="text-[10px]" />
        </button>
      </div>
    </div>
  );
}
