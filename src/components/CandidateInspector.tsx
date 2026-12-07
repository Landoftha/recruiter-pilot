'use client';

import React, { useState, useEffect } from 'react';
import {
  CandidateApplication,
  JobDescription,
  TechSkillItem,
} from '@/types/recruitment';
import { maskEmail, maskName, maskUrl } from '@/lib/privacy';
import { formatProcessingTime } from '@/lib/format';
import { Language, TRANSLATIONS } from '@/lib/i18n';
import {
  AtsOptimizationResult,
  optimizeResumeLocally,
} from '@/lib/atsBeaterEngine';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Database,
  Download,
  FileJson,
  FileText,
  GitBranch,
  Globe,
  Layers,
  Lock,
  Mail,
  RefreshCw,
  Send,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
  Workflow,
  Zap,
} from 'lucide-react';

interface CandidateInspectorProps {
  candidate: CandidateApplication;
  activeJob: JobDescription;
  lang: Language;
  apiKey?: string;
  piiMasked: boolean;
  onTogglePiiMask: () => void;
  onPushHiringManagerCard: (candidateId: string) => void;
  onSendOutreachEmail: (
    candidateId: string,
    subject: string,
    body: string
  ) => void;
  onDeleteCandidate: (candidateId: string) => void;
  onApplyOptimizedResume: (
    candidateId: string,
    optimizedText: string
  ) => Promise<void>;
}

export function CandidateInspector({
  candidate,
  activeJob,
  lang,
  apiKey,
  piiMasked,
  onTogglePiiMask,
  onPushHiringManagerCard,
  onSendOutreachEmail,
  onDeleteCandidate,
  onApplyOptimizedResume,
}: CandidateInspectorProps) {
  const t = TRANSLATIONS[lang].inspector;

  const [activeTab, setActiveTab] = useState<
    'evaluation' | 'orca' | 'schema' | 'privacy' | 'optimizer'
  >('evaluation');
  const [schemaView, setSchemaView] = useState<'json' | 'timeline' | 'raw'>(
    'json'
  );
  const [copiedJson, setCopiedJson] = useState(false);

  // ATS Beater Optimizer state
  const [selectedMissingKeywords, setSelectedMissingKeywords] = useState<
    string[]
  >([]);
  const [optimization, setOptimization] =
    useState<AtsOptimizationResult | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isTestingOptimized, setIsTestingOptimized] = useState(false);
  const [copiedOptimized, setCopiedOptimized] = useState(false);

  const [emailSubject, setEmailSubject] = useState(
    candidate.orcaWorkflow.communicationStaging.subject
  );
  const [emailBody, setEmailBody] = useState(
    candidate.orcaWorkflow.communicationStaging.body
  );

  useEffect(() => {
    setEmailSubject(candidate.orcaWorkflow.communicationStaging.subject);
    setEmailBody(candidate.orcaWorkflow.communicationStaging.body);
  }, [
    candidate.id,
    candidate.orcaWorkflow.communicationStaging.subject,
    candidate.orcaWorkflow.communicationStaging.body,
  ]);

  useEffect(() => {
    setSelectedMissingKeywords([]);
    setOptimization(optimizeResumeLocally(candidate, activeJob, [], lang));
  }, [candidate, activeJob, lang]);

  const handleToggleMissingKeyword = (kw: string) => {
    setSelectedMissingKeywords((prev) => {
      const next = prev.includes(kw)
        ? prev.filter((item) => item !== kw)
        : [...prev, kw];
      setOptimization(optimizeResumeLocally(candidate, activeJob, next, lang));
      return next;
    });
  };

  const handleRunOptimizer = async () => {
    setIsOptimizing(true);
    try {
      const res = await fetch('/api/optimize-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate,
          job: activeJob,
          selectedMissingKeywords,
          apiKey: apiKey?.trim() || undefined,
          lang,
        }),
      });
      const data = await res.json();
      if (res.ok && data.optimization) {
        setOptimization(data.optimization);
      }
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleCopyOptimized = () => {
    if (!optimization) return;
    navigator.clipboard.writeText(optimization.fullOptimizedResumeText);
    setCopiedOptimized(true);
    setTimeout(() => setCopiedOptimized(false), 2000);
  };

  const handleDownloadOptimized = () => {
    if (!optimization) return;
    const blob = new Blob([optimization.fullOptimizedResumeText], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${candidate.parsedResume.contactInfo.name.replace(
      /\s+/g,
      '_'
    )}_ATS_Otimizado.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSimulateNewScore = async () => {
    if (!optimization) return;
    setIsTestingOptimized(true);
    try {
      await onApplyOptimizedResume(
        candidate.id,
        optimization.fullOptimizedResumeText
      );
      setActiveTab('evaluation');
    } finally {
      setIsTestingOptimized(false);
    }
  };

  const { parsedResume, evaluation, orcaWorkflow } = candidate;

  const tierStyles = {
    'Tier A': {
      badge:
        'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 ring-1 ring-emerald-500/30',
      ring: 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10',
      bar: 'bg-emerald-500',
    },
    'Tier B': {
      badge:
        'bg-amber-500/15 text-amber-300 border-amber-500/40 ring-1 ring-amber-500/30',
      ring: 'text-amber-400 border-amber-500/50 bg-amber-500/10',
      bar: 'bg-amber-500',
    },
    'Tier C': {
      badge:
        'bg-rose-500/15 text-rose-300 border-rose-500/40 ring-1 ring-rose-500/30',
      ring: 'text-rose-400 border-rose-500/50 bg-rose-500/10',
      bar: 'bg-rose-500',
    },
  }[evaluation.tier];

  const depthBadge = (depth: TechSkillItem['usageDepth']) => {
    if (depth === 'Production Scale') {
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    }
    if (depth === 'Commercial Project') {
      return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
    }
    return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(parsedResume, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(parsedResume, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${parsedResume.contactInfo.name.replace(
      /\s+/g,
      '_'
    )}_Standardized_Schema.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-[#0d1322] shadow-xl overflow-hidden flex flex-col">
      {/* Top Candidate Banner */}
      <div className="border-b border-slate-800/80 bg-gradient-to-r from-slate-900/90 via-[#11192e] to-slate-900/90 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-white tracking-tight">
                {maskName(parsedResume.contactInfo.name, piiMasked)}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${tierStyles.badge}`}
              >
                <Award className="h-3.5 w-3.5" />
                {evaluation.tier} — {t.tierLabels[evaluation.tier]}
              </span>
              <span className="rounded-md bg-slate-800 border border-slate-700 px-2 py-0.5 text-[11px] font-mono text-slate-300">
                {candidate.fileFormat}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 border border-indigo-500/30 px-2 py-0.5 text-[11px] text-indigo-300">
                <Clock className="h-3 w-3" />
                {formatProcessingTime(orcaWorkflow.processingTimeMs)} ({t.slaLabel})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-slate-500" />
                {maskEmail(parsedResume.contactInfo.email, piiMasked)}
              </span>
              {parsedResume.contactInfo.location && (
                <span className="flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5 text-slate-500" />
                  {parsedResume.contactInfo.location}
                </span>
              )}
              {parsedResume.contactInfo.github && (
                <span className="flex items-center gap-1 text-indigo-300 font-mono text-[11px]">
                  <GitBranch className="h-3.5 w-3.5" />
                  {maskUrl(parsedResume.contactInfo.github, piiMasked)}
                </span>
              )}
              <span className="text-slate-300 font-medium">
                • {parsedResume.totalYearsExperience} {t.commercialExp} (
                {t.targetExp} {activeJob.minYearsExperience}+{' '}
                {TRANSLATIONS[lang].header.yrs})
              </span>
            </div>
          </div>

          {/* Score Badge */}
          <div className="flex items-center gap-3">
            <div
              className={`flex h-16 w-16 flex-col items-center justify-center rounded-2xl border-2 ${tierStyles.ring}`}
            >
              <span className="text-xl font-extrabold leading-none">
                {evaluation.overallScore}
              </span>
              <span className="text-[9px] uppercase tracking-wider opacity-80 mt-0.5">
                {t.matchLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Scale Indicators Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
            {t.scaleIndicatorsLabel}
          </span>
          {parsedResume.scaleIndicators.map((ind, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-950/70 border border-slate-800 px-2.5 py-1 text-xs text-slate-200"
            >
              <Zap className="h-3 w-3 text-amber-400" />
              {ind}
            </span>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap border-b border-slate-800/80 bg-slate-950/50 px-4">
        <button
          onClick={() => setActiveTab('evaluation')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition cursor-pointer ${
            activeTab === 'evaluation'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {t.tabs.evaluation}
        </button>

        <button
          onClick={() => setActiveTab('orca')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition cursor-pointer ${
            activeTab === 'orca'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Workflow className="h-3.5 w-3.5" />
          {t.tabs.orca}
          {orcaWorkflow.hiringManagerHandoff.eligible &&
            orcaWorkflow.hiringManagerHandoff.status === 'Ready to Push' && (
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
        </button>

        <button
          onClick={() => setActiveTab('schema')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition cursor-pointer ${
            activeTab === 'schema'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileJson className="h-3.5 w-3.5" />
          {t.tabs.schema}
        </button>

        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition cursor-pointer ${
            activeTab === 'privacy'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {t.tabs.privacy}
        </button>

        <button
          onClick={() => setActiveTab('optimizer')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition cursor-pointer ${
            activeTab === 'optimizer'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wand2 className="h-3.5 w-3.5 text-cyan-400" />
          {t.tabs.optimizer}
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-5 space-y-6">
        {activeTab === 'evaluation' && (
          <>
            {/* AI Justification Summary Box (PRD 5.2) */}
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.evalTab.aiSummaryTitle}
                </span>
                <span className="text-[11px] font-mono text-indigo-300/80">
                  {t.evalTab.engineLabel} {evaluation.evaluatedBy}
                </span>
              </div>
              <p className="text-sm text-slate-100 leading-relaxed">
                {evaluation.justificationSummary}
              </p>
            </div>

            {/* False Positives Caught Alert (PRD Goal 2) */}
            {evaluation.falsePositivesCaught.length > 0 && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                  {t.evalTab.falsePositivesBanner}
                </div>
                <ul className="space-y-1 text-xs text-rose-100/90 list-disc list-inside">
                  {evaluation.falsePositivesCaught.map((fp, i) => (
                    <li key={i}>{fp}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 4 Sub-Score Metric Bars */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  label: t.evalTab.subScores.stackAlignment,
                  val: evaluation.subScores.stackAlignment,
                },
                {
                  label: t.evalTab.subScores.architecturalDepth,
                  val: evaluation.subScores.architecturalDepth,
                },
                {
                  label: t.evalTab.subScores.productionScale,
                  val: evaluation.subScores.productionScale,
                },
                {
                  label: t.evalTab.subScores.seniorityMatch,
                  val: evaluation.subScores.seniorityMatch,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-400">{item.label}</span>
                    <span className="font-bold text-white">{item.val}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${tierStyles.bar}`}
                      style={{ width: `${item.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Semantic Requirement Matrix */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.evalTab.semanticMatrixTitle} {activeJob.code})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {evaluation.semanticFindings.map((finding, idx) => {
                  const statusColor =
                    finding.status === 'Production Verified'
                      ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300'
                      : finding.status === 'Transferable / Partial'
                      ? 'border-amber-500/30 bg-amber-500/5 text-amber-300'
                      : finding.status ===
                        'Tutorial Only (False Positive Caught)'
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                      : 'border-slate-800 bg-slate-900/40 text-slate-400';

                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border p-3 ${statusColor}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold text-white">
                          {finding.skillOrRequirement}
                        </span>
                        <span className="rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-black/30">
                          {t.semanticStatusLabels[finding.status]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300/90 leading-snug">
                        {finding.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Deep Core Tech Stack Categorization (PRD 5.1) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t.evalTab.coreStackTitle}
                </h3>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1 text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {t.usageDepthLabels['Production Scale']}
                  </span>
                  <span className="flex items-center gap-1 text-cyan-300">
                    <span className="h-2 w-2 rounded-full bg-cyan-400" />
                    {t.usageDepthLabels['Commercial Project']}
                  </span>
                  <span className="flex items-center gap-1 text-rose-300">
                    <span className="h-2 w-2 rounded-full bg-rose-400" />
                    {t.usageDepthLabels['Tutorial / Academic']}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: t.evalTab.categories.languages,
                    icon: Code2,
                    items: parsedResume.coreTechStack.languages,
                  },
                  {
                    title: t.evalTab.categories.frameworks,
                    icon: Layers,
                    items: parsedResume.coreTechStack.frameworks,
                  },
                  {
                    title: t.evalTab.categories.databases,
                    icon: Database,
                    items: parsedResume.coreTechStack.databases,
                  },
                  {
                    title: t.evalTab.categories.cloudAndInfra,
                    icon: Server,
                    items: parsedResume.coreTechStack.cloudAndInfra,
                  },
                ].map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <div
                      key={cat.title}
                      className="rounded-xl border border-slate-800 bg-slate-900/40 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                        <Icon className="h-4 w-4 text-indigo-400" />
                        {cat.title}
                      </div>
                      {cat.items.length === 0 ? (
                        <p className="text-xs text-slate-500 italic">
                          {t.evalTab.noTechExtracted}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {cat.items.map((skill) => (
                            <div
                              key={skill.name}
                              className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white">
                                  {skill.name}{' '}
                                  <span className="font-normal text-slate-400">
                                    ({skill.yearsUsed}{' '}
                                    {TRANSLATIONS[lang].header.yrs})
                                  </span>
                                </span>
                                <span
                                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${depthBadge(
                                    skill.usageDepth
                                  )}`}
                                >
                                  {t.usageDepthLabels[skill.usageDepth]}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-1">
                                {skill.contextEvidence}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'orca' && (
          <div className="space-y-6">
            {/* Orca Pipeline Stepper */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t.orcaTab.telemetryTitle}{' '}
                  <span className="text-indigo-400 font-mono">
                    {orcaWorkflow.workflowId}
                  </span>
                  )
                </span>
                <span className="text-xs text-emerald-400 font-medium">
                  {t.orcaTab.outreachSla} {orcaWorkflow.timeToOutreachHours}h{' '}
                  {t.orcaTab.goal24h}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { label: t.orcaTab.steps.s1, done: true },
                  { label: t.orcaTab.steps.s2, done: true },
                  { label: t.orcaTab.steps.s3, done: true },
                  {
                    label: t.orcaTab.steps.s4,
                    done:
                      orcaWorkflow.hiringManagerHandoff.status ===
                      'Pushed to Hiring Manager',
                    active:
                      orcaWorkflow.hiringManagerHandoff.eligible &&
                      orcaWorkflow.hiringManagerHandoff.status ===
                        'Ready to Push',
                  },
                  {
                    label: t.orcaTab.steps.s5,
                    done:
                      orcaWorkflow.communicationStaging.status ===
                      'Sent to Candidate',
                    active:
                      orcaWorkflow.communicationStaging.status ===
                      'Auto-Drafted',
                  },
                ].map((step) => (
                  <div
                    key={step.label}
                    className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${
                      step.done
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : step.active
                        ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200'
                        : 'border-slate-800 bg-slate-950/50 text-slate-500'
                    }`}
                  >
                    {step.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Hiring Manager Hand-off Card (PRD 5.3) */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                      {t.orcaTab.hmCardTitle}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        orcaWorkflow.hiringManagerHandoff.status ===
                        'Pushed to Hiring Manager'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : orcaWorkflow.hiringManagerHandoff.eligible
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {t.orcaTab.hmStatus[orcaWorkflow.hiringManagerHandoff.status]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {t.orcaTab.recipientLabel}{' '}
                    <strong className="text-slate-200">
                      {orcaWorkflow.hiringManagerHandoff.managerName}
                    </strong>{' '}
                    {t.orcaTab.viaLabel}{' '}
                    <span className="font-mono text-indigo-300">
                      {orcaWorkflow.hiringManagerHandoff.managerChannel}
                    </span>
                  </p>
                </div>

                {orcaWorkflow.hiringManagerHandoff.status !==
                  'Pushed to Hiring Manager' && (
                  <button
                    onClick={() => onPushHiringManagerCard(candidate.id)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-emerald-950/50 transition cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {orcaWorkflow.hiringManagerHandoff.eligible
                      ? t.orcaTab.pushTierABtn
                      : t.orcaTab.forceEscalateBtn}
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-950/80 p-4 space-y-3 font-sans">
                <p className="text-sm font-bold text-white">
                  {orcaWorkflow.hiringManagerHandoff.cardHeadline}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {orcaWorkflow.hiringManagerHandoff.architecturalFitNote}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-emerald-400">
                      {t.orcaTab.verifiedStrengths}
                    </span>
                    <ul className="mt-1 space-y-1 text-xs text-slate-300 list-disc list-inside">
                      {orcaWorkflow.hiringManagerHandoff.keyStrengths.map(
                        (str, i) => (
                          <li key={i}>{str}</li>
                        )
                      )}
                    </ul>
                  </div>
                  {orcaWorkflow.hiringManagerHandoff.interviewFocusAreas
                    .length > 0 && (
                    <div>
                      <span className="text-[11px] font-semibold uppercase text-indigo-400">
                        {t.orcaTab.interviewProbes}
                      </span>
                      <ul className="mt-1 space-y-1 text-xs text-slate-300 list-disc list-inside">
                        {orcaWorkflow.hiringManagerHandoff.interviewFocusAreas.map(
                          (area, i) => (
                            <li key={i}>{area}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Communication Staging (PRD 5.3) */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                      {t.orcaTab.commStagingTitle}{' '}
                      {t.orcaTab.commType[orcaWorkflow.communicationStaging.type]}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        orcaWorkflow.communicationStaging.status ===
                        'Sent to Candidate'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-indigo-500/20 text-indigo-300'
                      }`}
                    >
                      {
                        t.orcaTab.commStatus[
                          orcaWorkflow.communicationStaging.status
                        ]
                      }
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {t.orcaTab.toLabel}{' '}
                    <span className="font-mono text-slate-200">
                      {maskEmail(
                        orcaWorkflow.communicationStaging.recipientEmail,
                        piiMasked
                      )}
                    </span>
                    {orcaWorkflow.communicationStaging
                      .technicalChallengeTopic && (
                      <span className="ml-2 text-indigo-300">
                        • {t.orcaTab.attachedAssessment}{' '}
                        {
                          orcaWorkflow.communicationStaging
                            .technicalChallengeTopic
                        }
                      </span>
                    )}
                  </p>
                </div>

                <button
                  onClick={() =>
                    onSendOutreachEmail(candidate.id, emailSubject, emailBody)
                  }
                  disabled={
                    orcaWorkflow.communicationStaging.status ===
                    'Sent to Candidate'
                  }
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    orcaWorkflow.communicationStaging.status ===
                    'Sent to Candidate'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/50 cursor-pointer'
                  }`}
                >
                  {orcaWorkflow.communicationStaging.status ===
                  'Sent to Candidate' ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t.orcaTab.dispatchedBtn} (
                      {orcaWorkflow.communicationStaging.sentAt})
                    </>
                  ) : (
                    <>
                      <Mail className="h-3.5 w-3.5" />
                      {t.orcaTab.approveSendBtn}
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    {t.orcaTab.subjectLabel}
                  </label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    {t.orcaTab.bodyLabel}
                  </label>
                  <textarea
                    rows={8}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs text-slate-200 leading-relaxed font-sans focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Orca Audit Log */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.orcaTab.auditLogTitle}
              </span>
              <div className="space-y-1.5">
                {orcaWorkflow.auditTrail.map((log, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-2.5 text-xs border-l-2 border-indigo-500/40 pl-3 py-0.5"
                  >
                    <span className="font-mono text-[11px] text-slate-500 shrink-0">
                      [{log.timestamp}]
                    </span>
                    <span className="font-semibold text-indigo-300 shrink-0">
                      {log.actor}:
                    </span>
                    <span className="text-slate-300">{log.event}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'schema' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setSchemaView('json')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    schemaView === 'json'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {t.schemaTab.jsonBtn}
                </button>
                <button
                  onClick={() => setSchemaView('timeline')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    schemaView === 'timeline'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {t.schemaTab.timelineBtn}
                </button>
                <button
                  onClick={() => setSchemaView('raw')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    schemaView === 'raw'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {t.schemaTab.rawBtn} ({candidate.fileFormat})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyJson}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 transition cursor-pointer"
                >
                  {copiedJson ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      {t.schemaTab.copiedBtn}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t.schemaTab.copyBtn}
                    </>
                  )}
                </button>
                <button
                  onClick={handleDownloadJson}
                  className="flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-300 hover:bg-indigo-500/20 transition cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.schemaTab.exportBtn}
                </button>
              </div>
            </div>

            {schemaView === 'json' && (
              <pre className="max-h-[460px] overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs font-mono text-indigo-200 leading-relaxed">
                {JSON.stringify(parsedResume, null, 2)}
              </pre>
            )}

            {schemaView === 'timeline' && (
              <div className="space-y-4">
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {t.schemaTab.computedHistory} (
                    {parsedResume.totalYearsExperience} {t.schemaTab.totalYrs})
                  </h4>
                  {parsedResume.employmentTimeline.map((job, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-white">
                            {job.role} —{' '}
                            <span className="text-indigo-300">
                              {job.company}
                            </span>
                          </p>
                          <p className="text-xs text-slate-400">
                            {job.architecturalContext}
                          </p>
                        </div>
                        <span className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-mono text-slate-200">
                          {job.startDate} – {job.endDate} ({job.durationYears}{' '}
                          {TRANSLATIONS[lang].header.yrs})
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
                        {job.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {t.schemaTab.notableProjects}
                  </h4>
                  {parsedResume.notableProjects.map((proj, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">
                          {proj.title}
                        </span>
                        <span className="rounded bg-indigo-500/15 px-2.5 py-0.5 text-xs text-indigo-300">
                          {proj.architectureType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{proj.summary}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.scaleIndicators.map((s, i) => (
                          <span
                            key={i}
                            className="rounded bg-slate-950 border border-slate-800 px-2 py-0.5 text-[11px] text-amber-300"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {schemaView === 'raw' && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-indigo-400" />
                    {t.schemaTab.sourceFile}{' '}
                    <strong className="text-white">{candidate.fileName}</strong>
                  </span>
                  <span>
                    {t.schemaTab.formatLabel} {candidate.fileFormat}
                  </span>
                </div>
                <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap text-xs font-mono text-slate-300 leading-relaxed">
                  {candidate.rawText}
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'privacy' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  {t.privacyTab.bannerTitle}
                </div>
                <p className="text-xs text-slate-300">
                  {t.privacyTab.bannerDesc1}{' '}
                  <strong className="text-white">
                    {candidate.compliance.dataRetentionDays}{' '}
                    {t.privacyTab.days}
                  </strong>
                  .
                </p>
              </div>
              <button
                onClick={onTogglePiiMask}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-indigo-400" />
                {piiMasked
                  ? t.privacyTab.disableMaskBtn
                  : t.privacyTab.enableMaskBtn}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                <span className="text-[11px] uppercase text-slate-400">
                  {t.privacyTab.statusCardTitle}
                </span>
                <p className="text-sm font-bold text-emerald-400 mt-1">
                  {t.privacyTab.statusCardVal}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                <span className="text-[11px] uppercase text-slate-400">
                  {t.privacyTab.retentionCardTitle}
                </span>
                <p className="text-sm font-bold text-white mt-1">
                  {candidate.compliance.dataRetentionDays}{' '}
                  {t.privacyTab.retentionCardVal}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                <span className="text-[11px] uppercase text-slate-400">
                  {t.privacyTab.blindModeTitle}
                </span>
                <p className="text-sm font-bold text-indigo-300 mt-1">
                  {piiMasked
                    ? t.privacyTab.blindActive
                    : t.privacyTab.blindStandard}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300">
                  {t.privacyTab.erasureTitle}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  {t.privacyTab.erasureDesc}
                </p>
              </div>
              <button
                onClick={() => onDeleteCandidate(candidate.id)}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.privacyTab.purgeBtn}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'optimizer' && optimization && (
          <div className="space-y-5">
            {/* Banner + Score Projection */}
            <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-indigo-500/10 via-cyan-500/10 to-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
                  <Wand2 className="h-4 w-4" />
                  {t.optimizerTab.bannerTitle}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {t.optimizerTab.bannerDesc}
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5">
                <div className="text-center">
                  <span className="block text-[10px] uppercase text-slate-400">
                    {t.optimizerTab.currentScoreLabel}
                  </span>
                  <span className="text-lg font-extrabold text-slate-200">
                    {optimization.currentScore}%
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-cyan-400" />
                <div className="text-center">
                  <span className="block text-[10px] uppercase text-emerald-400">
                    {t.optimizerTab.projectedScoreLabel}
                  </span>
                  <span className="text-lg font-extrabold text-emerald-400">
                    {optimization.projectedScore}%
                  </span>
                </div>
              </div>
            </div>

            {/* Keyword Gap Selector */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
              <div>
                <span className="text-xs font-semibold text-emerald-300 block mb-1.5">
                  {t.optimizerTab.presentKeywordsTitle}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {optimization.presentKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-200"
                    >
                      ✓ {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-xs font-semibold text-amber-300 block mb-2">
                  {t.optimizerTab.missingKeywordsTitle}
                </span>
                {optimization.missingKeywords.length === 0 ? (
                  <p className="text-xs text-emerald-300">
                    {t.optimizerTab.noMissingKeywords}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {optimization.missingKeywords.map((kw) => {
                      const active = selectedMissingKeywords.includes(kw);
                      return (
                        <button
                          key={kw}
                          type="button"
                          onClick={() => handleToggleMissingKeyword(kw)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                            active
                              ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                              : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {kw}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleRunOptimizer}
                  disabled={isOptimizing}
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50"
                >
                  {isOptimizing ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      {t.optimizerTab.generatingBtn}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      {t.optimizerTab.generateBtn}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* ATS Readiness Checklist */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.optimizerTab.auditTitle}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {optimization.atsAuditChecks.map((check, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{check.label}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      {check.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Optimized Resume Output + Actions */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <span className="text-xs font-bold text-white">
                  {t.optimizerTab.previewTitle}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyOptimized}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs text-slate-200 transition cursor-pointer"
                  >
                    {copiedOptimized ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        {t.optimizerTab.copiedBtn}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        {t.optimizerTab.copyBtn}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadOptimized}
                    className="flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 text-xs text-indigo-300 transition cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t.optimizerTab.downloadBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateNewScore}
                    disabled={isTestingOptimized}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50"
                  >
                    {isTestingOptimized ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        {t.optimizerTab.testingBtn}
                      </>
                    ) : (
                      <>
                        <Zap className="h-3.5 w-3.5" />
                        {t.optimizerTab.testInEvaluatorBtn}
                      </>
                    )}
                  </button>
                </div>
              </div>
              <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap text-xs font-mono text-slate-200 leading-relaxed">
                {optimization.fullOptimizedResumeText}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
