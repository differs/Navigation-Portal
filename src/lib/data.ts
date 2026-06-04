export const locales = ['en', 'es', 'ja', 'fr'] as const;

export type Locale = (typeof locales)[number];

export type CategoryId =
  | 'ai-tools'
  | 'productivity'
  | 'development'
  | 'design-creative'
  | 'marketing-seo'
  | 'business-finance'
  | 'learning-research'
  | 'media-publishing'
  | 'jobs-careers'
  | 'travel-lifestyle'
  | 'security-privacy'
  | 'communities-forums';

export type TopicId =
  | 'best-ai-writing-tools'
  | 'remote-work-tools'
  | 'free-design-resources'
  | 'privacy-security-tools'
  | 'global-learning-stack';

export type SiteId =
  | 'chatgpt'
  | 'claude'
  | 'figma'
  | 'notion'
  | 'github'
  | 'vscode'
  | 'canva'
  | 'ahrefs'
  | 'coursera'
  | 'substack'
  | 'linkedin-jobs'
  | 'google-flights'
  | '1password'
  | 'reddit';

export type LocalizedText = Record<Locale, string>;

export type LocalizedEntity = {
  en: string;
  es: string;
  ja: string;
  fr: string;
};

export type SiteRecord = {
  id: SiteId;
  slug: string;
  url: string;
  categoryId: CategoryId;
  tags: string[];
  supportedLanguages: string[];
  supportedRegions: string[];
  pricing: 'free' | 'freemium' | 'paid';
  featured: boolean;
  hot: number;
  newness: number;
  quality: number;
  updatedAt: string;
  locales: {
    en: { name: string; description: string; aliases: string[]; why: string };
    es: { name: string; description: string; aliases: string[]; why: string };
    ja: { name: string; description: string; aliases: string[]; why: string };
    fr: { name: string; description: string; aliases: string[]; why: string };
  };
};

export type CategoryRecord = {
  id: CategoryId;
  slug: string;
  icon: string;
  countHint: number;
  locales: {
    en: { name: string; description: string };
    es: { name: string; description: string };
    ja: { name: string; description: string };
    fr: { name: string; description: string };
  };
};

export type TopicRecord = {
  id: TopicId;
  slug: string;
  locales: {
    en: { title: string; summary: string };
    es: { title: string; summary: string };
    ja: { title: string; summary: string };
    fr: { title: string; summary: string };
  };
  siteIds: SiteId[];
};

export const categoryOrder: CategoryId[] = [
  'ai-tools',
  'productivity',
  'development',
  'design-creative',
  'marketing-seo',
  'business-finance',
  'learning-research',
  'media-publishing',
  'jobs-careers',
  'travel-lifestyle',
  'security-privacy',
  'communities-forums',
];

export const categories: CategoryRecord[] = [
  {
    id: 'ai-tools',
    slug: 'ai-tools',
    icon: 'AI',
    countHint: 48,
    locales: {
      en: { name: 'AI Tools', description: 'Assistants, generators, and workflow copilots.' },
      es: { name: 'Herramientas de IA', description: 'Asistentes, generadores y copilotos de trabajo.' },
      ja: { name: 'AIツール', description: 'アシスタント、生成ツール、作業支援ツール。' },
      fr: { name: 'Outils IA', description: 'Assistants, générateurs et outils de productivité IA.' },
    },
  },
  {
    id: 'productivity',
    slug: 'productivity',
    icon: 'PR',
    countHint: 32,
    locales: {
      en: { name: 'Productivity', description: 'Daily work, planning, and small utilities.' },
      es: { name: 'Productividad', description: 'Trabajo diario, planificación y utilidades.' },
      ja: { name: '生産性', description: '日常業務、計画、便利ツール。' },
      fr: { name: 'Productivité', description: 'Travail quotidien, planification et utilitaires.' },
    },
  },
  {
    id: 'development',
    slug: 'development',
    icon: 'DEV',
    countHint: 40,
    locales: {
      en: { name: 'Development', description: 'Developer tools, APIs, hosting, and docs.' },
      es: { name: 'Desarrollo', description: 'Herramientas para desarrolladores, API, hosting y docs.' },
      ja: { name: '開発', description: '開発者向けツール、API、ホスティング、ドキュメント。' },
      fr: { name: 'Développement', description: 'Outils dev, API, hébergement et documentation.' },
    },
  },
  {
    id: 'design-creative',
    slug: 'design-creative',
    icon: 'UX',
    countHint: 36,
    locales: {
      en: { name: 'Design & Creative', description: 'Design assets, visual tools, and creative apps.' },
      es: { name: 'Diseño y Creatividad', description: 'Recursos visuales, herramientas y apps creativas.' },
      ja: { name: 'デザイン', description: 'デザイン素材、ビジュアルツール、制作アプリ。' },
      fr: { name: 'Design et création', description: 'Ressources visuelles, outils et apps créatives.' },
    },
  },
  {
    id: 'marketing-seo',
    slug: 'marketing-seo',
    icon: 'M',
    countHint: 24,
    locales: {
      en: { name: 'Marketing & SEO', description: 'Growth, analytics, distribution, and optimization.' },
      es: { name: 'Marketing y SEO', description: 'Crecimiento, analítica, distribución y optimización.' },
      ja: { name: 'マーケティング', description: '成長、分析、配信、最適化。' },
      fr: { name: 'Marketing et SEO', description: 'Croissance, analyse, diffusion et optimisation.' },
    },
  },
  {
    id: 'business-finance',
    slug: 'business-finance',
    icon: 'BF',
    countHint: 21,
    locales: {
      en: { name: 'Business & Finance', description: 'Operations, invoicing, accounting, and tools for teams.' },
      es: { name: 'Negocios y Finanzas', description: 'Operaciones, facturación, contabilidad y herramientas.' },
      ja: { name: 'ビジネス', description: '業務、請求、会計、チーム向けツール。' },
      fr: { name: 'Entreprise et finance', description: 'Opérations, facturation, comptabilité et outils.' },
    },
  },
  {
    id: 'learning-research',
    slug: 'learning-research',
    icon: 'LR',
    countHint: 28,
    locales: {
      en: { name: 'Learning & Research', description: 'Courses, references, documentation, and study tools.' },
      es: { name: 'Aprendizaje e Investigación', description: 'Cursos, referencias, documentación y estudio.' },
      ja: { name: '学習と研究', description: 'コース、参考資料、ドキュメント、学習ツール。' },
      fr: { name: 'Apprentissage et recherche', description: 'Cours, références, documentation et outils.' },
    },
  },
  {
    id: 'media-publishing',
    slug: 'media-publishing',
    icon: 'MP',
    countHint: 19,
    locales: {
      en: { name: 'Media & Publishing', description: 'Writing, video, audio, and publishing tools.' },
      es: { name: 'Medios y Publicación', description: 'Escritura, video, audio y publicación.' },
      ja: { name: 'メディア', description: '執筆、動画、音声、配信ツール。' },
      fr: { name: 'Médias et publication', description: 'Rédaction, vidéo, audio et publication.' },
    },
  },
  {
    id: 'jobs-careers',
    slug: 'jobs-careers',
    icon: 'JC',
    countHint: 15,
    locales: {
      en: { name: 'Jobs & Careers', description: 'Job boards, hiring, and remote work resources.' },
      es: { name: 'Empleo y Carrera', description: 'Bolsa de trabajo, contratación y empleo remoto.' },
      ja: { name: '仕事とキャリア', description: '求人、採用、リモートワーク情報。' },
      fr: { name: 'Emplois et carrière', description: 'Offres, recrutement et ressources remote.' },
    },
  },
  {
    id: 'travel-lifestyle',
    slug: 'travel-lifestyle',
    icon: 'TL',
    countHint: 17,
    locales: {
      en: { name: 'Travel & Lifestyle', description: 'Travel, maps, booking, and everyday life tools.' },
      es: { name: 'Viajes y Estilo de Vida', description: 'Viajes, mapas, reservas y herramientas diarias.' },
      ja: { name: '旅行と暮らし', description: '旅行、地図、予約、日常ツール。' },
      fr: { name: 'Voyage et quotidien', description: 'Voyage, cartes, réservation et vie quotidienne.' },
    },
  },
  {
    id: 'security-privacy',
    slug: 'security-privacy',
    icon: 'SP',
    countHint: 14,
    locales: {
      en: { name: 'Security & Privacy', description: 'Passwords, privacy, VPNs, and protection tools.' },
      es: { name: 'Seguridad y Privacidad', description: 'Contraseñas, privacidad, VPN y protección.' },
      ja: { name: 'セキュリティとプライバシー', description: 'パスワード、プライバシー、VPN、保護ツール。' },
      fr: { name: 'Sécurité et confidentialité', description: 'Mots de passe, vie privée, VPN et protection.' },
    },
  },
  {
    id: 'communities-forums',
    slug: 'communities-forums',
    icon: 'CF',
    countHint: 22,
    locales: {
      en: { name: 'Communities & Forums', description: 'Communities, discussion boards, and shared knowledge.' },
      es: { name: 'Comunidades y Foros', description: 'Comunidades, foros y conocimiento compartido.' },
      ja: { name: 'コミュニティとフォーラム', description: 'コミュニティ、掲示板、共有知識。' },
      fr: { name: 'Communautés et forums', description: 'Communautés, discussions et connaissances.' },
    },
  },
];

export const sites: SiteRecord[] = [
  {
    id: 'chatgpt',
    slug: 'chatgpt',
    url: 'https://chat.openai.com/',
    categoryId: 'ai-tools',
    tags: ['ai', 'assistant', 'writing'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'freemium',
    featured: true,
    hot: 98,
    newness: 86,
    quality: 99,
    updatedAt: '2026-06-01',
    locales: {
      en: { name: 'ChatGPT', description: 'A conversational AI assistant for ideas, writing, and work.', aliases: ['chat gpt'], why: 'Fast general-purpose AI assistant.' },
      es: { name: 'ChatGPT', description: 'Asistente de IA para ideas, redacción y trabajo.', aliases: ['chat gpt'], why: 'Asistente general para el día a día.' },
      ja: { name: 'ChatGPT', description: 'アイデア、執筆、仕事に使える会話型AIアシスタント。', aliases: ['チャットgpt'], why: '幅広く使える汎用AI。' },
      fr: { name: 'ChatGPT', description: 'Assistant IA conversationnel pour idées, rédaction et travail.', aliases: ['chat gpt'], why: 'Assistant polyvalent du quotidien.' },
    },
  },
  {
    id: 'claude',
    slug: 'claude',
    url: 'https://claude.ai/',
    categoryId: 'ai-tools',
    tags: ['ai', 'assistant', 'research'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'freemium',
    featured: true,
    hot: 90,
    newness: 84,
    quality: 97,
    updatedAt: '2026-05-28',
    locales: {
      en: { name: 'Claude', description: 'A thoughtful AI assistant for writing, coding, and analysis.', aliases: [], why: 'Strong for long-form analysis and drafting.' },
      es: { name: 'Claude', description: 'Asistente de IA para redacción, código y análisis.', aliases: [], why: 'Muy útil para análisis largos.' },
      ja: { name: 'Claude', description: '文章作成、コーディング、分析に向いたAIアシスタント。', aliases: [], why: '長文分析に強い。' },
      fr: { name: 'Claude', description: 'Assistant IA pour rédaction, code et analyse.', aliases: [], why: 'Très bon pour l’analyse longue.' },
    },
  },
  {
    id: 'figma',
    slug: 'figma',
    url: 'https://www.figma.com/',
    categoryId: 'design-creative',
    tags: ['design', 'ui', 'collaboration'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'freemium',
    featured: true,
    hot: 93,
    newness: 61,
    quality: 98,
    updatedAt: '2026-05-30',
    locales: {
      en: { name: 'Figma', description: 'Collaborative interface design, prototyping, and handoff.', aliases: [], why: 'Standard design workspace for teams.' },
      es: { name: 'Figma', description: 'Diseño de interfaces, prototipos y colaboración.', aliases: [], why: 'Espacio de diseño colaborativo.' },
      ja: { name: 'Figma', description: 'UI設計、プロトタイプ、共同作業のためのツール。', aliases: [], why: 'チーム標準のデザイン環境。' },
      fr: { name: 'Figma', description: 'Conception d’interface, prototypage et collaboration.', aliases: [], why: 'Référence pour les équipes produit.' },
    },
  },
  {
    id: 'notion',
    slug: 'notion',
    url: 'https://www.notion.so/',
    categoryId: 'productivity',
    tags: ['workspace', 'docs', 'notes'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'freemium',
    featured: true,
    hot: 92,
    newness: 58,
    quality: 96,
    updatedAt: '2026-05-29',
    locales: {
      en: { name: 'Notion', description: 'All-in-one workspace for notes, docs, and planning.', aliases: [], why: 'Useful for personal and team workflows.' },
      es: { name: 'Notion', description: 'Espacio de trabajo todo en uno para notas, docs y planificación.', aliases: [], why: 'Útil para equipos y uso personal.' },
      ja: { name: 'Notion', description: 'メモ、ドキュメント、計画をまとめる作業スペース。', aliases: [], why: '個人にもチームにも使いやすい。' },
      fr: { name: 'Notion', description: 'Espace tout-en-un pour notes, docs et planification.', aliases: [], why: 'Très pratique pour l’organisation.' },
    },
  },
  {
    id: 'github',
    slug: 'github',
    url: 'https://github.com/',
    categoryId: 'development',
    tags: ['code', 'git', 'collaboration'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'free',
    featured: true,
    hot: 97,
    newness: 47,
    quality: 99,
    updatedAt: '2026-05-27',
    locales: {
      en: { name: 'GitHub', description: 'Code hosting, collaboration, and software delivery.', aliases: [], why: 'Core hub for public and private code.' },
      es: { name: 'GitHub', description: 'Alojamiento de código, colaboración y entrega de software.', aliases: [], why: 'Centro central para código.' },
      ja: { name: 'GitHub', description: 'コードホスティング、共同作業、ソフトウェア配信。', aliases: [], why: 'コード管理の中心的サービス。' },
      fr: { name: 'GitHub', description: 'Hébergement de code, collaboration et livraison logicielle.', aliases: [], why: 'Point central du développement.' },
    },
  },
  {
    id: 'vscode',
    slug: 'vscode',
    url: 'https://code.visualstudio.com/',
    categoryId: 'development',
    tags: ['editor', 'code', 'tooling'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'free',
    featured: true,
    hot: 89,
    newness: 41,
    quality: 98,
    updatedAt: '2026-05-25',
    locales: {
      en: { name: 'VS Code', description: 'A fast, extensible editor for modern development.', aliases: ['visual studio code'], why: 'Default editor for many developers.' },
      es: { name: 'VS Code', description: 'Editor rápido y extensible para desarrollo moderno.', aliases: ['visual studio code'], why: 'Editor popular para desarrollo.' },
      ja: { name: 'VS Code', description: 'モダン開発向けの高速で拡張性の高いエディタ。', aliases: ['visual studio code'], why: '多くの開発者が使う定番エディタ。' },
      fr: { name: 'VS Code', description: 'Éditeur rapide et extensible pour le développement moderne.', aliases: ['visual studio code'], why: 'Éditeur de référence pour beaucoup.' },
    },
  },
  {
    id: 'canva',
    slug: 'canva',
    url: 'https://www.canva.com/',
    categoryId: 'design-creative',
    tags: ['design', 'templates', 'social'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'freemium',
    featured: true,
    hot: 88,
    newness: 63,
    quality: 94,
    updatedAt: '2026-05-26',
    locales: {
      en: { name: 'Canva', description: 'Simple design tools for presentations, social, and marketing.', aliases: [], why: 'Fast for non-designers and teams.' },
      es: { name: 'Canva', description: 'Herramienta sencilla para presentaciones, redes y marketing.', aliases: [], why: 'Muy útil para contenido rápido.' },
      ja: { name: 'Canva', description: 'プレゼン、SNS、マーケ向けの簡単デザインツール。', aliases: [], why: 'ノンデザイナーでも使いやすい。' },
      fr: { name: 'Canva', description: 'Outils simples pour présentations, social et marketing.', aliases: [], why: 'Idéal pour créer vite.' },
    },
  },
  {
    id: 'ahrefs',
    slug: 'ahrefs',
    url: 'https://ahrefs.com/',
    categoryId: 'marketing-seo',
    tags: ['seo', 'analytics', 'search'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'paid',
    featured: true,
    hot: 87,
    newness: 29,
    quality: 96,
    updatedAt: '2026-05-24',
    locales: {
      en: { name: 'Ahrefs', description: 'SEO research, backlink analysis, and content discovery.', aliases: [], why: 'Strong search and backlink toolkit.' },
      es: { name: 'Ahrefs', description: 'Investigación SEO, backlinks y descubrimiento de contenido.', aliases: [], why: 'Herramienta fuerte de SEO.' },
      ja: { name: 'Ahrefs', description: 'SEO調査、被リンク分析、コンテンツ発見ツール。', aliases: [], why: 'SEO分析に強い。' },
      fr: { name: 'Ahrefs', description: 'Recherche SEO, analyse de backlinks et découverte.', aliases: [], why: 'Outil puissant pour le SEO.' },
    },
  },
  {
    id: 'coursera',
    slug: 'coursera',
    url: 'https://www.coursera.org/',
    categoryId: 'learning-research',
    tags: ['courses', 'learning', 'education'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'freemium',
    featured: false,
    hot: 76,
    newness: 23,
    quality: 92,
    updatedAt: '2026-05-20',
    locales: {
      en: { name: 'Coursera', description: 'Online courses from universities and industry partners.', aliases: [], why: 'Good for structured learning.' },
      es: { name: 'Coursera', description: 'Cursos online de universidades y socios industriales.', aliases: [], why: 'Ideal para aprendizaje estructurado.' },
      ja: { name: 'Coursera', description: '大学や企業のオンラインコース。', aliases: [], why: '体系的に学べる。' },
      fr: { name: 'Coursera', description: 'Cours en ligne d’universités et de partenaires.', aliases: [], why: 'Bien pour apprendre de façon structurée.' },
    },
  },
  {
    id: 'substack',
    slug: 'substack',
    url: 'https://substack.com/',
    categoryId: 'media-publishing',
    tags: ['newsletter', 'writing', 'publishing'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'freemium',
    featured: false,
    hot: 74,
    newness: 51,
    quality: 90,
    updatedAt: '2026-05-18',
    locales: {
      en: { name: 'Substack', description: 'Publishing platform for newsletters and paid writing.', aliases: [], why: 'Useful for writers and creators.' },
      es: { name: 'Substack', description: 'Plataforma para newsletters y escritura de pago.', aliases: [], why: 'Buena para creadores y autores.' },
      ja: { name: 'Substack', description: 'ニュースレターと有料記事の配信プラットフォーム。', aliases: [], why: '執筆者に向く。' },
      fr: { name: 'Substack', description: 'Plateforme de newsletters et d’écriture payante.', aliases: [], why: 'Intéressant pour les auteurs.' },
    },
  },
  {
    id: 'linkedin-jobs',
    slug: 'linkedin-jobs',
    url: 'https://www.linkedin.com/jobs/',
    categoryId: 'jobs-careers',
    tags: ['jobs', 'career', 'remote'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'free',
    featured: false,
    hot: 78,
    newness: 35,
    quality: 91,
    updatedAt: '2026-05-22',
    locales: {
      en: { name: 'LinkedIn Jobs', description: 'Job board and hiring network for global professionals.', aliases: ['linkedin jobs'], why: 'Useful for professional hiring.' },
      es: { name: 'LinkedIn Jobs', description: 'Bolsa de empleo y red de contratación global.', aliases: ['linkedin jobs'], why: 'Red profesional importante.' },
      ja: { name: 'LinkedIn Jobs', description: 'グローバルな求人・採用ネットワーク。', aliases: ['linkedin jobs'], why: '国際的な採用に便利。' },
      fr: { name: 'LinkedIn Jobs', description: 'Plateforme d’emploi et réseau de recrutement mondial.', aliases: ['linkedin jobs'], why: 'Pratique pour les postes qualifiés.' },
    },
  },
  {
    id: 'google-flights',
    slug: 'google-flights',
    url: 'https://www.google.com/travel/flights',
    categoryId: 'travel-lifestyle',
    tags: ['travel', 'flights', 'booking'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'free',
    featured: false,
    hot: 82,
    newness: 34,
    quality: 93,
    updatedAt: '2026-05-21',
    locales: {
      en: { name: 'Google Flights', description: 'Find and compare flights with a fast search experience.', aliases: ['flights'], why: 'Great for quick flight comparison.' },
      es: { name: 'Google Flights', description: 'Busca y compara vuelos con rapidez.', aliases: ['vuelos'], why: 'Comparación de vuelos muy rápida.' },
      ja: { name: 'Google Flights', description: '高速に航空券を検索・比較できる。', aliases: ['flights', '航空券'], why: 'フライト比較に便利。' },
      fr: { name: 'Google Flights', description: 'Recherche et comparaison de vols rapide.', aliases: ['vols'], why: 'Très pratique pour comparer les billets.' },
    },
  },
  {
    id: '1password',
    slug: '1password',
    url: 'https://1password.com/',
    categoryId: 'security-privacy',
    tags: ['passwords', 'privacy', 'security'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'paid',
    featured: false,
    hot: 71,
    newness: 28,
    quality: 95,
    updatedAt: '2026-05-16',
    locales: {
      en: { name: '1Password', description: 'Password manager and secure vault for individuals and teams.', aliases: ['one password'], why: 'Easy security baseline for users.' },
      es: { name: '1Password', description: 'Gestor de contraseñas y caja fuerte segura.', aliases: ['one password'], why: 'Excelente para seguridad básica.' },
      ja: { name: '1Password', description: '個人とチーム向けのパスワード管理ツール。', aliases: ['one password'], why: '安全性の基本ツール。' },
      fr: { name: '1Password', description: 'Gestionnaire de mots de passe et coffre-fort sécurisé.', aliases: ['one password'], why: 'Très bon pour la sécurité.' },
    },
  },
  {
    id: 'reddit',
    slug: 'reddit',
    url: 'https://www.reddit.com/',
    categoryId: 'communities-forums',
    tags: ['community', 'forums', 'discussion'],
    supportedLanguages: ['en', 'es', 'ja', 'fr'],
    supportedRegions: ['Global'],
    pricing: 'free',
    featured: false,
    hot: 85,
    newness: 19,
    quality: 88,
    updatedAt: '2026-05-12',
    locales: {
      en: { name: 'Reddit', description: 'Communities, discussion threads, and niche knowledge.', aliases: [], why: 'Good for community-driven discovery.' },
      es: { name: 'Reddit', description: 'Comunidades, hilos de discusión y conocimiento de nicho.', aliases: [], why: 'Útil para descubrir por comunidad.' },
      ja: { name: 'Reddit', description: 'コミュニティ、議論スレッド、ニッチ知識。', aliases: [], why: 'コミュニティ検索に強い。' },
      fr: { name: 'Reddit', description: 'Communautés, discussions et connaissances de niche.', aliases: [], why: 'Bon pour la découverte communautaire.' },
    },
  },
];

export const topics: TopicRecord[] = [
  {
    id: 'best-ai-writing-tools',
    slug: 'best-ai-writing-tools',
    locales: {
      en: {
        title: 'Best AI Writing Tools',
        summary: 'A focused selection of AI assistants and editors for drafting, rewriting, and ideation.',
      },
      es: {
        title: 'Mejores herramientas de escritura con IA',
        summary: 'Una selección de asistentes y editores de IA para redactar, reescribir e idear.',
      },
      ja: {
        title: 'おすすめAIライティングツール',
        summary: '下書き、言い換え、アイデア出しに向いたAIツールを厳選。',
      },
      fr: {
        title: 'Meilleurs outils d’écriture IA',
        summary: 'Une sélection d’assistants et d’éditeurs IA pour rédiger et réécrire.',
      },
    },
    siteIds: ['chatgpt', 'claude', 'notion', 'substack'],
  },
  {
    id: 'remote-work-tools',
    slug: 'remote-work-tools',
    locales: {
      en: {
        title: 'Remote Work Tools',
        summary: 'Tools that help distributed teams communicate, plan, and ship work globally.',
      },
      es: {
        title: 'Herramientas para trabajo remoto',
        summary: 'Herramientas para equipos distribuidos que necesitan comunicarse y organizarse.',
      },
      ja: {
        title: 'リモートワーク向けツール',
        summary: '分散チームの連携、計画、実行を支えるツール。',
      },
      fr: {
        title: 'Outils de télétravail',
        summary: 'Outils pour les équipes distribuées qui communiquent et livrent à distance.',
      },
    },
    siteIds: ['notion', 'github', 'vscode', 'figma'],
  },
  {
    id: 'free-design-resources',
    slug: 'free-design-resources',
    locales: {
      en: {
        title: 'Free Design Resources',
        summary: 'Templates, assets, and creative tools that make visual production faster.',
      },
      es: {
        title: 'Recursos de diseño gratuitos',
        summary: 'Plantillas, recursos y herramientas creativas para producir más rápido.',
      },
      ja: {
        title: '無料デザイン素材',
        summary: '制作を速くするテンプレート、素材、クリエイティブツール。',
      },
      fr: {
        title: 'Ressources design gratuites',
        summary: 'Modèles, ressources et outils créatifs pour aller plus vite.',
      },
    },
    siteIds: ['figma', 'canva'],
  },
  {
    id: 'privacy-security-tools',
    slug: 'privacy-security-tools',
    locales: {
      en: {
        title: 'Privacy & Security Tools',
        summary: 'Password managers, privacy controls, and protection tools for modern web use.',
      },
      es: {
        title: 'Herramientas de privacidad y seguridad',
        summary: 'Gestores de contraseñas, controles de privacidad y protección.',
      },
      ja: {
        title: 'プライバシーとセキュリティツール',
        summary: 'パスワード管理、プライバシー制御、保護ツール。',
      },
      fr: {
        title: 'Outils de confidentialité et sécurité',
        summary: 'Gestionnaires de mots de passe, vie privée et outils de protection.',
      },
    },
    siteIds: ['1password'],
  },
  {
    id: 'global-learning-stack',
    slug: 'global-learning-stack',
    locales: {
      en: {
        title: 'Global Learning Stack',
        summary: 'Learning platforms, research references, and structured courses for worldwide users.',
      },
      es: {
        title: 'Stack global de aprendizaje',
        summary: 'Plataformas, referencias y cursos para usuarios de todo el mundo.',
      },
      ja: {
        title: 'グローバル学習スタック',
        summary: '世界中のユーザー向けの学習プラットフォームと参考資料。',
      },
      fr: {
        title: 'Stack mondial d’apprentissage',
        summary: 'Plateformes, références et cours pour des utilisateurs du monde entier.',
      },
    },
    siteIds: ['coursera', 'reddit'],
  },
];

export const localeDisplayNames: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
  ja: '日本語',
  fr: 'Français',
};

export const localeNativeNames: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
  ja: '日本語',
  fr: 'Français',
};

export const localeDirection: Record<Locale, 'ltr' | 'ltr'> = {
  en: 'ltr',
  es: 'ltr',
  ja: 'ltr',
  fr: 'ltr',
};

export const defaultLocale: Locale = 'en';

export const pathPrefixByLocale: Record<Locale, string> = {
  en: '/en',
  es: '/es',
  ja: '/ja',
  fr: '/fr',
};

export const localeOrder: Locale[] = ['en', 'es', 'ja', 'fr'];

export const localeMeta = {
  en: {
    title: 'Global Navigation Portal',
    description: 'A multilingual navigation portal for the world. Discover trusted tools, resources, and topics in English, Spanish, Japanese, and French.',
    hero: 'Discover global tools faster',
    intro:
      'A multilingual navigation portal built for international users. Search, browse, save favorites, and jump to trusted tools and resources in English, Spanish, Japanese, and French.',
    searchPlaceholder: 'Search tools, categories, or topics',
    ctaPrimary: 'Browse categories',
    ctaSecondary: 'Explore topics',
    statA: '4',
    statB: 'languages',
    statC: '12',
    statD: 'core categories',
  },
  es: {
    title: 'Portal de Navegación Global',
    description: 'Un portal de navegación multilingüe para el mundo. Descubre herramientas, recursos y temas en inglés, español, japonés y francés.',
    hero: 'Descubre herramientas globales más rápido',
    intro:
      'Un portal de navegación multilingüe pensado para usuarios internacionales. Busca, explora, guarda favoritos y entra a herramientas y recursos confiables en inglés, español, japonés y francés.',
    searchPlaceholder: 'Buscar herramientas, categorías o temas',
    ctaPrimary: 'Explorar categorías',
    ctaSecondary: 'Ver temas',
    statA: '4',
    statB: 'idiomas',
    statC: '12',
    statD: 'categorías base',
  },
  ja: {
    title: 'グローバルナビゲーションポータル',
    description: '英語・スペイン語・日本語・フランス語で使える、多言語対応のナビゲーションポータル。',
    hero: '世界のツールを素早く見つける',
    intro:
      '海外ユーザー向けに作られた多言語ナビゲーションポータル。検索、カテゴリ閲覧、お気に入り保存を通じて、信頼できるツールと情報へすぐ移動できます。',
    searchPlaceholder: 'ツール、カテゴリ、テーマを検索',
    ctaPrimary: 'カテゴリを見る',
    ctaSecondary: 'テーマを見る',
    statA: '4',
    statB: '言語',
    statC: '12',
    statD: '主要カテゴリ',
  },
  fr: {
    title: 'Portail de navigation global',
    description: 'Un portail de navigation multilingue pour découvrir des outils, ressources et sujets en anglais, espagnol, japonais et français.',
    hero: 'Trouvez plus vite les bons outils',
    intro:
      'Un portail de navigation multilingue conçu pour les utilisateurs internationaux. Recherchez, parcourez, sauvegardez vos favoris et accédez rapidement à des outils fiables en anglais, espagnol, japonais et français.',
    searchPlaceholder: 'Rechercher des outils, catégories ou thèmes',
    ctaPrimary: 'Parcourir les catégories',
    ctaSecondary: 'Explorer les thèmes',
    statA: '4',
    statB: 'langues',
    statC: '12',
    statD: 'catégories clés',
  },
} satisfies Record<
  Locale,
  {
    title: string;
    description: string;
    hero: string;
    intro: string;
    searchPlaceholder: string;
    ctaPrimary: string;
    ctaSecondary: string;
    statA: string;
    statB: string;
    statC: string;
    statD: string;
  }
>;
