import { GoogleGenAI, Type } from '@google/genai';
import type { JobDescription } from '@/types/recruitment';
import { TECH_CATALOG, matchCatalogCategory } from '@/lib/techCatalog';

/**
 * Extrator determinístico de Job Description (vaga) a partir de texto livre (PT-BR / EN).
 * Usa `TECH_CATALOG` como fonte única de verdade para linguagens, frameworks, bancos e cloud.
 */
export function parseJobDescriptionLocally(rawText: string): JobDescription {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Código / Referência (ex.: "Ref: ENG-402", "Código: 1234")
  const refMatch = rawText.match(
    /\b(?:ref(?:er[êe]ncia)?|c[óo]d(?:igo)?|req|id|vaga)\s*[:#-]\s*([A-Za-z0-9_-]{3,15})/i
  );
  const code = refMatch
    ? refMatch[1].toUpperCase()
    : `VAGA-${Math.floor(100 + Math.random() * 900)}`;

  // 2. Título da vaga
  let title = '';
  const buscamosMatch = rawText.match(
    /(?:buscamos|procuramos|vaga\s+para|oportunidade\s+para|looking\s+for)\s+(?:um[a]?\s+|a\s+)?(?:pessoa\s+)?([^.,\n]{5,65}?)(?:\s+para\s+atuar|\s+com\s+foco|\s+que\s+tenha|\s+with\s+|\.|,|\n)/i
  );
  if (buscamosMatch && buscamosMatch[1]) {
    title = buscamosMatch[1].trim();
  } else {
    const firstNonHeader = lines.find(
      (l) =>
        !/^(?:sobre\s+a\s+vaga|descri[çc][ãa]o|about\s+the\s+role|overview|oportunidade|vaga)$/i.test(
          l
        ) && l.length <= 80
    );
    title = firstNonHeader || 'Pessoa Desenvolvedora de Software';
  }

  // 3. Senioridade e tempo mínimo de experiência
  const isStaff = /\b(?:staff|principal|especialista|arquitet[oa]|tech\s+lead)\b/i.test(
    rawText
  );
  const isSenior = /\b(?:s[êe]nior|senior|sr\.?)\b/i.test(rawText);
  const seniorityLevel: JobDescription['seniorityLevel'] = isStaff
    ? 'Staff / Principal'
    : isSenior
    ? 'Senior'
    : 'Mid-Level';

  const yearsMatch = rawText.match(
    /(?:mais\s+de\s+|\+\s*de\s+|m[íi]nimo\s+de\s+|over\s+|more\s+than\s+|\+)?(\d+)\+?\s*(?:anos?|years?)\s+(?:de\s+experi[êe]ncia|of\s+experience)/i
  );
  const minYearsExperience = yearsMatch
    ? parseInt(yearsMatch[1], 10)
    : isStaff
    ? 6
    : isSenior
    ? 5
    : 3;

  // 4. Departamento / Empresa
  const companyMatch =
    rawText.match(
      /(?:cultura\s+na|sobre\s+a|na\s+empresa)\s+([A-ZÀ-Ÿ][A-Za-zÀ-ÿ0-9\s&.-]{1,30})/i
    ) || rawText.match(/\bA\s+([A-Z][A-Za-z0-9]{2,20})\s+apoia\s+empresas/i);
  const department = companyMatch
    ? `${companyMatch[1].trim()} — Engenharia & Tecnologia`
    : 'Engenharia de Software & Arquitetura';

  // 5. Modelo de trabalho / Localização
  const location = /anywhere\s+office|remoto|remote|home\s+office/i.test(rawText)
    ? /h[íi]brido|hybrid/i.test(rawText)
      ? 'Anywhere Office / Híbrido'
      : 'Remoto / Anywhere Office'
    : /h[íi]brido|hybrid/i.test(rawText)
    ? 'Híbrido'
    : 'Remoto / Flexível';

  // 6. Extração de stack usando o catálogo central (sem duplicação)
  const languages = matchCatalogCategory(rawText, TECH_CATALOG.languages);
  const frameworks = matchCatalogCategory(rawText, TECH_CATALOG.frameworks);
  const databases = matchCatalogCategory(rawText, TECH_CATALOG.databases);
  const cloudAndInfra = matchCatalogCategory(rawText, TECH_CATALOG.cloudAndInfra);

  // Enriquecer o título com as principais tecnologias se ainda não estiverem nele
  const topTech = [...languages.slice(0, 1), ...frameworks.slice(0, 2)].join(' / ');
  if (topTech && !title.toLowerCase().includes(languages[0]?.toLowerCase() || '__')) {
    title = `${title} (${topTech})`;
  }

  // 7. Requisitos arquiteturais e resumo
  const archLines = lines
    .filter(
      (l) =>
        l.length >= 35 &&
        l.length <= 220 &&
        /arquitetura|api|rest|hateoas|ass[íi]ncron|outbox|ddd|eventstorming|microsservi|modulith|mensageria|kafka|sqs|testes|observabilidade|kubernetes|openshift|design\s+system|micro\s*frontend|distributed|latency|throughput/i.test(
          l
        )
    )
    .slice(0, 4)
    .map((l) => l.replace(/^[-•*]\s*/, ''));

  if (archLines.length === 0) {
    archLines.push(
      `Desenvolvimento ponta a ponta com ${[...languages, ...frameworks].slice(0, 4).join(', ')}`,
      'Garantia de qualidade, testes automatizados, observabilidade e boas práticas de arquitetura'
    );
  }

  const summaryLine =
    lines.find(
      (l) =>
        l.length > 45 &&
        /buscamos|atuar\s+no\s+desenvolvimento|we\s+are\s+looking|architect\s+and\s+scale/i.test(
          l
        )
    ) ||
    `Vaga para ${title} com foco em ${[...languages, ...frameworks].slice(0, 4).join(', ')}.`;

  return {
    id: `jd-${Date.now()}`,
    code,
    title,
    department,
    hiringManager: 'Tech Manager / Liderança de Engenharia',
    hiringManagerSlack: `#hiring-${code.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    location,
    minYearsExperience,
    seniorityLevel,
    requiredStack: {
      languages: languages.length > 0 ? languages : ['Java', 'TypeScript'],
      frameworks: frameworks.length > 0 ? frameworks : ['Spring Boot', 'React'],
      databases: databases.length > 0 ? databases : ['PostgreSQL', 'Redis'],
      cloudAndInfra:
        cloudAndInfra.length > 0 ? cloudAndInfra : ['Kubernetes', 'AWS', 'CI/CD'],
    },
    architecturalRequirements: archLines,
    scaleExpectations:
      'Projetos de alta complexidade e escala em produção, exigindo qualidade de código, resiliência em integrações e participação ativa nas decisões técnicas.',
    summary: summaryLine.slice(0, 260),
  };
}

/**
 * Extrai a vaga com Google Gemini (se houver chave) com fallback automático para o parser local.
 */
export async function parseJobDescriptionWithAI(
  rawText: string,
  apiKey?: string
): Promise<JobDescription> {
  const localParsed = parseJobDescriptionLocally(rawText);
  const effectiveKey = apiKey?.trim() || process.env.GEMINI_API_KEY?.trim();

  if (!effectiveKey) {
    return localParsed;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Extraia os dados estruturados desta descrição de vaga de tecnologia (Job Description) para o formato JSON solicitado:\n\n${rawText}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            code: { type: Type.STRING },
            title: { type: Type.STRING },
            department: { type: Type.STRING },
            location: { type: Type.STRING },
            minYearsExperience: { type: Type.NUMBER },
            seniorityLevel: { type: Type.STRING },
            requiredStack: {
              type: Type.OBJECT,
              properties: {
                languages: { type: Type.ARRAY, items: { type: Type.STRING } },
                frameworks: { type: Type.ARRAY, items: { type: Type.STRING } },
                databases: { type: Type.ARRAY, items: { type: Type.STRING } },
                cloudAndInfra: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['languages', 'frameworks', 'databases', 'cloudAndInfra'],
            },
            architecturalRequirements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            scaleExpectations: { type: Type.STRING },
            summary: { type: Type.STRING },
          },
          required: [
            'title',
            'minYearsExperience',
            'requiredStack',
            'architecturalRequirements',
            'summary',
          ],
        },
      },
    });

    if (!response.text) return localParsed;
    const data = JSON.parse(response.text);

    return {
      ...localParsed,
      code: data.code || localParsed.code,
      title: data.title || localParsed.title,
      department: data.department || localParsed.department,
      location: data.location || localParsed.location,
      minYearsExperience:
        typeof data.minYearsExperience === 'number'
          ? data.minYearsExperience
          : localParsed.minYearsExperience,
      requiredStack: {
        languages:
          data.requiredStack?.languages?.length > 0
            ? data.requiredStack.languages
            : localParsed.requiredStack.languages,
        frameworks:
          data.requiredStack?.frameworks?.length > 0
            ? data.requiredStack.frameworks
            : localParsed.requiredStack.frameworks,
        databases:
          data.requiredStack?.databases?.length > 0
            ? data.requiredStack.databases
            : localParsed.requiredStack.databases,
        cloudAndInfra:
          data.requiredStack?.cloudAndInfra?.length > 0
            ? data.requiredStack.cloudAndInfra
            : localParsed.requiredStack.cloudAndInfra,
      },
      architecturalRequirements:
        data.architecturalRequirements?.length > 0
          ? data.architecturalRequirements
          : localParsed.architecturalRequirements,
      scaleExpectations: data.scaleExpectations || localParsed.scaleExpectations,
      summary: data.summary || localParsed.summary,
    };
  } catch {
    return localParsed;
  }
}
