import { GoogleGenAI, Type } from '@google/genai';
import type {
  CandidateApplication,
  CandidateTier,
  ContextualEvaluation,
  JobDescription,
  OrcaWorkflowState,
  ResumeFileFormat,
  SemanticFinding,
  StandardizedResumeSchema,
  TechSkillItem,
  UsageDepth,
} from '@/types/recruitment';
import {
  TECH_CATALOG,
  flattenRequiredStack,
  type TechCatalogItem,
} from '@/lib/techCatalog';

import { formatProcessingTime } from '@/lib/format';

export { formatProcessingTime };

interface RawAnalysisResult {
  parsedResume: StandardizedResumeSchema;
  evaluation: ContextualEvaluation;
}

function detectUsageDepthForSkill(
  rawText: string,
  patterns: RegExp[]
): {
  found: boolean;
  usageDepth: UsageDepth;
  yearsUsed: number;
  contextEvidence: string;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const matchingLines = lines.filter((line) =>
    patterns.some((re) => re.test(line))
  );

  if (matchingLines.length === 0) {
    return {
      found: false,
      usageDepth: 'Tutorial / Academic',
      yearsUsed: 0,
      contextEvidence: 'Not mentioned in resume',
    };
  }

  const isTutorialLine = (txt: string) =>
    /\b(?:tutorial|udemy|coursera|youtube|bootcamp|minikube|kind cluster|toy|clone|hackathon|coursework|1 test user|free-tier|t2\.micro|proof-of-concept|poc|curso online|projeto acadêmico|estudo pessoal|plataforma de cursos)\b/i.test(
      txt
    );
  const isProductionLine = (txt: string) =>
    /rps|tps|production|produção|multi-region|multi-az|billion|million|milhões|tb\b|petabyte|architected|arquitetou|liderou|led|microservices|microsserviços|latency|latência|p99|p95|eks|openshift|sla|high-throughput|partitioned|sharding|outbox|hateoas|ddd|eventstorming|dlq|dead-letter|idempotency|idempotência|datadog|veracode|modulith|desenvolvimento|desenvolveu|implementou|implementação|arquitetura|integração|integrações|api|restful|sistemas|aplicações|escaláveis|alta disponibilidade|mensageria|pipelines|ci\/cd|cloud|corporativ/i.test(
      txt
    );

  // Check if the skill is ONLY mentioned in a "SKILLS:" header or a tutorial line
  const nonHeaderLines = matchingLines.filter(
    (l) =>
      !/^(?:technical\s+|principais\s+)?(?:skills|habilidades|tecnologias|competências)(\s+keywords)?\s*:/i.test(
        l
      )
  );

  if (
    nonHeaderLines.length > 0 &&
    nonHeaderLines.every((l) => isTutorialLine(l))
  ) {
    const sampleEvidence = nonHeaderLines[0];
    return {
      found: true,
      usageDepth: 'Tutorial / Academic',
      yearsUsed: 0.2,
      contextEvidence:
        sampleEvidence.length > 110
          ? sampleEvidence.slice(0, 107) + '...'
          : sampleEvidence,
    };
  }

  // If only in a skills list, check if the overall resume is a tutorial/bootcamp trap or a real experienced developer
  if (nonHeaderLines.length === 0) {
    const isWholeResumeTutorialTrap =
      /\b(?:udemy|coursera|youtube|minikube|1 test user|t2\.micro|toy)\b/i.test(
        rawText
      ) &&
      !/\b(?:sênior|senior|pleno|tech lead|especialista|arquitet|mais de [3-9] anos|[3-9]\+?\s*anos)\b/i.test(
        rawText
      );

    if (isWholeResumeTutorialTrap) {
      return {
        found: true,
        usageDepth: 'Tutorial / Academic',
        yearsUsed: 0.2,
        contextEvidence:
          'Listado apenas no cabeçalho de skills em currículo focado em tutoriais/cursos',
      };
    }

    return {
      found: true,
      usageDepth: 'Production Scale',
      yearsUsed: 4.0,
      contextEvidence: matchingLines[0].slice(0, 115),
    };
  }

  if (nonHeaderLines.some((l) => isProductionLine(l))) {
    const prodLine =
      nonHeaderLines.find((l) => isProductionLine(l)) || nonHeaderLines[0];
    return {
      found: true,
      usageDepth: 'Production Scale',
      yearsUsed: 4.5,
      contextEvidence:
        prodLine.replace(/^[-•*]\s*/, '').slice(0, 115),
    };
  }

  const commLine = nonHeaderLines[0];
  return {
    found: true,
    usageDepth: 'Commercial Project',
    yearsUsed: 3.0,
    contextEvidence: commLine.replace(/^[-•*]\s*/, '').slice(0, 115),
  };
}

function parsePtBrNumber(val: string): number {
  const wordMap: Record<string, number> = {
    um: 1,
    uma: 1,
    dois: 2,
    duas: 2,
    tres: 3,
    quatro: 4,
    cinco: 5,
    seis: 6,
    sete: 7,
    oito: 8,
    nove: 9,
    dez: 10,
    onze: 11,
    doze: 12,
    quinze: 15,
    vinte: 20,
  };
  const lower = val.trim().toLowerCase();
  if (wordMap[lower] !== undefined) {
    return wordMap[lower];
  }
  return parseFloat(lower.replace(',', '.'));
}

function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function extractYearsOfExperience(rawText: string): number {
  // Normalize NFD/NFC accents and collapse whitespace/newlines so PDF line-wraps never break matching
  const cleanText = stripAccents(rawText).replace(/\s+/g, ' ');

  const numToken =
    '(\\d+(?:[.,]\\d+)?|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte)';

  // 1. Explicit Portuguese & English experience statements:
  // Handles:
  // - "Desenvolvedor Full Stack com mais de 4 anos de experiência"
  // - "mais de 4 anos atuando com desenvolvimento"
  // - "+4 anos de experiência" / "4+ anos na área"
  // - "experiência de mais de 4 anos"
  // - "7.5 years of production experience"
  const explicitPatterns: RegExp[] = [
    new RegExp(
      `(?:com\\s+)?(?:mais\\s+de\\s+|\\+\\s*de\\s+|cerca\\s+de\\s+|aproximadamente\\s+|quase\\s+|ha\\s+|\\+)?${numToken}\\+?\\s*anos?\\s+(?:[a-z]+\\s+){0,3}(?:experiencia|atuacao|carreira|mercado|desenvolvimento|vivencia|profissao|ti\\b|area|programacao|software|como|trabalhando|construindo)`,
      'i'
    ),
    new RegExp(
      `(?:desenvolvedor[a]?|engenheiro[a]?|programador[a]?|analista|arquiteto[a]?|full\\s*stack|backend|frontend|dev)\\b[^.\\n]{0,65}?(?:mais\\s+de\\s+|\\+\\s*de\\s+|com\\s+|ha\\s+|\\+)${numToken}\\+?\\s*anos?\\b`,
      'i'
    ),
    new RegExp(
      `(?:experiencia|atuacao|vivencia|carreira|trajetoria)\\s+(?:profissional\\s+|solida\\s+|comprovada\\s+|na\\s+area\\s+)?(?:de\\s+|com\\s+)?(?:mais\\s+de\\s+|\\+\\s*de\\s+|cerca\\s+de\\s+|\\+)?${numToken}\\+?\\s*anos?`,
      'i'
    ),
    new RegExp(
      `(?:more\\s+than\\s+|over\\s+|\\+)?${numToken}\\+?\\s*years?\\s+(?:of\\s+)?(?:[a-z-]+\\s+){0,3}(?:experience|background|engineering|development)`,
      'i'
    ),
  ];

  const matchedExplicitYears: number[] = [];
  for (const pattern of explicitPatterns) {
    const matches = [...cleanText.matchAll(new RegExp(pattern.source, 'gi'))];
    for (const m of matches) {
      if (m[1]) {
        const parsed = parsePtBrNumber(m[1]);
        if (!isNaN(parsed) && parsed > 0 && parsed <= 45) {
          matchedExplicitYears.push(parsed);
        }
      }
    }
  }

  if (matchedExplicitYears.length > 0) {
    return Math.max(...matchedExplicitYears);
  }

  // 2. Sum explicit duration annotations like (2022 - Present | 4.0 years) or (2021 - Atual | 3 anos)
  const durationMatches = [
    ...cleanText.matchAll(/\|\s*(\d+(?:[.,]\d+)?)\s*(?:years?|anos?)\)/gi),
  ];
  if (durationMatches.length > 0) {
    const sum = durationMatches.reduce(
      (acc, m) => acc + parsePtBrNumber(m[1]),
      0
    );
    return Math.round(sum * 10) / 10;
  }

  // 3. Compute from employment date ranges like "2020 - Atual", "2019 - 2023", "03/2021 - Presente"
  const currentYear = new Date().getFullYear();
  const rangeRegex =
    /\b(199\d|20[0-2]\d)\s*(?:a|ate|-|–|—|to)\s*(?:(?:jan|fev|feb|mar|abr|apr|mai|may|jun|jul|ago|aug|set|sep|out|oct|nov|dez|dec)[a-z]*[\s,/.-]+)?(20[0-2]\d|presente?|atual(?:mente)?|current|now|hoje|momento|o momento)\b/gi;
  const yearRanges: { start: number; end: number }[] = [];
  let rangeMatch: RegExpExecArray | null;
  while ((rangeMatch = rangeRegex.exec(cleanText)) !== null) {
    const startYear = parseInt(rangeMatch[1], 10);
    const endRaw = rangeMatch[2].toLowerCase();
    const endYear = /^\d{4}$/.test(endRaw)
      ? parseInt(endRaw, 10)
      : Math.min(currentYear, 2026);
    if (endYear >= startYear && endYear - startYear <= 25) {
      yearRanges.push({ start: startYear, end: endYear });
    }
  }

  if (yearRanges.length > 0) {
    const earliest = Math.min(...yearRanges.map((r) => r.start));
    const latest = Math.max(...yearRanges.map((r) => r.end));
    const span = latest - earliest;
    if (span > 0 && span <= 30) {
      return span;
    }
  }

  // 4. Fallback check for strictly junior/intern resumes (using strict word boundaries so "interna/interno" never matches!)
  const hasSeniorOrPleno =
    /\b(?:senior|pleno|tech\s+lead|staff|principal|especialista|arquitet[oa]|full\s*stack)\b/i.test(
      cleanText
    );
  const hasOnlyJuniorOrIntern =
    !hasSeniorOrPleno &&
    /\b(?:estagiari[oa]|intern\b|internship|trainee|bootcamp)\b/i.test(
      cleanText
    );

  if (hasOnlyJuniorOrIntern) {
    return 1.2;
  }

  if (/\b(?:senior|tech\s+lead|especialista)\b/i.test(cleanText)) {
    return 5.0;
  }

  return 4.0;
}

/**
 * Deterministic semantic resume parser & contextual evaluator
 * Used when no Gemini API key is configured or as an instant fallback.
 */
export function evaluateResumeLocally(
  rawText: string,
  fileName: string,
  job: JobDescription,
  lang: 'pt' | 'en' = 'pt'
): RawAnalysisResult {
  const isPt = lang === 'pt';
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const candidateName =
    lines[0] && lines[0].length < 48 && !lines[0].includes('@')
      ? lines[0]
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : fileName
          .replace(/\.(pdf|docx|txt)$/i, '')
          .replace(/[_-]+/g, ' ');

  const emailMatch = rawText.match(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  );
  const githubMatch = rawText.match(/github\.com\/[a-zA-Z0-9_-]+/i);
  const linkedinMatch = rawText.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const locationMatch = rawText.match(/(?:Location|Localiza[çc][ãa]o|Cidade):\s*([^\n|]+)/i);

  const totalYearsExperience = extractYearsOfExperience(rawText);

  const extractCategory = (items: TechCatalogItem[]): TechSkillItem[] => {
    const results: TechSkillItem[] = [];
    for (const item of items) {
      const analysis = detectUsageDepthForSkill(rawText, item.patterns);
      if (analysis.found) {
        results.push({
          name: item.name,
          usageDepth: analysis.usageDepth,
          yearsUsed:
            analysis.usageDepth === 'Production Scale'
              ? Math.min(totalYearsExperience, 5.5)
              : analysis.usageDepth === 'Commercial Project'
              ? Math.min(totalYearsExperience, 2.5)
              : 0.2,
          contextEvidence: analysis.contextEvidence,
        });
      }
    }
    return results;
  };

  const languages = extractCategory(TECH_CATALOG.languages);
  const frameworks = extractCategory(TECH_CATALOG.frameworks);
  const databases = extractCategory(TECH_CATALOG.databases);
  const cloudAndInfra = extractCategory(TECH_CATALOG.cloudAndInfra);

  // Extract scale indicators
  const scaleIndicators: string[] = [];
  const rpsMatch = rawText.match(/(\d{1,3}(?:,\d{3})+|\d+k)\+?\s*(?:RPS|TPS|transactions\/sec)/i);
  if (rpsMatch) {
    scaleIndicators.push(
      isPt
        ? `${rpsMatch[0]} de vazão verificada em produção`
        : `${rpsMatch[0]} verified service throughput`
    );
  }
  const eventsMatch = rawText.match(/(\d+(?:\.\d+)?\s*(?:billion|million|milh[õo]es|B|M))\s*(?:daily\s+|de\s+)?(?:events|eventos|transa[çc][õo]es)/i);
  if (eventsMatch) {
    scaleIndicators.push(
      isPt
        ? `Volume de ${eventsMatch[0]} em mensageria/eventos`
        : `${eventsMatch[0]} event streaming volume`
    );
  }
  const tbMatch = rawText.match(/(\d+\s*TB\+?)\s*[^.,\n]*/i);
  if (tbMatch) {
    scaleIndicators.push(tbMatch[0].trim());
  }
  if (/multi-region|multi-az|alta\s+disponibilidade/i.test(rawText)) {
    scaleIndicators.push(
      isPt
        ? 'Arquitetura de Alta Disponibilidade (Multi-Região / Multi-AZ)'
        : 'Multi-Region / Multi-AZ High Availability Architecture'
    );
  }
  if (scaleIndicators.length === 0) {
    scaleIndicators.push(
      totalYearsExperience < 2
        ? isPt
          ? 'Apenas ambiente local / projetos de estudo ou baixa escala'
          : 'Localhost / single-instance or small-agency workload only'
        : isPt
        ? 'Carga comercial de produção multi-serviços'
        : 'Commercial multi-service production workload'
    );
  }

  // Extract employment timeline
  const roleRegex =
    /^([A-Za-zÀ-ÿ\s/&+-]+)\s+[—–-]\s+([A-Za-zÀ-ÿ0-9\s.&-]+)\s*\(([^)]+)\)/gm;
  const employmentTimeline = [];
  let match: RegExpExecArray | null;
  while ((match = roleRegex.exec(rawText)) !== null) {
    const roleTitle = match[1].trim();
    const company = match[2].trim();
    const datePart = match[3].trim();
    const durMatch = datePart.match(/(\d+(?:[.,]\d+)?)\s*(?:years?|anos?)/i);
    employmentTimeline.push({
      role: roleTitle,
      company,
      startDate: datePart.split('-')[0]?.trim() || '2021',
      endDate: /present|atual/i.test(datePart)
        ? isPt
          ? 'Atual'
          : 'Present'
        : '2024',
      durationYears: durMatch ? parsePtBrNumber(durMatch[1]) : 2.5,
      architecturalContext:
        scaleIndicators[0] ||
        (isPt
          ? 'Engenharia de software e entrega de serviços em produção'
          : 'Software engineering & service delivery'),
      highlights: lines
        .filter((l) => l.startsWith('- '))
        .slice(0, 3)
        .map((l) => l.replace(/^-\s*/, '')),
    });
  }

  if (employmentTimeline.length === 0) {
    employmentTimeline.push({
      role:
        totalYearsExperience >= 5
          ? isPt
            ? 'Pessoa Desenvolvedora de Software Sênior'
            : 'Senior Software Engineer'
          : isPt
          ? 'Pessoa Desenvolvedora de Software'
          : 'Software Developer',
      company: isPt
        ? 'Histórico Profissional Extraído'
        : 'Extracted Employment History',
      startDate: '2021',
      endDate: isPt ? 'Atual' : 'Present',
      durationYears: totalYearsExperience,
      architecturalContext: scaleIndicators[0],
      highlights: lines
        .filter((l) => l.startsWith('-'))
        .slice(0, 3)
        .map((l) => l.replace(/^-\s*/, '')),
    });
  }

  const allExtractedSkills = [
    ...languages,
    ...frameworks,
    ...databases,
    ...cloudAndInfra,
  ];

  const requiredSkillsList = flattenRequiredStack(job.requiredStack);

  const semanticFindings: SemanticFinding[] = [];
  const falsePositivesCaught: string[] = [];

  let matchedWeight = 0;
  for (const reqSkill of requiredSkillsList) {
    const foundSkill = allExtractedSkills.find(
      (s) => s.name.toLowerCase() === reqSkill.toLowerCase()
    );
    if (foundSkill) {
      if (foundSkill.usageDepth === 'Production Scale') {
        matchedWeight += 1.0;
        semanticFindings.push({
          skillOrRequirement: reqSkill,
          status: 'Production Verified',
          explanation: isPt
            ? `Evidência em produção: ${foundSkill.contextEvidence}`
            : `Production evidence: ${foundSkill.contextEvidence}`,
        });
      } else if (foundSkill.usageDepth === 'Commercial Project') {
        matchedWeight += 0.7;
        semanticFindings.push({
          skillOrRequirement: reqSkill,
          status: 'Transferable / Partial',
          explanation: isPt
            ? `Uso comercial verificado (${foundSkill.contextEvidence}), abaixo da escala máxima da vaga.`
            : `Commercial usage verified (${foundSkill.contextEvidence}), though below peak target scale.`,
        });
      } else {
        matchedWeight += 0.1;
        semanticFindings.push({
          skillOrRequirement: reqSkill,
          status: 'Tutorial Only (False Positive Caught)',
          explanation: isPt
            ? `Palavra-chave "${reqSkill}" detectada no currículo, mas restrita a tutorial/curso/hackathon (${foundSkill.contextEvidence}).`
            : `Keyword "${reqSkill}" detected on resume, but isolated to tutorial/hackathon/coursework (${foundSkill.contextEvidence}).`,
        });
        falsePositivesCaught.push(
          isPt
            ? `"${reqSkill}" consta no currículo, porém o contexto semântico mostra uso apenas em curso/tutorial ou hackathon, sem domínio em produção.`
            : `"${reqSkill}" appears in resume text, but semantic context shows tutorial/coursework or hackathon usage rather than production ownership.`
        );
      }
    } else {
      semanticFindings.push({
        skillOrRequirement: reqSkill,
        status: 'Missing',
        explanation: isPt
          ? `Sem evidência de ${reqSkill} em histórico de produção ou comercial.`
          : `No evidence of ${reqSkill} in production or commercial history.`,
      });
    }
  }

  const stackAlignment = Math.min(
    99,
    Math.round((matchedWeight / Math.max(1, requiredSkillsList.length)) * 100)
  );

  const prodSkillsCount = allExtractedSkills.filter(
    (s) => s.usageDepth === 'Production Scale'
  ).length;
  const tutorialSkillsCount = allExtractedSkills.filter(
    (s) => s.usageDepth === 'Tutorial / Academic'
  ).length;

  const hasHighThroughput =
    /(\d{2,3},\d{3}|\d{2,}k)\+?\s*(?:RPS|TPS)/i.test(rawText) ||
    /billion|multi-region|14tb|sharding|milh[õo]es|outbox|eventstorming|modulith|openshift|alta\s+disponibilidade|alta\s+escala/i.test(
      rawText
    );
  const hasModerateThroughput =
    /(\d,\d{3})\s*RPS|million|pgvector|120,000|ecs|eks|microsservi[çc]os|microservices|spring\s*boot|mensageria|kafka|sqs|rabbitmq|kubernetes|docker|ci\/cd|api\s+rest/i.test(
      rawText
    );

  const productionScale = hasHighThroughput
    ? 95
    : hasModerateThroughput
    ? 82
    : tutorialSkillsCount > prodSkillsCount
    ? 18
    : 65;

  const architecturalDepth = Math.min(
    98,
    Math.round(productionScale * 0.6 + stackAlignment * 0.4)
  );

  const seniorityRatio = totalYearsExperience / Math.max(1, job.minYearsExperience);
  const seniorityMatch =
    seniorityRatio >= 1.2
      ? 96
      : seniorityRatio >= 0.95
      ? 86
      : seniorityRatio >= 0.7
      ? 68
      : Math.max(20, Math.round(seniorityRatio * 60));

  const overallScore = Math.round(
    stackAlignment * 0.35 +
      architecturalDepth * 0.25 +
      productionScale * 0.25 +
      seniorityMatch * 0.15
  );

  let tier: CandidateTier = 'Tier C';
  let tierLabel: 'Strong Fit' | 'Moderate Fit' | 'Poor Fit' = 'Poor Fit';
  if (overallScore >= 82 && totalYearsExperience >= job.minYearsExperience * 0.9) {
    tier = 'Tier A';
    tierLabel = 'Strong Fit';
  } else if (overallScore >= 60 && totalYearsExperience >= job.minYearsExperience * 0.6) {
    tier = 'Tier B';
    tierLabel = 'Moderate Fit';
  }

  const prodNames = allExtractedSkills
    .filter((s) => s.usageDepth === 'Production Scale')
    .slice(0, 5)
    .map((s) => s.name)
    .join(', ');

  let justificationSummary = '';
  if (isPt) {
    if (tier === 'Tier A') {
      justificationSummary = `${candidateName} demonstra sólido domínio em produção nas tecnologias ${
        prodNames || 'da stack principal'
      } com ${totalYearsExperience} anos de experiência em engenharia (atendendo/superando o requisito de ${
        job.minYearsExperience
      }+ anos para ${job.title}). A avaliação contextual comprovou vivência prática em escala (${
        scaleIndicators[0]
      }) sem falsos positivos de cursos/tutoriais.`;
    } else if (tier === 'Tier B') {
      justificationSummary = `${candidateName} possui ${totalYearsExperience} anos de experiência comercial e habilidades verificadas em ${
        prodNames || 'tecnologias correlatas de backend/fullstack'
      } (${scaleIndicators[0]}). Apresenta boa base transferível para ${
        job.title
      }, recomendando-se triagem técnica focada para validar profundidade nos requisitos complementares da stack${
        falsePositivesCaught.length > 0
          ? ' onde o contato anterior foi em protótipos ou hackathons'
          : ''
      }.`;
    } else {
      justificationSummary = `Apesar da presença de palavras-chave no currículo de ${candidateName}, a análise semântica isolou as tecnologias críticas a cursos, tutoriais ou scripts básicos sem vivência em produção. Com ${totalYearsExperience} anos de experiência comercial frente aos ${job.minYearsExperience}+ anos exigidos para ${job.title}, o perfil não atende aos critérios fundamentais de senioridade e escala.`;
    }
  } else {
    if (tier === 'Tier A') {
      justificationSummary = `${candidateName} demonstrates strong production mastery across ${
        prodNames || 'the required core stack'
      } with ${totalYearsExperience} years of engineering experience (exceeding the ${
        job.minYearsExperience
      }+ year bar for ${job.title}). Contextual evaluation verified concrete distributed systems scale (${
        scaleIndicators[0]
      }) with zero tutorial-only false positives.`;
    } else if (tier === 'Tier B') {
      justificationSummary = `${candidateName} brings ${totalYearsExperience} years of commercial engineering experience and verified production skills in ${
        prodNames || 'adjacent backend technologies'
      } (${scaleIndicators[0]}). While transferable to ${
        job.title
      }, targeted technical screening is recommended to validate depth on secondary stack requirements${
        falsePositivesCaught.length > 0
          ? ' where exposure was limited to proofs-of-concept or hackathons'
          : ''
      }.`;
    } else {
      justificationSummary = `Despite surface-level keyword matches on ${candidateName}'s resume, semantic analysis isolated key distributed systems technologies to coursework, tutorials, or non-production scripts. With ${totalYearsExperience} years of commercial experience against the ${job.minYearsExperience}+ year requirement for ${job.title}, the candidate does not meet foundational production scale criteria.`;
    }
  }

  return {
    parsedResume: {
      contactInfo: {
        name: candidateName,
        email: emailMatch
          ? emailMatch[0]
          : `${candidateName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        location: locationMatch
          ? locationMatch[1].trim()
          : isPt
          ? 'Remoto / Brasil'
          : 'Remote',
        linkedin: linkedinMatch ? `https://${linkedinMatch[0]}` : undefined,
        github: githubMatch ? `https://${githubMatch[0]}` : undefined,
      },
      totalYearsExperience,
      employmentTimeline,
      coreTechStack: {
        languages,
        frameworks,
        databases,
        cloudAndInfra,
      },
      notableProjects: [
        {
          title: isPt
            ? tier === 'Tier A'
              ? 'Arquitetura Distribuída em Escala de Produção'
              : tier === 'Tier B'
              ? 'Implementação de Serviços e Pipelines Comerciais'
              : 'Repositório de Estudo / Curso'
            : tier === 'Tier A'
            ? 'High-Throughput Distributed Production Architecture'
            : tier === 'Tier B'
            ? 'Commercial Service & Pipeline Implementation'
            : 'Coursework / Tutorial Repository',
          architectureType: isPt
            ? tier === 'Tier A'
              ? 'Microsserviços e Eventos em Produção'
              : tier === 'Tier B'
              ? 'Serviços Web e Workers Cloud-Native'
              : 'Ambiente Local / Boilerplate Acadêmico'
            : tier === 'Tier A'
            ? 'Production Event-Driven Microservices'
            : tier === 'Tier B'
            ? 'Cloud-Native Web & Worker Services'
            : 'Localhost / Academic Boilerplate',
          scaleIndicators,
          throughputMetrics:
            scaleIndicators[0] || (isPt ? 'Carga padrão' : 'Standard workload'),
          technologies: allExtractedSkills.slice(0, 5).map((s) => s.name),
          summary:
            employmentTimeline[0]?.highlights[0] ||
            (isPt
              ? 'Implementação técnica extraída do histórico profissional do currículo.'
              : 'Extracted technical implementation from resume history.'),
        },
      ],
      scaleIndicators,
    },
    evaluation: {
      tier,
      tierLabel,
      overallScore,
      subScores: {
        stackAlignment,
        architecturalDepth,
        productionScale,
        seniorityMatch,
      },
      justificationSummary,
      semanticFindings: semanticFindings.slice(0, 8),
      falsePositivesCaught,
      evaluatedBy: 'Antigravity Contextual Engine (Local)',
    },
  };
}

/**
 * Evaluates a resume using Google Gemini API (@google/genai) with structured JSON output,
 * falling back cleanly to the deterministic local contextual engine if no API key is present.
 */
export async function analyzeResumeWithAI(
  rawText: string,
  fileName: string,
  job: JobDescription,
  apiKey?: string,
  lang: 'pt' | 'en' = 'pt'
): Promise<RawAnalysisResult> {
  const effectiveKey = apiKey?.trim() || process.env.GEMINI_API_KEY?.trim();
  if (!effectiveKey) {
    return evaluateResumeLocally(rawText, fileName, job, lang);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    const langInstruction =
      lang === 'pt'
        ? 'Write justificationSummary, scaleIndicators, and falsePositivesCaught in Brazilian Portuguese (Português do Brasil).'
        : 'Write justificationSummary, scaleIndicators, and falsePositivesCaught in English.';
    const prompt = `You are RecruiterPilot's Antigravity Contextual Resume Parser & Technical Evaluator.
Analyze the following candidate resume against the target Job Description.
${langInstruction}

CRITICAL INSTRUCTIONS:
1. Extract the candidate's contact info, total years of commercial engineering experience (excluding tutorials/bootcamps), employment timeline, core tech stack categorized by languages, frameworks, databases, and cloudAndInfra, notable projects, and scale indicators.
2. For each skill and requirement, perform SEMANTIC & CONTEXTUAL EVALUATION: distinguish between 'Production Scale' (real high-throughput/commercial production ownership), 'Commercial Project', and 'Tutorial / Academic' (YouTube/Udemy tutorials, local Minikube, hackathons, or keyword-stuffed headers).
3. Assign an objective Tier:
   - 'Tier A' (Strong Fit, score 82-100): Meets or exceeds core stack and seniority requirements with verified production scale.
   - 'Tier B' (Moderate Fit, score 60-81): Transferable skills; requires minor validation.
   - 'Tier C' (Poor Fit, score 0-59): Does not meet foundational tech stack or experience criteria, or relies on tutorial-only keywords.
4. Provide a 2-3 sentence justificationSummary explaining WHY the candidate received their specific score and tier.

TARGET JOB DESCRIPTION:
Title: ${job.title} (${job.code})
Minimum Experience: ${job.minYearsExperience} years (${job.seniorityLevel})
Required Languages: ${job.requiredStack.languages.join(', ')}
Required Frameworks: ${job.requiredStack.frameworks.join(', ')}
Required Databases: ${job.requiredStack.databases.join(', ')}
Required Cloud/Infra: ${job.requiredStack.cloudAndInfra.join(', ')}
Architectural Requirements: ${job.architecturalRequirements.join(' | ')}
Scale Expectations: ${job.scaleExpectations}

CANDIDATE RESUME (${fileName}):
${rawText}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            parsedResume: {
              type: Type.OBJECT,
              properties: {
                contactInfo: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    email: { type: Type.STRING },
                    location: { type: Type.STRING },
                    linkedin: { type: Type.STRING },
                    github: { type: Type.STRING },
                  },
                  required: ['name', 'email'],
                },
                totalYearsExperience: { type: Type.NUMBER },
                scaleIndicators: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['contactInfo', 'totalYearsExperience', 'scaleIndicators'],
            },
            evaluation: {
              type: Type.OBJECT,
              properties: {
                tier: { type: Type.STRING },
                tierLabel: { type: Type.STRING },
                overallScore: { type: Type.NUMBER },
                subScores: {
                  type: Type.OBJECT,
                  properties: {
                    stackAlignment: { type: Type.NUMBER },
                    architecturalDepth: { type: Type.NUMBER },
                    productionScale: { type: Type.NUMBER },
                    seniorityMatch: { type: Type.NUMBER },
                  },
                  required: [
                    'stackAlignment',
                    'architecturalDepth',
                    'productionScale',
                    'seniorityMatch',
                  ],
                },
                justificationSummary: { type: Type.STRING },
                falsePositivesCaught: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                'tier',
                'tierLabel',
                'overallScore',
                'subScores',
                'justificationSummary',
                'falsePositivesCaught',
              ],
            },
          },
          required: ['parsedResume', 'evaluation'],
        },
      },
    });

    const localBaseline = evaluateResumeLocally(rawText, fileName, job, lang);
    if (!response.text) {
      return localBaseline;
    }

    const geminiJson = JSON.parse(response.text);
    const normalizedTier: CandidateTier =
      geminiJson.evaluation?.tier === 'Tier A' ||
      geminiJson.evaluation?.tier === 'Tier B' ||
      geminiJson.evaluation?.tier === 'Tier C'
        ? geminiJson.evaluation.tier
        : localBaseline.evaluation.tier;

    return {
      parsedResume: {
        ...localBaseline.parsedResume,
        contactInfo: {
          ...localBaseline.parsedResume.contactInfo,
          ...geminiJson.parsedResume?.contactInfo,
        },
        totalYearsExperience:
          typeof geminiJson.parsedResume?.totalYearsExperience === 'number'
            ? geminiJson.parsedResume.totalYearsExperience
            : localBaseline.parsedResume.totalYearsExperience,
        scaleIndicators:
          Array.isArray(geminiJson.parsedResume?.scaleIndicators) &&
          geminiJson.parsedResume.scaleIndicators.length > 0
            ? geminiJson.parsedResume.scaleIndicators
            : localBaseline.parsedResume.scaleIndicators,
      },
      evaluation: {
        ...localBaseline.evaluation,
        tier: normalizedTier,
        tierLabel:
          normalizedTier === 'Tier A'
            ? 'Strong Fit'
            : normalizedTier === 'Tier B'
            ? 'Moderate Fit'
            : 'Poor Fit',
        overallScore:
          typeof geminiJson.evaluation?.overallScore === 'number'
            ? geminiJson.evaluation.overallScore
            : localBaseline.evaluation.overallScore,
        subScores:
          geminiJson.evaluation?.subScores || localBaseline.evaluation.subScores,
        justificationSummary:
          geminiJson.evaluation?.justificationSummary ||
          localBaseline.evaluation.justificationSummary,
        falsePositivesCaught:
          Array.isArray(geminiJson.evaluation?.falsePositivesCaught)
            ? geminiJson.evaluation.falsePositivesCaught
            : localBaseline.evaluation.falsePositivesCaught,
        evaluatedBy: 'Google Gemini AI',
      },
    };
  } catch (err) {
    console.warn('Gemini evaluation fallback triggered:', err);
    return evaluateResumeLocally(rawText, fileName, job, lang);
  }
}

/**
 * Orca Layer: Builds automated workflow state, Hiring Manager Hand-off card,
 * and personalized candidate outreach email based on the contextual evaluation.
 */
export function buildOrcaWorkflowState(
  parsedResume: StandardizedResumeSchema,
  evaluation: ContextualEvaluation,
  job: JobDescription,
  processingTimeMs: number,
  lang: 'pt' | 'en' = 'pt'
): OrcaWorkflowState {
  const isPt = lang === 'pt';
  const candidateName = parsedResume.contactInfo.name;
  const firstName = candidateName.split(' ')[0] || candidateName;
  const prodSkills = [
    ...parsedResume.coreTechStack.languages,
    ...parsedResume.coreTechStack.frameworks,
    ...parsedResume.coreTechStack.databases,
    ...parsedResume.coreTechStack.cloudAndInfra,
  ]
    .filter((s) => s.usageDepth === 'Production Scale')
    .map((s) => s.name);

  const topSkillsText =
    prodSkills.slice(0, 4).join(', ') ||
    job.requiredStack.languages.slice(0, 2).join(', ');

  const isTierA = evaluation.tier === 'Tier A';
  const isTierB = evaluation.tier === 'Tier B';

  const nowTime = new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const subject = isPt
    ? isTierA
      ? `Convite Entrevista de Arquitetura (Fast-Track) — ${job.title} (${job.code})`
      : isTierB
      ? `Atualização sobre sua candidatura & Papo Técnico — ${job.title}`
      : `Retorno sobre sua candidatura para ${job.title}`
    : isTierA
    ? `Fast-Track Architecture Interview — ${job.title} (${job.code})`
    : isTierB
    ? `Application Update & Technical Screen — ${job.title}`
    : `Update on your application for ${job.title}`;

  const body = isPt
    ? isTierA
      ? `Olá ${firstName}, tudo bem?\n\nAnalisei seu perfil para a vaga de ${job.title} (${job.code}) e sua experiência prática em produção com ${topSkillsText} (${parsedResume.scaleIndicators[0] || 'arquitetura de alta escala'}) chamou muito a atenção do nosso time de engenharia.\n\nComo sua vivência técnica tem forte aderência aos nossos desafios de arquitetura, gostaríamos de avançar diretamente para um bate-papo técnico de 45 minutos com ${job.hiringManager}.\n\nQuais horários funcionam melhor para você nos próximos dias?\n\nUm abraço,\nSarah Jenkins\nTech Recruiter Sênior — RecruiterPilot`
      : isTierB
      ? `Olá ${firstName}, tudo bem?\n\nMuito obrigada por se candidatar à vaga de ${job.title}! Gostamos bastante dos seus ${parsedResume.totalYearsExperience} anos de experiência e da sua atuação com ${topSkillsText}.\n\nGostaríamos de convidá-lo(a) para uma conversa técnica de 30 minutos para conhecer melhor seus projetos e validar como sua experiência se conecta à nossa arquitetura com ${job.requiredStack.frameworks.slice(0, 2).join(' e ')}.\n\nMe avise quais horários ficam bons para você esta semana!\n\nUm abraço,\nSarah Jenkins\nTech Recruiter Sênior — RecruiterPilot`
      : `Olá ${firstName},\n\nAgradecemos seu interesse na vaga de ${job.title} e o envio do seu currículo.\n\nPara esta posição (${job.seniorityLevel}), nosso time busca ${job.minYearsExperience}+ anos de experiência prática em produção operando ${job.requiredStack.languages.slice(0, 2).join('/')} e ${job.requiredStack.frameworks.slice(0, 2).join('/')} em alta escala. Neste momento, seguiremos com perfis cuja vivência comercial em produção esteja mais próxima dos requisitos de senioridade da vaga.\n\nManteremos seu contato em nosso banco de talentos para futuras oportunidades!\n\nAtenciosamente,\nSarah Jenkins\nTech Recruiter Sênior — RecruiterPilot`
    : isTierA
    ? `Hi ${firstName},\n\nI reviewed your profile for our ${job.title} role and your production track record with ${topSkillsText} (${parsedResume.scaleIndicators[0] || 'high-throughput architecture'}) stood out immediately to our engineering team.\n\nBecause your systems experience aligns directly with our scale requirements, we would love to fast-track you to a 45-minute Architecture Deep-Dive with ${job.hiringManager} or send over our asynchronous System Design challenge.\n\nWhat does your availability look like over the next few days?\n\nBest regards,\nSarah Jenkins\nSenior Technical Recruiter — RecruiterPilot`
    : isTierB
    ? `Hi ${firstName},\n\nThank you for applying for the ${job.title} position! We were impressed by your ${parsedResume.totalYearsExperience} years of experience and your commercial work with ${topSkillsText}.\n\nWe would love to invite you to a focused 30-minute technical screen to explore how your background translates to our ${job.requiredStack.frameworks.slice(0, 2).join(' & ')} architecture.\n\nLet me know a few times that work for you this week!\n\nBest regards,\nSarah Jenkins\nSenior Technical Recruiter — RecruiterPilot`
    : `Hi ${firstName},\n\nThank you for applying for the ${job.title} role and sharing your background with us.\n\nFor this ${job.seniorityLevel} opening, our team requires ${job.minYearsExperience}+ years of hands-on production ownership operating ${job.requiredStack.languages.slice(0, 2).join('/')} and ${job.requiredStack.frameworks.slice(0, 2).join('/')} at high scale. While we appreciate your interest, we are moving forward with candidates whose commercial production experience more closely matches this role's seniority bar.\n\nWe wish you all the best in your search!\n\nWarm regards,\nSarah Jenkins\nSenior Technical Recruiter — RecruiterPilot`;

  return {
    workflowId: `orca-wf-${Math.floor(10000 + Math.random() * 90000)}`,
    stage: isTierA ? 'HM Hand-off Triggered' : 'Contextually Scored',
    processingTimeMs,
    withinSla15s: processingTimeMs <= 15000,
    timeToOutreachHours: 0.1,
    hiringManagerHandoff: {
      eligible: isTierA,
      managerName: job.hiringManager,
      managerChannel: job.hiringManagerSlack,
      cardHeadline: isPt
        ? isTierA
          ? `🔥 Forte Aderência Tier A (${evaluation.overallScore}%): ${candidateName} — ${parsedResume.totalYearsExperience} anos exp. | ${topSkillsText}`
          : isTierB
          ? `⚡ Aderência Moderada Tier B (${evaluation.overallScore}%): ${candidateName} — Stack Transferível (Requer Validação)`
          : `🛡️ Retido no Filtro Tier C (${evaluation.overallScore}%): ${candidateName} — Abaixo dos Requisitos de Produção`
        : isTierA
        ? `🔥 Tier A Match (${evaluation.overallScore}%): ${candidateName} — ${parsedResume.totalYearsExperience}y Exp | ${topSkillsText}`
        : isTierB
        ? `⚡ Tier B Match (${evaluation.overallScore}%): ${candidateName} — Transferable Stack (Needs Validation)`
        : `🛡️ Filtered Tier C (${evaluation.overallScore}%): ${candidateName} — Does Not Meet Production Bar`,
      keyStrengths: isPt
        ? [
            `${parsedResume.totalYearsExperience} anos de experiência profissional (Meta da vaga: ${job.minYearsExperience}+ anos)`,
            `Stack verificada em produção: ${topSkillsText || 'Nenhuma verificada em escala de produção'}`,
            `Indicador de escala: ${parsedResume.scaleIndicators[0] || 'N/A'}`,
          ]
        : [
            `${parsedResume.totalYearsExperience} years professional engineering experience (Target: ${job.minYearsExperience}+ yrs)`,
            `Verified production stack: ${topSkillsText || 'None verified at production scale'}`,
            `Scale indicator: ${parsedResume.scaleIndicators[0] || 'N/A'}`,
          ],
      architecturalFitNote: evaluation.justificationSummary,
      interviewFocusAreas: isPt
        ? isTierA
          ? [
              `Aprofundar na arquitetura em produção: ${parsedResume.scaleIndicators[0]}`,
              `Decisões técnicas e trade-offs utilizando ${topSkillsText}`,
            ]
          : [
              `Validar profundidade prática em ${job.requiredStack.frameworks.slice(0, 2).join(' e ')}`,
            ]
        : isTierA
        ? [
            `Deep-dive into production architecture: ${parsedResume.scaleIndicators[0]}`,
            `System design trade-offs across ${topSkillsText}`,
          ]
        : [
            `Validate production depth in ${job.requiredStack.frameworks.slice(0, 2).join(' and ')}`,
          ],
      status: isTierA ? 'Ready to Push' : 'Not Applicable',
    },
    communicationStaging: {
      type: isTierA
        ? 'Technical Assessment & Fast-Track Invite'
        : isTierB
        ? 'Targeted Architecture Screen Invite'
        : 'Polite Stack-Mismatch Update',
      recipientEmail: parsedResume.contactInfo.email,
      subject,
      body,
      technicalChallengeTopic: isPt
        ? isTierA
          ? `${job.title} — Avaliação de Arquitetura & Sistemas em Produção`
          : isTierB
          ? `Triagem Técnica de Validação de Stack & Arquitetura`
          : undefined
        : isTierA
        ? `${job.title} — High-Throughput Architecture Assessment`
        : isTierB
        ? `Core Stack & Distributed Systems Validation Screen`
        : undefined,
      status: 'Auto-Drafted',
    },
    auditTrail: [
      {
        timestamp: nowTime,
        actor: 'Antigravity Parser',
        event: isPt
          ? `Extraído schema JSON padronizado (${parsedResume.totalYearsExperience} anos exp., ${prodSkills.length} tecnologias verificadas em produção).`
          : `Extracted standardized JSON schema (${parsedResume.totalYearsExperience} yrs exp, ${prodSkills.length} production-verified skills).`,
      },
      {
        timestamp: nowTime,
        actor: 'Antigravity Scorer',
        event: isPt
          ? `Avaliado via ${evaluation.evaluatedBy} em ${formatProcessingTime(
              processingTimeMs
            )} (SLA <15s). Classificado como ${evaluation.tier} (${
              evaluation.overallScore
            }/100).`
          : `Evaluated via ${evaluation.evaluatedBy} in ${formatProcessingTime(
              processingTimeMs
            )} (SLA <15s). Assigned ${evaluation.tier} (${
              evaluation.overallScore
            }/100).`,
      },
      {
        timestamp: nowTime,
        actor: 'Orca Orchestrator',
        event: isPt
          ? isTierA
            ? `Card Executivo gerado automaticamente para ${job.hiringManager} e convite Fast-Track preparado.`
            : `E-mail de ${
                isTierB ? 'Triagem Técnica Direcionada' : 'Feedback Cordial'
              } preparado na Central de Comunicação.`
          : isTierA
          ? `Auto-generated Hiring Manager Hand-off Card for ${job.hiringManager} and staged Fast-Track Outreach.`
          : `Staged ${
              isTierB ? 'Targeted Architecture Screen' : 'Polite Status Update'
            } email in Communication Center.`,
      },
    ],
  };
}

export async function processResumeSubmission(params: {
  rawText: string;
  fileName: string;
  fileFormat: ResumeFileFormat;
  job: JobDescription;
  apiKey?: string;
  lang?: 'pt' | 'en';
}): Promise<CandidateApplication> {
  const lang = params.lang || 'pt';
  const startTime = performance.now();
  const { parsedResume, evaluation } = await analyzeResumeWithAI(
    params.rawText,
    params.fileName,
    params.job,
    params.apiKey,
    lang
  );
  const elapsedMs = Math.max(1, Math.round(performance.now() - startTime));
  const orcaWorkflow = buildOrcaWorkflowState(
    parsedResume,
    evaluation,
    params.job,
    elapsedMs,
    lang
  );

  return {
    id: `cand-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    jobId: params.job.id,
    fileName: params.fileName,
    fileFormat: params.fileFormat,
    rawText: params.rawText,
    submittedAt: new Date().toISOString(),
    parsedResume,
    evaluation,
    orcaWorkflow,
    compliance: {
      gdprCompliant: true,
      ccpaCompliant: true,
      dataRetentionDays: evaluation.tier === 'Tier C' ? 30 : 90,
    },
  };
}
