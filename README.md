# RecruiterPilot — Automação Inteligente de Triagem Técnica & Otimizador ATS

[![Demo Ao Vivo](https://img.shields.io/badge/Demo%20Ao%20Vivo-Vercel-000000?logo=vercel)](https://recruiter-pilot-mu.vercel.app/)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss)
![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini%20%2B%20Local%20Engine-6366f1)
![LGPD & GDPR](https://img.shields.io/badge/Privacidade-LGPD%20%2F%20GDPR-10b981)

> **Demo online:** [recruiter-pilot-mu.vercel.app](https://recruiter-pilot-mu.vercel.app/) *(roda no motor semântico local integrado, sem necessidade de chave de API).*

O **RecruiterPilot** é uma aplicação full-stack criada para resolver dois lados da triagem técnica em tecnologia:

1. **Para Tech Recruiters & Lideranças de Engenharia:** automatiza a leitura de currículos (`.pdf`, `.docx` e `.txt`), extrai dados estruturados em JSON, diferencia **uso real em produção** de **projetos de tutorial / keyword stuffing** e prepara cards executivos de hand-off + e-mails personalizados.
2. **Para Pessoas Candidatas (Otimizador ATS Beater):** analisa lacunas entre um currículo e qualquer vaga colada, audita compatibilidade com ATS (como Gupy, Workday e Greenhouse) e gera uma versão otimizada em coluna única no padrão XYZ/STAR — sem inventar experiências.

> **Funciona imediatamente sem configuração de API:** o projeto conta com um **Motor Semântico Contextual local** integrado e suporta opcionalmente o **Google Gemini (`gemini-2.5-flash`)** via variável de ambiente ou pela própria interface.

---

## Principais Funcionalidades

- **Ingestão Multi-Formato (`/api/evaluate`):** aceita envio em lote de `.pdf` (`pdf-parse`), `.docx` (`mammoth`), `.txt` ou texto colado manualmente.
- **Cadastro de Vagas em 1 Clique (`/api/parse-jd`):** cole o texto bruto de qualquer vaga (LinkedIn, Gupy, Greenhouse, etc.) e o sistema extrai título, código, senioridade, stack exigida e requisitos arquiteturais automaticamente.
- **Avaliação Contextual (Antigravity + Gemini):**
  - Classifica candidatos em **Tier A (Forte Aderência)**, **Tier B (Aderência Moderada)** e **Tier C (Baixa Aderência)** com resumo executivo de 2–3 frases.
  - Identifica profundidade real de cada tecnologia (**Escala de Produção**, **Projeto Comercial** ou **Tutorial / Acadêmico**) e sinaliza **falsos positivos de keyword stuffing**.
- **Orquestração de Fluxo (Camada Orca):**
  - Gera automaticamente **Card de Hand-off** para o Hiring Manager (candidatos Tier A).
  - Prepara **e-mail personalizado** de convite ou feedback editável antes do envio, com trilha de auditoria.
- **Otimizador de Currículo ATS (`/api/optimize-resume`):**
  - Mapeia palavras-chave já presentes vs. lacunas da vaga, permite marcar apenas competências reais para incorporar, gera versão otimizada para ATS e permite **simular o novo score ao vivo**.
- **Privacidade LGPD / GDPR & Idioma `PT / EN`:**
  - Botão de **Triagem Cega** (mascaramento de PII — nome, e-mail e links), controle de retenção e exclusão definitiva do registro.
  - Alternância instantânea entre **Português (PT-BR)** e **Inglês (EN)** na barra superior.

---

## Estrutura do Projeto (Onde Colocar Cada Coisa)

```text
.
├── public/
│   └── sample-resumes/           # Currículos .txt fictícios prontos para testar upload
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── evaluate/         # POST: leitura de PDF/DOCX/TXT + extração JSON + score contextual
│   │   │   ├── parse-jd/         # POST: extração automática de vagas coladas em texto livre
│   │   │   └── optimize-resume/  # POST: reescrita e auditoria ATS (metodologia ATS-Beater)
│   │   ├── globals.css           # Estilos globais (Tailwind CSS v4)
│   │   ├── layout.tsx            # Layout raiz e metadados HTML
│   │   └── page.tsx              # Dashboard principal (orquestra estado, filtros e modais)
│   ├── components/
│   │   ├── CandidateInspector.tsx # Painel lateral com as 5 abas do candidato
│   │   └── JobDescriptionModal.tsx # Modal de vagas (Colar em 1-Clique, Vagas Ativas e Edição Manual)
│   ├── data/
│   │   └── mockRecruitmentData.ts # 👈 ONDE EDITAR vagas e candidatos fictícios iniciais
│   ├── lib/
│   │   ├── techCatalog.ts        # 👈 ONDE ADICIONAR novas linguagens, frameworks, bancos e cloud
│   │   ├── evaluationEngine.ts   # Motor de parsing, cálculo de experiência (PT/EN), score e fluxo Orca
│   │   ├── jdParser.ts           # Parser de descrições de vagas (usa techCatalog.ts)
│   │   ├── atsBeaterEngine.ts    # Motor do Otimizador ATS Beater
│   │   ├── i18n.ts               # 👈 ONDE EDITAR textos e traduções (PT-BR e EN)
│   │   ├── format.ts             # Formatação de latência real (ms / s)
│   │   └── privacy.ts            # Utilitários de mascaramento de PII (LGPD/GDPR)
│   └── types/
│       └── recruitment.ts        # Schemas TypeScript padronizados (PRD)
├── tests/
│   ├── register.mjs              # Loader nativo de aliases `@/` para testes sem dependências extras
│   └── core.test.ts              # Testes automatizados dos motores principais
├── .env.example                  # Modelo de variáveis de ambiente
└── PRD.md                        # Product Requirements Document original do projeto
```

### Guia Rápido de Personalização
- **Quer adicionar novas tecnologias** (ex.: Elixir, Svelte, Snowflake)? Edite apenas [`src/lib/techCatalog.ts`](src/lib/techCatalog.ts) — tanto o avaliador de currículos quanto o extrator de vagas passam a reconhecê-las automaticamente.
- **Quer trocar as vagas iniciais de demonstração?** Edite `INITIAL_JOB_DESCRIPTIONS` em [`src/data/mockRecruitmentData.ts`](src/data/mockRecruitmentData.ts) ou use o botão **`+ Colar Nova Vaga`** direto na interface.
- **Quer ajustar textos ou adicionar um novo idioma?** Edite [`src/lib/i18n.ts`](src/lib/i18n.ts).

---

## Como Rodar Localmente

### Pré-requisitos
- **Node.js 20+** (recomendado Node 22 ou 24)
- **npm**

### Passo a passo

1. **Clone o repositório e acesse a pasta:**
   ```bash
   git clone https://github.com/Landoftha/recruiter-pilot.git
   cd recruiter-pilot
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```
   *(No Windows PowerShell, caso scripts `.ps1` estejam bloqueados, use `npm.cmd install`.)*

3. **(Opcional) Configure a chave do Google Gemini:**
   - Copie `.env.example` para `.env.local` e preencha `GEMINI_API_KEY`:
     ```bash
     cp .env.example .env.local
     ```
   - Você também pode informar a chave diretamente pela interface clicando em **Motor Local (Demo)** (ela fica apenas na memória da sessão atual).
   - **Sem a chave**, todas as funcionalidades operam normalmente usando o motor contextual local.

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   *(ou `npm.cmd run dev` no Windows PowerShell)*

5. **Acesse no navegador:**
   - Abra [http://localhost:3000](http://localhost:3000)

---

## Testes e Validação

O projeto possui comandos prontos para validar tipagem, testes automatizados e build de produção:

```bash
# Testes automatizados (extração de experiência PT/EN, falso-positivo, parser de vaga, otimizador ATS e LGPD)
npm test

# Verificação estrita de tipos TypeScript
npm run typecheck

# Build otimizado de produção
npm run build
```

---

## Privacidade & Aviso

Todos os perfis, e-mails, empresas e currículos pré-carregados neste repositório são **100% fictícios**, criados exclusivamente para fins de demonstração.
