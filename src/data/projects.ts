import type { Locale } from '../i18n/ui';

export interface ProjectSpec {
	label: string;
	value: string;
}

export interface ProjectCopy {
	category: string;
	title: string;
	description: string;
	ctaLabel: string;
	ariaLabel: string;
	specs?: ProjectSpec[];
}

export interface Project {
	id: string;
	featured?: boolean;
	stack: string[];
	/** Internal blog case study slug (automatically localized to /blog/<slug>/ or /es/blog/<slug>/). */
	blogSlug?: string;
	/** External URL when the project links outside the site (e.g. GitHub repo or live demo). */
	href?: string;
	copy: Record<Locale, ProjectCopy>;
}

/**
 * Portfolio projects catalog.
 * Add upcoming projects (e.g. hackathon builds or new case studies) as entries in this array.
 */
export const PROJECTS: Project[] = [
	{
		id: 'nomadvault',
		featured: true,
		blogSlug: 'nomadvault',
		stack: ['React + Vite', 'Cloudflare Workers', 'Turso (LibSQL)', 'Google OAuth 2.0'],
		copy: {
			en: {
				category: 'CASE STUDY · EDGE ARCHITECTURE',
				title: 'NomadVault',
				description:
					'Edge-first web vault built with React + Vite and a same-origin API on Cloudflare Workers, distributed SQLite persistence via Turso (LibSQL), and hardened Google OAuth 2.0 authentication (Authorization Code + PKCE).',
				ctaLabel: 'Read case study',
				ariaLabel: 'Read the NomadVault case study',
				specs: [
					{ label: 'Runtime', value: 'V8 Isolates (Edge)' },
					{ label: 'Data', value: 'LibSQL over HTTP' },
					{ label: 'Security', value: 'OAuth PKCE + HttpOnly' },
				],
			},
			es: {
				category: 'CASE STUDY · EDGE ARCHITECTURE',
				title: 'NomadVault',
				description:
					'Bóveda web edge-first construida con React + Vite y API en el mismo origen sobre Cloudflare Workers, persistencia SQLite distribuida en Turso (LibSQL) y autenticación endurecida con Google OAuth 2.0 (Authorization Code + PKCE).',
				ctaLabel: 'Leer caso de estudio',
				ariaLabel: 'Leer caso de estudio de NomadVault',
				specs: [
					{ label: 'Runtime', value: 'V8 Isolates (Edge)' },
					{ label: 'Datos', value: 'LibSQL sobre HTTP' },
					{ label: 'Seguridad', value: 'OAuth PKCE + HttpOnly' },
				],
			},
		},
	},
];
