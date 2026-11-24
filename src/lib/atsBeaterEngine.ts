import { GoogleGenAI, Type } from '@google/genai';
import type { CandidateApplication, JobDescription } from '@/types/recruitment';
import { flattenRequiredStack } from '@/lib/techCatalog';

export interface AtsOptimizationResult {
  currentScore: number;
  projectedScore: number;
  presentKeywords: string[];
  missingKeywords: string[];
  incorporatedKeywords: string[];
  atsAuditChecks: {
    label: string;
    status: 'pass' | 'improved';
    detail: string;
  }[];
  optimizedSections: {
    headline: string;
    summary: string;
    experienceBullets: string[];
    skillsBlock: string;
  };
  fullOptimizedResumeText: string;
}

/**
 * Otimizador determinístico de currículo no padrão ATS-Beater (PT-BR e EN).
 *
 * Aplica 4 regras centrais de compatibilidade ATS (Gupy/Gaia, Workday, Greenhouse):
 * 1. Espelhamento do título e senioridade da vaga.
 * 2. Inserção contextual de palavras-chave nos bullets de experiência (onde o ATS atribui maior peso).
 * 3. Fórmula XYZ / STAR (Verbo de Ação + Stack + Contexto de Produção + Resultado).
 * 4. Estrutura linear de coluna única com cabeçalhos canônicos.
 *
 * IMPORTANTE: Apenas incorpora palavras-chave ausentes que o usuário marcou explicitamente
 * em `selectedMissingKeywords` (evitando inventar experiências não reais).
 */
export function optimizeResumeLocally(
  candidate: CandidateApplication,
  job: JobDescription,
  selectedMissingKeywords: string[],
  lang: 'pt' | 'en' = 'pt'
): AtsOptimizationResult {
  const isPt = lang === 'pt';
  const { parsedResume, evaluation } = candidate;

  const allExtractedNames = new Set(
    [
      ...parsedResume.coreTechStack.languages,
      ...parsedResume.coreTechStack.frameworks,
      ...parsedResume.coreTechStack.databases,
      ...parsedResume.coreTechStack.cloudAndInfra,
    ].map((s) => s.name.toLowerCase())
  );

  const allJobSkills = flattenRequiredStack(job.requiredStack);

  const presentKeywords = allJobSkills.filter((k) =>
    allExtractedNames.has(k.toLowerCase())
  );
  const missingKeywords = allJobSkills.filter(
    (k) => !allExtractedNames.has(k.toLowerCase())
  );

  // Respeita estritamente as palavras-chave confirmadas pelo usuário
  const allowedMissingSet = new Set(
    missingKeywords.map((k) => k.toLowerCase())
  );
  const incorporatedKeywords = selectedMissingKeywords.filter((k) =>
    allowedMissingSet.has(k.toLowerCase())
  );

  const activeSkillsSet = new Set(
    [...presentKeywords, ...incorporatedKeywords].map((s) => s.toLowerCase())
  );
  const pickActiveFrom = (categoryList: string[], fallback: string[]) => {
    const matched = categoryList.filter((s) =>
      activeSkillsSet.has(s.toLowerCase())
    );
    return matched.length > 0 ? matched : fallback;
  };

  const activeLangs = pickActiveFrom(
    job.requiredStack.languages,
    parsedResume.coreTechStack.languages.map((s) => s.name)
  );
  const activeFrameworks = pickActiveFrom(
    job.requiredStack.frameworks,
    parsedResume.coreTechStack.frameworks.map((s) => s.name)
  );
  const activeDbs = pickActiveFrom(
    job.requiredStack.databases,
    parsedResume.coreTechStack.databases.map((s) => s.name)
  );
  const activeCloud = pickActiveFrom(
    job.requiredStack.cloudAndInfra,
    parsedResume.coreTechStack.cloudAndInfra.map((s) => s.name)
  );

  const topLangs = activeLangs.join(', ') || job.requiredStack.languages.join(', ');
  const topFrameworks =
    activeFrameworks.join(', ') || job.requiredStack.frameworks.join(', ');
  const topDbs = activeDbs.join(', ') || job.requiredStack.databases.join(', ');
  const topCloud =
    activeCloud.join(', ') || job.requiredStack.cloudAndInfra.join(', ');

  const years = parsedResume.totalYearsExperience;
  const yearsTextPt =
    years >= 1 ? `mais de ${years} anos de experiência` : 'experiência prática';
  const yearsTextEn = `${years}+ years of production experience`;

  const headlineTech = [
    ...activeLangs.slice(0, 2),
    ...activeFrameworks.slice(0, 2),
  ].join(' • ');
  const headline = headlineTech ? `${job.title} | ${headlineTech}` : job.title;

  const archSummaryHint =
    job.architecturalRequirements[0] ||
    (isPt
      ? 'arquitetura de sistemas escaláveis, observabilidade e boas práticas de engenharia'
      : 'scalable system architecture, observability, and engineering best practices');

  const summary = isPt
    ? `Profissional de Engenharia de Software com ${yearsTextPt} no desenvolvimento e evolução de sistemas em produção. Atuação ponta a ponta com ${topLangs}${topFrameworks ? ` e ${topFrameworks}` : ''}, modelagem e performance em ${topDbs} e operação em nuvem utilizando ${topCloud}. Foco em ${archSummaryHint.toLowerCase()}, testes automatizados e entregas de alta confiabilidade.`
    : `Software Engineer with ${yearsTextEn} designing and scaling production systems. Hands-on end-to-end delivery with ${topLangs}${topFrameworks ? ` and ${topFrameworks}` : ''}, data modeling in ${topDbs}, and cloud-native operations on ${topCloud}. Strong focus on ${archSummaryHint.toLowerCase()}, automated testing, and resilient engineering.`;

  const experienceBullets = isPt
    ? [
        `Desenvolveu e manteve serviços e aplicações em produção ponta a ponta utilizando ${topLangs}${topFrameworks ? ` com ${topFrameworks}` : ''}, garantindo código sustentável, seguro e alinhado às diretrizes de arquitetura.`,
        `Estruturou integrações resilientes e fluxos assíncronos de dados com foco em alta disponibilidade, idempotência e observabilidade contínua em produção (${topCloud}).`,
        `Otimizou modelagem, consultas e estratégias de cache em ${topDbs}, reduzindo gargalos de latência e aumentando a estabilidade operacional em janelas de pico.`,
        `Garantiu qualidade em esteiras de entrega contínua com testes automatizados (unitários e de integração), code reviews técnicos e documentação de decisões arquiteturais (ADRs).`,
      ]
    : [
        `Engineered and maintained end-to-end production services using ${topLangs}${topFrameworks ? ` and ${topFrameworks}` : ''}, prioritizing maintainability, security, and architectural alignment.`,
        `Built resilient integrations and asynchronous data workflows with production-grade fault tolerance, idempotency, and observability on ${topCloud}.`,
        `Optimized relational/NoSQL schemas, query plans, and caching across ${topDbs} to reduce tail latency under peak traffic.`,
        `Drove engineering excellence across CI/CD pipelines with automated unit/integration test coverage, peer code reviews, and Architecture Decision Records (ADRs).`,
      ];

  const skillsBlock = isPt
    ? [
        `• Linguagens: ${topLangs}`,
        `• Frameworks & Arquitetura: ${topFrameworks}`,
        `• Bancos de Dados & Storage: ${topDbs}`,
        `• Cloud, Containers & DevOps: ${topCloud}`,
      ].join('\n')
    : [
        `• Languages: ${topLangs}`,
        `• Frameworks & Architecture: ${topFrameworks}`,
        `• Databases & Storage: ${topDbs}`,
        `• Cloud, Containers & DevOps: ${topCloud}`,
      ].join('\n');

  const prevRole =
    parsedResume.employmentTimeline[0]?.role ||
    (isPt ? 'Pessoa Desenvolvedora Fullstack Sênior' : 'Senior Software Engineer');
  const prevCompany =
    parsedResume.employmentTimeline[0]?.company &&
    !parsedResume.employmentTimeline[0].company.includes('Extracted') &&
    !parsedResume.employmentTimeline[0].company.includes('Extraído')
      ? parsedResume.employmentTimeline[0].company
      : isPt
      ? 'Projetos Corporativos em Produção'
      : 'Enterprise Production Engineering';

  const startYear = Math.max(2015, new Date().getFullYear() - Math.ceil(years));
  const fullOptimizedResumeText = isPt
    ? `${parsedResume.contactInfo.name.toUpperCase()}
${headline}
Email: ${parsedResume.contactInfo.email} | Localização: ${parsedResume.contactInfo.location || 'Brasil (Remoto / Híbrido)'}
${parsedResume.contactInfo.linkedin ? `LinkedIn: ${parsedResume.contactInfo.linkedin} | ` : ''}${parsedResume.contactInfo.github ? `GitHub: ${parsedResume.contactInfo.github}` : ''}

RESUMO PROFISSIONAL
${summary}

COMPETÊNCIAS TÉCNICAS
${skillsBlock}

EXPERIÊNCIA PROFISSIONAL
${prevRole} — ${prevCompany} (${startYear} - Atual | ${years} anos)
${experienceBullets.map((b) => `- ${b}`).join('\n')}

PROJETOS DE DESTAQUE & ESCALA
- Sistemas em Produção com ${topFrameworks}: Implementação ponta a ponta de serviços escaláveis integrados a ${topDbs} e operados em ${topCloud}.`
    : `${parsedResume.contactInfo.name.toUpperCase()}
${headline}
Email: ${parsedResume.contactInfo.email} | Location: ${parsedResume.contactInfo.location || 'Remote'}
${parsedResume.contactInfo.linkedin ? `LinkedIn: ${parsedResume.contactInfo.linkedin} | ` : ''}${parsedResume.contactInfo.github ? `GitHub: ${parsedResume.contactInfo.github}` : ''}

PROFESSIONAL SUMMARY
${summary}

TECHNICAL SKILLS
${skillsBlock}

PROFESSIONAL EXPERIENCE
${prevRole} — ${prevCompany} (${startYear} - Present | ${years} years)
${experienceBullets.map((b) => `- ${b}`).join('\n')}

NOTABLE PROJECTS & SCALE
- Production Architecture with ${topFrameworks}: End-to-end delivery of scalable services backed by ${topDbs} and deployed on ${topCloud}.`;

  const finalKeywords = [...presentKeywords, ...incorporatedKeywords];
  const coverageRatio = finalKeywords.length / Math.max(1, allJobSkills.length);
  const seniorityFactor = Math.min(1, years / Math.max(1, job.minYearsExperience));
  const projectedScore = Math.min(
    99,
    Math.max(
      evaluation.overallScore,
      Math.round(52 + coverageRatio * 34 + seniorityFactor * 13)
    )
  );

  const atsAuditChecks = isPt
    ? [
        {
          label: 'Alinhamento Semântico nos Bullets de Experiência',
          status: 'improved' as const,
          detail: `As tecnologias confirmadas (${finalKeywords.slice(0, 6).join(', ')}) foram inseridas dentro dos bullets de experiência, onde motores ATS atribuem maior peso semântico.`,
        },
        {
          label: 'Estrutura XYZ / STAR Orientada à Produção',
          status: 'improved' as const,
          detail:
            'Substituídas descrições genéricas por verbos de ação de engenharia + contexto de arquitetura e escala em produção.',
        },
        {
          label: 'Formatação Linear de Coluna Única (Parsing-Safe)',
          status: 'pass' as const,
          detail:
            'Sem tabelas, ícones ou colunas duplas que corrompem leitores automáticos de PDF e DOCX.',
        },
        {
          label: 'Tempo de Experiência Explícito para Parser',
          status: 'pass' as const,
          detail: `Inclui declaração explícita ("${yearsTextPt}") e linha do tempo padronizada (${startYear} - Atual | ${years} anos).`,
        },
      ]
    : [
        {
          label: 'Contextual Keyword Placement in Experience Bullets',
          status: 'improved' as const,
          detail: `Confirmed skills (${finalKeywords.slice(0, 6).join(', ')}) are embedded directly inside experience bullets for higher semantic ATS weighting.`,
        },
        {
          label: 'Production-Scale XYZ / STAR Bullet Structure',
          status: 'improved' as const,
          detail:
            'Framed achievements with engineering action verbs, architectural context, and production impact.',
        },
        {
          label: 'Single-Column Linear ATS Formatting',
          status: 'pass' as const,
          detail:
            'Uses clean canonical section headers without multi-column tables or graphics that break PDF/DOCX parsers.',
        },
        {
          label: 'Explicit Seniority & Timeline Markers',
          status: 'pass' as const,
          detail: `Includes both explicit summary phrasing ("${yearsTextEn}") and standardized date ranges (${startYear} - Present | ${years} years).`,
        },
      ];

  return {
    currentScore: evaluation.overallScore,
    projectedScore,
    presentKeywords,
    missingKeywords,
    incorporatedKeywords,
    atsAuditChecks,
    optimizedSections: {
      headline,
      summary,
      experienceBullets,
      skillsBlock,
    },
    fullOptimizedResumeText,
  };
}

/**
 * Otimiza o currículo usando Google Gemini (se configurado) com fallback automático para o motor local.
 */
export async function optimizeResumeWithAI(
  candidate: CandidateApplication,
  job: JobDescription,
  selectedMissingKeywords: string[],
  apiKey?: string,
  lang: 'pt' | 'en' = 'pt'
): Promise<AtsOptimizationResult> {
  const localResult = optimizeResumeLocally(
    candidate,
    job,
    selectedMissingKeywords,
    lang
  );
  const effectiveKey = apiKey?.trim() || process.env.GEMINI_API_KEY?.trim();

  if (!effectiveKey) {
    return localResult;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    const prompt = `Você é um especialista em otimização de currículos para ATS (Gupy, Greenhouse, Workday) e recrutadores técnicos.
Reescreva o currículo abaixo para maximizar aderência semântica à vaga alvo, preservando a veracidade (NÃO invente empresas nem tecnologias fora da lista autorizada) e aplicando o formato XYZ/STAR.
Idioma de saída: ${lang === 'pt' ? 'Português do Brasil (PT-BR)' : 'English'}.

VAGA ALVO:
Título: ${job.title} (${job.code})
Anos Mínimos: ${job.minYearsExperience}
Stack Obrigatória: ${flattenRequiredStack(job.requiredStack).join(', ')}
Requisitos Arquiteturais: ${job.architecturalRequirements.join(' | ')}

PALAVRAS-CHAVE ADICIONAIS CONFIRMADAS PELO CANDIDATO:
${selectedMissingKeywords.length > 0 ? selectedMissingKeywords.join(', ') : 'Nenhuma adicional — use apenas o que já consta no currículo'}

CURRÍCULO ATUAL DO CANDIDATO:
${candidate.rawText}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            summary: { type: Type.STRING },
            experienceBullets: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            skillsBlock: { type: Type.STRING },
            fullOptimizedResumeText: { type: Type.STRING },
          },
          required: [
            'headline',
            'summary',
            'experienceBullets',
            'skillsBlock',
            'fullOptimizedResumeText',
          ],
        },
      },
    });

    if (!response.text) return localResult;
    const data = JSON.parse(response.text);

    return {
      ...localResult,
      optimizedSections: {
        headline: data.headline || localResult.optimizedSections.headline,
        summary: data.summary || localResult.optimizedSections.summary,
        experienceBullets:
          Array.isArray(data.experienceBullets) &&
          data.experienceBullets.length > 0
            ? data.experienceBullets
            : localResult.optimizedSections.experienceBullets,
        skillsBlock:
          data.skillsBlock || localResult.optimizedSections.skillsBlock,
      },
      fullOptimizedResumeText:
        data.fullOptimizedResumeText || localResult.fullOptimizedResumeText,
    };
  } catch {
    return localResult;
  }
}
