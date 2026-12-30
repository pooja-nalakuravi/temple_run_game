export type SceneMode =
  | 'intro'
  | 'playing'
  | 'about'
  | 'skills'
  | 'projects'
  | 'education'
  | 'certificates'
  | 'contact';

export type PortfolioLevelId =
  | 'about'
  | 'skills'
  | 'projects'
  | 'education'
  | 'certificates'
  | 'contact';

export interface SkillItem {
  id: string;
  name: string;
  category: 'Languages' | 'Web' | 'Database' | 'Foundations';
  shortDesc: string;
  color: string;
  accent: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  technologies: string[];
  contribution: string;
  bookColor: string;
  spineAccent: string;
  githubUrl?: string;
  liveDemoUrl?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  year: string;
  title: string;
  summary: string;
  highlights: string[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  focus: string;
  description: string;
  skillsCovered: string[];
}

export interface LevelMeta {
  id: PortfolioLevelId;
  levelNumber: number;
  navLabel: string;
  chamberTitle: string;
  chamberSubtitle: string;
}

export const PORTFOLIO_PROFILE = {
  name: 'Pooja Nalakuravi',
  role: 'Software Developer',
  education: 'BCA Graduate',
  careerGoal: 'Python Full Stack Developer',
  email: 'poojap0776@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/pooja-nalakuravi',
  location: 'India',
  intro:
    'I am Pooja Nalakuravi, a BCA graduate and aspiring Python Full Stack Developer passionate about turning real-world challenges into reliable, user-centered software. My background bridges Python, Java, C#, modern web development with ReactJS, and structured database engineering with SQL and DBMS.',
  highlights: [
    'Focused on building clean full-stack applications with Python backends and responsive web interfaces.',
    'Hands-on project experience applying national screening guidelines to healthcare information systems.',
    'Grounded in data structures, relational database design, and collaborative Git workflows.',
  ],
};

export const PORTFOLIO_LEVELS: LevelMeta[] = [
  {
    id: 'about',
    levelNumber: 1,
    navLabel: 'About',
    chamberTitle: 'Sanctuary of Identity',
    chamberSubtitle: 'Level 1 · About Me',
  },
  {
    id: 'skills',
    levelNumber: 2,
    navLabel: 'Skills',
    chamberTitle: 'Golden Treasure Vault',
    chamberSubtitle: 'Level 2 · Technical Skills',
  },
  {
    id: 'projects',
    levelNumber: 3,
    navLabel: 'Projects',
    chamberTitle: 'Ancient Archive Library',
    chamberSubtitle: 'Level 3 · Featured Projects',
  },
  {
    id: 'education',
    levelNumber: 4,
    navLabel: 'Education',
    chamberTitle: 'Hall of Glowing Pillars',
    chamberSubtitle: 'Level 4 · Education Timeline',
  },
  {
    id: 'certificates',
    levelNumber: 5,
    navLabel: 'Certificates',
    chamberTitle: 'Achievement Sanctuary',
    chamberSubtitle: 'Level 5 · Certifications & Credentials',
  },
  {
    id: 'contact',
    levelNumber: 6,
    navLabel: 'Contact',
    chamberTitle: 'Temple Exit Portal',
    chamberSubtitle: 'Level 6 · Connect & Resume',
  },
];

export const SKILLS_LIST: SkillItem[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'Languages',
    shortDesc: 'Primary language for full-stack backend logic, automation, scripting, and clean data workflows.',
    color: '#3c78a8',
    accent: '#f0be59',
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Languages',
    shortDesc: 'Object-oriented application design, strong typing fundamentals, and structured software architecture.',
    color: '#c45b2b',
    accent: '#f5b041',
  },
  {
    id: 'csharp',
    name: 'C#',
    category: 'Languages',
    shortDesc: 'Managed object-oriented programming for structured applications and .NET ecosystem concepts.',
    color: '#6b4ca8',
    accent: '#d9a036',
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'Web',
    shortDesc: 'Semantic, accessible document structure designed for clarity across desktop and mobile browsers.',
    color: '#d95d2b',
    accent: '#f7c873',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Web',
    shortDesc: 'Responsive layouts, typography hierarchy, Flexbox, Grid, and clean visual polish.',
    color: '#2b6cb0',
    accent: '#7cc4fa',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Web',
    shortDesc: 'Modern ES6+ client-side interactivity, asynchronous flows, and dynamic DOM engineering.',
    color: '#d4a31e',
    accent: '#fde68a',
  },
  {
    id: 'reactjs',
    name: 'ReactJS',
    category: 'Web',
    shortDesc: 'Component-driven user interfaces with hooks, reusable state patterns, and responsive design.',
    color: '#2c8fa8',
    accent: '#8ee3f5',
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'Database',
    shortDesc: 'Structured querying, joins, filtering, aggregation, and schema operations for relational data.',
    color: '#3a7a5c',
    accent: '#f0be59',
  },
  {
    id: 'dbms',
    name: 'DBMS',
    category: 'Database',
    shortDesc: 'Normalization, ER modeling, keys, constraints, and transaction integrity for reliable storage.',
    color: '#2f6b55',
    accent: '#9bd8b3',
  },
  {
    id: 'dsa',
    name: 'Data Structures',
    category: 'Foundations',
    shortDesc: 'Arrays, linked lists, stacks, queues, trees, and problem-solving efficiency analysis.',
    color: '#8f5f32',
    accent: '#f3cb78',
  },
  {
    id: 'git',
    name: 'Git and GitHub',
    category: 'Foundations',
    shortDesc: 'Version control, branching, pull requests, and collaborative code hosting workflows.',
    color: '#4e555e',
    accent: '#e86b24',
  },
];

export const PROJECTS_LIST: ProjectItem[] = [
  {
    id: 'cervical-cancer-guidelines',
    title:
      'Cervical Cancer Formulation and Implementation – Government of India Guidelines for Screening and Management',
    subtitle: 'Clinical Guidelines Implementation Study',
    description:
      'A structured healthcare project translating the Government of India operational guidelines for cervical cancer screening and management into a clear, actionable workflow for awareness, early detection pathways, and follow-up documentation.',
    technologies: ['Python', 'HTML', 'CSS', 'JavaScript', 'SQL', 'DBMS'],
    contribution:
      'Researched official screening and management guidelines, formulated the structured decision and documentation flow, designed the user-friendly information modules, and organized relational data requirements for clear reporting and referral tracking.',
    bookColor: '#1f4d3a',
    spineAccent: '#e6b34b',
  },
  {
    id: 'cancer-detection-prevention',
    title: 'Cancer Detection and Prevention System',
    subtitle: 'Web-Based Health Awareness & Screening Support',
    description:
      'An integrated software application focused on supporting early cancer detection awareness, preventive guidance, and organized patient screening information to promote timely medical consultation.',
    technologies: ['Python', 'ReactJS', 'HTML', 'CSS', 'JavaScript', 'SQL'],
    contribution:
      'Developed the core application structure, built clean interactive forms and guidance views, managed data organization using SQL/DBMS principles, and structured prevention content for clarity and ease of navigation.',
    bookColor: '#5c2d1f',
    spineAccent: '#f0be59',
  },
];

export const EDUCATION_LIST: EducationItem[] = [
  {
    id: 'bca',
    degree: 'BCA',
    year: '2026',
    title: 'Bachelor of Computer Applications',
    summary:
      'Built strong foundations in software development, Python and Java programming, web technologies, relational databases, and data structures.',
    highlights: [
      'Core coursework in DBMS, SQL, Data Structures, and Object-Oriented Programming',
      'Applied project work centered on healthcare screening guidelines and software systems',
      'Career focus on Python Full Stack Development',
    ],
  },
  {
    id: 'puc',
    degree: 'PUC',
    year: '2023',
    title: 'Pre-University Course',
    summary:
      'Completed higher secondary education building analytical reasoning, discipline, and technical curiosity ahead of computer applications studies.',
    highlights: [
      'Strengthened problem-solving and logical thinking skills',
      'Prepared for undergraduate software engineering and computing coursework',
    ],
  },
  {
    id: 'sslc',
    degree: 'SSLC',
    year: '2021',
    title: 'Secondary School Leaving Certificate',
    summary:
      'Established academic fundamentals in mathematics, science, and foundational computing.',
    highlights: [
      'Built consistent study habits and curiosity toward technology',
      'Completed secondary education foundation',
    ],
  },
];

export const CERTIFICATES_LIST: CertificateItem[] = [
  {
    id: 'python-fullstack-track',
    title: 'Python Full Stack Foundations',
    issuer: 'Core Learning Track',
    focus: 'Backend & Web Integration',
    description:
      'Structured preparation spanning Python programming, REST-style application workflows, HTML/CSS/JavaScript interfaces, and SQL database connectivity.',
    skillsCovered: ['Python', 'HTML', 'CSS', 'JavaScript', 'SQL'],
  },
  {
    id: 'database-sql-mastery',
    title: 'Relational Databases & SQL',
    issuer: 'Academic & Practical Track',
    focus: 'Data Modeling & Querying',
    description:
      'Applied training covering ER diagramming, normalization forms, table constraints, multi-table joins, and DBMS transaction concepts.',
    skillsCovered: ['SQL', 'DBMS', 'Data Modeling'],
  },
  {
    id: 'react-frontend-ui',
    title: 'Modern Frontend with ReactJS',
    issuer: 'Project-Based Credential',
    focus: 'Component Architecture',
    description:
      'Hands-on learning in building reusable React components, responsive layouts, interactive state flows, and accessible web interfaces.',
    skillsCovered: ['ReactJS', 'JavaScript', 'Responsive UI'],
  },
  {
    id: 'git-dsa-foundations',
    title: 'Data Structures & Version Control',
    issuer: 'Developer Essentials',
    focus: 'Problem Solving & Collaboration',
    description:
      'Core competencies in linear and hierarchical data structures paired with Git branching, commit hygiene, and GitHub repository collaboration.',
    skillsCovered: ['Data Structures', 'Git', 'GitHub'],
  },
];
