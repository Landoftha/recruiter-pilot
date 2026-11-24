export type ResumeFileFormat = 'PDF' | 'DOCX' | 'TXT';

export type UsageDepth =
  | 'Production Scale'
  | 'Commercial Project'
  | 'Tutorial / Academic';

export type CandidateTier = 'Tier A' | 'Tier B' | 'Tier C';

export interface TechSkillItem {
  name: string;
  usageDepth: UsageDepth;
  yearsUsed: number;
  contextEvidence: string;
}

export interface EmploymentRecord {
  role: string;
  company: string;
  startDate: string;
  endDate: string;
  durationYears: number;
  architecturalContext: string;
  highlights: string[];
}

export interface NotableProject {
  title: string;
  architectureType: string;
  scaleIndicators: string[];
  throughputMetrics: string;
  technologies: string[];
  summary: string;
}

/**
 * Standardized JSON Schema per PRD Section 5.1
 */
export interface StandardizedResumeSchema {
  contactInfo: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
  };
  totalYearsExperience: number;
  employmentTimeline: EmploymentRecord[];
  coreTechStack: {
    languages: TechSkillItem[];
    frameworks: TechSkillItem[];
    databases: TechSkillItem[];
    cloudAndInfra: TechSkillItem[];
  };
  notableProjects: NotableProject[];
  scaleIndicators: string[];
}

export interface SemanticFinding {
  skillOrRequirement: string;
  status:
    | 'Production Verified'
    | 'Transferable / Partial'
    | 'Tutorial Only (False Positive Caught)'
    | 'Missing';
  explanation: string;
}

/**
 * Contextual Match Evaluation & Scoring per PRD Section 5.2
 */
export interface ContextualEvaluation {
  tier: CandidateTier;
  tierLabel: 'Strong Fit' | 'Moderate Fit' | 'Poor Fit';
  overallScore: number; // 0 - 100
  subScores: {
    stackAlignment: number;
    architecturalDepth: number;
    productionScale: number;
    seniorityMatch: number;
  };
  /** 2-3 sentence AI summary explaining why the candidate received their specific score */
  justificationSummary: string;
  semanticFindings: SemanticFinding[];
  falsePositivesCaught: string[];
  evaluatedBy: 'Google Gemini AI' | 'Antigravity Contextual Engine (Local)';
}

/**
 * Workflow Orchestration & Action Triggers (The Orca Layer) per PRD Section 5.3
 */
export interface HiringManagerHandoffCard {
  eligible: boolean;
  managerName: string;
  managerChannel: string;
  cardHeadline: string;
  keyStrengths: string[];
  architecturalFitNote: string;
  interviewFocusAreas: string[];
  status: 'Ready to Push' | 'Pushed to Hiring Manager' | 'Not Applicable';
  notifiedAt?: string;
}

export interface StagedCommunication {
  type:
    | 'Technical Assessment & Fast-Track Invite'
    | 'Targeted Architecture Screen Invite'
    | 'Polite Stack-Mismatch Update';
  recipientEmail: string;
  subject: string;
  body: string;
  technicalChallengeTopic?: string;
  status: 'Auto-Drafted' | 'Sent to Candidate';
  sentAt?: string;
}

export interface OrcaWorkflowState {
  workflowId: string;
  stage:
    | 'Ingested'
    | 'Parsed'
    | 'Contextually Scored'
    | 'HM Hand-off Triggered'
    | 'Outreach Dispatched';
  processingTimeMs: number; // Must be < 15000ms per NFR 6
  withinSla15s: boolean;
  timeToOutreachHours: number; // Target < 24h per Goal 3
  hiringManagerHandoff: HiringManagerHandoffCard;
  communicationStaging: StagedCommunication;
  auditTrail: {
    timestamp: string;
    actor: 'Antigravity Parser' | 'Antigravity Scorer' | 'Orca Orchestrator' | 'Sarah (Recruiter)';
    event: string;
  }[];
}

export interface CandidateApplication {
  id: string;
  jobId: string;
  fileName: string;
  fileFormat: ResumeFileFormat;
  rawText: string;
  submittedAt: string;
  parsedResume: StandardizedResumeSchema;
  evaluation: ContextualEvaluation;
  orcaWorkflow: OrcaWorkflowState;
  compliance: {
    gdprCompliant: boolean;
    ccpaCompliant: boolean;
    dataRetentionDays: number;
    piiMaskedByDefault?: boolean;
  };
}

export interface JobDescription {
  id: string;
  code: string;
  title: string;
  department: string;
  hiringManager: string;
  hiringManagerSlack: string;
  location: string;
  minYearsExperience: number;
  seniorityLevel: 'Mid-Level' | 'Senior' | 'Staff / Principal';
  requiredStack: {
    languages: string[];
    frameworks: string[];
    databases: string[];
    cloudAndInfra: string[];
  };
  architecturalRequirements: string[];
  scaleExpectations: string;
  summary: string;
}
