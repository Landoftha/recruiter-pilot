'use client';

import React, { useState, useEffect } from 'react';
import { JobDescription } from '@/types/recruitment';
import { parseJobDescriptionLocally } from '@/lib/jdParser';
import { Language, TRANSLATIONS } from '@/lib/i18n';
import {
  Briefcase,
  CheckCircle2,
  ClipboardPaste,
  Cpu,
  Layers,
  RefreshCw,
  Server,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';

interface JobDescriptionModalProps {
  isOpen: boolean;
  initialMode?: 'inspect' | 'smart-paste' | 'create';
  lang: Language;
  onClose: () => void;
  jobs: JobDescription[];
  activeJob: JobDescription;
  apiKey?: string;
  onSelectJob: (jobId: string) => void;
  onCreateJob: (newJob: JobDescription) => void;
}

export function JobDescriptionModal({
  isOpen,
  initialMode = 'smart-paste',
  lang,
  onClose,
  jobs,
  activeJob,
  apiKey,
  onSelectJob,
  onCreateJob,
}: JobDescriptionModalProps) {
  const t = TRANSLATIONS[lang].modals.jdModal;
  const yrsLabel = TRANSLATIONS[lang].header.yrs;

  const [mode, setMode] = useState<'inspect' | 'smart-paste' | 'create'>(
    initialMode
  );
  const [rawJdText, setRawJdText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  // Manual / Editable form state
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('VAGA-510');
  const [department, setDepartment] = useState(
    'Engenharia de Produtos & Tecnologia'
  );
  const [hiringManager, setHiringManager] = useState(
    'Tech Manager / Liderança'
  );
  const [hiringManagerSlack, setHiringManagerSlack] = useState(
    '#hiring-engenharia'
  );
  const [minYears, setMinYears] = useState(5);
  const [seniorityLevel, setSeniorityLevel] = useState<
    'Mid-Level' | 'Senior' | 'Staff / Principal'
  >('Senior');
  const [languages, setLanguages] = useState('Java, TypeScript, SQL');
  const [frameworks, setFrameworks] = useState('Spring Boot, React, Kafka');
  const [databases, setDatabases] = useState('PostgreSQL, Redis, MongoDB');
  const [cloudAndInfra, setCloudAndInfra] = useState(
    'Kubernetes, AWS, Docker, CI/CD'
  );
  const [scaleExpectations, setScaleExpectations] = useState(
    'Aplicações de missão crítica em produção, alta disponibilidade e resiliência em integrações'
  );
  const [archReqs, setArchReqs] = useState(
    'Desenvolvimento ponta a ponta de APIs RESTful e SPAs\nIntegrações assíncronas resilientes com mensageria e DDD'
  );

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  // Live instant preview when typing/pasting in Smart Paste mode
  const livePreview = React.useMemo(() => {
    if (!rawJdText.trim() || rawJdText.trim().length < 20) return null;
    return parseJobDescriptionLocally(rawJdText);
  }, [rawJdText]);

  if (!isOpen) return null;

  const populateManualFields = (parsed: JobDescription) => {
    setTitle(parsed.title);
    setCode(parsed.code);
    setDepartment(parsed.department);
    setHiringManager(parsed.hiringManager);
    setHiringManagerSlack(parsed.hiringManagerSlack);
    setMinYears(parsed.minYearsExperience);
    setSeniorityLevel(parsed.seniorityLevel);
    setLanguages(parsed.requiredStack.languages.join(', '));
    setFrameworks(parsed.requiredStack.frameworks.join(', '));
    setDatabases(parsed.requiredStack.databases.join(', '));
    setCloudAndInfra(parsed.requiredStack.cloudAndInfra.join(', '));
    setScaleExpectations(parsed.scaleExpectations);
    setArchReqs(parsed.architecturalRequirements.join('\n'));
  };

  // 1-Click Extract & Activate directly from raw pasted JD text
  const handleSmartExtractAndActivate = async (reviewFirst: boolean) => {
    if (!rawJdText.trim()) return;
    setIsExtracting(true);
    try {
      const res = await fetch('/api/parse-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: rawJdText, apiKey }),
      });
      const data = await res.json();
      const parsedJob: JobDescription =
        res.ok && data.job ? data.job : parseJobDescriptionLocally(rawJdText);

      if (reviewFirst) {
        populateManualFields(parsedJob);
        setMode('create');
      } else {
        onCreateJob(parsedJob);
        setRawJdText('');
        onClose();
      }
    } catch {
      const fallback = parseJobDescriptionLocally(rawJdText);
      if (reviewFirst) {
        populateManualFields(fallback);
        setMode('create');
      } else {
        onCreateJob(fallback);
        setRawJdText('');
        onClose();
      }
    } finally {
      setIsExtracting(false);
    }
  };

  const handleManualCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const splitClean = (str: string) =>
      str
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const newJob: JobDescription = {
      id: `jd-custom-${Date.now()}`,
      code: code.trim() || 'VAGA-NEW',
      title: title.trim(),
      department: department.trim(),
      hiringManager: hiringManager.trim(),
      hiringManagerSlack: hiringManagerSlack.trim(),
      location: lang === 'pt' ? 'Remoto / Híbrido' : 'Remote / Hybrid',
      minYearsExperience: Number(minYears) || 4,
      seniorityLevel,
      requiredStack: {
        languages: splitClean(languages),
        frameworks: splitClean(frameworks),
        databases: splitClean(databases),
        cloudAndInfra: splitClean(cloudAndInfra),
      },
      architecturalRequirements: archReqs
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      scaleExpectations: scaleExpectations.trim(),
      summary:
        lang === 'pt'
          ? `Vaga para ${title.trim()} (${seniorityLevel}) com foco em ${languages} e ${frameworks}.`
          : `Role for ${title.trim()} (${seniorityLevel}) focusing on ${languages} and ${frameworks}.`,
    };

    onCreateJob(newJob);
    setTitle('');
    setRawJdText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-800 bg-[#0d1322] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-6 py-4 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">{t.title}</h2>
              <p className="text-xs text-slate-400">{t.subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 px-6 py-3 bg-slate-950/40">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setMode('smart-paste')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                mode === 'smart-paste'
                  ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Wand2 className="h-3.5 w-3.5" />
              {t.smartPasteTab}
            </button>

            <button
              onClick={() => setMode('inspect')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                mode === 'inspect'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.activeJobsTab} ({jobs.length})
            </button>

            <button
              onClick={() => setMode('create')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                mode === 'create'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {t.manualTab}
            </button>
          </div>
          <span className="text-[11px] text-slate-400">
            {t.activeLabel}{' '}
            <strong className="text-indigo-300">{activeJob.code}</strong>
          </span>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-5">
          {mode === 'smart-paste' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 flex items-start gap-3">
                <ClipboardPaste className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-200 leading-relaxed">
                  <strong className="text-white">{t.smartBannerStrong}</strong>{' '}
                  {t.smartBannerText}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t.pasteLabel}
                </label>
                <textarea
                  rows={8}
                  placeholder={
                    lang === 'pt'
                      ? `Exemplo:\nSobre a vaga\nBuscamos uma pessoa Desenvolvedora Backend Sênior para atuar com Go, Java/Spring Boot, Kafka, PostgreSQL, Redis e Kubernetes na AWS...\n\nResponsabilidades:\n- Projetar APIs RESTful e microsserviços...\n\nRef: VAGA-2026`
                      : `Example:\nAbout the Role\nWe are looking for a Senior Backend Engineer with strong experience in Go, Java/Spring Boot, Kafka, PostgreSQL, Redis, and Kubernetes on AWS...\n\nRef: ENG-2026`
                  }
                  value={rawJdText}
                  onChange={(e) => setRawJdText(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none leading-relaxed"
                />
              </div>

              {/* Instant Live Preview of Extracted Stack */}
              {livePreview && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[11px] font-mono font-bold text-indigo-300">
                        {livePreview.code}
                      </span>
                      <span className="text-xs font-bold text-white">
                        {livePreview.title}
                      </span>
                    </div>
                    <span className="text-[11px] text-emerald-400 font-medium">
                      {t.previewDetected} ({livePreview.minYearsExperience}+{' '}
                      {yrsLabel} • {livePreview.seniorityLevel})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      ...livePreview.requiredStack.languages,
                      ...livePreview.requiredStack.frameworks,
                      ...livePreview.requiredStack.databases,
                      ...livePreview.requiredStack.cloudAndInfra,
                    ].map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[11px] text-indigo-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={!rawJdText.trim() || isExtracting}
                  onClick={() => handleSmartExtractAndActivate(true)}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-200 transition cursor-pointer disabled:opacity-40"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
                  {t.reviewFieldsBtn}
                </button>

                <button
                  type="button"
                  disabled={!rawJdText.trim() || isExtracting}
                  onClick={() => handleSmartExtractAndActivate(false)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-950/60 transition cursor-pointer disabled:opacity-40"
                >
                  {isExtracting ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      {t.extractingBtn}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      {t.createAutoBtn}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {mode === 'inspect' && (
            <>
              {/* Role Selector Pills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {jobs.map((job) => {
                  const isSelected = job.id === activeJob.id;
                  return (
                    <button
                      key={job.id}
                      onClick={() => onSelectJob(job.id)}
                      className={`text-left rounded-xl p-3.5 border transition cursor-pointer ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/40'
                          : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-mono font-semibold text-indigo-400">
                          {job.code}
                        </span>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="h-3 w-3" />{' '}
                            {t.activeBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-white line-clamp-1">
                        {job.title}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {job.minYearsExperience}+ {yrsLabel} •{' '}
                        {job.seniorityLevel} • {job.location}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active JD Deep Details */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-xs font-mono font-semibold text-indigo-300">
                        {activeJob.code}
                      </span>
                      <h3 className="text-base font-semibold text-white">
                        {activeJob.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {activeJob.department} • Hiring Manager:{' '}
                      <span className="text-slate-200">
                        {activeJob.hiringManager}
                      </span>{' '}
                      (
                      <span className="text-indigo-400 font-mono">
                        {activeJob.hiringManagerSlack}
                      </span>
                      )
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-slate-200">
                      {t.minExpBadge} {activeJob.minYearsExperience}+ {yrsLabel}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeJob.summary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2">
                      <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                      {t.langAndFrameworks}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ...activeJob.requiredStack.languages,
                        ...activeJob.requiredStack.frameworks,
                      ].map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[11px] text-indigo-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2">
                      <Server className="h-3.5 w-3.5 text-cyan-400" />
                      {t.dbAndCloud}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ...activeJob.requiredStack.databases,
                        ...activeJob.requiredStack.cloudAndInfra,
                      ].map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-[11px] text-cyan-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <Layers className="h-3.5 w-3.5" />
                    {t.archAndScale}
                  </div>
                  <p className="text-xs text-slate-300">
                    <strong className="text-slate-100">{t.scaleLabel}</strong>{' '}
                    {activeJob.scaleExpectations}
                  </p>
                  <ul className="space-y-1 text-xs text-slate-400 list-disc list-inside">
                    {activeJob.architecturalRequirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}

          {mode === 'create' && (
            <form onSubmit={handleManualCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.jobTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Pessoa Desenvolvedora Fullstack Sênior"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.codeLabel}
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.hmLabel}
                  </label>
                  <input
                    type="text"
                    value={hiringManager}
                    onChange={(e) => setHiringManager(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.slackLabel}
                  </label>
                  <input
                    type="text"
                    value={hiringManagerSlack}
                    onChange={(e) => setHiringManagerSlack(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.minYrsLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={minYears}
                    onChange={(e) => setMinYears(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.languagesLabel}
                  </label>
                  <input
                    type="text"
                    value={languages}
                    onChange={(e) => setLanguages(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.frameworksLabel}
                  </label>
                  <input
                    type="text"
                    value={frameworks}
                    onChange={(e) => setFrameworks(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.databasesLabel}
                  </label>
                  <input
                    type="text"
                    value={databases}
                    onChange={(e) => setDatabases(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {t.cloudLabel}
                  </label>
                  <input
                    type="text"
                    value={cloudAndInfra}
                    onChange={(e) => setCloudAndInfra(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {t.scaleExpectationsLabel}
                </label>
                <input
                  type="text"
                  value={scaleExpectations}
                  onChange={(e) => setScaleExpectations(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {t.archReqsLabel}
                </label>
                <textarea
                  rows={3}
                  value={archReqs}
                  onChange={(e) => setArchReqs(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('smart-paste')}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  {t.backBtn}
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.saveActivateBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
