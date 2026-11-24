/**
 * Dados iniciais de demonstração (vagas e candidatos fictícios).
 *
 * ONDE PERSONALIZAR VAGAS PADRÃO:
 * Edite `INITIAL_JOB_DESCRIPTIONS` abaixo ou utilize o botão "+ Colar Nova Vaga"
 * diretamente na interface para cadastrar vagas reais em tempo de execução.
 */
import type {
  CandidateApplication,
  JobDescription,
} from '@/types/recruitment';

export const INITIAL_JOB_DESCRIPTIONS: JobDescription[] = [
  {
    id: 'jd-fullstack-java-react',
    code: 'ENG-101',
    title: 'Pessoa Desenvolvedora Fullstack Sênior (Java/Spring & React)',
    department: 'NovaCore Digital Solutions — Engenharia de Produtos & Modernização',
    hiringManager: 'Camila Andrade (Tech Manager — NovaCore Digital)',
    hiringManagerSlack: '#hiring-fullstack-sr',
    location: 'Anywhere Office / Híbrido (Brasil)',
    minYearsExperience: 5,
    seniorityLevel: 'Senior',
    requiredStack: {
      languages: ['Java', 'TypeScript', 'JavaScript', 'SQL'],
      frameworks: [
        'Spring Boot',
        'React',
        'Spring Modulith',
        'Kafka',
        'SQS/SNS',
        'single-spa',
      ],
      databases: ['PostgreSQL', 'Redis', 'MongoDB'],
      cloudAndInfra: [
        'Kubernetes',
        'OpenShift',
        'AWS',
        'Datadog',
        'Docker',
        'CI/CD',
      ],
    },
    architecturalRequirements: [
      'Desenvolvimento ponta a ponta de APIs RESTful orientadas a recurso (incluindo HATEOAS) em Java/Spring Boot e SPAs/Micro-frontends (single-spa) em React com gerenciamento de estado',
      'Integrações assíncronas resilientes com sistemas externos aplicando padrões Outbox, retry com backoff exponencial, idempotência e Dead-Letter Queue (DLQ) via SQS/SNS ou Kafka',
      'Modelagem de domínios de negócio com DDD (EventStorming, linguagem ubíqua), evolução de arquitetura (ADRs), monolito modular (Spring Modulith) ou microsserviços',
      'Garantia de cobertura de testes unitários/integração, observabilidade (Datadog, logs, métricas, alertas) e segurança em pipelines CI/CD (Veracode)',
    ],
    scaleExpectations:
      'Projetos corporativos de alta complexidade e escala, exigindo resiliência em mensageria (Outbox/DLQ), DDD e papel ativo como referência técnica na squad',
    summary:
      'Atuar no desenvolvimento ponta a ponta de aplicações com backend em Java/Spring Boot e frontend em React (single-spa), liderando decisões de arquitetura (ADRs, DDD, EventStorming) e integrações resilientes (Kafka/SQS/SNS, Outbox, DLQ) em Kubernetes/OpenShift e AWS.',
  },
  {
    id: 'jd-dist-sys',
    code: 'ENG-402',
    title: 'Engenheiro(a) Sênior de Sistemas Distribuídos & Backend (Go / Kafka)',
    department: 'Plataforma Core & Mensageria',
    hiringManager: 'Marcus Vance (VP de Engenharia de Plataforma)',
    hiringManagerSlack: '#hiring-core-platform',
    location: 'Remoto (Brasil / LATAM / Global)',
    minYearsExperience: 5,
    seniorityLevel: 'Senior',
    requiredStack: {
      languages: ['Go', 'TypeScript', 'Rust', 'Python'],
      frameworks: ['gRPC', 'Kafka', 'Node.js', 'GraphQL'],
      databases: ['PostgreSQL', 'Redis', 'ClickHouse'],
      cloudAndInfra: ['Kubernetes', 'AWS', 'Terraform', 'Docker', 'OpenTelemetry'],
    },
    architecturalRequirements: [
      'Domínio em produção de microsserviços orientados a eventos sustentando >10.000 RPS',
      'Consenso distribuído, idempotência e controle de backpressure em pipelines Kafka/gRPC',
      'Deploy Kubernetes Multi-AZ, auto-scaling horizontal (HPA) e instrumentação com OpenTelemetry',
    ],
    scaleExpectations:
      'Sistemas distribuídos de alta vazão (>25k RPS de pico, latência p99 sub-20ms e tolerância a falhas multi-região)',
    summary:
      'Arquitetar e escalar nossa plataforma de ingestão em tempo real e streaming de eventos utilizando Go, gRPC, Kafka e Kubernetes na AWS.',
  },
  {
    id: 'jd-ai-plat',
    code: 'AI-218',
    title: 'Engenheiro(a) Staff Full-Stack de IA & Sistemas Agênticos',
    department: 'IA Aplicada & Orquestração (Time Antigravity)',
    hiringManager: 'Dra. Elena Rostova (Head de Engenharia de IA)',
    hiringManagerSlack: '#hiring-ai-platform',
    location: 'Híbrido / Remoto',
    minYearsExperience: 6,
    seniorityLevel: 'Staff / Principal',
    requiredStack: {
      languages: ['TypeScript', 'Python', 'SQL'],
      frameworks: ['Next.js', 'React', 'FastAPI', 'PyTorch', 'LangGraph'],
      databases: ['PostgreSQL', 'pgvector', 'Redis'],
      cloudAndInfra: ['GCP', 'AWS', 'Docker', 'Kubernetes', 'Vercel'],
    },
    architecturalRequirements: [
      'Deploy em produção de fluxos multi-agentes, saídas estruturadas de LLMs e busca semântica (RAG)',
      'Interfaces reativas de baixa latência em Next.js/TypeScript integradas a workers assíncronos em Python/FastAPI',
      'Baterias de avaliação (evals), otimização de custo de tokens e guardrails corporativos de privacidade (LGPD/GDPR)',
    ],
    scaleExpectations:
      'Mais de 1M de chamadas diárias de avaliação LLM com validação determinística de schema e streaming <2s',
    summary:
      'Liderar a arquitetura full-stack do nosso motor de fluxos autônomos, conectando dashboards reativos em Next.js a pipelines distribuídos de inferência em Python.',
  },
  {
    id: 'jd-cloud-sre',
    code: 'INFRA-109',
    title: 'Engenheiro(a) Líder de Infraestrutura Cloud & SRE (Kubernetes / AWS)',
    department: 'Fundação Cloud & Confiabilidade (SRE)',
    hiringManager: 'Devon Brooks (Diretor de Infraestrutura)',
    hiringManagerSlack: '#hiring-cloud-sre',
    location: 'Remoto',
    minYearsExperience: 5,
    seniorityLevel: 'Senior',
    requiredStack: {
      languages: ['Go', 'Python', 'Bash'],
      frameworks: ['ArgoCD', 'Helm', 'Envoy'],
      databases: ['PostgreSQL', 'etcd', 'Prometheus TSDB'],
      cloudAndInfra: ['Kubernetes', 'Terraform', 'AWS', 'Cilium', 'Prometheus', 'Grafana'],
    },
    architecturalRequirements: [
      'Federação multi-cluster Kubernetes, automação GitOps e upgrades sem downtime',
      'Modularização de Infraestrutura como Código (Terraform) em organizações AWS multi-conta',
      'Gestão de SLIs/SLOs, remediação automatizada de incidentes e observabilidade de rede com eBPF/Cilium',
    ],
    scaleExpectations:
      'SLA de 99,99% de disponibilidade em mais de 400 nós de produção e 120+ microsserviços em 3 regiões AWS',
    summary:
      'Liderar confiabilidade, automação com Terraform e engenharia de plataforma Kubernetes para nossa infraestrutura cloud multi-região.',
  },
];

export const INITIAL_CANDIDATES: CandidateApplication[] = [
  {
    id: 'cand-eng101-001',
    jobId: 'jd-fullstack-java-react',
    fileName: 'Rafael_Oliveira_Senior_Fullstack_Java_React.pdf',
    fileFormat: 'PDF',
    submittedAt: '2026-10-23T13:50:00-03:00',
    rawText: `RAFAEL OLIVEIRA
Desenvolvedor Fullstack Sênior (Java / Spring Boot / React)
Email: rafael.oliveira.eng@example.com | Localização: São Paulo, SP (Anywhere Office / Híbrido)
LinkedIn: linkedin.com/in/rafaeloliveira-fullstack | GitHub: github.com/rafaoliveira-ddd

RESUMO PROFISSIONAL
Desenvolvedor Fullstack Sênior com mais de 7 anos de experiência construindo aplicações corporativas de missão crítica ponta a ponta com Java (17/21), Spring Boot, Spring Modulith e React (TypeScript, single-spa). Referência técnica em Domain-Driven Design (DDD), facilitação de EventStorming, ADRs e integrações assíncronas resilientes com Kafka e AWS SQS/SNS.

EXPERIÊNCIA PROFISSIONAL
Tech Lead & Senior Fullstack Engineer — FinCore Plataforma Financeira (2022 - Atual | 4.0 anos)
- Arquitetou e desenvolveu APIs RESTful maduras (incluindo HATEOAS) em Java 21 e Spring Boot, além de monolitos modulares com Spring Modulith e microsserviços orientados a DDD (EventStorming e linguagem ubíqua).
- Implementou integrações assíncronas de alta resiliência utilizando Kafka e AWS (S3, Lambda, SQS/SNS) aplicando padrões Transactional Outbox, retry com backoff exponencial, idempotência com Redis e Dead-Letter Queue (DLQ) para 18 milhões de transações/dia.
- Liderou a arquitetura frontend em React, TypeScript e micro frontends (single-spa) consumindo Design System corporativo.
- Garantiu observabilidade completa com Datadog (logs estruturados, métricas APM e alertas), análise de segurança SAST/DAST com Veracode nas pipelines CI/CD e deploy em Kubernetes / Red Hat OpenShift.

Desenvolvedor Fullstack Pleno/Sênior — MarketFlow Serviços Digitais (2019 - 2022 | 3.0 anos)
- Desenvolvimento ponta a ponta em Java (Spring Boot) e React SPA com modelagem relacional de alta performance em PostgreSQL e cache distribuído em Redis e MongoDB.
- Mentoria técnica de desenvolvedores juniores/plenos, condução de code reviews e documentação de decisões de arquitetura (ADRs).`,
    parsedResume: {
      contactInfo: {
        name: 'Rafael Oliveira',
        email: 'rafael.oliveira.eng@example.com',
        phone: '+55 11 99412-8830',
        location: 'São Paulo, SP (Anywhere Office / Híbrido)',
        linkedin: 'https://linkedin.com/in/rafaeloliveira-fullstack',
        github: 'https://github.com/rafaoliveira-ddd',
      },
      totalYearsExperience: 7.0,
      employmentTimeline: [
        {
          role: 'Tech Lead & Senior Fullstack Engineer',
          company: 'FinCore Plataforma Financeira',
          startDate: '2022-02',
          endDate: 'Atual',
          durationYears: 4.0,
          architecturalContext:
            'APIs REST HATEOAS em Java/Spring Boot, Spring Modulith (DDD/EventStorming), React single-spa e mensageria Outbox/DLQ em OpenShift & AWS',
          highlights: [
            'Desenvolveu APIs RESTful com HATEOAS em Java 21 / Spring Boot e domínios modelados com DDD, EventStorming e Spring Modulith.',
            'Construiu integrações resilientes com Kafka e AWS SQS/SNS usando padrão Outbox, retry com backoff, idempotência e DLQ (18M eventos/dia).',
            'Evoluiu micro frontends em React (single-spa) e pipelines CI/CD com Veracode, Datadog e Kubernetes/OpenShift.',
          ],
        },
        {
          role: 'Desenvolvedor Fullstack Sênior',
          company: 'MarketFlow Serviços Digitais',
          startDate: '2019-03',
          endDate: '2022-01',
          durationYears: 3.0,
          architecturalContext:
            'Aplicações SPA em React e microsserviços Java/Spring Boot com PostgreSQL, Redis e MongoDB',
          highlights: [
            'Modelagem de dados relacionais em PostgreSQL e NoSQL em MongoDB/Redis.',
            'Atuação como referência técnica em ADRs, testes integrados e mentoria de squad.',
          ],
        },
      ],
      coreTechStack: {
        languages: [
          {
            name: 'Java',
            usageDepth: 'Production Scale',
            yearsUsed: 7.0,
            contextEvidence: 'APIs RESTful HATEOAS em Java 17/21 e microsserviços orientados a DDD em produção',
          },
          {
            name: 'TypeScript',
            usageDepth: 'Production Scale',
            yearsUsed: 5.5,
            contextEvidence: 'SPAs em React e micro frontends single-spa com Design System',
          },
          {
            name: 'SQL',
            usageDepth: 'Production Scale',
            yearsUsed: 7.0,
            contextEvidence: 'Modelagem relacional avançada e tuning em PostgreSQL',
          },
        ],
        frameworks: [
          {
            name: 'Spring Boot',
            usageDepth: 'Production Scale',
            yearsUsed: 7.0,
            contextEvidence: 'Backend principal com HATEOAS, testes integrados e alta resiliência',
          },
          {
            name: 'Spring Modulith',
            usageDepth: 'Production Scale',
            yearsUsed: 2.5,
            contextEvidence: 'Arquitetura de monolito modular e microsserviços com DDD e EventStorming',
          },
          {
            name: 'React',
            usageDepth: 'Production Scale',
            yearsUsed: 6.0,
            contextEvidence: 'Desenvolvimento SPA ponta a ponta, gerenciamento de estado e consumo de APIs',
          },
          {
            name: 'single-spa',
            usageDepth: 'Production Scale',
            yearsUsed: 3.0,
            contextEvidence: 'Arquitetura de micro frontends integrada a biblioteca de componentes/Design System',
          },
          {
            name: 'Kafka',
            usageDepth: 'Production Scale',
            yearsUsed: 5.0,
            contextEvidence: 'Mensageria com padrão Outbox, idempotência e Dead-Letter Queue (18M transações/dia)',
          },
          {
            name: 'SQS/SNS',
            usageDepth: 'Production Scale',
            yearsUsed: 4.5,
            contextEvidence: 'Integrações assíncronas na AWS com retry/backoff e DLQ',
          },
        ],
        databases: [
          {
            name: 'PostgreSQL',
            usageDepth: 'Production Scale',
            yearsUsed: 6.5,
            contextEvidence: 'Banco relacional principal e tabelas de Transactional Outbox',
          },
          {
            name: 'Redis',
            usageDepth: 'Production Scale',
            yearsUsed: 5.0,
            contextEvidence: 'Controle de chaves de idempotência e cache distribuído',
          },
          {
            name: 'MongoDB',
            usageDepth: 'Production Scale',
            yearsUsed: 3.5,
            contextEvidence: 'Persistência documental complementar para leitura de alta velocidade',
          },
        ],
        cloudAndInfra: [
          {
            name: 'Kubernetes',
            usageDepth: 'Production Scale',
            yearsUsed: 5.0,
            contextEvidence: 'Orquestração de containers em produção com auto-scaling',
          },
          {
            name: 'OpenShift',
            usageDepth: 'Production Scale',
            yearsUsed: 4.0,
            contextEvidence: 'Deploy corporativo em clusters Red Hat OpenShift',
          },
          {
            name: 'AWS',
            usageDepth: 'Production Scale',
            yearsUsed: 5.0,
            contextEvidence: 'Uso produtivo de S3, Lambda e mensageria SQS/SNS',
          },
          {
            name: 'Datadog',
            usageDepth: 'Production Scale',
            yearsUsed: 4.0,
            contextEvidence: 'Observabilidade completa (logs, métricas APM, alertas) e segurança com Veracode',
          },
          {
            name: 'CI/CD',
            usageDepth: 'Production Scale',
            yearsUsed: 6.0,
            contextEvidence: 'Pipelines automatizadas com testes integrados e scan Veracode',
          },
        ],
      },
      notableProjects: [
        {
          title: 'Motor de Liquidação Assíncrona com Outbox & DDD (Spring Modulith)',
          architectureType: 'DDD / Monolito Modular & Microsserviços Resilientes',
          scaleIndicators: ['18M transações/dia', 'Zero perda de mensagens (Outbox + DLQ)', 'OpenShift + AWS'],
          throughputMetrics: '18 milhões de eventos/dia',
          technologies: ['Java 21', 'Spring Boot', 'Spring Modulith', 'Kafka', 'SQS/SNS', 'PostgreSQL', 'Redis'],
          summary:
            'Arquitetura orientada a domínio (EventStorming) com APIs HATEOAS e garantias de entrega via Transactional Outbox, retry com backoff e DLQ.',
        },
        {
          title: 'Portal Corporativo em Micro-Frontends (React + single-spa)',
          architectureType: 'Micro-Frontend SPA & Design System',
          scaleIndicators: ['single-spa', 'Observabilidade Datadog', 'Segurança Veracode'],
          throughputMetrics: 'Multi-squad SPA federada',
          technologies: ['React', 'TypeScript', 'single-spa', 'Datadog', 'Veracode'],
          summary:
            ' Migração de frontend monolítico para micro frontends desacoplados em React usando single-spa e Design System compartilhado.',
        },
      ],
      scaleIndicators: [
        '18M transações/dia com Outbox, retry/backoff, idempotência e DLQ',
        'Domínio modelado com DDD, EventStorming, ADRs e Spring Modulith',
        'Micro frontends React (single-spa) + Backend Java/Spring Boot (HATEOAS)',
        'Clusters Kubernetes/OpenShift com Datadog e Veracode no CI/CD',
      ],
    },
    evaluation: {
      tier: 'Tier A',
      tierLabel: 'Strong Fit',
      overallScore: 98,
      subScores: {
        stackAlignment: 99,
        architecturalDepth: 98,
        productionScale: 96,
        seniorityMatch: 98,
      },
      justificationSummary:
        'Rafael apresenta aderência de 98% à vaga ENG-101, combinando 7 anos de experiência prática em Java/Spring Boot (incluindo HATEOAS e Spring Modulith) e React (com micro frontends em single-spa). Além dos requisitos obrigatórios em PostgreSQL, Kafka/SQS-SNS e Kubernetes/OpenShift, comprova domínio real dos diferenciais arquiteturais: DDD com EventStorming, padrões Outbox/DLQ/idempotência em produção e observabilidade/segurança com Datadog e Veracode.',
      semanticFindings: [
        {
          skillOrRequirement: 'Java, Spring Boot (HATEOAS) & Spring Modulith',
          status: 'Production Verified',
          explanation:
            '7 anos construindo APIs RESTful orientadas a recurso (HATEOAS), monolitos modulares (Spring Modulith) e microsserviços.',
        },
        {
          skillOrRequirement: 'React SPA & Micro-Frontends (single-spa)',
          status: 'Production Verified',
          explanation:
            'Liderou arquitetura frontend em React com gerenciamento de estado, single-spa e Design System.',
        },
        {
          skillOrRequirement: 'Integrações Assíncronas (Outbox, Retry/Backoff, Idempotência, DLQ)',
          status: 'Production Verified',
          explanation:
            'Implementou Transactional Outbox, backoff exponencial, idempotência via Redis e DLQ em Kafka e AWS SQS/SNS (18M eventos/dia).',
        },
        {
          skillOrRequirement: 'DDD, EventStorming, ADRs & Liderança Técnica',
          status: 'Production Verified',
          explanation:
            'Facilitação ativa de sessões de EventStorming, definição de linguagem ubíqua, ADRs, code reviews e mentoria.',
        },
        {
          skillOrRequirement: 'Kubernetes/OpenShift, AWS, Datadog & Veracode',
          status: 'Production Verified',
          explanation:
            'Vivência completa de produção com OpenShift, AWS (S3, Lambda, SQS/SNS), Datadog APM e Veracode nas pipelines CI/CD.',
        },
      ],
      falsePositivesCaught: [],
      evaluatedBy: 'Antigravity Contextual Engine (Local)',
    },
    orcaWorkflow: {
      workflowId: 'orca-wf-10101',
      stage: 'HM Hand-off Triggered',
      processingTimeMs: 3420,
      withinSla15s: true,
      timeToOutreachHours: 0.2,
      hiringManagerHandoff: {
        eligible: true,
        managerName: 'Camila Andrade (Tech Manager — NovaCore Digital)',
        managerChannel: '#hiring-fullstack-sr',
        cardHeadline:
          '🔥 Forte Aderência Tier A (98%): Rafael Oliveira — 7 anos Java/Spring Boot, React (single-spa), DDD & Outbox/DLQ',
        keyStrengths: [
          'Domínio ponta a ponta: Java 21 / Spring Boot (HATEOAS, Spring Modulith) + React (single-spa)',
          'Resiliência comprovada em mensageria: Outbox, retry/backoff, idempotência e DLQ em Kafka e AWS SQS/SNS',
          'Atende 100% dos diferenciais da vaga: DDD/EventStorming, OpenShift, AWS (S3/Lambda), Datadog, Veracode, Redis e MongoDB',
        ],
        architecturalFitNote:
          'Candidato ideal para atuar como referência técnica na squad: une excelência em arquitetura distribuída (DDD/ADRs) com entrega prática fullstack.',
        interviewFocusAreas: [
          'Explorar casos práticos de fronteiras de contexto (Bounded Contexts) no Spring Modulith vs. microsserviços',
          'Discutir estratégia de governança e compartilhamento de estado nos micro frontends single-spa',
        ],
        status: 'Ready to Push',
      },
      communicationStaging: {
        type: 'Technical Assessment & Fast-Track Invite',
        recipientEmail: 'rafael.oliveira.eng@example.com',
        subject:
          'Convite Entrevista Técnica — Pessoa Desenvolvedora Fullstack Sênior (NovaCore Digital — ENG-101)',
        body: `Olá Rafael, tudo bem?

Analisamos seu perfil para a vaga de Pessoa Desenvolvedora Fullstack Sênior (ENG-101) na NovaCore Digital Solutions e sua experiência combinando Java/Spring Boot (com HATEOAS e Spring Modulith), React (single-spa) e padrões de resiliência como Outbox, idempotência e DLQ em Kafka e AWS SQS/SNS chamou muito a atenção do nosso time de arquitetura!

Como seu background em DDD, EventStorming, OpenShift e observabilidade com Datadog tem fit direto com os desafios da nossa squad, gostaríamos de convidá-lo diretamente para um bate-papo técnico de arquitetura com nossa Tech Manager, Camila Andrade.

Quais horários funcionam melhor para você nos próximos dias?

Um abraço,
Sarah Jenkins
Tech Recruiter Sênior — RecruiterPilot`,
        technicalChallengeTopic:
          'Arquitetura Fullstack DDD, Transactional Outbox & Micro-Frontends (Java/Spring + React)',
        status: 'Auto-Drafted',
      },
      auditTrail: [
        {
          timestamp: '13:50:01',
          actor: 'Antigravity Parser',
          event: 'Extraído JSON padronizado do PDF (7.0 anos exp, Java/Spring Boot, React single-spa, DDD, Outbox/DLQ).',
        },
        {
          timestamp: '13:50:04',
          actor: 'Antigravity Scorer',
          event: 'Avaliação contextual concluída em 3.42s (SLA <15s) contra ENG-101. Classificado como Tier A (98/100).',
        },
        {
          timestamp: '13:50:05',
          actor: 'Orca Orchestrator',
          event: 'Card de Hand-off gerado para Camila Andrade (#hiring-fullstack-sr) e convite técnico pré-redigido.',
        },
      ],
    },
    compliance: {
      gdprCompliant: true,
      ccpaCompliant: true,
      dataRetentionDays: 90,
    },
  },
  {
    id: 'cand-001',
    jobId: 'jd-dist-sys',
    fileName: 'Lucas_Mendes_Principal_Backend_Resume.pdf',
    fileFormat: 'PDF',
    submittedAt: '2026-10-23T11:20:00-03:00',
    rawText: `LUCAS MENDES
Senior Distributed Systems Engineer
Email: lucas.mendes.dev@proton.me | Location: São Paulo, Brazil (Remote)
LinkedIn: linkedin.com/in/lucasmendes-arch | GitHub: github.com/lmendes-distributed
Portfolio: https://lucasmendes.systems

SUMMARY
Senior Backend & Distributed Systems Engineer with 7.5 years of production experience designing high-throughput event-driven microservices in Go, Rust, and TypeScript. Proven track record scaling Kafka + gRPC ingestion engines to 65,000 RPS on AWS EKS with sub-12ms p99 latency.

EXPERIENCE
Staff / Senior Backend Engineer — AtlasPay Fintech Core (2022 - Present | 4.0 years)
- Architected and deployed 18 mission-critical Go and Rust microservices communicating via gRPC and Apache Kafka, processing 65,000+ transactions/sec during peak settlement windows.
- Engineered idempotent event consumers with Redis distributed locks and PostgreSQL partitioned ledgers (14TB+ dataset), reducing duplicate settlement anomalies to 0%.
- Managed multi-AZ Kubernetes (EKS) deployments using Terraform, Horizontal Pod Autoscalers, and OpenTelemetry distributed tracing.

Distributed Systems Engineer — CloudStream Telemetry (2019 - 2022 | 3.5 years)
- Built real-time log and metrics ingestion pipelines in Go, TypeScript (Node.js), and ClickHouse handling 1.8 billion events/day.
- Migrated monolithic REST APIs to asynchronous gRPC + Kafka streams, cutting AWS EC2/EKS compute spend by 38% while improving throughput 4x.

NOTABLE PROJECTS & ARCHITECTURE
1. HyperLedger-Stream: Open-source Go + Kafka backpressure controller (1.4k GitHub stars) with adaptive rate limiting and Prometheus exporters.
2. Zero-Loss Webhook Gateway: Multi-region AWS + Redis Streams + PostgreSQL delivery engine sustaining 40k RPS with automated dead-letter replay.`,
    parsedResume: {
      contactInfo: {
        name: 'Lucas Mendes',
        email: 'lucas.mendes.dev@proton.me',
        phone: '+55 11 98821-4409',
        location: 'São Paulo, Brazil (Remote)',
        linkedin: 'https://linkedin.com/in/lucasmendes-arch',
        github: 'https://github.com/lmendes-distributed',
        portfolio: 'https://lucasmendes.systems',
      },
      totalYearsExperience: 7.5,
      employmentTimeline: [
        {
          role: 'Staff / Senior Backend Engineer',
          company: 'AtlasPay Fintech Core',
          startDate: '2022-03',
          endDate: 'Present',
          durationYears: 4.0,
          architecturalContext:
            'High-throughput distributed financial ledger & event-streaming microservices (65k RPS)',
          highlights: [
            'Architected 18 Go and Rust microservices over gRPC and Kafka handling 65,000+ TPS peak.',
            'Designed idempotent consumers with Redis locks and 14TB partitioned PostgreSQL clusters.',
            'Operated multi-AZ AWS EKS clusters provisioned via Terraform with full OpenTelemetry tracing.',
          ],
        },
        {
          role: 'Distributed Systems Engineer',
          company: 'CloudStream Telemetry',
          startDate: '2019-01',
          endDate: '2022-06',
          durationYears: 3.5,
          architecturalContext:
            'Real-time telemetry ingestion pipeline (1.8B events/day) on Go, ClickHouse, and Kubernetes',
          highlights: [
            'Built high-volume telemetry ingestion pipelines in Go, TypeScript, and ClickHouse.',
            'Decomposed legacy REST monolith into gRPC + Kafka microservices, cutting infra cost by 38%.',
          ],
        },
      ],
      coreTechStack: {
        languages: [
          {
            name: 'Go',
            usageDepth: 'Production Scale',
            yearsUsed: 6.5,
            contextEvidence: '18 production microservices sustaining 65k RPS & OSS Kafka library',
          },
          {
            name: 'Rust',
            usageDepth: 'Production Scale',
            yearsUsed: 2.5,
            contextEvidence: 'Low-latency settlement microservices in production fintech core',
          },
          {
            name: 'TypeScript',
            usageDepth: 'Production Scale',
            yearsUsed: 5.0,
            contextEvidence: 'Node.js API gateways and telemetry ingestion workers',
          },
        ],
        frameworks: [
          {
            name: 'gRPC',
            usageDepth: 'Production Scale',
            yearsUsed: 5.5,
            contextEvidence: 'Primary inter-service RPC layer across 18+ production services',
          },
          {
            name: 'Kafka',
            usageDepth: 'Production Scale',
            yearsUsed: 6.0,
            contextEvidence: '1.8B events/day pipeline & adaptive backpressure OSS controller',
          },
          {
            name: 'Node.js',
            usageDepth: 'Production Scale',
            yearsUsed: 5.0,
            contextEvidence: 'Edge ingestion and webhook routing services',
          },
        ],
        databases: [
          {
            name: 'PostgreSQL',
            usageDepth: 'Production Scale',
            yearsUsed: 7.0,
            contextEvidence: '14TB+ table partitioning, high-concurrency ledger transactions',
          },
          {
            name: 'Redis',
            usageDepth: 'Production Scale',
            yearsUsed: 6.0,
            contextEvidence: 'Distributed locking, idempotency keys, and Redis Streams at 40k RPS',
          },
          {
            name: 'ClickHouse',
            usageDepth: 'Production Scale',
            yearsUsed: 3.5,
            contextEvidence: 'Real-time analytical storage for 1.8B daily telemetry events',
          },
        ],
        cloudAndInfra: [
          {
            name: 'Kubernetes',
            usageDepth: 'Production Scale',
            yearsUsed: 5.5,
            contextEvidence: 'Multi-AZ AWS EKS with HPA and zero-downtime rollouts',
          },
          {
            name: 'AWS',
            usageDepth: 'Production Scale',
            yearsUsed: 6.5,
            contextEvidence: 'Multi-region EKS, EC2, RDS, MSK, and cost optimization (-38%)',
          },
          {
            name: 'Terraform',
            usageDepth: 'Production Scale',
            yearsUsed: 5.0,
            contextEvidence: 'Declarative IaC provisioning for EKS, Kafka, and PostgreSQL',
          },
          {
            name: 'OpenTelemetry',
            usageDepth: 'Production Scale',
            yearsUsed: 3.0,
            contextEvidence: 'End-to-end distributed tracing across gRPC/Kafka boundaries',
          },
        ],
      },
      notableProjects: [
        {
          title: 'HyperLedger-Stream (OSS Backpressure Controller)',
          architectureType: 'Distributed Event-Streaming Library',
          scaleIndicators: ['1.4k GitHub Stars', '65,000 TPS Peak Throughput', 'Sub-12ms p99 Latency'],
          throughputMetrics: '65,000 TPS / 1.8B events per day',
          technologies: ['Go', 'Kafka', 'gRPC', 'Prometheus'],
          summary:
            'Adaptive consumer backpressure and dead-letter orchestration engine used in production fintech settlement.',
        },
        {
          title: 'Zero-Loss Multi-Region Webhook Gateway',
          architectureType: 'Multi-Region High-Availability Microservice',
          scaleIndicators: ['40,000 RPS Sustained', 'Multi-Region Active-Active', 'Zero Data Loss'],
          throughputMetrics: '40,000 RPS',
          technologies: ['Go', 'Redis Streams', 'PostgreSQL', 'AWS EKS', 'Terraform'],
          summary:
            'Idempotent webhook fan-out engine with automated retries and partitioned audit storage.',
        },
      ],
      scaleIndicators: [
        '65,000+ RPS peak microservices throughput',
        '1.8 billion daily events in Kafka + ClickHouse',
        '14TB+ partitioned PostgreSQL production ledger',
        'Multi-AZ AWS EKS clusters managed via Terraform',
      ],
    },
    evaluation: {
      tier: 'Tier A',
      tierLabel: 'Strong Fit',
      overallScore: 96,
      subScores: {
        stackAlignment: 98,
        architecturalDepth: 96,
        productionScale: 97,
        seniorityMatch: 94,
      },
      justificationSummary:
        'Lucas exceeds both the seniority (7.5 yrs vs. 5 yrs required) and architectural complexity benchmarks with verified production ownership of 65k RPS Go/Rust microservices over Kafka and gRPC. Every core stack requirement (PostgreSQL, Redis, ClickHouse, AWS EKS, Terraform) is backed by concrete multi-terabyte and high-throughput telemetry metrics rather than surface-level familiarity.',
      semanticFindings: [
        {
          skillOrRequirement: 'Go, Rust & TypeScript Microservices',
          status: 'Production Verified',
          explanation:
            'Owned 18 production microservices processing 65,000 TPS and migrated legacy monoliths to gRPC.',
        },
        {
          skillOrRequirement: 'Kafka & gRPC High-Throughput Streaming',
          status: 'Production Verified',
          explanation:
            'Operated 1.8B events/day pipelines and authored a 1.4k-star open-source Kafka backpressure library.',
        },
        {
          skillOrRequirement: 'PostgreSQL, Redis & ClickHouse at Scale',
          status: 'Production Verified',
          explanation:
            'Managed 14TB partitioned PostgreSQL ledgers, Redis distributed locks, and ClickHouse analytics.',
        },
        {
          skillOrRequirement: 'Kubernetes, AWS & Terraform Infrastructure',
          status: 'Production Verified',
          explanation:
            'Multi-AZ EKS provisioning with HPA, OpenTelemetry tracing, and 38% compute cost reduction.',
        },
      ],
      falsePositivesCaught: [],
      evaluatedBy: 'Antigravity Contextual Engine (Local)',
    },
    orcaWorkflow: {
      workflowId: 'orca-wf-99201',
      stage: 'HM Hand-off Triggered',
      processingTimeMs: 4120,
      withinSla15s: true,
      timeToOutreachHours: 0.4,
      hiringManagerHandoff: {
        eligible: true,
        managerName: 'Marcus Vance (VP of Platform Engineering)',
        managerChannel: '#hiring-core-platform',
        cardHeadline:
          '🔥 Tier A Match (96%): Lucas Mendes — 7.5y Go/Rust/Kafka @ 65k RPS Scale',
        keyStrengths: [
          '7.5 yrs building production Go, Rust & TypeScript distributed systems (exceeds 5y bar)',
          'Proven 65,000 TPS Kafka + gRPC architecture & 14TB partitioned PostgreSQL ownership',
          'Full infrastructure autonomy across AWS EKS, Terraform, ClickHouse & OpenTelemetry',
        ],
        architecturalFitNote:
          'Direct 1:1 architectural match for our Core Platform ingestion squad; has already solved our exact Kafka backpressure and idempotency challenges at fintech scale.',
        interviewFocusAreas: [
          'Deep-dive into his HyperLedger-Stream adaptive Kafka backpressure algorithm',
          'Cross-region state consistency trade-offs in his 14TB PostgreSQL ledger design',
        ],
        status: 'Ready to Push',
      },
      communicationStaging: {
        type: 'Technical Assessment & Fast-Track Invite',
        recipientEmail: 'lucas.mendes.dev@proton.me',
        subject:
          'Fast-Track Architecture Interview — Senior Distributed Systems Engineer (Go / Kafka)',
        body: `Hi Lucas,

I reviewed your background and your work scaling Go and Rust microservices to 65,000 TPS over Kafka and gRPC (as well as your HyperLedger-Stream open-source controller) stood out immediately to our Core Platform team.

Because your production experience with high-throughput event streaming, partitioned PostgreSQL, and AWS EKS aligns directly with what we are building, we would love to skip the generic screening call and invite you directly to a 45-minute Architecture Deep-Dive with Marcus Vance (VP of Platform Engineering) or our asynchronous Distributed Backpressure System Design challenge.

Are you open to a quick sync this week? Let me know what times work best for you.

Best regards,
Sarah Jenkins
Senior Technical Recruiter — RecruiterPilot`,
        technicalChallengeTopic:
          'Distributed Idempotent Event Ingestion & Backpressure Simulation (Go / Kafka)',
        status: 'Auto-Drafted',
      },
      auditTrail: [
        {
          timestamp: '11:20:02',
          actor: 'Antigravity Parser',
          event: 'Extracted structured JSON schema from PDF (7.5 yrs exp, 13 core technologies).',
        },
        {
          timestamp: '11:20:05',
          actor: 'Antigravity Scorer',
          event: 'Contextual evaluation completed in 4.12s (SLA <15s). Assigned Tier A (96/100).',
        },
        {
          timestamp: '11:20:06',
          actor: 'Orca Orchestrator',
          event: 'Generated Hiring Manager Hand-off Card for Marcus Vance & staged personalized outreach.',
        },
      ],
    },
    compliance: {
      gdprCompliant: true,
      ccpaCompliant: true,
      dataRetentionDays: 90,
    },
  },
  {
    id: 'cand-002',
    jobId: 'jd-dist-sys',
    fileName: 'Priya_Nair_Senior_Backend_Engineer.docx',
    fileFormat: 'DOCX',
    submittedAt: '2026-10-23T11:42:00-03:00',
    rawText: `PRIYA NAIR
Senior Backend Software Engineer
Email: priya.nair@fastmail.com | Location: Austin, TX
LinkedIn: linkedin.com/in/priyanair-backend | GitHub: github.com/priyanair-dev

SUMMARY
Backend Engineer with 4.5 years of professional experience building cloud-native APIs and asynchronous worker pipelines in TypeScript (Node.js/NestJS) and Python, with growing production exposure to Go. Strong foundation in PostgreSQL, Redis, RabbitMQ, Docker, and AWS ECS/EKS.

EXPERIENCE
Senior Backend Engineer — FinTrack Commerce (2023 - Present | 2.5 years)
- Designed and maintained 8 Node.js (TypeScript) and Go REST/GraphQL microservices handling 4,500 RPS for merchant checkout and invoicing.
- Optimized PostgreSQL read/write queries and Redis caching layers, reducing p95 checkout latency from 310ms to 85ms.
- Led migration from AWS ECS to Kubernetes (EKS) alongside DevOps team; authored Helm charts and GitHub Actions CI/CD pipelines.

Software Engineer — MetricPulse SaaS (2021 - 2023 | 2.0 years)
- Built asynchronous background job processors using Python, Celery, and RabbitMQ processing 15M daily webhook events.
- Implemented basic Kafka prototype during an internal hackathon for log aggregation.

PROJECTS
- Go-RateLimiter: Lightweight token-bucket HTTP middleware in Go using Redis Lua scripts.`,
    parsedResume: {
      contactInfo: {
        name: 'Priya Nair',
        email: 'priya.nair@fastmail.com',
        phone: '+1 (512) 555-0194',
        location: 'Austin, TX',
        linkedin: 'https://linkedin.com/in/priyanair-backend',
        github: 'https://github.com/priyanair-dev',
      },
      totalYearsExperience: 4.5,
      employmentTimeline: [
        {
          role: 'Senior Backend Engineer',
          company: 'FinTrack Commerce',
          startDate: '2023-04',
          endDate: 'Present',
          durationYears: 2.5,
          architecturalContext:
            'Cloud-native commerce microservices (4,500 RPS) in TypeScript & Go on AWS EKS',
          highlights: [
            'Built 8 TypeScript and Go REST/GraphQL microservices handling 4,500 RPS.',
            'Tuned PostgreSQL indexes and Redis caching to cut p95 latency from 310ms to 85ms.',
            'Co-led migration from AWS ECS to EKS using Helm charts.',
          ],
        },
        {
          role: 'Software Engineer',
          company: 'MetricPulse SaaS',
          startDate: '2021-03',
          endDate: '2023-03',
          durationYears: 2.0,
          architecturalContext:
            'Asynchronous webhook queues (15M/day) with Python, RabbitMQ, and PostgreSQL',
          highlights: [
            'Engineered async workers with Python and RabbitMQ handling 15M daily events.',
            'Built an internal hackathon prototype using Apache Kafka for log routing.',
          ],
        },
      ],
      coreTechStack: {
        languages: [
          {
            name: 'TypeScript',
            usageDepth: 'Production Scale',
            yearsUsed: 4.5,
            contextEvidence: 'Primary language for 4,500 RPS merchant checkout microservices',
          },
          {
            name: 'Python',
            usageDepth: 'Production Scale',
            yearsUsed: 3.5,
            contextEvidence: '15M/day asynchronous webhook workers',
          },
          {
            name: 'Go',
            usageDepth: 'Commercial Project',
            yearsUsed: 1.5,
            contextEvidence: 'Secondary service language at FinTrack + Redis Lua rate-limiter middleware',
          },
        ],
        frameworks: [
          {
            name: 'Node.js',
            usageDepth: 'Production Scale',
            yearsUsed: 4.5,
            contextEvidence: 'Core runtime for 8 production microservices',
          },
          {
            name: 'GraphQL',
            usageDepth: 'Production Scale',
            yearsUsed: 2.5,
            contextEvidence: 'Merchant checkout and invoicing API layer',
          },
          {
            name: 'Kafka',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.2,
            contextEvidence: 'Internal hackathon prototype only (production queueing used RabbitMQ)',
          },
        ],
        databases: [
          {
            name: 'PostgreSQL',
            usageDepth: 'Production Scale',
            yearsUsed: 4.5,
            contextEvidence: 'Query optimization and indexing cutting p95 latency by 72%',
          },
          {
            name: 'Redis',
            usageDepth: 'Production Scale',
            yearsUsed: 4.0,
            contextEvidence: 'Production caching layer and atomic Lua token-bucket scripts',
          },
        ],
        cloudAndInfra: [
          {
            name: 'AWS',
            usageDepth: 'Production Scale',
            yearsUsed: 4.5,
            contextEvidence: 'Production ECS, EKS, and RDS infrastructure',
          },
          {
            name: 'Kubernetes',
            usageDepth: 'Commercial Project',
            yearsUsed: 1.5,
            contextEvidence: 'Co-led ECS-to-EKS migration and authored Helm charts',
          },
          {
            name: 'Docker',
            usageDepth: 'Production Scale',
            yearsUsed: 4.5,
            contextEvidence: 'Containerized microservice deployments across CI/CD',
          },
        ],
      },
      notableProjects: [
        {
          title: 'Merchant Checkout Latency Optimization',
          architectureType: 'Microservices & Distributed Cache Layer',
          scaleIndicators: ['4,500 RPS', 'p95 Latency reduced 310ms -> 85ms'],
          throughputMetrics: '4,500 RPS',
          technologies: ['TypeScript', 'Go', 'PostgreSQL', 'Redis', 'AWS EKS'],
          summary:
            'Re-architected checkout read path and Redis Lua rate limiting for high-volume merchant traffic.',
        },
      ],
      scaleIndicators: [
        '4,500 RPS production checkout microservices',
        '15M daily asynchronous events via RabbitMQ',
        '72% p95 latency reduction on PostgreSQL + Redis',
      ],
    },
    evaluation: {
      tier: 'Tier B',
      tierLabel: 'Moderate Fit',
      overallScore: 76,
      subScores: {
        stackAlignment: 78,
        architecturalDepth: 75,
        productionScale: 72,
        seniorityMatch: 80,
      },
      justificationSummary:
        'Priya brings solid production microservice experience (4,500 RPS in TypeScript/Go, strong PostgreSQL/Redis optimization, and 15M/day RabbitMQ queues) that transfers well to our platform. However, her Kafka exposure is limited to a hackathon prototype and she has no production gRPC or Terraform ownership, requiring targeted validation on Go concurrency and distributed streaming.',
      semanticFindings: [
        {
          skillOrRequirement: 'PostgreSQL, Redis & TypeScript/Node.js',
          status: 'Production Verified',
          explanation:
            'Strong production ownership at 4,500 RPS with measurable p95 latency improvements (310ms to 85ms).',
        },
        {
          skillOrRequirement: 'Event-Driven Messaging (Kafka vs. RabbitMQ)',
          status: 'Transferable / Partial',
          explanation:
            'Processed 15M events/day in production with RabbitMQ; Kafka keyword was flagged as a hackathon prototype only.',
        },
        {
          skillOrRequirement: 'Go & Kubernetes Depth',
          status: 'Transferable / Partial',
          explanation:
            '1.5 years of secondary Go usage and co-led EKS migration via Helm, but lacks Terraform IaC ownership.',
        },
        {
          skillOrRequirement: 'gRPC & ClickHouse',
          status: 'Missing',
          explanation:
            'Used REST/GraphQL rather than gRPC; no analytical columnar database experience listed.',
        },
      ],
      falsePositivesCaught: [
        'Kafka listed on resume was an internal hackathon prototype — actual production message broker was RabbitMQ (15M events/day).',
      ],
      evaluatedBy: 'Antigravity Contextual Engine (Local)',
    },
    orcaWorkflow: {
      workflowId: 'orca-wf-99202',
      stage: 'Contextually Scored',
      processingTimeMs: 3890,
      withinSla15s: true,
      timeToOutreachHours: 0.8,
      hiringManagerHandoff: {
        eligible: false,
        managerName: 'Marcus Vance (VP of Platform Engineering)',
        managerChannel: '#hiring-core-platform',
        cardHeadline:
          '⚡ Tier B Match (76%): Priya Nair — Transferable RabbitMQ/TS/Go @ 4.5k RPS (Needs Go/Kafka Validation)',
        keyStrengths: [
          '4.5 yrs backend experience with verified 4,500 RPS microservice scale',
          'Strong PostgreSQL + Redis Lua optimization track record',
          '15M/day async queue ownership in RabbitMQ (transferable to Kafka)',
        ],
        architecturalFitNote:
          'Strong foundational engineer; recommend a focused technical screen on Go concurrency and message log partitioning before HM hand-off.',
        interviewFocusAreas: [
          'Assess depth of Go concurrency primitives (goroutines, channels, context cancellation)',
          'Evaluate how she translates RabbitMQ broker concepts to partitioned Kafka logs',
        ],
        status: 'Not Applicable',
      },
      communicationStaging: {
        type: 'Targeted Architecture Screen Invite',
        recipientEmail: 'priya.nair@fastmail.com',
        subject:
          'Application Update & Technical Screen — Senior Distributed Systems Engineer',
        body: `Hi Priya,

Thank you for applying for the Senior Distributed Systems Engineer role! We were impressed by your work scaling merchant checkout services to 4,500 RPS at FinTrack Commerce and cutting p95 latency with PostgreSQL and Redis Lua scripts.

While our core pipeline relies heavily on Go, gRPC, and Apache Kafka, your background running 15M daily events through RabbitMQ and migrating services to AWS EKS shows strong transferable systems instincts. We would love to invite you to a 30-minute technical conversation focused on Go service design and asynchronous messaging architectures.

Please let me know your availability over the next few days!

Best regards,
Sarah Jenkins
Senior Technical Recruiter — RecruiterPilot`,
        technicalChallengeTopic: 'Go Concurrency & Event Partitioning Technical Screen',
        status: 'Auto-Drafted',
      },
      auditTrail: [
        {
          timestamp: '11:42:01',
          actor: 'Antigravity Parser',
          event: 'Parsed DOCX resume into standardized JSON schema (4.5 yrs exp).',
        },
        {
          timestamp: '11:42:05',
          actor: 'Antigravity Scorer',
          event:
            'Contextual evaluation completed in 3.89s. Caught Kafka hackathon keyword vs. RabbitMQ production reality. Assigned Tier B (76/100).',
        },
        {
          timestamp: '11:42:06',
          actor: 'Orca Orchestrator',
          event: 'Staged targeted exploratory technical screen email for recruiter review.',
        },
      ],
    },
    compliance: {
      gdprCompliant: true,
      ccpaCompliant: true,
      dataRetentionDays: 90,
    },
  },
  {
    id: 'cand-003',
    jobId: 'jd-dist-sys',
    fileName: 'Jordan_Blake_FullStack_Developer.txt',
    fileFormat: 'TXT',
    submittedAt: '2026-10-23T12:05:00-03:00',
    rawText: `JORDAN BLAKE
Full-Stack Developer
Email: jordan.blake.codes@gmail.com | Location: Miami, FL
GitHub: github.com/jordanblake-bootcamp

SKILLS KEYWORDS: Go, Golang, Rust, Kubernetes, Kafka, gRPC, Microservices, AWS, Terraform, PostgreSQL, Redis, Docker, TypeScript, React, Next.js, GraphQL

EXPERIENCE
Junior Web Developer — PixelCraft Marketing Agency (2025 - Present | 1.2 years)
- Built responsive WordPress and React marketing landing pages for 12 local retail clients.
- Wrote simple Node.js contact-form email scripts and maintained shared cPanel hosting.

BOOTCAMP & UDEMY TUTORIAL PROJECTS (2024 - 2025)
- "Uber-Clone Microservices Tutorial": Followed a 12-hour YouTube tutorial using Go, gRPC, Kafka, Kubernetes (Minikube on local laptop), PostgreSQL, and Redis to simulate ride booking for 1 test user.
- "Rust CLI Todo App": Built a command-line task list saving JSON to local disk.
- "AWS Terraform Starter": Ran terraform apply once from a Udemy course template to spin up a single t2.micro instance.`,
    parsedResume: {
      contactInfo: {
        name: 'Jordan Blake',
        email: 'jordan.blake.codes@gmail.com',
        phone: '+1 (305) 555-0148',
        location: 'Miami, FL',
        github: 'https://github.com/jordanblake-bootcamp',
      },
      totalYearsExperience: 1.2,
      employmentTimeline: [
        {
          role: 'Junior Web Developer',
          company: 'PixelCraft Marketing Agency',
          startDate: '2025-01',
          endDate: 'Present',
          durationYears: 1.2,
          architecturalContext:
            'Static marketing websites, WordPress templates, and simple Node.js contact-form scripts',
          highlights: [
            'Built WordPress and React marketing landing pages for 12 small business clients.',
            'Wrote single-file Node.js email notification scripts.',
          ],
        },
      ],
      coreTechStack: {
        languages: [
          {
            name: 'TypeScript',
            usageDepth: 'Commercial Project',
            yearsUsed: 1.2,
            contextEvidence: 'Frontend React marketing pages and simple contact scripts',
          },
          {
            name: 'Go',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.2,
            contextEvidence: '12-hour YouTube Uber-Clone tutorial on local laptop only',
          },
          {
            name: 'Rust',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.1,
            contextEvidence: 'Local CLI Todo list saving to JSON file',
          },
        ],
        frameworks: [
          {
            name: 'Node.js',
            usageDepth: 'Commercial Project',
            yearsUsed: 1.2,
            contextEvidence: 'Simple contact form email scripts',
          },
          {
            name: 'Kafka',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.1,
            contextEvidence: 'Followed YouTube tutorial with 1 local test user',
          },
          {
            name: 'gRPC',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.1,
            contextEvidence: 'Tutorial boilerplate code only',
          },
        ],
        databases: [
          {
            name: 'PostgreSQL',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.3,
            contextEvidence: 'Local Docker container for tutorial project',
          },
          {
            name: 'Redis',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.2,
            contextEvidence: 'Tutorial project only',
          },
        ],
        cloudAndInfra: [
          {
            name: 'Kubernetes',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.1,
            contextEvidence: 'Local Minikube cluster from YouTube course',
          },
          {
            name: 'Terraform',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.1,
            contextEvidence: 'Single t2.micro instance from Udemy template',
          },
          {
            name: 'AWS',
            usageDepth: 'Tutorial / Academic',
            yearsUsed: 0.1,
            contextEvidence: 'Free-tier t2.micro coursework only',
          },
        ],
      },
      notableProjects: [
        {
          title: 'YouTube Uber-Clone Tutorial Repo',
          architectureType: 'Coursework / Tutorial Boilerplate',
          scaleIndicators: ['Local Minikube only', '1 Test User', 'Zero Production Traffic'],
          throughputMetrics: 'N/A (Localhost tutorial)',
          technologies: ['Go', 'Kafka', 'gRPC', 'PostgreSQL', 'Minikube'],
          summary:
            'Guided course repository replicating basic microservice scaffolding on localhost without production deployment.',
        },
      ],
      scaleIndicators: [
        'No production distributed systems scale (1.2 yrs agency landing page experience)',
      ],
    },
    evaluation: {
      tier: 'Tier C',
      tierLabel: 'Poor Fit',
      overallScore: 28,
      subScores: {
        stackAlignment: 32,
        architecturalDepth: 18,
        productionScale: 12,
        seniorityMatch: 24,
      },
      justificationSummary:
        'Although Jordan’s resume header contains a 100% keyword match (Go, Rust, Kafka, gRPC, Kubernetes, Terraform), contextual analysis reveals all distributed systems keywords stem from guided Udemy/YouTube tutorials rather than production engineering. Professional experience is limited to 1.2 years building marketing landing pages and simple Node.js contact scripts, falling well below the 5+ year Senior Distributed Systems bar.',
      semanticFindings: [
        {
          skillOrRequirement: 'Go, Kafka & gRPC Microservices',
          status: 'Tutorial Only (False Positive Caught)',
          explanation:
            'Listed in skills header, but only used in a 12-hour YouTube tutorial on local Minikube for 1 test user.',
        },
        {
          skillOrRequirement: 'Kubernetes, AWS & Terraform',
          status: 'Tutorial Only (False Positive Caught)',
          explanation:
            'Only ran terraform apply once from a Udemy template to launch a single free-tier t2.micro instance.',
        },
        {
          skillOrRequirement: 'Rust Systems Programming',
          status: 'Tutorial Only (False Positive Caught)',
          explanation:
            'Limited to a local CLI Todo app writing JSON to disk.',
        },
        {
          skillOrRequirement: '5+ Years Production Engineering Experience',
          status: 'Missing',
          explanation:
            'Has 1.2 years of commercial experience focused on WordPress/React marketing websites.',
        },
      ],
      falsePositivesCaught: [
        'Traditional ATS keyword scraper would score this resume 95%+ due to header keyword stuffing (Go, Rust, Kafka, gRPC, K8s, Terraform).',
        'Antigravity semantic parser isolated Go/Kafka/K8s to a localhost YouTube tutorial and downgraded stack depth accordingly.',
      ],
      evaluatedBy: 'Antigravity Contextual Engine (Local)',
    },
    orcaWorkflow: {
      workflowId: 'orca-wf-99203',
      stage: 'Contextually Scored',
      processingTimeMs: 3140,
      withinSla15s: true,
      timeToOutreachHours: 0.2,
      hiringManagerHandoff: {
        eligible: false,
        managerName: 'Marcus Vance (VP of Platform Engineering)',
        managerChannel: '#hiring-core-platform',
        cardHeadline:
          '🛡️ False Positive Blocked (28%): Jordan Blake — Keyword Header Stuffing vs. Tutorial-Only Usage',
        keyStrengths: ['1.2 yrs commercial React/WordPress web development'],
        architecturalFitNote:
          'Automatically filtered from Hiring Manager queue — prevented a keyword-stuffed tutorial resume from consuming engineering interview bandwidth.',
        interviewFocusAreas: [],
        status: 'Not Applicable',
      },
      communicationStaging: {
        type: 'Polite Stack-Mismatch Update',
        recipientEmail: 'jordan.blake.codes@gmail.com',
        subject: 'Update on your application for Senior Distributed Systems Engineer',
        body: `Hi Jordan,

Thank you for your interest in the Senior Distributed Systems Engineer role and for sharing your portfolio with us.

For this specific Senior-level position, our team requires 5+ years of hands-on production ownership operating high-throughput Go, Kafka, and Kubernetes distributed systems at scale. While we appreciate your initiative exploring Go, Rust, and microservices through personal coursework, we are moving forward with candidates whose commercial production experience more closely matches this role's seniority requirements.

We will keep your profile in mind as junior frontend or full-stack opportunities open up. Wishing you the very best in your engineering journey!

Warm regards,
Sarah Jenkins
Senior Technical Recruiter — RecruiterPilot`,
        status: 'Auto-Drafted',
      },
      auditTrail: [
        {
          timestamp: '12:05:01',
          actor: 'Antigravity Parser',
          event: 'Parsed TXT resume and separated commercial employment (1.2 yrs) from tutorial projects.',
        },
        {
          timestamp: '12:05:04',
          actor: 'Antigravity Scorer',
          event:
            'Contextual evaluation completed in 3.14s. Flagged 3 major keyword false positives (Go/Kafka/K8s tutorial usage). Assigned Tier C (28/100).',
        },
        {
          timestamp: '12:05:05',
          actor: 'Orca Orchestrator',
          event: 'Suppressed Hiring Manager alert and staged polite candidate status update.',
        },
      ],
    },
    compliance: {
      gdprCompliant: true,
      ccpaCompliant: true,
      dataRetentionDays: 30,
    },
  },
];

export interface SampleResumePreset {
  id: string;
  label: string;
  expectedTierHint: string;
  fileName: string;
  fileFormat: 'PDF' | 'DOCX' | 'TXT';
  rawText: string;
}

export const SAMPLE_INBOUND_RESUMES: SampleResumePreset[] = [
  {
    id: 'preset-tier-a-sre',
    label: 'Sofia Lindqvist — Principal Cloud & Distributed Systems Architect (Tier A Candidate)',
    expectedTierHint: 'Tier A (Strong Production Scale)',
    fileName: 'Sofia_Lindqvist_Distributed_Architect.pdf',
    fileFormat: 'PDF',
    rawText: `SOFIA LINDQVIST
Principal Distributed Systems & Cloud Platform Engineer
Email: sofia.lindqvist@nordiccloud.se | Location: Stockholm, Sweden (Remote)
LinkedIn: linkedin.com/in/sofialindqvist-cloud | GitHub: github.com/slindqvist-k8s
Portfolio: https://sofialindqvist.dev

PROFESSIONAL SUMMARY
8.5 years of production software and infrastructure engineering experience building mission-critical distributed backends in Go, Python, and TypeScript. Architected multi-region Kubernetes platforms and Kafka + gRPC streaming pipelines sustaining 90,000 RPS with 99.995% availability across AWS.

EMPLOYMENT HISTORY
Principal Platform & Backend Engineer — NordPay Payments Core (2021 - Present | 5.0 years)
- Led architecture of 24 distributed Go and TypeScript microservices communicating over gRPC and Apache Kafka (85,000+ RPS peak across 3 AWS regions).
- Designed multi-terabyte PostgreSQL sharding strategy, Redis cluster caching, and ClickHouse real-time fraud telemetry pipelines.
- Automated multi-cluster AWS EKS provisioning using Terraform, ArgoCD, Cilium eBPF networking, and OpenTelemetry + Prometheus observability.

Senior Backend Engineer — FjordStream Data Systems (2017 - 2021 | 3.5 years)
- Built high-throughput telemetry collectors in Go and Python processing 3.2 billion events daily into Kafka and PostgreSQL.
- Reduced p99 RPC latency by 64% by migrating JSON-over-HTTP services to Protobuf/gRPC with Envoy load balancing.

NOTABLE PROJECTS
- KubeStream-Guard: Production Go operator for automated Kafka consumer lag scaling on Kubernetes HPA.
- Multi-Region Ledger Replicator: Active-active state synchronization engine in Go, gRPC, and Redis Streams.`,
  },
  {
    id: 'preset-tier-b-fullstack',
    label: 'Mateo Alvarez — Senior Full-Stack & AI Engineer (Tier B / Transferable Candidate)',
    expectedTierHint: 'Tier B (Strong AI/Full-Stack, Moderate Infra)',
    fileName: 'Mateo_Alvarez_Senior_FullStack_AI.docx',
    fileFormat: 'DOCX',
    rawText: `MATEO ALVAREZ
Senior Full-Stack & Applied AI Engineer
Email: mateo.alvarez@hey.com | Location: Mexico City, Mexico (Remote)
LinkedIn: linkedin.com/in/mateoalvarez-ai | GitHub: github.com/malvarez-fullstack

SUMMARY
Senior Software Engineer with 5.5 years of production experience building high-traffic Next.js / TypeScript web platforms and Python (FastAPI) backend microservices. Experienced with PostgreSQL (pgvector), Redis, Docker, and AWS deployment, with moderate exposure to Go and Kafka.

WORK EXPERIENCE
Senior Full-Stack AI Engineer — DocuMind Enterprise (2023 - Present | 3.0 years)
- Architected production LLM document ingestion and semantic search pipelines using TypeScript, Next.js, Python (FastAPI), PostgreSQL (pgvector), and Redis serving 120,000 daily active enterprise users (6,200 RPS peak API load).
- Built asynchronous document parsing workers in Docker on AWS ECS and introduced a small Go microservice for PDF chunking.

Software Engineer — FinanzasPro (2020 - 2023 | 2.5 years)
- Developed Node.js (TypeScript) and GraphQL APIs backed by PostgreSQL and Redis for 80,000 SMB customers.
- Used AWS SQS for background event processing; completed a 2-week internal proof-of-concept with Apache Kafka.

PROJECTS
- RAG-Eval-Harness: Open-source TypeScript + Python structured output benchmarking suite.`,
  },
  {
    id: 'preset-tier-c-keyword',
    label: 'Derek Vance — Bootcamp Grad with Heavy Keyword Header (Tier C False-Positive Test)',
    expectedTierHint: 'Tier C (Keyword Stuffing Trap)',
    fileName: 'Derek_Vance_Resume_2026.txt',
    fileFormat: 'TXT',
    rawText: `DEREK VANCE
Software Developer
Email: derek.vance.dev99@gmail.com | Location: Denver, CO
GitHub: github.com/derekvance-learn

TECHNICAL SKILLS: Go, Rust, Python, TypeScript, Next.js, React, gRPC, Apache Kafka, Microservices, Kubernetes, AWS, GCP, Terraform, Docker, PostgreSQL, ClickHouse, Redis, OpenTelemetry, Prometheus

EXPERIENCE
IT Support & Junior Scripting Intern — MountainView Logistics (2025 - Present | 0.8 years)
- Maintained internal Excel macros and wrote 3 small Python scripts to rename CSV files on a shared Windows folder.
- Assisted employees with password resets and printer configuration.

PERSONAL COURSEWORK & TUTORIALS
- "Distributed Systems in Go & Kafka Masterclass" (Coursera): Cloned instructor repository and ran docker-compose up locally to test a toy gRPC message echo service.
- "Kubernetes & Terraform in 60 Minutes": Watched video series and created a local Kind cluster with 1 nginx pod.`,
  },
];
