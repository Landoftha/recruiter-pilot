import test from 'node:test';
import assert from 'node:assert/strict';

import {
  extractYearsOfExperience,
  evaluateResumeLocally,
  buildOrcaWorkflowState,
  processResumeSubmission,
  formatProcessingTime,
} from '@/lib/evaluationEngine';
import { parseJobDescriptionLocally } from '@/lib/jdParser';
import { optimizeResumeLocally } from '@/lib/atsBeaterEngine';
import { maskEmail, maskName, maskUrl } from '@/lib/privacy';
import {
  INITIAL_CANDIDATES,
  INITIAL_JOB_DESCRIPTIONS,
} from '@/data/mockRecruitmentData';

test('extractYearsOfExperience: reconhece frases em português e evita falso positivo de "internos"', () => {
  assert.equal(
    extractYearsOfExperience(
      'Desenvolvedor Full Stack com mais de 4 anos de experiência em sistemas internos e APIs REST.'
    ),
    4
  );
  assert.equal(
    extractYearsOfExperience(
      'Engenheira de Software com experiência sólida de 6,5 anos atuando em integrações internas.'
    ),
    6.5
  );
  assert.equal(
    extractYearsOfExperience(
      'Profissional com mais de cinco anos de atuação em desenvolvimento backend.'
    ),
    5
  );
  assert.equal(
    extractYearsOfExperience(
      'Senior Distributed Systems Engineer with 7.5 years of production experience.'
    ),
    7.5
  );
  assert.equal(
    extractYearsOfExperience(
      'Estagiário de TI em bootcamp sem experiência prévia em produção.'
    ),
    1.2
  );
});

test('evaluateResumeLocally: distingue produção real (Tier A) de keyword-stuffing tutorial (Tier C)', () => {
  const distSysJob = INITIAL_JOB_DESCRIPTIONS.find(
    (j) => j.id === 'jd-dist-sys'
  )!;

  const strongResume = `SOFIA LINDQVIST
Principal Distributed Systems Engineer
Email: sofia@example.com | Location: Remote
7.5 years of production experience building Go, Rust, TypeScript microservices with gRPC, Kafka, PostgreSQL, Redis, ClickHouse, Kubernetes, AWS, Terraform, OpenTelemetry.
Principal Platform Engineer — NordPay Core (2021 - Present | 5.0 years)
- Architected 24 production Go and Rust microservices over gRPC and Kafka handling 85,000 RPS across multi-region AWS EKS with Terraform and ClickHouse.`;

  const strongResult = evaluateResumeLocally(
    strongResume,
    'Sofia.pdf',
    distSysJob,
    'pt'
  );
  assert.equal(strongResult.evaluation.tier, 'Tier A');
  assert.ok(strongResult.evaluation.overallScore >= 82);
  assert.equal(strongResult.evaluation.falsePositivesCaught.length, 0);

  const tutorialTrapResume = `DEREK VANCE
Software Developer
Email: derek@example.com
TECHNICAL SKILLS: Go, Rust, Kafka, gRPC, Kubernetes, AWS, Terraform, PostgreSQL, Redis
EXPERIENCE
IT Support Intern — Local Corp (2025 - Present | 0.8 years)
- Maintained Excel macros and password resets.
COURSEWORK & TUTORIALS
- Followed a Coursera tutorial with Go, Kafka, gRPC, PostgreSQL, Redis on local Minikube and Udemy Terraform template on t2.micro.`;

  const trapResult = evaluateResumeLocally(
    tutorialTrapResume,
    'Derek.txt',
    distSysJob,
    'pt'
  );
  assert.equal(trapResult.evaluation.tier, 'Tier C');
  assert.ok(trapResult.evaluation.falsePositivesCaught.length >= 2);
});

test('parseJobDescriptionLocally: extrai código, título, stack e senioridade de texto colado', () => {
  const rawJd = `Sobre a vaga
Buscamos uma pessoa Desenvolvedora Fullstack Sênior para atuar com Java, Spring Boot, React, PostgreSQL, Kafka, Docker e Kubernetes na AWS.
Requisitos:
- Mais de 5 anos de experiência em desenvolvimento de APIs RESTful e microsserviços.
Ref: NOVA-2026`;

  const parsed = parseJobDescriptionLocally(rawJd);
  assert.equal(parsed.code, 'NOVA-2026');
  assert.equal(parsed.seniorityLevel, 'Senior');
  assert.equal(parsed.minYearsExperience, 5);
  assert.ok(parsed.requiredStack.languages.includes('Java'));
  assert.ok(parsed.requiredStack.frameworks.includes('Spring Boot'));
  assert.ok(parsed.requiredStack.frameworks.includes('React'));
  assert.ok(parsed.requiredStack.databases.includes('PostgreSQL'));
  assert.ok(parsed.requiredStack.cloudAndInfra.includes('Kubernetes'));
  assert.ok(parsed.requiredStack.cloudAndInfra.includes('AWS'));
});

test('optimizeResumeLocally: respeita estritamente palavras-chave selecionadas e projeta melhoria', () => {
  const activeJob = INITIAL_JOB_DESCRIPTIONS[0];
  const candidate = INITIAL_CANDIDATES[2]; // Priya Nair (Tier B)

  const withoutSelection = optimizeResumeLocally(
    candidate,
    activeJob,
    [],
    'pt'
  );
  assert.equal(withoutSelection.incorporatedKeywords.length, 0);
  assert.ok(withoutSelection.missingKeywords.length > 0);

  const chosenSkill = withoutSelection.missingKeywords[0];
  const withSelection = optimizeResumeLocally(
    candidate,
    activeJob,
    [chosenSkill],
    'pt'
  );
  assert.deepEqual(withSelection.incorporatedKeywords, [chosenSkill]);
  assert.ok(withSelection.fullOptimizedResumeText.includes(chosenSkill));
  assert.ok(withSelection.projectedScore >= withSelection.currentScore);
});

test('buildOrcaWorkflowState e utilitários de privacidade LGPD/GDPR', () => {
  const job = INITIAL_JOB_DESCRIPTIONS[0];
  const cand = INITIAL_CANDIDATES[0];
  const workflow = buildOrcaWorkflowState(
    cand.parsedResume,
    cand.evaluation,
    job,
    3100,
    'pt'
  );

  assert.equal(workflow.withinSla15s, true);
  assert.equal(workflow.hiringManagerHandoff.eligible, true);
  assert.equal(workflow.communicationStaging.status, 'Auto-Drafted');

  assert.equal(maskEmail('joao.silva@empresa.com', true), 'jo***@empresa.com');
  assert.equal(maskEmail('joao.silva@empresa.com', false), 'joao.silva@empresa.com');
  assert.equal(maskName('Maria Souza', true), 'Maria S. [PII Masked]');
  assert.equal(
    maskUrl('https://github.com/usuario-real', true),
    'https://github.com/[redacted-id]'
  );
});

test('processResumeSubmission: mede tempo real sem piso artificial de 1,42s e formata latência', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const job = INITIAL_JOB_DESCRIPTIONS[0];
    const result = await processResumeSubmission({
      rawText:
        'ANA COSTA\nDesenvolvedora Full Stack Sênior com 5 anos de experiência\nJava, Spring Boot, React, PostgreSQL, Docker, Kubernetes, AWS.',
      fileName: 'Ana_Costa.txt',
      fileFormat: 'TXT',
      job,
      lang: 'pt',
    });

    assert.equal(
      result.evaluation.evaluatedBy,
      'Antigravity Contextual Engine (Local)'
    );
    assert.ok(result.orcaWorkflow.processingTimeMs >= 1);
    assert.ok(
      result.orcaWorkflow.processingTimeMs < 1420,
      `Esperado tempo real (<1420ms), recebido ${result.orcaWorkflow.processingTimeMs}ms`
    );
    assert.equal(formatProcessingTime(12), '12ms');
    assert.equal(formatProcessingTime(0.2), '1ms');
    assert.equal(formatProcessingTime(1420), '1.42s');
  } finally {
    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    }
  }
});
