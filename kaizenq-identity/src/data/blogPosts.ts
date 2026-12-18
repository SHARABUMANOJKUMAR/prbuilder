export interface BlogSection {
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export interface BlogPost {
  slug: string
  title: string
  metaTitle: string
  metaDescription: string
  excerpt: string
  category: 'ATS Resumes' | 'AI Career' | 'Developer Portfolios' | 'Custom Domains'
  publishedAt: string
  updatedAt: string
  readTime: string
  author: string
  keywords: string[]
  sections: BlogSection[]
  ctaLabel: string
  ctaRoute: string
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'ats-resume-writing-guide',
    title: 'How to Write an ATS-Friendly Resume That Passes Modern Screening',
    metaTitle: 'ATS Resume Writing Guide (2026) | PR Builder by Shaivika Groups',
    metaDescription:
      'Learn how Applicant Tracking Systems parse PDFs, which section headings work best, and how to format a clean ATS-friendly resume without sacrificing readability.',
    excerpt:
      'Understand how ATS parsers read your resume PDF and structure your headings, skills, and bullet points for maximum clarity.',
    category: 'ATS Resumes',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '5 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['Free ATS Resume Builder', 'ATS Friendly Resume Maker', 'Professional Resume PDF'],
    ctaLabel: 'Build an ATS Resume Free',
    ctaRoute: 'ats-resume-builder',
    sections: [
      {
        heading: 'Why Layout Simplicity Matters for ATS Parsing',
        paragraphs: [
          'Applicant Tracking Systems convert uploaded PDFs into structured text before recruiters ever open the file. Multi-column sidebars, skill progress bars, and decorative icons can scramble reading order or hide key skills.',
          'A single-column layout with clear section labels—Summary, Education, Experience, Projects, Skills, and Certifications—ensures your qualifications appear in the exact order intended.',
        ],
        bullets: [
          'Use standard fonts and clean text-based PDFs rather than image-based exports',
          'Keep dates, job titles, and company names consistently formatted',
          'Avoid placing critical contact details inside header/footer graphics',
        ],
      },
      {
        heading: 'Matching Keywords Naturally to the Role',
        paragraphs: [
          'Include exact technologies and frameworks you have genuinely used—such as TypeScript, React, Python, PostgreSQL, or Cloud Firestore—inside both your Skills section and your project or experience bullets so recruiters see context, not just a keyword list.',
        ],
      },
    ],
  },
  {
    slug: 'common-resume-mistakes-engineers-make',
    title: '7 Common Resume Mistakes Software Engineers & Freshers Make',
    metaTitle: '7 Common Resume Mistakes Engineers Make | PR Builder',
    metaDescription:
      'Avoid the most frequent resume mistakes—from vague project descriptions and cluttered two-column graphics to missing GitHub/live demo links.',
    excerpt:
      'Fix the subtle formatting and content errors that cause strong engineering candidates to get overlooked during initial resume screens.',
    category: 'ATS Resumes',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '4 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['Software Engineer Resume', 'Resume Mistakes', 'ATS Friendly Resume Maker'],
    ctaLabel: 'Check Your Resume Completeness',
    ctaRoute: 'resume',
    sections: [
      {
        heading: 'Content & Formatting Pitfalls to Avoid',
        paragraphs: [
          'Even strong builders lose recruiter attention when their resume reads like a list of technologies without outcomes or contains broken formatting.',
        ],
        bullets: [
          'Listing responsibilities ("Worked on backend APIs") instead of concrete actions and scope',
          'Using generic file names like resume_final_v3.pdf instead of FullName_Resume.pdf',
          'Omitting live demo or repository links for flagship engineering projects',
          'Including sensitive personal details like full street addresses or government IDs',
        ],
      },
    ],
  },
  {
    slug: 'software-engineer-resume-checklist',
    title: 'The Complete Software Engineer Resume Checklist for Global Roles',
    metaTitle: 'Software Engineer Resume Checklist (India, USA, UK, EU) | PR Builder',
    metaDescription:
      'A practical checklist for structuring a software engineer resume for hiring teams across India, the USA, UK, Canada, Ireland, Australia, and Germany.',
    excerpt:
      'Prepare a clean, high-signal engineering resume ready for international technical recruiters and ATS workflows.',
    category: 'ATS Resumes',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '5 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['Software Engineer Resume', 'Free ATS Resume Builder', 'Professional Resume PDF'],
    ctaLabel: 'Try Technical ATS Template',
    ctaRoute: 'ats-resume-builder',
    sections: [
      {
        heading: 'What Technical Hiring Teams Scan in the First 15 Seconds',
        paragraphs: [
          'Engineering managers look for role alignment, core stack proficiency, system ownership, and verifiable proof of work such as live applications or open-source repositories.',
        ],
        bullets: [
          'Clear header with email, phone, GitHub, LinkedIn, and live portfolio URL',
          'Concise 2–3 sentence technical summary tailored to your target stack',
          'Experience and project bullets starting with decisive past-tense action verbs',
          'Categorized technical skills (Languages, Frameworks, Databases, Cloud/DevOps)',
        ],
      },
    ],
  },
  {
    slug: 'fresher-resume-format-india-global',
    title: 'Fresher Resume Format: How Students Stand Out Without Years of Experience',
    metaTitle: 'Fresher Resume Format for Students & Graduates | PR Builder',
    metaDescription:
      'How college students and recent graduates can structure a one-page fresher resume around academic projects, internships, hackathons, and certifications.',
    excerpt:
      'No full-time experience yet? Learn how to structure your fresher resume so projects, internships, and skills take center stage.',
    category: 'ATS Resumes',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '4 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['Resume Builder for Freshers', 'Resume Builder for Students', 'Free ATS Resume Builder'],
    ctaLabel: 'Start Your Fresher Resume',
    ctaRoute: 'for-students',
    sections: [
      {
        heading: 'Prioritizing Projects, Internships & Education',
        paragraphs: [
          'When you are a student or recent graduate, placing Education and 2–4 well-documented Technical Projects near the top gives recruiters immediate signal on what you can build.',
          'Keep your fresher resume to one crisp A4 page, include links to deployed demos, and pair it with a QR code pointing to your live portfolio.',
        ],
      },
    ],
  },
  {
    slug: 'developer-portfolio-guide',
    title: 'What Makes a Great Developer Portfolio Website in 2026',
    metaTitle: 'Developer Portfolio Guide: Projects, Structure & Hosting | PR Builder',
    metaDescription:
      'Design a developer portfolio that converts recruiter visits into interviews. Learn what sections, project write-ups, and hosting options matter most.',
    excerpt:
      'A practical blueprint for building a fast, focused developer portfolio that showcases real engineering work.',
    category: 'Developer Portfolios',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '5 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['Developer Portfolio Builder', 'Software Developer Portfolio', 'Interactive Developer Portfolio'],
    ctaLabel: 'Open Portfolio Studio',
    ctaRoute: 'developer-portfolio',
    sections: [
      {
        heading: 'Show the Problem, Architecture & Live Result',
        paragraphs: [
          'Instead of displaying 12 small tutorial clones, feature 3–5 substantial projects. For each project, explain the problem it solves, the architecture or tech stack chosen, and link directly to the live demo and source code.',
        ],
        bullets: [
          'Fast-loading, mobile-responsive layout with clear typography',
          'Direct contact links (Email, GitHub, LinkedIn) visible without hunting',
          'Consistent branding between your resume PDF and portfolio website',
        ],
      },
    ],
  },
  {
    slug: 'building-student-career-identity',
    title: 'Why Every Student Needs Both an ATS Resume and a Live Portfolio',
    metaTitle: 'Student Career Identity: Resume + Portfolio | PR Builder',
    metaDescription:
      'Discover how combining an ATS-compliant resume with a live developer portfolio and QR code gives students an edge in campus placements and internships.',
    excerpt:
      'A PDF gets you past automated screening; a live portfolio proves your engineering craft to hiring managers.',
    category: 'Developer Portfolios',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '4 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['Portfolio Builder for Students', 'Personal Website for Students', 'Resume Builder for Students'],
    ctaLabel: 'Explore Student Features',
    ctaRoute: 'for-students',
    sections: [
      {
        heading: 'Bridging Automated Screening and Human Review',
        paragraphs: [
          'Your resume satisfies ATS filters and quick 15-second recruiter scans. Your live portfolio lets technical interviewers explore screenshots, project write-ups, and live demos in one click—or via a scannable QR code on your printed campus resume.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-use-ai-to-improve-resume-honestly',
    title: 'How to Use AI to Improve Your Resume Without Fabricating Experience',
    metaTitle: 'How to Use AI to Improve Your Resume Honestly | PR Builder',
    metaDescription:
      'Use AI resume tools responsibly to tighten grammar, clarify technical impact, and tailor summaries while keeping 100% of your facts authentic.',
    excerpt:
      'Get the clarity benefits of an AI resume writer while keeping every metric, degree, and project detail completely truthful.',
    category: 'AI Career',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '4 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['AI Resume Builder', 'AI Resume Writer', 'Resume Improvement Tool'],
    ctaLabel: 'Try PR Builder AI Assistant',
    ctaRoute: 'ai-resume-builder',
    sections: [
      {
        heading: 'Use AI as an Editor, Not an Inventor',
        paragraphs: [
          'The best way to use an AI career assistant is to feed it your real notes—what you built, which tools you used, and what problem you solved—and ask it to tighten phrasing, fix grammar, and align vocabulary with a job description.',
          'Never keep AI-generated percentages or employers that do not reflect your actual work. PR Builder’s Gemini assistant is specifically instructed not to fabricate metrics.',
        ],
      },
    ],
  },
  {
    slug: 'star-method-resume-bullet-examples',
    title: 'STAR Method Resume Bullet Examples for Software & Tech Roles',
    metaTitle: 'STAR Method Resume Bullet Examples | PR Builder',
    metaDescription:
      'See practical STAR method resume bullet examples for backend, frontend, full-stack, and student projects—and generate your own with PR Builder.',
    excerpt:
      'Turn passive task descriptions into crisp Situation-Task-Action-Result bullets that highlight technical ownership.',
    category: 'AI Career',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '5 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['STAR Method Resume Bullet Generator', 'AI Resume Summary Generator', 'Software Engineer Resume'],
    ctaLabel: 'Generate STAR Bullets with AI',
    ctaRoute: 'ai-resume-builder',
    sections: [
      {
        heading: 'Before & After Engineering Bullet Transformations',
        paragraphs: [
          'Weak bullet: "Worked on authentication and database for a student web app."',
          'Stronger STAR bullet: "Implemented Firebase Authentication and Firestore security rules for a student portfolio platform, isolating user drafts and published routes across multi-tenant collections."',
        ],
        bullets: [
          'Start with a strong past-tense verb: Engineered, Architected, Automated, Built, Optimized',
          'Include the concrete technology or architectural choice',
          'Close with the practical outcome or reliability improvement',
        ],
      },
    ],
  },
  {
    slug: 'custom-domain-portfolio-hosting-guide',
    title: 'How to Connect a Custom Domain to Your Developer Portfolio',
    metaTitle: 'Custom Domain Portfolio Hosting Guide (A, CNAME, TXT) | PR Builder',
    metaDescription:
      'Learn how apex A records, CNAME records, and TXT ownership challenges work when connecting a personal domain to your developer portfolio.',
    excerpt:
      'A clear walkthrough of DNS records for connecting yourname.dev or portfolio.yourname.com to PR Builder.',
    category: 'Custom Domains',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTime: '4 min read',
    author: 'PR Builder Editorial Team — Shaivika Groups',
    keywords: ['Personal Domain for Developers', 'Developer Portfolio Custom Domain', 'Custom Domain Portfolio Hosting'],
    ctaLabel: 'Connect a Custom Domain',
    ctaRoute: 'custom-domain',
    sections: [
      {
        heading: 'Understanding Apex vs. Subdomain DNS Records',
        paragraphs: [
          'For an apex domain like yourname.dev, you configure an A record pointing to the platform edge IP and a TXT verification challenge. For a subdomain like portfolio.yourname.com, you point a CNAME record to prbuilder.xyz along with the TXT verification record.',
          'PR Builder includes live DNS-over-HTTPS diagnostics so you can confirm propagation before finalizing your domain connection.',
        ],
      },
    ],
  },
]

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug)
}
