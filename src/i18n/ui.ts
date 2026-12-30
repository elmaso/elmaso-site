export const DEFAULT_LOCALE = 'en' as const;
export const LOCALES = ['en', 'es'] as const;

export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, { short: string; full: string }> = {
	en: { short: 'EN', full: 'English' },
	es: { short: 'ES', full: 'Español' },
};

export const UI = {
	en: {
		siteDescription:
			'Portfolio and technical blog of Mario Soberanis — Senior Data & AI Engineer focused on data platforms, applied AI systems, and edge-first architectures.',
		skipToContent: 'Skip to main content',
		nav: {
			ariaPrimary: 'Primary',
			ariaSecondary: 'Secondary',
			homeLabel: 'Home',
			home: 'Home',
			projects: 'Projects',
			blog: 'Blog',
			githubAria: "elmaso's GitHub profile",
			langSwitchAria: 'Language switcher',
		},
		hero: {
			pageTitle: 'elmaso — Senior Data & AI Engineer',
			eyebrow: 'MARIO SOBERANIS · SENIOR DATA & AI ENGINEER',
			headline: 'Data engineering and AI systems built for production.',
			lead: 'I design resilient data platforms, distributed pipelines, and edge-first applications focused on operational simplicity, low latency, and measurable impact.',
			ctaProjects: 'View Projects',
			ctaBlog: 'Read the Blog',
			pillars: [
				{
					index: '01',
					title: 'Data Platforms',
					description:
						'Batch and streaming pipelines, analytical modeling, and distributed processing.',
				},
				{
					index: '02',
					title: 'Applied AI',
					description:
						'LLM integrations, evaluation workflows, and reliable intelligent systems.',
				},
				{
					index: '03',
					title: 'Edge & Cloud',
					description:
						'Low-friction services built with Cloudflare Workers, LibSQL, Python, and TypeScript.',
				},
			],
		},
		projects: {
			eyebrow: 'FEATURED WORK',
			heading: 'Projects',
			githubLink: 'More on GitHub',
			stackAriaPrefix: 'Technologies used in',
		},
		blog: {
			pageTitle: 'Blog | elmaso',
			eyebrow: 'TECHNICAL WRITING & ARCHITECTURE',
			homeHeading: 'Recent Blog Posts',
			homeLink: 'Go to Blog',
			indexEyebrow: 'TECHNICAL WRITING',
			indexHeading: 'Blog',
			indexIntro:
				'Case studies, architecture decisions, and engineering notes on data platforms, AI, and distributed systems.',
			backToBlog: 'Back to Blog',
			lastUpdated: 'Last updated on',
			fallbackNotice: 'This post is currently available in Spanish only.',
			fallbackBadge: 'ES',
		},
		footer: {
			role: 'Senior Data & AI Engineer',
		},
	},
	es: {
		siteDescription:
			'Portafolio y blog técnico de Mario Soberanis — Senior Data & AI Engineer especializado en plataformas de datos, sistemas de IA y arquitecturas edge-first.',
		skipToContent: 'Saltar al contenido principal',
		nav: {
			ariaPrimary: 'Principal',
			ariaSecondary: 'Secundaria',
			homeLabel: 'Inicio',
			home: 'Inicio',
			projects: 'Proyectos',
			blog: 'Blog',
			githubAria: 'Perfil de GitHub de elmaso',
			langSwitchAria: 'Selector de idioma',
		},
		hero: {
			pageTitle: 'elmaso — Senior Data & AI Engineer',
			eyebrow: 'MARIO SOBERANIS · SENIOR DATA & AI ENGINEER',
			headline: 'Ingeniería de datos y sistemas de IA diseñados para producción.',
			lead: 'Diseño arquitecturas de datos resilientes, pipelines distribuidos y aplicaciones edge-first con foco en simplicidad operativa, baja latencia y resultados medibles.',
			ctaProjects: 'Ver Proyectos',
			ctaBlog: 'Leer el Blog',
			pillars: [
				{
					index: '01',
					title: 'Data Platforms',
					description:
						'Pipelines batch y streaming, modelado analítico y procesamiento distribuido.',
				},
				{
					index: '02',
					title: 'Applied AI',
					description:
						'Integración de LLMs, flujos de evaluación y sistemas inteligentes confiables.',
				},
				{
					index: '03',
					title: 'Edge & Cloud',
					description:
						'Servicios sin fricción sobre Cloudflare Workers, LibSQL, Python y TypeScript.',
				},
			],
		},
		projects: {
			eyebrow: 'TRABAJO SELECCIONADO',
			heading: 'Proyectos',
			githubLink: 'Ver más en GitHub',
			stackAriaPrefix: 'Tecnologías de',
		},
		blog: {
			pageTitle: 'Blog | elmaso',
			eyebrow: 'NOTAS TÉCNICAS Y ARQUITECTURA',
			homeHeading: 'Artículos recientes del Blog',
			homeLink: 'Ir al Blog',
			indexEyebrow: 'ESCRITURA TÉCNICA',
			indexHeading: 'Blog',
			indexIntro:
				'Casos de estudio, decisiones de arquitectura y notas sobre ingeniería de datos, IA y sistemas distribuidos.',
			backToBlog: 'Volver al Blog',
			lastUpdated: 'Actualizado el',
			fallbackNotice: 'Este artículo solo está disponible en inglés por ahora.',
			fallbackBadge: 'EN',
		},
		footer: {
			role: 'Senior Data & AI Engineer',
		},
	},
} as const;
