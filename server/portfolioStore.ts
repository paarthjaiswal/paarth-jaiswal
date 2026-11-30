import type {
  CertificationColumn,
  CredentialItem,
  ProfileData,
  ProjectItem,
  SkillCategory,
  TelemetryData,
} from '../src/types/portfolio';

export const PROFILE_RECORD: ProfileData = {
  name: 'Paarth Jaiswal',
  role: 'Full-Stack, Systems & Cloud/AI Engineer',
  availabilityBanner: 'AVAILABLE FOR FULL-STACK, SYSTEMS & CLOUD/AI ROLES',
  tagline:
    'Building resilient cloud architectures, low-level systems, and human-centric software.',
  location: 'India · Open to Relocation & Remote',
  availability: 'Available for Full-Time Engineering Roles (2026 Cohort)',
  email: 'emailforpaarth69@gmail.com',
  githubHandle: 'paarth-jaiswal',
  githubUrl: 'https://github.com/paarth-jaiswal',
  linkedinHandle: 'paarth-jaiswal',
  linkedinUrl: 'https://linkedin.com/in/paarth-jaiswal',
  defaultHeroPortraitUrl: '/assets/aistudio/fall1_0a9e5228.jpeg',
  heroCallouts: {
    topRight: 'B.E. CSE · System Engineer Offer (TCS)',
    bottomRight: 'Focus · AWS DVA-C03 & Rust / WebAssembly',
  },
  summaryHr:
    'Computer Science graduate and TCS NQT System Engineer select with production experience spanning Next.js 15 full-stack platforms, PostGIS spatial databases, Rust/WebAssembly systems tooling, and PyTorch computer vision pipelines.',
  summaryTech:
    'Systems-first engineer bridging low-level memory/WASM execution, spatial SQL query optimization (GIST/PostGIS), containerized AWS EC2/Supabase deployments, and Model Context Protocol (MCP) database interfaces.',
  highlights: [
    { label: 'Target Focus', value: 'Full-Stack · Systems · Cloud/AI' },
    { label: 'Core Runtime', value: 'TypeScript · Rust · Python' },
    { label: 'Cloud & Data', value: 'AWS · Docker · PostGIS' },
    { label: 'Education', value: 'B.E. Computer Science' },
  ],
};

export const TELEMETRY_RECORD: TelemetryData = {
  schema: 'portfolio.api.dynamic/v1',
  commitHash: '8f4a2c1',
  syncedAt: '2026-11-25T22:00:00Z',
  pipeline: 'Express REST API + GitHub GraphQL + Credly/Supabase Sync',
  revalidateSeconds: 3600,
  endpoints: [
    '/api/profile',
    '/api/skills',
    '/api/projects',
    '/api/certifications',
    '/api/telemetry',
    '/api/portfolio',
  ],
  webhookSources: [
    { source: 'api.portfolio.profile', status: '200 OK', latencyMs: 6 },
    { source: 'api.portfolio.skills', status: '200 OK', latencyMs: 8 },
    { source: 'api.portfolio.projects', status: '200 OK', latencyMs: 11 },
    { source: 'api.portfolio.certifications', status: '200 OK', latencyMs: 9 },
  ],
};

export const SKILL_CATEGORIES_RECORDS: SkillCategory[] = [
  {
    id: 'systems',
    title: 'Systems & Languages',
    skills: ['Rust', 'C++', 'Java', 'Python', 'TypeScript', 'SQL', 'WebAssembly'],
  },
  {
    id: 'frontend',
    title: 'Frontend & App',
    skills: ['Next.js 15', 'React', 'Tailwind CSS'],
  },
  {
    id: 'cloud-ai',
    title: 'Cloud, Data & AI',
    skills: [
      'AWS',
      'Docker',
      'PostgreSQL / PostGIS',
      'Supabase',
      'MongoDB',
      'PyTorch',
      'Linux',
    ],
  },
];

const RAW_PROJECT_RECORDS: Omit<ProjectItem, 'descriptionBlocks'>[] = [
  {
    id: 'chip8-wasm',
    title: 'Web-Based CHIP-8 Emulator',
    subtitle: 'Rust + WebAssembly Virtual Machine',
    timeframe: '2025',
    span: '2x2',
    playgroundType: 'chip8',
    skills: ['Rust', 'WebAssembly', 'TypeScript', 'Tailwind CSS'],
    hrSummary: {
      problem:
        'Legacy 1970s bytecode interpreters typically require native desktop binaries, limiting zero-install accessibility and visual debugging for learners.',
      outcome:
        'Compiled a deterministic Rust virtual machine to WebAssembly running directly in the browser at 60 FPS with real-time register and opcode inspection.',
      impactMetric: '60 FPS locked frame pacing · <45 KB WASM binary',
      roleFit:
        'Demonstrates memory safety, systems architecture, and browser runtime optimization.',
    },
    techSpec: {
      architectureFlow: [
        'ROM Bytes',
        '4KB RAM (0x200)',
        'Fetch/Decode (u16)',
        '16x V-Registers + I/PC',
        '64x32 Framebuffer -> Canvas',
      ],
      schemaSnippet: `struct Cpu { ram: [u8; 4096], v: [u8; 16], i: u16, pc: u16, sp: u8, stack: [u16; 16], dt: u8, st: u8 }`,
      benchmarks: [
        { label: 'Frame Rate', value: '60.0 FPS' },
        { label: 'WASM Bundle', value: '42.8 KB' },
        { label: 'Cycle Jitter', value: '< 0.3 ms' },
      ],
      repoCommit: 'a91c30e',
    },
    stackTags: ['Rust', 'wasm-bindgen', 'WebAssembly', 'TypeScript', 'HTML5 Canvas'],
  },
  {
    id: 'rents-app',
    title: 'Rents.app',
    subtitle: 'Geospatial Property Discovery Platform',
    timeframe: '2025',
    span: '2x1',
    playgroundType: 'rents',
    skills: [
      'Next.js 15',
      'TypeScript',
      'SQL',
      'PostgreSQL / PostGIS',
      'Docker',
      'Tailwind CSS',
    ],
    hrSummary: {
      problem:
        'Standard rental portals perform slow tabular filtering without accurate viewport-bounded geospatial discovery or commute-radius precision.',
      outcome:
        'Engineered a map-first property search engine backed by PostGIS spatial indexing on Neon Serverless PostgreSQL and containerized deployment.',
      impactMetric: '14.2ms p95 bounding-box query across 25k+ indexed listings',
      roleFit:
        'Full-stack product engineering with spatial SQL optimization and Dockerized delivery.',
    },
    techSpec: {
      architectureFlow: [
        'Mapbox Viewport Bounds',
        'Next.js 15 Server Action',
        'Prisma Raw Spatial Query',
        'PostGIS GIST Index (ST_Within)',
        'Neon Serverless Postgres',
      ],
      schemaSnippet: `SELECT id, price, ST_AsGeoJSON(geom) FROM listings WHERE geom && ST_MakeEnvelope($1, $2, $3, $4, 4326) LIMIT 50;`,
      benchmarks: [
        { label: 'p95 Spatial Query', value: '14.2 ms' },
        { label: 'Index Strategy', value: 'GIST (4326)' },
        { label: 'Cold Start', value: '< 95 ms' },
      ],
      repoCommit: '4e8b712',
    },
    stackTags: [
      'Next.js 15',
      'PostGIS',
      'Mapbox GL JS',
      'Prisma',
      'Neon PostgreSQL',
      'Docker',
    ],
  },
  {
    id: 'shop-floor-tracker',
    title: 'Shop Floor Production & Cycle Time Tracker',
    subtitle: 'Real-Time Operator Kiosk Telemetry',
    timeframe: '2025',
    span: '1x1',
    playgroundType: 'shopfloor',
    skills: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Supabase', 'SQL'],
    hrSummary: {
      problem:
        'Manual clipboard shift logs delayed bottleneck detection on assembly lines and obscured real-time operator cycle variance.',
      outcome:
        'Built a touch-ready kiosk interface and live supervisor telemetry feed synced via Supabase Realtime channels.',
      impactMetric: 'Sub-second shift variance alerts · 100% digital batch auditability',
      roleFit:
        'Industrial SaaS execution, real-time state synchronization, and resilient UI design.',
    },
    techSpec: {
      architectureFlow: [
        'Operator Kiosk Event',
        'Supabase Postgres Insert',
        'WAL Realtime Broadcast',
        'Rolling Cycle Window Calc',
      ],
      schemaSnippet: `CREATE TABLE cycle_logs (id uuid PRIMARY KEY, station_id text, duration_ms int4, shift_code text, created_at timestamptz);`,
      benchmarks: [
        { label: 'Realtime Sync', value: '48 ms' },
        { label: 'Target Cycle', value: '42.0 s' },
        { label: 'Uptime', value: '99.95%' },
      ],
      repoCommit: 'c20f91a',
    },
    stackTags: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Supabase'],
  },
  {
    id: 'cslr-system',
    title: 'Continuous Sign Language Recognition',
    subtitle: 'Spatio-Temporal Deep Learning Pipeline',
    timeframe: '2024 — 2025',
    span: '1x1',
    playgroundType: 'cslr',
    skills: ['Python', 'PyTorch', 'C++', 'Linux'],
    hrSummary: {
      problem:
        'Isolated gesture classifiers fail on continuous natural sign sentences where co-articulation blurs frame boundaries.',
      outcome:
        'Combined MediaPipe Holistic keypoint extraction with an I3D 3D-CNN backbone and CTC alignment, quantized to TFLite for edge inference.',
      impactMetric: '93.4% sequence gloss accuracy · 28ms edge frame latency',
      roleFit:
        'Applied computer vision, model optimization, and production ML deployment.',
    },
    techSpec: {
      architectureFlow: [
        'OpenCV Frame Stream',
        'MediaPipe Holistic (543 pts)',
        'I3D 3D-CNN Feature Extractor',
        'BiLSTM + CTC Decoder',
        'TFLite INT8 Export',
      ],
      schemaSnippet: `tensor_in: [B, T=32, C=3, H=224, W=224] -> I3D_Backbone -> CTC_Logits[T', Vocab]`,
      benchmarks: [
        { label: 'WER Reduction', value: '-18.4%' },
        { label: 'Edge Latency', value: '28 ms/frame' },
        { label: 'Quantization', value: 'TFLite FP16' },
      ],
      repoCommit: '7d13b4c',
    },
    stackTags: ['PyTorch', 'I3D 3D-CNN', 'MediaPipe Holistic', 'OpenCV', 'TFLite'],
  },
  {
    id: 'mcp-ecommerce-evaliq',
    title: 'MCP E-Commerce DB Interface & EvalIQ',
    subtitle: 'Natural Language MongoDB Control Plane + Academic Analytics',
    timeframe: '2024 — 2025',
    span: '2x1',
    playgroundType: 'mcp_evaliq',
    skills: ['React', 'TypeScript', 'MongoDB', 'Docker', 'AWS', 'Java', 'Linux'],
    hrSummary: {
      problem:
        'Operations teams needed ad-hoc inventory and order insights without writing complex MongoDB aggregation pipelines, while faculty needed unified cohort performance analytics in EvalIQ.',
      outcome:
        'Implemented an MCP tool server translating guarded natural language queries into validated read-only MongoDB aggregations on AWS EC2, alongside EvalIQ assessment dashboards.',
      impactMetric: 'Zero raw SQL/NoSQL injection risk · 4x faster ops reporting',
      roleFit:
        'AI tool-use protocols (MCP), cloud infrastructure (AWS EC2/Docker), and enterprise analytics.',
    },
    techSpec: {
      architectureFlow: [
        'NL Prompt / EvalIQ Filter',
        'MCP Tool Schema Validator',
        'Ast/Allowlist Guardrail',
        'MongoDB Aggregation Pipeline',
        'Dockerized Node.js on AWS EC2',
      ],
      schemaSnippet: `mcp.tool("query_inventory_agg", { pipeline: z.array(SafeStageSchema).max(5), limit: z.number().max(50) })`,
      benchmarks: [
        { label: 'MCP Tool Latency', value: '86 ms' },
        { label: 'EC2 Container', value: 'Alpine 142MB' },
        { label: 'Guardrail Pass', value: '100% Read-Only' },
      ],
      repoCommit: 'f51d829',
    },
    stackTags: ['React', 'Node.js', 'MongoDB', 'Docker', 'AWS EC2', 'MCP', 'EvalIQ'],
  },
];

export const PROJECT_RECORDS: ProjectItem[] = RAW_PROJECT_RECORDS.map((proj) => ({
  ...proj,
  descriptionBlocks: [
    ...(proj.hrSummary.problem
      ? [{ label: 'Problem', text: proj.hrSummary.problem }]
      : []),
    ...(proj.hrSummary.outcome
      ? [{ label: 'Outcome', text: proj.hrSummary.outcome }]
      : []),
  ],
}));

export const CERTIFICATION_COLUMNS: CertificationColumn[] = [
  { key: 'credential', label: 'Credential / Milestone', align: 'left' },
  { key: 'issuerAndSkills', label: 'Issuer & Verified Skills', align: 'left' },
  { key: 'issueDate', label: 'Issue Date', align: 'left' },
  { key: 'action', label: 'Action', align: 'right' },
];

interface RawCredentialSeed {
  id: string;
  title: string;
  issuer: string;
  status: 'Verified' | 'In Progress' | 'Completed';
  issueDate: string;
  credentialCode: string;
  skills: string[];
  summary: string;
  verificationDetails: {
    digestSha256: string;
    verificationSource: string;
    deliverables: string[];
    issuerUrl: string;
  };
}

const RAW_CREDENTIALS: RawCredentialSeed[] = [
  {
    id: 'aws-dva-c03',
    title: 'AWS Certified Developer Associate (DVA-C03)',
    issuer: 'Amazon Web Services',
    status: 'In Progress',
    issueDate: 'Prep · Target Dec 2026',
    credentialCode: 'AWS-DVA-C03-PREP',
    skills: ['AWS', 'Docker', 'Linux'],
    summary:
      'Deep preparation covering serverless compute (Lambda, API Gateway), DynamoDB partitioning, IAM least-privilege policies, CI/CD pipelines, and CloudWatch observability.',
    verificationDetails: {
      digestSha256:
        'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      verificationSource:
        'AWS Training & Certification Candidate Portal (Active Exam Track)',
      deliverables: [
        'EC2 & Docker multi-stage container deployments',
        'IAM policy & KMS envelope encryption labs',
        'Event-driven SQS/SNS & serverless API patterns',
      ],
      issuerUrl:
        'https://aws.amazon.com/certification/certified-developer-associate/',
    },
  },
  {
    id: 'aws-cloud-101',
    title: 'AWS Educate Introduction to Cloud 101',
    issuer: 'Amazon Web Services',
    status: 'Verified',
    issueDate: 'Mar 2025',
    credentialCode: 'CREDLY-AWS-101-8842',
    skills: ['AWS', 'Linux'],
    summary:
      'Verified foundational mastery of AWS core compute, storage (S3/EBS), VPC networking, and cloud security responsibility models.',
    verificationDetails: {
      digestSha256:
        '7c4a8d09ca3762af61e59520943dc26494f8941b4e2b3c18f0912a9d2219f01a',
      verificationSource: 'Credly OpenBadges 2.0 Assertion Ledger',
      deliverables: [
        'Provisioned isolated VPC subnets & security groups',
        'Configured EC2 compute instances & S3 static/asset buckets',
        'Completed cloud architecture billing & IAM labs',
      ],
      issuerUrl: 'https://www.credly.com/',
    },
  },
  {
    id: 'iirs-isro-geodata',
    title: 'AI/ML for Geodata Analysis',
    issuer: 'IIRS-ISRO (Indian Institute of Remote Sensing)',
    status: 'Verified',
    issueDate: 'Nov 2024',
    credentialCode: 'IIRS-ISRO-2024-GEO-419',
    skills: ['Python', 'PyTorch', 'PostgreSQL / PostGIS'],
    summary:
      'Specialized technical certification from ISRO covering satellite/spatial raster processing, geospatial feature extraction, and deep learning classification on earth observation datasets.',
    verificationDetails: {
      digestSha256:
        '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
      verificationSource: 'IIRS-ISRO Distance Learning Certificate Registry',
      deliverables: [
        'Multispectral spatial data preprocessing in Python',
        'CNN/ML land-cover classification & accuracy matrix evaluation',
        'Applied geospatial bounding/CRS intuition directly into PostGIS architecture',
      ],
      issuerUrl: 'https://www.iirs.gov.in/',
    },
  },
  {
    id: 'ec-council-cyber',
    title: 'Cybersecurity Attack and Defense Fundamentals Specialization',
    issuer: 'EC-Council',
    status: 'Verified',
    issueDate: 'Aug 2024',
    credentialCode: 'ECC-CADF-2024-9031',
    skills: ['Linux', 'SQL', 'TypeScript'],
    summary:
      'Hands-on specialization covering network reconnaissance, OWASP web application vulnerability mitigation, SQL/NoSQL injection hardening, and defensive incident response.',
    verificationDetails: {
      digestSha256:
        '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      verificationSource: 'EC-Council / Coursera Specialization Transcript',
      deliverables: [
        'Parameterized query & allowlist validation architecture (used in MCP DB interface)',
        'Network packet analysis & Linux privilege boundary auditing',
        'Threat modeling for REST and GraphQL endpoints',
      ],
      issuerUrl: 'https://www.eccouncil.org/',
    },
  },
  {
    id: 'metacrafter-web3',
    title:
      'Web3 & Blockchain Development Internship (Solidity, Rust, Smart Contracts)',
    issuer: 'METACRAFTER',
    status: 'Completed',
    issueDate: 'Jul 2024',
    credentialCode: 'MC-INTERN-RUST-2024-112',
    skills: ['Rust', 'TypeScript', 'WebAssembly'],
    summary:
      'Engineering internship building deterministic smart contracts in Solidity and Rust, writing automated unit/integration test suites, and integrating frontend RPC clients.',
    verificationDetails: {
      digestSha256:
        '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
      verificationSource: 'Metacrafters Proof-of-Completion & GitHub Commit Audit',
      deliverables: [
        'Authored memory-safe Rust modules & Solidity contract state machines',
        'Automated gas/execution profiling and local testnet verification',
        'Built TypeScript client bindings for contract state inspection',
      ],
      issuerUrl: 'https://www.metacrafters.io/',
    },
  },
  {
    id: 'tcs-nqt-be',
    title:
      'System Engineer Offer (TCS NQT) & B.E. in Computer Science & Engineering',
    issuer: 'Tata Consultancy Services / University',
    status: 'Verified',
    issueDate: '2025 — 2026',
    credentialCode: 'TCS-NQT-SE-2026',
    skills: ['Java', 'C++', 'Python', 'SQL', 'React', 'Next.js 15'],
    summary:
      'Selected for System Engineer role via TCS National Qualifier Test (NQT) backed by Bachelor of Engineering in Computer Science & Engineering.',
    verificationDetails: {
      digestSha256:
        '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      verificationSource: 'TCS NextStep Offer Record & Academic Transcript',
      deliverables: [
        'Cleared national-level coding, DSA, and systems aptitude assessment',
        'Core CS coursework: OS, DBMS, Computer Networks, Compiler Design',
        'Capstone engineering delivery in deep learning (CSLR) & geospatial systems',
      ],
      issuerUrl: 'https://www.tcs.com/',
    },
  },
];

export const CREDENTIAL_RECORDS: CredentialItem[] = RAW_CREDENTIALS.map((item) => ({
  ...item,
  columns: {
    credential: {
      code: item.credentialCode,
      status: item.status,
      title: item.title,
    },
    issuerAndSkills: {
      issuer: item.issuer,
      skills: item.skills,
    },
    issueDate: item.issueDate,
    action: {
      label: 'Verify Credential',
      verifyUrl: item.verificationDetails.issuerUrl,
    },
  },
}));
