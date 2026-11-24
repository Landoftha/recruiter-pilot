/**
 * Catálogo central de tecnologias reconhecidas pelo RecruiterPilot.
 *
 * ONDE ADICIONAR NOVAS TECNOLOGIAS:
 * Inclua novos itens na categoria correspondente abaixo. Este arquivo é a fonte
 * única de verdade compartilhada entre:
 * - Parser/Avaliador Contextual de Currículos (`src/lib/evaluationEngine.ts`)
 * - Extrator Automático de Vagas (`src/lib/jdParser.ts`)
 */

export interface TechCatalogItem {
  /** Nome canônico exibido na interface e no schema JSON */
  name: string;
  /** Padrões regex (case-insensitive) usados para detectar a tecnologia em currículos e vagas */
  patterns: RegExp[];
}

export interface TechCatalog {
  languages: TechCatalogItem[];
  frameworks: TechCatalogItem[];
  databases: TechCatalogItem[];
  cloudAndInfra: TechCatalogItem[];
}

export const TECH_CATALOG: TechCatalog = {
  languages: [
    { name: 'Java', patterns: [/\bjava\b(?!\s*script)/i] },
    { name: 'TypeScript', patterns: [/\btypescript\b/i, /\bts\b/i] },
    { name: 'JavaScript', patterns: [/\bjavascript\b/i, /\bjs\b/i] },
    { name: 'Go', patterns: [/\bgo\b/i, /\bgolang\b/i] },
    { name: 'Rust', patterns: [/\brust\b/i] },
    { name: 'Python', patterns: [/\bpython\b/i] },
    { name: 'C#', patterns: [/\bc#\b/i, /\.net\b/i, /\bdotnet\b/i] },
    { name: 'C++', patterns: [/c\+\+/i] },
    { name: 'Kotlin', patterns: [/\bkotlin\b/i] },
    { name: 'PHP', patterns: [/\bphp\b/i] },
    { name: 'Ruby', patterns: [/\bruby\b/i] },
    { name: 'SQL', patterns: [/\bsql\b/i] },
    { name: 'Bash', patterns: [/\bbash\b/i, /\bshell\b/i] },
  ],
  frameworks: [
    { name: 'Spring Boot', patterns: [/spring\s*boot/i, /\bspring\b/i, /\bhateoas\b/i] },
    {
      name: 'Spring Modulith',
      patterns: [/spring\s*modulith/i, /\bmodulith\b/i, /monolito\s+modular/i, /\bddd\b/i, /domain-driven\s+design/i, /eventstorming/i],
    },
    { name: 'React', patterns: [/\breact(?:\.js|js)?\b/i, /\bredux\b/i, /\bzustand\b/i] },
    { name: 'Angular', patterns: [/\bangular\b/i] },
    { name: 'Vue.js', patterns: [/\bvue(?:\.js|js)?\b/i] },
    { name: 'Next.js', patterns: [/next\.?js/i] },
    { name: 'single-spa', patterns: [/single-spa/i, /micro[\s-]*front-?ends?/i] },
    { name: 'Node.js', patterns: [/node\.?js/i, /\bnestjs\b/i, /\bexpress\b/i] },
    { name: 'Kafka', patterns: [/\bkafka\b/i, /\boutbox\b/i, /\bdlq\b/i, /dead-letter/i] },
    { name: 'SQS/SNS', patterns: [/\bsqs\b/i, /\bsns\b/i, /sqs\/sns/i] },
    { name: 'RabbitMQ', patterns: [/rabbitmq/i] },
    { name: 'gRPC', patterns: [/\bgrpc\b/i, /\bprotobuf\b/i] },
    { name: 'GraphQL', patterns: [/graphql/i] },
    { name: 'FastAPI', patterns: [/fastapi/i] },
    { name: 'Django', patterns: [/\bdjango\b/i] },
    { name: 'ArgoCD', patterns: [/argocd/i] },
    { name: 'Helm', patterns: [/\bhelm\b/i] },
    { name: 'Envoy', patterns: [/\benvoy\b/i] },
    { name: 'PyTorch', patterns: [/pytorch/i] },
    { name: 'LangGraph', patterns: [/langgraph/i, /langchain/i] },
  ],
  databases: [
    { name: 'PostgreSQL', patterns: [/postgres(?:ql)?/i] },
    { name: 'Redis', patterns: [/\bredis\b/i] },
    { name: 'MongoDB', patterns: [/mongo(?:db)?/i] },
    { name: 'MySQL', patterns: [/\bmysql\b/i] },
    { name: 'Oracle', patterns: [/\boracle\b/i] },
    { name: 'SQL Server', patterns: [/sql\s*server/i] },
    { name: 'DynamoDB', patterns: [/dynamodb/i] },
    { name: 'ClickHouse', patterns: [/clickhouse/i] },
    { name: 'pgvector', patterns: [/pgvector/i] },
    { name: 'etcd', patterns: [/\betcd\b/i] },
  ],
  cloudAndInfra: [
    { name: 'Kubernetes', patterns: [/kubernetes/i, /\bk8s\b/i, /\beks\b/i, /\bgke\b/i, /\baks\b/i] },
    { name: 'OpenShift', patterns: [/openshift/i, /\bocp\b/i] },
    { name: 'AWS', patterns: [/\baws\b/i, /amazon\s+web\s+services/i, /\bs3\b/i, /\blambda\b/i, /\bec2\b/i, /\becs\b/i] },
    { name: 'Azure', patterns: [/\bazure\b/i] },
    { name: 'GCP', patterns: [/\bgcp\b/i, /google\s+cloud/i] },
    { name: 'Terraform', patterns: [/\bterraform\b/i, /\biac\b/i] },
    { name: 'Docker', patterns: [/\bdocker\b/i, /\bcontainers?\b/i, /\bconteineres\b/i] },
    { name: 'Datadog', patterns: [/\bdatadog\b/i, /\bveracode\b/i, /observabilidade/i, /observability/i] },
    { name: 'CI/CD', patterns: [/ci\/cd/i, /github\s+actions/i, /gitlab\s+ci/i, /jenkins/i, /\bpipelines?\b/i] },
    { name: 'OpenTelemetry', patterns: [/opentelemetry/i, /\botel\b/i] },
    { name: 'Prometheus', patterns: [/prometheus/i] },
    { name: 'Grafana', patterns: [/grafana/i] },
    { name: 'Cilium', patterns: [/cilium/i, /\bebpf\b/i] },
    { name: 'Vercel', patterns: [/vercel/i] },
  ],
};

/** Retorna todos os itens que correspondem a um texto livre em uma categoria. */
export function matchCatalogCategory(
  text: string,
  items: TechCatalogItem[]
): string[] {
  return items
    .filter((item) => item.patterns.some((re) => re.test(text)))
    .map((item) => item.name);
}

/** Retorna a lista única de todas as tecnologias exigidas em uma vaga. */
export function flattenRequiredStack(requiredStack: {
  languages: string[];
  frameworks: string[];
  databases: string[];
  cloudAndInfra: string[];
}): string[] {
  return Array.from(
    new Set([
      ...requiredStack.languages,
      ...requiredStack.frameworks,
      ...requiredStack.databases,
      ...requiredStack.cloudAndInfra,
    ])
  );
}
