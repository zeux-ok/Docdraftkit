import { Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type {
  FresherResumeState,
  ResumeEducationRow,
  ResumeLayout,
  ResumeProjectItem,
} from '../types/documents';
import { DEFAULT_RESUME_STATE, EMPTY_RESUME_STATE } from '../data/templates';
import { A4PreviewFrame } from './A4PreviewFrame';
import { TextAreaInput, TextInput } from './FormControls';

interface FresherResumeBuilderProps {
  data: FresherResumeState;
  onChange: (next: FresherResumeState) => void;
  onDownloadPdf: () => void;
  mobileView: 'edit' | 'preview';
}

export function FresherResumeBuilder({
  data,
  onChange,
  onDownloadPdf,
  mobileView,
}: FresherResumeBuilderProps) {
  const update = <K extends keyof FresherResumeState>(key: K, value: FresherResumeState[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updateEdu = (id: string, patch: Partial<ResumeEducationRow>) => {
    update(
      'education',
      data.education.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const addEduRow = () => {
    update('education', [
      ...data.education,
      {
        id: `edu-${Date.now()}`,
        qualification: '',
        institution: '',
        boardUniversity: '',
        year: '',
        score: '',
      },
    ]);
  };

  const removeEduRow = (id: string) => {
    if (data.education.length <= 1) return;
    update(
      'education',
      data.education.filter((row) => row.id !== id)
    );
  };

  const updateProject = (id: string, patch: Partial<ResumeProjectItem>) => {
    update(
      'projects',
      data.projects.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const addProject = () => {
    update('projects', [
      ...data.projects,
      {
        id: `proj-${Date.now()}`,
        title: '',
        roleTech: '',
        duration: '',
        description: '',
      },
    ]);
  };

  const removeProject = (id: string) => {
    if (data.projects.length <= 1) return;
    update(
      'projects',
      data.projects.filter((p) => p.id !== id)
    );
  };

  const isModern = data.layout === 'modern-accent';
  const contactItems = [
    data.phone,
    data.email,
    data.cityState,
    data.linkedin,
    data.githubPortfolio,
  ].filter((v) => v && v.trim());

  const validEdu = data.education.filter(
    (row) => row.qualification.trim() || row.institution.trim() || row.score.trim()
  );
  const validProjects = data.projects.filter((p) => p.title.trim() || p.description.trim());

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Editor Column */}
      <section
        aria-label="Fresher Resume Editor"
        className={`lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6 ${
          mobileView === 'preview' ? 'hidden lg:block' : 'block'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Resume Details</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Exports selectable-text PDF for ATS scanners.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_RESUME_STATE)}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Sample
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...EMPTY_RESUME_STATE, layout: data.layout })}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        {/* Layout Selector */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-800">Recruiter-Approved Layout</p>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'classic-ats', label: 'Clean Classic ATS' },
                { id: 'modern-accent', label: 'Modern Accent Header' },
              ] as Array<{ id: ResumeLayout; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => update('layout', opt.id)}
                className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  data.layout === opt.id
                    ? 'bg-white text-indigo-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Contact Information</h3>
          <TextInput
            id="res-name"
            label="Full Name"
            value={data.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            placeholder="e.g., Siddharth Verma"
          />
          <TextInput
            id="res-role"
            label="Target Role / Headline"
            value={data.targetRole}
            onChange={(e) => update('targetRole', e.target.value)}
            placeholder="e.g., Graduate Software Engineer"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextInput
              id="res-phone"
              label="Phone Number"
              value={data.phone}
              onChange={(e) => update('phone', e.target.value)}
              placeholder="+91 98XXX XXXXX"
            />
            <TextInput
              id="res-email"
              label="Email Address"
              value={data.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="name@gmail.com"
            />
            <TextInput
              id="res-city"
              label="City, State"
              value={data.cityState}
              onChange={(e) => update('cityState', e.target.value)}
              placeholder="Bengaluru, Karnataka"
            />
            <TextInput
              id="res-linkedin"
              label="LinkedIn"
              hint="Optional"
              value={data.linkedin}
              onChange={(e) => update('linkedin', e.target.value)}
              placeholder="linkedin.com/in/..."
            />
          </div>
          <TextInput
            id="res-github"
            label="GitHub / Portfolio Link"
            hint="Optional"
            value={data.githubPortfolio}
            onChange={(e) => update('githubPortfolio', e.target.value)}
            placeholder="github.com/..."
          />
        </div>

        {/* Career Objective */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3">
          <h3 className="text-xs font-semibold text-slate-800">Career Objective</h3>
          <TextAreaInput
            id="res-obj"
            label="Summary (2–3 concise lines)"
            rows={3}
            value={data.careerObjective}
            onChange={(e) => update('careerObjective', e.target.value)}
          />
        </div>

        {/* Education Table */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-800">
              Education Table (10th, 12th, Graduation)
            </h3>
            <button
              type="button"
              onClick={addEduRow}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-900"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Row
            </button>
          </div>
          <div className="space-y-4">
            {data.education.map((row, idx) => (
              <div
                key={row.id}
                className="pt-3 border-t border-slate-100 first:border-t-0 first:pt-0 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    Entry {idx + 1}
                  </span>
                  {data.education.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEduRow(row.id)}
                      className="text-[11px] font-medium text-slate-400 hover:text-rose-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <TextInput
                    id={`edu-qual-${row.id}`}
                    label="Degree / Class"
                    value={row.qualification}
                    onChange={(e) => updateEdu(row.id, { qualification: e.target.value })}
                    placeholder="B.Tech / Class XII"
                  />
                  <TextInput
                    id={`edu-inst-${row.id}`}
                    label="College / School"
                    value={row.institution}
                    onChange={(e) => updateEdu(row.id, { institution: e.target.value })}
                  />
                  <TextInput
                    id={`edu-board-${row.id}`}
                    label="Board / University"
                    value={row.boardUniversity}
                    onChange={(e) => updateEdu(row.id, { boardUniversity: e.target.value })}
                    placeholder="CBSE / VTU / AKTU"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <TextInput
                      id={`edu-yr-${row.id}`}
                      label="Year"
                      value={row.year}
                      onChange={(e) => updateEdu(row.id, { year: e.target.value })}
                      placeholder="2026"
                    />
                    <TextInput
                      id={`edu-score-${row.id}`}
                      label="CGPA / %"
                      value={row.score}
                      onChange={(e) => updateEdu(row.id, { score: e.target.value })}
                      placeholder="8.6 CGPA"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Skills &amp; Languages</h3>
          <TextAreaInput
            id="res-tech"
            label="Technical Skills"
            rows={2}
            value={data.technicalSkills}
            onChange={(e) => update('technicalSkills', e.target.value)}
            placeholder="Java, Python, React, SQL, Git, MS Excel..."
          />
          <TextInput
            id="res-soft"
            label="Soft Skills"
            value={data.softSkills}
            onChange={(e) => update('softSkills', e.target.value)}
          />
          <TextInput
            id="res-lang"
            label="Languages Known"
            value={data.languages}
            onChange={(e) => update('languages', e.target.value)}
            placeholder="English, Hindi"
          />
        </div>

        {/* Projects / Internships */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-800">
              Academic Projects / Internships
            </h3>
            <button
              type="button"
              onClick={addProject}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-900"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Project
            </button>
          </div>
          <div className="space-y-4">
            {data.projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="pt-3 border-t border-slate-100 first:border-t-0 first:pt-0 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    Project / Role {idx + 1}
                  </span>
                  {data.projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeProject(proj.id)}
                      className="text-[11px] font-medium text-slate-400 hover:text-rose-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <TextInput
                  id={`proj-title-${proj.id}`}
                  label="Project / Internship Title"
                  value={proj.title}
                  onChange={(e) => updateProject(proj.id, { title: e.target.value })}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <TextInput
                    id={`proj-tech-${proj.id}`}
                    label="Tech Stack / Role"
                    value={proj.roleTech}
                    onChange={(e) => updateProject(proj.id, { roleTech: e.target.value })}
                    placeholder="React, Node.js, MySQL"
                  />
                  <TextInput
                    id={`proj-dur-${proj.id}`}
                    label="Duration"
                    value={proj.duration}
                    onChange={(e) => updateProject(proj.id, { duration: e.target.value })}
                    placeholder="Jan 2026 – Apr 2026"
                  />
                </div>
                <TextAreaInput
                  id={`proj-desc-${proj.id}`}
                  label="Brief Outcome / Description"
                  rows={2}
                  value={proj.description}
                  onChange={(e) => updateProject(proj.id, { description: e.target.value })}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Certifications & Achievements */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Certifications &amp; Achievements</h3>
          <TextAreaInput
            id="res-certs"
            label="Certifications"
            hint="Optional"
            rows={2}
            value={data.certifications}
            onChange={(e) => update('certifications', e.target.value)}
          />
          <TextAreaInput
            id="res-ach"
            label="Achievements / Extra-Curricular"
            hint="Optional"
            rows={2}
            value={data.achievements}
            onChange={(e) => update('achievements', e.target.value)}
          />
        </div>

        {/* Declaration */}
        <div className="pt-4 border-t border-slate-200/80 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-800">Declaration</h3>
          <TextAreaInput
            id="res-decl"
            label="Declaration Statement"
            hint="Leave blank to hide"
            rows={2}
            value={data.declaration}
            onChange={(e) => update('declaration', e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextInput
              id="res-ddate"
              label="Date"
              value={data.declarationDate}
              onChange={(e) => update('declarationDate', e.target.value)}
            />
            <TextInput
              id="res-dplace"
              label="Place"
              value={data.declarationPlace}
              onChange={(e) => update('declarationPlace', e.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onDownloadPdf}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-lg bg-indigo-700 text-white text-sm font-semibold hover:bg-indigo-800 transition-colors"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download ATS Resume A4 PDF</span>
        </button>
      </section>

      {/* Live Preview Column */}
      <aside
        aria-label="Live Fresher Resume A4 Preview"
        className={`lg:col-span-7 lg:sticky lg:top-20 ${
          mobileView === 'edit' ? 'hidden lg:block' : 'block'
        }`}
      >
        <A4PreviewFrame caption="Live ATS Resume Preview · Selectable Text PDF">
          <div className="min-h-[1123px] relative bg-white text-slate-900 font-sans">
            {isModern && <div className="h-[10px] w-full bg-indigo-800" />}

            <div className="px-[54px] py-[44px] space-y-5">
              {/* Header */}
              <div
                className={`pb-3.5 border-b-2 ${
                  isModern
                    ? 'border-indigo-800 text-left'
                    : 'border-slate-900 text-center'
                }`}
              >
                <h2
                  className={`text-[28px] font-bold tracking-tight leading-tight ${
                    isModern ? 'text-indigo-900' : 'text-slate-950'
                  }`}
                >
                  {data.fullName || 'Your Full Name'}
                </h2>
                {data.targetRole.trim() && (
                  <p className="text-[13.5px] font-medium text-slate-600 mt-1">
                    {data.targetRole}
                  </p>
                )}
                {contactItems.length > 0 && (
                  <p className="text-[11.8px] text-slate-600 mt-2 leading-relaxed tabular-nums">
                    {contactItems.join('  ·  ')}
                  </p>
                )}
              </div>

              {/* Objective */}
              {data.careerObjective.trim() && (
                <div>
                  <h3
                    className={`text-[12px] font-bold tracking-[0.09em] uppercase pb-1 mb-2 border-b ${
                      isModern
                        ? 'text-indigo-900 border-indigo-200'
                        : 'text-slate-900 border-slate-300'
                    }`}
                  >
                    Career Objective
                  </h3>
                  <p className="text-[12.5px] leading-[1.55] text-slate-800">
                    {data.careerObjective}
                  </p>
                </div>
              )}

              {/* Education Table */}
              {validEdu.length > 0 && (
                <div>
                  <h3
                    className={`text-[12px] font-bold tracking-[0.09em] uppercase pb-1 mb-2.5 border-b ${
                      isModern
                        ? 'text-indigo-900 border-indigo-200'
                        : 'text-slate-900 border-slate-300'
                    }`}
                  >
                    Education
                  </h3>
                  <table className="w-full border-collapse text-[11.8px]">
                    <thead>
                      <tr className={isModern ? 'bg-indigo-50' : 'bg-slate-100'}>
                        <th className="border border-slate-300 px-2.5 py-2 text-left font-bold">
                          Qualification
                        </th>
                        <th className="border border-slate-300 px-2.5 py-2 text-left font-bold">
                          Institution
                        </th>
                        <th className="border border-slate-300 px-2.5 py-2 text-left font-bold">
                          Board / Univ.
                        </th>
                        <th className="border border-slate-300 px-2.5 py-2 text-left font-bold tabular-nums">
                          Year
                        </th>
                        <th className="border border-slate-300 px-2.5 py-2 text-left font-bold tabular-nums">
                          Score
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {validEdu.map((row) => (
                        <tr key={row.id}>
                          <td className="border border-slate-300 px-2.5 py-1.5 font-semibold">
                            {row.qualification || '-'}
                          </td>
                          <td className="border border-slate-300 px-2.5 py-1.5">
                            {row.institution || '-'}
                          </td>
                          <td className="border border-slate-300 px-2.5 py-1.5">
                            {row.boardUniversity || '-'}
                          </td>
                          <td className="border border-slate-300 px-2.5 py-1.5 tabular-nums whitespace-nowrap">
                            {row.year || '-'}
                          </td>
                          <td className="border border-slate-300 px-2.5 py-1.5 tabular-nums whitespace-nowrap">
                            {row.score || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Skills */}
              {(data.technicalSkills.trim() ||
                data.softSkills.trim() ||
                data.languages.trim()) && (
                <div>
                  <h3
                    className={`text-[12px] font-bold tracking-[0.09em] uppercase pb-1 mb-2 border-b ${
                      isModern
                        ? 'text-indigo-900 border-indigo-200'
                        : 'text-slate-900 border-slate-300'
                    }`}
                  >
                    Skills &amp; Languages
                  </h3>
                  <div className="space-y-1.5 text-[12.2px] leading-relaxed">
                    {data.technicalSkills.trim() && (
                      <p>
                        <strong className="font-semibold text-slate-900">Technical Skills: </strong>
                        <span className="text-slate-800">{data.technicalSkills}</span>
                      </p>
                    )}
                    {data.softSkills.trim() && (
                      <p>
                        <strong className="font-semibold text-slate-900">Soft Skills: </strong>
                        <span className="text-slate-800">{data.softSkills}</span>
                      </p>
                    )}
                    {data.languages.trim() && (
                      <p>
                        <strong className="font-semibold text-slate-900">Languages: </strong>
                        <span className="text-slate-800">{data.languages}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Academic Projects / Internships */}
              {validProjects.length > 0 && (
                <div>
                  <h3
                    className={`text-[12px] font-bold tracking-[0.09em] uppercase pb-1 mb-2.5 border-b ${
                      isModern
                        ? 'text-indigo-900 border-indigo-200'
                        : 'text-slate-900 border-slate-300'
                    }`}
                  >
                    Academic Projects &amp; Internships
                  </h3>
                  <div className="space-y-3">
                    {validProjects.map((proj) => (
                      <div key={proj.id}>
                        <div className="flex items-baseline justify-between gap-4">
                          <p className="text-[13px] font-bold text-slate-950">
                            {proj.title || 'Project Title'}
                          </p>
                          {proj.duration.trim() && (
                            <span className="text-[11.5px] text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                              {proj.duration}
                            </span>
                          )}
                        </div>
                        {proj.roleTech.trim() && (
                          <p className="text-[11.8px] italic text-slate-600 mt-0.5">
                            {proj.roleTech}
                          </p>
                        )}
                        {proj.description.trim() && (
                          <p className="text-[12.2px] leading-relaxed text-slate-800 mt-1">
                            – {proj.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Certifications */}
              {data.certifications.trim() && (
                <div>
                  <h3
                    className={`text-[12px] font-bold tracking-[0.09em] uppercase pb-1 mb-2 border-b ${
                      isModern
                        ? 'text-indigo-900 border-indigo-200'
                        : 'text-slate-900 border-slate-300'
                    }`}
                  >
                    Certifications
                  </h3>
                  <p className="text-[12.2px] leading-relaxed text-slate-800">
                    {data.certifications}
                  </p>
                </div>
              )}

              {/* Achievements */}
              {data.achievements.trim() && (
                <div>
                  <h3
                    className={`text-[12px] font-bold tracking-[0.09em] uppercase pb-1 mb-2 border-b ${
                      isModern
                        ? 'text-indigo-900 border-indigo-200'
                        : 'text-slate-900 border-slate-300'
                    }`}
                  >
                    Achievements &amp; Activities
                  </h3>
                  <p className="text-[12.2px] leading-relaxed text-slate-800">
                    {data.achievements}
                  </p>
                </div>
              )}

              {/* Declaration */}
              {data.declaration.trim() && (
                <div className="pt-1">
                  <h3
                    className={`text-[12px] font-bold tracking-[0.09em] uppercase pb-1 mb-2 border-b ${
                      isModern
                        ? 'text-indigo-900 border-indigo-200'
                        : 'text-slate-900 border-slate-300'
                    }`}
                  >
                    Declaration
                  </h3>
                  <p className="text-[12px] leading-relaxed text-slate-800">
                    {data.declaration}
                  </p>
                  <div className="flex items-end justify-between mt-5 text-[12px] text-slate-800">
                    <div className="space-y-1">
                      <p>
                        <strong className="font-semibold">Date:</strong> {data.declarationDate}
                      </p>
                      <p>
                        <strong className="font-semibold">Place:</strong> {data.declarationPlace}
                      </p>
                    </div>
                    <p className="font-semibold">({data.fullName || 'Applicant Signature'})</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </A4PreviewFrame>
      </aside>
    </div>
  );
}
