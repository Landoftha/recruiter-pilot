'use client';

import React, { useState, useMemo, useRef } from 'react';
import {
  INITIAL_CANDIDATES,
  INITIAL_JOB_DESCRIPTIONS,
  SAMPLE_INBOUND_RESUMES,
  SampleResumePreset,
} from '@/data/mockRecruitmentData';
import {
  CandidateApplication,
  CandidateTier,
  JobDescription,
} from '@/types/recruitment';
import { CandidateInspector } from '@/components/CandidateInspector';
import { JobDescriptionModal } from '@/components/JobDescriptionModal';
import { maskEmail, maskName } from '@/lib/privacy';
import { formatProcessingTime } from '@/lib/format';
import { Language, TRANSLATIONS } from '@/lib/i18n';
import {
  Activity,
  Briefcase,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Filter,
  Globe,
  Info,
  KeyRound,
  Lock,
  Play,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  UploadCloud,
  Workflow,
  X,
  Zap,
} from 'lucide-react';

export default function RecruiterPilotDashboard() {
  const [lang, setLang] = useState<Language>('pt');
  const t = TRANSLATIONS[lang];

  const [jobs, setJobs] = useState<JobDescription[]>(INITIAL_JOB_DESCRIPTIONS);
  const [activeJobId, setActiveJobId] = useState<string>(
    INITIAL_JOB_DESCRIPTIONS[0].id
  );
  const [candidates, setCandidates] =
    useState<CandidateApplication[]>(INITIAL_CANDIDATES);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    INITIAL_CANDIDATES[0].id
  );

  // Filters & UI state
  const [tierFilter, setTierFilter] = useState<'ALL' | CandidateTier>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [piiMasked, setPiiMasked] = useState(false);
  const [isJdModalOpen, setIsJdModalOpen] = useState(false);
  const [jdModalInitialMode, setJdModalInitialMode] = useState<
    'inspect' | 'smart-paste' | 'create'
  >('smart-paste');
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState('');

  // Custom paste modal state
  const [customFileName, setCustomFileName] = useState(
    'Curriculo_Desenvolvedor_Fullstack.txt'
  );
  const [customResumeText, setCustomResumeText] = useState('');

  // Processing & notification state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeJob = useMemo(
    () => jobs.find((j) => j.id === activeJobId) || jobs[0],
    [jobs, activeJobId]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  // Re-evaluate all existing candidates when switching active JD or Language
  const handleReevaluateAllForActiveJob = async (
    targetJob: JobDescription,
    targetLang: Language = lang
  ) => {
    if (isProcessing || candidates.length === 0) return;
    setIsProcessing(true);
    setProcessingStatus(
      targetLang === 'pt'
        ? `Reavaliando ${candidates.length} candidatos para a vaga ${targetJob.code} (${targetJob.title})...`
        : `Re-evaluating ${candidates.length} candidates against ${targetJob.code} (${targetJob.title})...`
    );

    try {
      const updated: CandidateApplication[] = [];
      for (const cand of candidates) {
        const res = await fetch('/api/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawText: cand.rawText,
            fileName: cand.fileName,
            fileFormat: cand.fileFormat,
            job: targetJob,
            apiKey: geminiApiKey.trim() || undefined,
            lang: targetLang,
          }),
        });
        const data = await res.json();
        if (res.ok && data.candidate) {
          updated.push({
            ...data.candidate,
            id: cand.id,
          });
        } else {
          updated.push(cand);
        }
      }
      setCandidates(updated);
      const toastDict = TRANSLATIONS[targetLang].toasts;
      showToast(
        `${toastDict.rescoredAll} ${updated.length} ${toastDict.candidatesRescored} ${targetJob.code}.`
      );
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleToggleLanguage = () => {
    const nextLang: Language = lang === 'pt' ? 'en' : 'pt';
    setLang(nextLang);
    handleReevaluateAllForActiveJob(activeJob, nextLang);
  };

  // Action: Apply ATS-optimized resume text and re-evaluate live
  const handleApplyOptimizedResume = async (
    candidateId: string,
    optimizedText: string
  ) => {
    const target = candidates.find((c) => c.id === candidateId);
    if (!target) return;

    const res = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rawText: optimizedText,
        fileName: target.fileName,
        fileFormat: target.fileFormat,
        job: activeJob,
        apiKey: geminiApiKey.trim() || undefined,
        lang,
      }),
    });
    const data = await res.json();
    if (res.ok && data.candidate) {
      const updatedCandidate: CandidateApplication = {
        ...data.candidate,
        id: candidateId,
      };
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? updatedCandidate : c))
      );
      showToast(
        lang === 'pt'
          ? `Currículo otimizado reavaliado: ${updatedCandidate.evaluation.tier} (${updatedCandidate.evaluation.overallScore}%)!`
          : `Optimized resume re-evaluated: ${updatedCandidate.evaluation.tier} (${updatedCandidate.evaluation.overallScore}%)!`
      );
    }
  };

  // Filtered candidates
  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const matchesTier =
        tierFilter === 'ALL' || c.evaluation.tier === tierFilter;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesTier;

      const allSkills = [
        ...c.parsedResume.coreTechStack.languages,
        ...c.parsedResume.coreTechStack.frameworks,
        ...c.parsedResume.coreTechStack.databases,
        ...c.parsedResume.coreTechStack.cloudAndInfra,
      ]
        .map((s) => s.name.toLowerCase())
        .join(' ');

      const matchesSearch =
        c.parsedResume.contactInfo.name.toLowerCase().includes(q) ||
        c.fileName.toLowerCase().includes(q) ||
        allSkills.includes(q) ||
        c.evaluation.justificationSummary.toLowerCase().includes(q);

      return matchesTier && matchesSearch;
    });
  }, [candidates, tierFilter, searchQuery]);

  const selectedCandidate = useMemo(() => {
    return (
      candidates.find((c) => c.id === selectedCandidateId) ||
      filteredCandidates[0] ||
      candidates[0]
    );
  }, [candidates, selectedCandidateId, filteredCandidates]);

  // Aggregate KPI metrics
  const metrics = useMemo(() => {
    const total = candidates.length || 1;
    const tierACount = candidates.filter(
      (c) => c.evaluation.tier === 'Tier A'
    ).length;
    const tierBCount = candidates.filter(
      (c) => c.evaluation.tier === 'Tier B'
    ).length;
    const tierCCount = candidates.filter(
      (c) => c.evaluation.tier === 'Tier C'
    ).length;
    const avgLatencyMs =
      candidates.reduce(
        (acc, c) => acc + c.orcaWorkflow.processingTimeMs,
        0
      ) / total;
    const avgLatencyFormatted = formatProcessingTime(avgLatencyMs);
    const falsePositivesTotal = candidates.reduce(
      (acc, c) => acc + c.evaluation.falsePositivesCaught.length,
      0
    );
    return {
      tierACount,
      tierBCount,
      tierCCount,
      avgLatencyFormatted,
      falsePositivesTotal,
    };
  }, [candidates]);

  // Handle multi-file upload (.pdf, .docx, .txt)
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);

    const uploadedList = Array.from(files);
    const newCandidates: CandidateApplication[] = [];

    try {
      for (let i = 0; i < uploadedList.length; i++) {
        const file = uploadedList[i];
        setProcessingStatus(
          lang === 'pt'
            ? `Ingestão Orca (${i + 1}/${uploadedList.length}): Extraindo e avaliando ${file.name}...`
            : `Orca Ingestion (${i + 1}/${uploadedList.length}): Parsing & scoring ${file.name}...`
        );
        const formData = new FormData();
        formData.append('file', file);
        formData.append('job', JSON.stringify(activeJob));
        formData.append('lang', lang);
        if (geminiApiKey.trim()) {
          formData.append('apiKey', geminiApiKey.trim());
        }

        const res = await fetch('/api/evaluate', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.candidate) {
          newCandidates.push(data.candidate);
        }
      }

      if (newCandidates.length > 0) {
        setCandidates((prev) => [...newCandidates, ...prev]);
        setSelectedCandidateId(newCandidates[0].id);
        showToast(
          `${t.toasts.processedFiles} ${newCandidates.length} ${t.toasts.resumesInSla} ${activeJob.code}.`
        );
      }
    } catch {
      showToast(t.toasts.uploadError);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Run single preset or full inbound batch through /api/evaluate
  const handleRunPresets = async (presets: SampleResumePreset[]) => {
    if (isProcessing) return;
    setIsProcessing(true);
    const added: CandidateApplication[] = [];

    try {
      for (let i = 0; i < presets.length; i++) {
        const preset = presets[i];
        setProcessingStatus(
          lang === 'pt'
            ? `Lote Orca (${i + 1}/${presets.length}): Avaliando ${preset.fileName} para a vaga ${activeJob.code}...`
            : `Orca Batch (${i + 1}/${presets.length}): Evaluating ${preset.fileName} against ${activeJob.code}...`
        );
        const res = await fetch('/api/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawText: preset.rawText,
            fileName: preset.fileName,
            fileFormat: preset.fileFormat,
            job: activeJob,
            apiKey: geminiApiKey.trim() || undefined,
            lang,
          }),
        });
        const data = await res.json();
        if (res.ok && data.candidate) {
          added.push(data.candidate);
        }
      }

      if (added.length > 0) {
        setCandidates((prev) => [...added, ...prev]);
        setSelectedCandidateId(added[0].id);
        const tierACount = added.filter(
          (c) => c.evaluation.tier === 'Tier A'
        ).length;
        showToast(
          `${t.toasts.batchComplete} ${added.length} ${t.toasts.resumesEvaluated} (${tierACount} ${t.toasts.tierAStaged}).`
        );
      }
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // Custom pasted resume submission
  const handleCustomPasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customResumeText.trim()) return;
    setIsPasteModalOpen(false);
    await handleRunPresets([
      {
        id: `custom-${Date.now()}`,
        label: customFileName,
        expectedTierHint: 'Custom',
        fileName: customFileName.endsWith('.txt')
          ? customFileName
          : `${customFileName}.txt`,
        fileFormat: 'TXT',
        rawText: customResumeText,
      },
    ]);
    setCustomResumeText('');
  };

  // Action: Push Hiring Manager Hand-off Card
  const handlePushHiringManagerCard = (candidateId: string) => {
    const nowTime = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        return {
          ...c,
          orcaWorkflow: {
            ...c.orcaWorkflow,
            stage: 'HM Hand-off Triggered',
            hiringManagerHandoff: {
              ...c.orcaWorkflow.hiringManagerHandoff,
              status: 'Pushed to Hiring Manager',
              notifiedAt: nowTime,
            },
            auditTrail: [
              ...c.orcaWorkflow.auditTrail,
              {
                timestamp: nowTime,
                actor: 'Sarah (Recruiter)',
                event:
                  lang === 'pt'
                    ? `Card executivo enviado para ${c.orcaWorkflow.hiringManagerHandoff.managerName} (${c.orcaWorkflow.hiringManagerHandoff.managerChannel}).`
                    : `Pushed structured summary card to ${c.orcaWorkflow.hiringManagerHandoff.managerName} (${c.orcaWorkflow.hiringManagerHandoff.managerChannel}).`,
              },
            ],
          },
        };
      })
    );
    showToast(
      `${t.toasts.hmCardPushed} ${activeJob.hiringManager} (${activeJob.hiringManagerSlack})!`
    );
  };

  // Action: Approve & Send Outreach Email
  const handleSendOutreachEmail = (
    candidateId: string,
    subject: string,
    body: string
  ) => {
    const nowTime = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        return {
          ...c,
          orcaWorkflow: {
            ...c.orcaWorkflow,
            stage: 'Outreach Dispatched',
            communicationStaging: {
              ...c.orcaWorkflow.communicationStaging,
              subject,
              body,
              status: 'Sent to Candidate',
              sentAt: nowTime,
            },
            auditTrail: [
              ...c.orcaWorkflow.auditTrail,
              {
                timestamp: nowTime,
                actor: 'Orca Orchestrator',
                event:
                  lang === 'pt'
                    ? `E-mail personalizado ("${subject}") enviado para ${c.parsedResume.contactInfo.email} dentro do SLA de 24h.`
                    : `Dispatched personalized email ("${subject}") to ${c.parsedResume.contactInfo.email} within 24h SLA.`,
              },
            ],
          },
        };
      })
    );
    showToast(t.toasts.outreachSent);
  };

  // Action: Delete Candidate (GDPR Right to Erasure)
  const handleDeleteCandidate = (candidateId: string) => {
    setCandidates((prev) => {
      const remaining = prev.filter((c) => c.id !== candidateId);
      if (selectedCandidateId === candidateId && remaining.length > 0) {
        setSelectedCandidateId(remaining[0].id);
      }
      return remaining;
    });
    showToast(t.toasts.candidatePurged);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090d16] text-slate-100">
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-indigo-500/40 bg-[#11192e]/95 px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur-md">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation & System Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">
                  RecruiterPilot
                </h1>
                <span className="rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                  Antigravity + Orca v1.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{t.header.subtitle}</p>
            </div>
          </div>

          {/* Right Controls: Active JD Selector, Language Toggle, Blind Mode, Gemini Key */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Active JD Selector */}
            <div className="flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1">
              <span className="px-2.5 text-[11px] font-medium text-slate-400 hidden sm:inline">
                {t.header.activeJd}
              </span>
              <select
                value={activeJob.id}
                onChange={(e) => {
                  const newId = e.target.value;
                  setActiveJobId(newId);
                  const found = jobs.find((j) => j.id === newId);
                  if (found) {
                    handleReevaluateAllForActiveJob(found, lang);
                  }
                }}
                className="rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-indigo-200 focus:outline-none cursor-pointer max-w-[260px] sm:max-w-[340px] truncate"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    [{job.code}] {job.title} ({job.minYearsExperience}+{' '}
                    {t.header.yrs})
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  setJdModalInitialMode('smart-paste');
                  setIsJdModalOpen(true);
                }}
                className="ml-1 flex items-center gap-1 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 px-3 py-1.5 text-xs font-semibold text-white shadow transition cursor-pointer"
                title={t.header.pasteNewJdTooltip}
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>{t.header.pasteNewJd}</span>
              </button>
              <button
                onClick={() => {
                  setJdModalInitialMode('inspect');
                  setIsJdModalOpen(true);
                }}
                className="ml-1 flex items-center gap-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 px-2.5 py-1.5 text-xs font-medium text-indigo-300 transition cursor-pointer"
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{t.header.viewJd}</span>
              </button>
            </div>

            {/* PT-BR | EN Language Toggle */}
            <button
              onClick={handleToggleLanguage}
              disabled={isProcessing}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-2 text-xs font-bold text-indigo-200 transition cursor-pointer"
              title="Alternar idioma Português (PT-BR) / Inglês (EN)"
            >
              <Globe className="h-3.5 w-3.5 text-cyan-400" />
              <span
                className={
                  lang === 'pt' ? 'text-white underline' : 'text-slate-400'
                }
              >
                PT
              </span>
              <span className="text-slate-600">/</span>
              <span
                className={
                  lang === 'en' ? 'text-white underline' : 'text-slate-400'
                }
              >
                EN
              </span>
            </button>

            {/* GDPR / CCPA Blind Mode Toggle */}
            <button
              onClick={() => setPiiMasked((prev) => !prev)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                piiMasked
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:bg-slate-800'
              }`}
              title={t.header.privacyTooltip}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>
                {piiMasked ? t.header.piiMasked : t.header.privacyShield}
              </span>
            </button>

            {/* AI Engine Status / Key Config */}
            <button
              onClick={() => setIsApiModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 hover:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-indigo-400" />
              <span>
                {geminiApiKey.trim()
                  ? t.header.geminiLive
                  : t.header.engineStatus}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-5 space-y-5">
        {/* Local Engine Demo Notice Banner */}
        {!geminiApiKey.trim() && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-100">
            <div className="flex items-center gap-2.5">
              <Info className="h-4 w-4 text-cyan-400 shrink-0" />
              <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300 shrink-0">
                {t.demoBanner.badge}
              </span>
              <span className="text-slate-200">{t.demoBanner.message}</span>
            </div>
            <button
              onClick={() => setIsApiModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-slate-900/70 hover:bg-slate-800 px-3 py-1 text-[11px] font-semibold text-cyan-200 transition cursor-pointer shrink-0"
            >
              <KeyRound className="h-3 w-3 text-cyan-400" />
              <span>{t.demoBanner.ctaBtn}</span>
            </button>
          </div>
        )}

        {/* PRD Section 3: Goals & Success Metrics Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl border border-slate-800/90 bg-[#0d1322] p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t.kpis.timeSavedTitle}
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-extrabold text-emerald-400">
                  78.4%
                </span>
                <span className="text-xs text-slate-400">
                  {t.kpis.timeSavedSub}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {t.kpis.timeSavedDesc}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Zap className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-[#0d1322] p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t.kpis.falsePositivesTitle}
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-extrabold text-amber-400">
                  {metrics.falsePositivesTotal} {t.kpis.caught}
                </span>
                <span className="text-xs text-slate-400">
                  {t.kpis.tutorialVsProd}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {t.kpis.falsePositivesDesc}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-[#0d1322] p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t.kpis.latencyTitle}
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-extrabold text-indigo-400">
                  {metrics.avgLatencyFormatted}
                </span>
                <span className="text-xs text-emerald-400 font-medium">
                  {t.kpis.withinSla}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {t.kpis.latencyDesc}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Activity className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-[#0d1322] p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t.kpis.outreachTitle}
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-extrabold text-cyan-400">
                  {t.kpis.outreachHours}
                </span>
                <span className="text-xs text-slate-400">
                  {t.kpis.outreachSub}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {metrics.tierACount} Tier A • {metrics.tierBCount} Tier B •{' '}
                {metrics.tierCCount} Tier C
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </section>

        {/* PRD 5.1 & 5.3: Ingestion Layer & Orca Automated Batch Triggers */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#0d1322] p-4 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Left: Multi-Format Dropzone / Upload Trigger */}
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.txt"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="flex items-center gap-2.5 rounded-xl border border-dashed border-indigo-500/50 bg-indigo-500/10 hover:bg-indigo-500/20 px-4 py-2.5 text-xs font-semibold text-indigo-200 transition cursor-pointer disabled:opacity-50"
              >
                <UploadCloud className="h-4 w-4 text-indigo-400" />
                <span>{t.ingestion.uploadBtn}</span>
              </button>

              <button
                onClick={() => setIsPasteModalOpen(true)}
                disabled={isProcessing}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3.5 py-2.5 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5 text-cyan-400" />
                <span>{t.ingestion.pasteResumeBtn}</span>
              </button>

              <button
                onClick={() => handleReevaluateAllForActiveJob(activeJob, lang)}
                disabled={isProcessing}
                className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 hover:bg-slate-800 px-3 py-2.5 text-xs font-medium text-slate-300 transition cursor-pointer"
                title={t.ingestion.rescoreTooltip}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-slate-400 ${
                    isProcessing ? 'animate-spin text-indigo-400' : ''
                  }`}
                />
                <span>
                  {t.ingestion.rescoreBtn} {activeJob.code}
                </span>
              </button>
            </div>

            {/* Right: Orca Batch Stream Simulation Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                {t.ingestion.orcaStreamLabel}
              </span>
              <button
                onClick={() => handleRunPresets(SAMPLE_INBOUND_RESUMES)}
                disabled={isProcessing}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-950/50 transition cursor-pointer disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{t.ingestion.simulateBatchBtn}</span>
              </button>

              {SAMPLE_INBOUND_RESUMES.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleRunPresets([preset])}
                  disabled={isProcessing}
                  className="rounded-xl border border-slate-800 bg-slate-900/90 hover:border-slate-700 hover:bg-slate-800 px-2.5 py-2 text-[11px] font-medium text-slate-300 transition cursor-pointer disabled:opacity-50"
                  title={preset.label}
                >
                  + {preset.fileName.split('_')[0]} (
                  {preset.expectedTierHint.split(' ')[0]}{' '}
                  {preset.expectedTierHint.split(' ')[1]})
                </button>
              ))}
            </div>
          </div>

          {/* Live Processing Progress Bar */}
          {isProcessing && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs text-indigo-200">
              <RefreshCw className="h-4 w-4 animate-spin text-indigo-400 shrink-0" />
              <span className="font-medium">{processingStatus}</span>
            </div>
          )}
        </section>

        {/* Main Split Workspace: Left Candidate Queue (5 cols) | Right Inspector (7 cols) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Tiered Candidate Pipeline */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-[#0d1322] shadow-xl overflow-hidden flex flex-col">
            <div className="border-b border-slate-800/80 p-4 space-y-3 bg-slate-900/40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-indigo-400" />
                  <h2 className="text-sm font-bold text-white">
                    {t.pipeline.title} ({filteredCandidates.length})
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {t.pipeline.roleLabel} {activeJob.code}
                </span>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t.pipeline.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/90 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Tier Filter Pills */}
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  {
                    id: 'ALL',
                    label: `${t.pipeline.allFilter} (${candidates.length})`,
                  },
                  {
                    id: 'Tier A',
                    label: `Tier A (${metrics.tierACount})`,
                  },
                  {
                    id: 'Tier B',
                    label: `Tier B (${metrics.tierBCount})`,
                  },
                  {
                    id: 'Tier C',
                    label: `Tier C (${metrics.tierCCount})`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() =>
                      setTierFilter(tab.id as 'ALL' | CandidateTier)
                    }
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                      tierFilter === tab.id
                        ? 'bg-indigo-600 text-white shadow'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Candidate List */}
            <div className="divide-y divide-slate-800/70 max-h-[760px] overflow-y-auto">
              {filteredCandidates.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="text-xs text-slate-400">
                    {t.pipeline.emptyFilter}
                  </p>
                </div>
              ) : (
                filteredCandidates.map((cand) => {
                  const isSelected = selectedCandidate?.id === cand.id;
                  const tierBadgeStyle =
                    cand.evaluation.tier === 'Tier A'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : cand.evaluation.tier === 'Tier B'
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

                  const prodSkills = [
                    ...cand.parsedResume.coreTechStack.languages,
                    ...cand.parsedResume.coreTechStack.frameworks,
                    ...cand.parsedResume.coreTechStack.databases,
                    ...cand.parsedResume.coreTechStack.cloudAndInfra,
                  ].filter((s) => s.usageDepth === 'Production Scale');

                  const tutorialSkills = [
                    ...cand.parsedResume.coreTechStack.languages,
                    ...cand.parsedResume.coreTechStack.frameworks,
                    ...cand.parsedResume.coreTechStack.databases,
                    ...cand.parsedResume.coreTechStack.cloudAndInfra,
                  ].filter((s) => s.usageDepth === 'Tutorial / Academic');

                  return (
                    <button
                      key={cand.id}
                      onClick={() => setSelectedCandidateId(cand.id)}
                      className={`w-full text-left p-4 transition cursor-pointer block ${
                        isSelected
                          ? 'bg-indigo-500/10 border-l-4 border-l-indigo-500'
                          : 'hover:bg-slate-900/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">
                              {maskName(
                                cand.parsedResume.contactInfo.name,
                                piiMasked
                              )}
                            </span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
                              {cand.fileFormat}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {cand.parsedResume.totalYearsExperience}{' '}
                            {t.pipeline.yrsExp} •{' '}
                            {maskEmail(
                              cand.parsedResume.contactInfo.email,
                              piiMasked
                            )}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tierBadgeStyle}`}
                          >
                            {cand.evaluation.tier} (
                            {cand.evaluation.overallScore}%)
                          </span>
                        </div>
                      </div>

                      {/* Mini justification preview */}
                      <p className="text-xs text-slate-300/90 line-clamp-2 mt-2 leading-relaxed">
                        {cand.evaluation.justificationSummary}
                      </p>

                      {/* Stack & False Positive Pills */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {prodSkills.slice(0, 4).map((s) => (
                          <span
                            key={s.name}
                            className="rounded bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300"
                          >
                            ✓ {s.name} ({t.pipeline.prodShort})
                          </span>
                        ))}
                        {tutorialSkills.slice(0, 2).map((s) => (
                          <span
                            key={s.name}
                            className="rounded bg-rose-500/10 border border-rose-500/25 px-1.5 py-0.5 text-[10px] font-medium text-rose-300"
                          >
                            ⚠ {s.name} ({t.pipeline.tutorialShort})
                          </span>
                        ))}
                      </div>

                      {/* Bottom Orca status bar */}
                      <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="flex items-center gap-1 text-indigo-300">
                          <Workflow className="h-3 w-3" />
                          {cand.orcaWorkflow.hiringManagerHandoff.status ===
                          'Pushed to Hiring Manager'
                            ? t.pipeline.hmNotified
                            : cand.orcaWorkflow.communicationStaging.status ===
                              'Sent to Candidate'
                            ? t.pipeline.outreachSent
                            : cand.evaluation.tier === 'Tier A'
                            ? t.pipeline.hmCardReady
                            : t.pipeline.outreachStaged}
                        </span>
                        <span className="font-mono">
                          {formatProcessingTime(
                            cand.orcaWorkflow.processingTimeMs
                          )}{' '}
                          {t.pipeline.parseTime}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Candidate Deep-Dive Inspector */}
          <div className="lg:col-span-7">
            {selectedCandidate ? (
              <CandidateInspector
                candidate={selectedCandidate}
                activeJob={activeJob}
                lang={lang}
                apiKey={geminiApiKey}
                piiMasked={piiMasked}
                onTogglePiiMask={() => setPiiMasked((p) => !p)}
                onPushHiringManagerCard={handlePushHiringManagerCard}
                onSendOutreachEmail={handleSendOutreachEmail}
                onDeleteCandidate={handleDeleteCandidate}
                onApplyOptimizedResume={handleApplyOptimizedResume}
              />
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-12 text-center">
                <p className="text-sm text-slate-400">
                  {t.pipeline.selectPrompt}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Job Description Modal */}
      <JobDescriptionModal
        isOpen={isJdModalOpen}
        initialMode={jdModalInitialMode}
        lang={lang}
        onClose={() => setIsJdModalOpen(false)}
        jobs={jobs}
        activeJob={activeJob}
        apiKey={geminiApiKey}
        onSelectJob={(jobId) => {
          setActiveJobId(jobId);
          const found = jobs.find((j) => j.id === jobId);
          if (found) handleReevaluateAllForActiveJob(found, lang);
        }}
        onCreateJob={(newJob) => {
          setJobs((prev) => [newJob, ...prev]);
          setActiveJobId(newJob.id);
          handleReevaluateAllForActiveJob(newJob, lang);
          showToast(
            `${t.toasts.newJobCreated} [${newJob.code}] "${newJob.title}" ${t.toasts.createdAndActivated}`
          );
        }}
      />

      {/* Paste Custom Resume Modal */}
      {isPasteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-[#0d1322] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                {t.modals.pasteResume.title}
              </h3>
              <button
                onClick={() => setIsPasteModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCustomPasteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {t.modals.pasteResume.fileNameLabel}
                </label>
                <input
                  type="text"
                  value={customFileName}
                  onChange={(e) => setCustomFileName(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {t.modals.pasteResume.contentLabel}
                </label>
                <textarea
                  rows={9}
                  required
                  placeholder={
                    lang === 'pt'
                      ? `CARLOS SILVA\nDesenvolvedor Full Stack com mais de 5 anos de experiência\nEmail: carlos.silva@email.com\n\nEXPERIÊNCIA\nDesenvolvedor Fullstack Sênior — TechCorp (2021 - Atual | 5 anos)\n- Desenvolvimento de APIs RESTful com Java, Spring Boot, React, PostgreSQL, Redis, Kafka e AWS...`
                      : `ALEX MERCER\nSenior Distributed Systems Engineer\nEmail: alex.mercer@cloudscale.io\n\nEXPERIENCE\nStaff Backend Engineer — StreamCore (2020 - Present | 6.0 years)\n- Architected Go, Rust, and Kafka microservices handling 50,000 RPS on AWS EKS with PostgreSQL and Redis...`
                  }
                  value={customResumeText}
                  onChange={(e) => setCustomResumeText(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-xs text-white font-mono"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPasteModalOpen(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300 cursor-pointer"
                >
                  {t.modals.pasteResume.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.modals.pasteResume.submitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gemini API Key Configuration Modal */}
      {isApiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0d1322] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">
                  {t.modals.apiKey.title}
                </h3>
              </div>
              <button
                onClick={() => setIsApiModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t.modals.apiKey.desc1}{' '}
              <strong className="text-indigo-300">
                {t.modals.apiKey.engineName}
              </strong>{' '}
              {t.modals.apiKey.desc2}
              <code className="text-indigo-300">gemini-2.5-flash</code>
              {t.modals.apiKey.desc3}
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {t.modals.apiKey.inputLabel}
              </label>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setGeminiApiKey('');
                  setIsApiModalOpen(false);
                  showToast(t.toasts.usingLocalEngine);
                }}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 cursor-pointer"
              >
                {t.modals.apiKey.localFallbackBtn}
              </button>
              <button
                onClick={() => {
                  setIsApiModalOpen(false);
                  showToast(
                    geminiApiKey.trim()
                      ? t.toasts.geminiActivated
                      : t.toasts.usingLocalEngine
                  );
                }}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                {t.modals.apiKey.saveBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
