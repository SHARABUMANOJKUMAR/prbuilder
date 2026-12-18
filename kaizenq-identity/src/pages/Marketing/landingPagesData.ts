import type { BreadcrumbItem } from '../../lib/seo.ts'

export type MarketingRouteKey =
  | 'ats-resume-builder'
  | 'ai-resume-builder'
  | 'developer-portfolio'
  | 'custom-domain'
  | 'for-students'
  | 'for-developers'
  | 'pricing'
  | 'about'
  | 'contact'
  | 'india'
  | 'global'

export interface LandingSection {
  heading: string
  subheading?: string
  paragraphs: string[]
  bullets?: string[]
}

export interface LandingFaq {
  question: string
  answer: string
}

export interface LandingPageConfig {
  key: MarketingRouteKey
  path: string
  badge: string
  title: string
  metaTitle: string
  metaDescription: string
  keywords: string[]
  heroSummary: string
  primaryCtaLabel: string
  primaryCtaRoute: string
  secondaryCtaLabel: string
  secondaryCtaRoute: string
  breadcrumbs: BreadcrumbItem[]
  sections: LandingSection[]
  faqs: LandingFaq[]
  relatedLinks: Array<{ label: string; description: string; path: string }>
}

export const MARKETING_PAGES: Record<MarketingRouteKey, LandingPageConfig> = {
  'ats-resume-builder': {
    key: 'ats-resume-builder',
    path: '/ats-resume-builder',
    badge: 'ATS Resume Studio',
    title: 'Free ATS Resume Builder for Engineers, Students & Freshers',
    metaTitle: 'Free ATS Resume Builder & Friendly Resume Maker | PR Builder',
    metaDescription:
      'Create an ATS-friendly software engineer or fresher resume in minutes with PR Builder by Shaivika Groups. Export clean A4 PDFs with zero watermarks.',
    keywords: [
      'Free ATS Resume Builder',
      'ATS Friendly Resume Maker',
      'Software Engineer Resume',
      'Professional Resume PDF',
      'Resume Builder for Freshers',
    ],
    heroSummary:
      'Build a recruiter-ready, ATS-compliant resume with clean single-column and structured two-column layouts, real-time completeness scoring, and instant A4 PDF exports named after you.',
    primaryCtaLabel: 'Open ATS Resume Builder',
    primaryCtaRoute: 'resume',
    secondaryCtaLabel: 'Explore AI Resume Tools',
    secondaryCtaRoute: 'ai-resume-builder',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'ATS Resume Builder', path: '/ats-resume-builder' },
    ],
    sections: [
      {
        heading: 'Built for Applicant Tracking Systems & Hiring Managers',
        subheading: 'Clean semantic structure that parses accurately across modern ATS software.',
        paragraphs: [
          'Many resume makers rely on multi-column graphics, text boxes, or decorative icons that break Applicant Tracking System (ATS) parsers. PR Builder generates crisp, machine-readable typography and standard section hierarchies so your skills, projects, and experience are indexed accurately.',
          'Choose between free ATS-ready templates like Classic ATS and Minimal, or unlock specialized layouts such as Modern Professional and Technical—always with zero watermarks on your exported A4 PDF.',
        ],
        bullets: [
          '10-step Guided Mode for first-time builders and Free Section Mode for fast edits',
          'Privacy-aware schema that avoids collecting sensitive government IDs or full street addresses',
          'Personalized PDF file naming (e.g., FullName_Resume.pdf) and JSON draft backup',
          'Real-time section completeness checks before you apply',
        ],
      },
      {
        heading: 'Tailored for Freshers, Students & Software Engineers',
        paragraphs: [
          'Whether you are applying for your first internship in India or a software engineering role in the USA, UK, Canada, Ireland, Australia, or Germany, PR Builder organizes Education, Projects, Experience, Technical Skills, and Certifications into a scannable one-page or multi-page format.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is the ATS Resume Builder free to use?',
        answer:
          'Yes. Classic ATS and Minimal templates are free to edit and export as A4 PDFs with no watermarks. Optional Pro templates are available via a one-time upgrade.',
      },
      {
        question: 'Can I save and edit my resume later?',
        answer:
          'Yes. Sign in with Google or email to sync your resume drafts to Cloud Firestore, or export/import a local JSON draft anytime.',
      },
    ],
    relatedLinks: [
      { label: 'AI Resume Builder', description: 'Improve bullets with Gemini STAR suggestions', path: '/ai-resume-builder' },
      { label: 'For Students', description: 'Fresher resume formats and campus portfolio tips', path: '/for-students' },
      { label: 'Developer Portfolio Builder', description: 'Turn your resume into a live web portfolio', path: '/developer-portfolio' },
    ],
  },

  'ai-resume-builder': {
    key: 'ai-resume-builder',
    path: '/ai-resume-builder',
    badge: 'AI Career Assistant',
    title: 'AI Resume Builder & STAR Bullet Point Generator',
    metaTitle: 'AI Resume Builder & STAR Method Bullet Generator | PR Builder',
    metaDescription:
      'Use PR Builder AI Career Assistant powered by Google Gemini to write ATS summaries, enhance STAR method resume bullets, and tailor drafts to job descriptions.',
    keywords: [
      'AI Resume Builder',
      'AI Resume Writer',
      'AI Resume Summary Generator',
      'STAR Method Resume Bullet Generator',
      'Resume Improvement Tool',
    ],
    heroSummary:
      'Transform rough project notes and internship bullets into clear, action-oriented STAR statements and tailored professional summaries—powered by Google Gemini without fabricating credentials.',
    primaryCtaLabel: 'Try AI Resume Assistant',
    primaryCtaRoute: 'resume',
    secondaryCtaLabel: 'Compare ATS Templates',
    secondaryCtaRoute: 'ats-resume-builder',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'AI Resume Builder', path: '/ai-resume-builder' },
    ],
    sections: [
      {
        heading: 'Truth-First AI Writing for Engineering & Career Resumes',
        subheading: 'Structured improvements without hallucinated metrics or fake titles.',
        paragraphs: [
          'Generic AI writers often invent fake percentages, employers, or buzzwords that fail technical interviews. PR Builder’s Gemini-powered assistant is prompted to preserve your real experience while sharpening action verbs, technical context, and clarity.',
        ],
        bullets: [
          'AI Resume Summary Generator aligned with your target engineering role',
          'STAR Method Resume Bullet Generator for internships and work history',
          'Project description polisher highlighting architecture and tech stack',
          'Grammar, phrasing, and job-description tailoring tools',
        ],
      },
      {
        heading: 'From Draft to Published Portfolio in One Workflow',
        paragraphs: [
          'Once your resume bullets are polished, import your resume directly into the PR Builder Portfolio Studio so your personal website stays aligned with your latest PDF.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does the AI invent fake numbers or experience?',
        answer:
          'No. PR Builder enforces truth-telling prompts so the assistant only refines the context and metrics you provide.',
      },
      {
        question: 'Can I tailor my resume to a specific job description?',
        answer:
          'Yes. Paste the target job description into the AI Career Assistant to align your summary and bullet phrasing naturally.',
      },
    ],
    relatedLinks: [
      { label: 'ATS Resume Builder', description: 'Export clean, machine-readable A4 PDFs', path: '/ats-resume-builder' },
      { label: 'STAR Method Examples', description: 'Read our guide on writing strong engineering bullets', path: '/blog/star-method-resume-bullet-examples' },
      { label: 'Pricing', description: 'See free features and one-time Pro upgrades', path: '/pricing' },
    ],
  },

  'developer-portfolio': {
    key: 'developer-portfolio',
    path: '/developer-portfolio',
    badge: 'Interactive Portfolio Studio',
    title: 'Developer Portfolio Builder with Live Hosting & Code Export',
    metaTitle: 'Developer Portfolio Builder & Free Website Maker | PR Builder',
    metaDescription:
      'Build an interactive software developer portfolio with 5 themes, resume import, scannable QR codes, free hosting, and standalone ZIP export.',
    keywords: [
      'Developer Portfolio Builder',
      'Free Portfolio Website Builder',
      'Software Developer Portfolio',
      'Interactive Developer Portfolio',
      'Portfolio Builder for Students',
    ],
    heroSummary:
      'Turn your GitHub projects, experience, and skills into a fast, responsive developer portfolio. Preview changes live, publish to a shareable URL, or download the standalone website ZIP.',
    primaryCtaLabel: 'Launch Portfolio Studio',
    primaryCtaRoute: 'portfolio',
    secondaryCtaLabel: 'Connect a Custom Domain',
    secondaryCtaRoute: 'custom-domain',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Developer Portfolio', path: '/developer-portfolio' },
    ],
    sections: [
      {
        heading: 'Three-Pane Live Portfolio Editor & Curated Themes',
        paragraphs: [
          'Edit your profile, projects, experience, and social links on the left while watching your live portfolio update on the right. Switch between free themes (Developer Terminal, Minimal High-Contrast, Midnight Dark) or upgrade to Pro themes (Creative Studio Pro, Executive Horizon Pro).',
        ],
        bullets: [
          'One-click Resume-to-Portfolio import to avoid retyping',
          'Publish live at www.prbuilder.xyz/p/yourname and yourname.prbuilder.xyz',
          'Download a zero-dependency standalone website ZIP for GitHub Pages or Netlify',
          'Generate a high-contrast QR code to embed on your resume PDF',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I host my portfolio outside PR Builder?',
        answer:
          'Yes. Every portfolio can be exported as a standalone HTML/CSS/JS ZIP archive ready for GitHub Pages, Netlify, or Vercel.',
      },
      {
        question: 'Can I keep my portfolio private while editing?',
        answer:
          'Yes. Draft portfolios stay private in your account until you explicitly click Publish.',
      },
    ],
    relatedLinks: [
      { label: 'Custom Domain Hosting', description: 'Map yourname.dev or portfolio.com with SSL', path: '/custom-domain' },
      { label: 'For Developers', description: 'Built for GitHub showcases and technical hiring', path: '/for-developers' },
      { label: 'Portfolio Guide', description: 'What recruiters look for in developer portfolios', path: '/blog/developer-portfolio-guide' },
    ],
  },

  'custom-domain': {
    key: 'custom-domain',
    path: '/custom-domain',
    badge: 'Custom Domain & Hosting',
    title: 'Personal Custom Domain Hosting for Developer Portfolios',
    metaTitle: 'Personal Domain for Developers & Custom Portfolio Hosting | PR Builder',
    metaDescription:
      'Connect your personal domain (yourname.dev or .xyz) to your PR Builder portfolio with automated A, CNAME, and TXT DNS verification and SSL.',
    keywords: [
      'Personal Domain for Developers',
      'Developer Portfolio Custom Domain',
      'Personal Website for Students',
      'Custom Domain Portfolio Hosting',
    ],
    heroSummary:
      'Stand out on job applications with your own domain name. PR Builder provides step-by-step A, CNAME, and cryptographic TXT DNS verification so your portfolio goes live securely.',
    primaryCtaLabel: 'Connect Your Domain',
    primaryCtaRoute: 'publish',
    secondaryCtaLabel: 'View Pricing',
    secondaryCtaRoute: 'pricing',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Custom Domain', path: '/custom-domain' },
    ],
    sections: [
      {
        heading: 'Simple DNS Setup for Apex & Subdomains',
        paragraphs: [
          'Start free on username.prbuilder.xyz or www.prbuilder.xyz/p/username. Whenever you are ready to map a personal domain like alexander.dev or portfolio.yourname.com, activate the Custom Domain Pass and follow the live DNS instructions.',
        ],
        bullets: [
          'Supports both apex domains (example.com) and subdomains (portfolio.example.com)',
          'Live DNS-over-HTTPS diagnostics before server verification',
          'Cryptographic TXT challenge verification to prevent domain hijacking',
          'Includes Fusion 2K26 Winner & Runner .xyz domain sponsorship workflow',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do I need to buy a domain separately?',
        answer:
          'You can use a free prbuilder.xyz subdomain immediately, or connect any domain you own from Namecheap, Cloudflare, GoDaddy, or Porkbun.',
      },
    ],
    relatedLinks: [
      { label: 'Developer Portfolio', description: 'Design your portfolio before connecting a domain', path: '/developer-portfolio' },
      { label: 'Custom Domain Guide', description: 'Step-by-step DNS setup for developer portfolios', path: '/blog/custom-domain-portfolio-hosting-guide' },
    ],
  },

  'for-students': {
    key: 'for-students',
    path: '/for-students',
    badge: 'For Students & Freshers',
    title: 'Resume & Portfolio Builder for Students and Freshers',
    metaTitle: 'Resume & Portfolio Builder for Students & Freshers | PR Builder',
    metaDescription:
      'Create a fresher resume and student portfolio website with PR Builder by Shaivika Groups. Highlight academic projects, internships, hackathons, and certifications.',
    keywords: [
      'Resume Builder for Students',
      'Resume Builder for Freshers',
      'Portfolio Builder for Students',
      'Personal Website for Students',
    ],
    heroSummary:
      'Built for college students, hackathon participants, and recent graduates who need a clean fresher resume and a live project showcase—without paying monthly SaaS fees.',
    primaryCtaLabel: 'Start Building Free',
    primaryCtaRoute: 'resume',
    secondaryCtaLabel: 'Read Fresher Resume Guide',
    secondaryCtaRoute: 'blog/fresher-resume-format-india-global',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'For Students', path: '/for-students' },
    ],
    sections: [
      {
        heading: 'Turn Coursework, Hackathons & Internships into Proof of Work',
        paragraphs: [
          'As a student or fresher, your projects, open-source contributions, and hackathon builds carry the most weight. PR Builder gives you dedicated sections for Academic Education, Technical Projects, Certifications, and Custom Sections—paired with a live portfolio URL and QR code for campus placement drives.',
        ],
        bullets: [
          'Guided 10-step resume workflow so nothing important is missed',
          'Free subdomain hosting and downloadable A4 PDFs with zero watermarks',
          'Privacy-first design avoiding Aadhaar, PAN, SSN, or street address fields',
        ],
      },
    ],
    faqs: [
      {
        question: 'What sections should a fresher include on a resume?',
        answer:
          'Focus on Contact Info, a concise Summary, Education (with graduation year), 2–4 strong Technical Projects with live/repo links, Skills, and Internships or Certifications.',
      },
    ],
    relatedLinks: [
      { label: 'Fresher Resume Format Guide', description: 'Best practices for India & global applications', path: '/blog/fresher-resume-format-india-global' },
      { label: 'Student Career Identity', description: 'Why a portfolio + resume beats a PDF alone', path: '/blog/building-student-career-identity' },
    ],
  },

  'for-developers': {
    key: 'for-developers',
    path: '/for-developers',
    badge: 'For Software Engineers',
    title: 'Career Identity Platform for Software Developers',
    metaTitle: 'Software Developer Resume & Interactive Portfolio Builder | PR Builder',
    metaDescription:
      'Showcase system architecture, GitHub repositories, tech stacks, and ATS-ready engineering resumes in one unified developer platform by Shaivika Groups.',
    keywords: [
      'Software Engineer Resume',
      'Software Developer Portfolio',
      'Interactive Developer Portfolio',
      'Personal Domain for Developers',
    ],
    heroSummary:
      'Keep your engineering resume, live project showcase, and personal domain synchronized. Built for full-stack, backend, frontend, AI/ML, and cloud engineers.',
    primaryCtaLabel: 'Open Developer Studio',
    primaryCtaRoute: 'portfolio',
    secondaryCtaLabel: 'Explore Technical Resume',
    secondaryCtaRoute: 'ats-resume-builder',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'For Developers', path: '/for-developers' },
    ],
    sections: [
      {
        heading: 'Built Around Engineering Workflows',
        paragraphs: [
          'Recruiters and engineering managers scan for architecture clarity, measurable impact, and live code. PR Builder combines a monospace-friendly Technical resume template with a Developer Terminal portfolio theme and standalone ZIP export.',
        ],
        bullets: [
          'Inline tech stack chips, repository links, and live demo embeds',
          'Gemini AI bullet enhancer framed around Action + Technical Context + Result',
          'Custom domain routing with DNS verification and QR resume badges',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I export my portfolio code if I want to self-host?',
        answer:
          'Yes. Use the standalone ZIP export in Portfolio Studio to download static HTML/CSS/JS assets for self-hosting.',
      },
    ],
    relatedLinks: [
      { label: 'Software Engineer Resume Checklist', description: 'What passes technical screens', path: '/blog/software-engineer-resume-checklist' },
      { label: 'Developer Portfolio', description: 'Preview themes and live editor', path: '/developer-portfolio' },
    ],
  },

  pricing: {
    key: 'pricing',
    path: '/pricing',
    badge: 'Transparent Pricing',
    title: 'Simple One-Time Pricing — Zero Recurring Subscriptions',
    metaTitle: 'PR Builder Pricing — Free Core Builder & One-Time Upgrades',
    metaDescription:
      'Start free on PR Builder by Shaivika Groups. Optional one-time upgrades for Pro Resume Templates (₹199), Pro Portfolio Themes (₹299), Custom Domain Pass (₹499), or All-Access (₹999).',
    keywords: [
      'Free ATS Resume Builder',
      'Free Portfolio Website Builder',
      'PR Builder Pricing',
    ],
    heroSummary:
      'Build ATS resumes, publish your portfolio on prbuilder.xyz/p/yourname, and export A4 PDFs or standalone ZIPs for free. Unlock optional Pro designs and custom domains with one-time passes via Cashfree.',
    primaryCtaLabel: 'Start Free Now',
    primaryCtaRoute: 'resume',
    secondaryCtaLabel: 'Explore Developer Portfolio',
    secondaryCtaRoute: 'developer-portfolio',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Pricing', path: '/pricing' },
    ],
    sections: [
      {
        heading: 'Transparent Catalog (No Hidden Monthly Fees)',
        paragraphs: [
          'PR Builder is designed so every student and developer can build and export a complete resume and portfolio for ₹0. Optional one-time passes unlock Pro templates, Pro themes, and custom domain mapping.',
        ],
        bullets: [
          'Free Core Plan (₹0): Classic ATS & Minimal resume templates, A4 PDF export, 3 free portfolio themes, /p/slug hosting, standalone ZIP export',
          'Resume Pro Template (₹199 one-time): Unlocks Modern Professional & Technical ATS templates',
          'Portfolio Pro Theme (₹299 one-time): Unlocks Creative Studio Pro & Executive Horizon Pro themes',
          'Custom Domain Pass (₹499 one-time): Connect your personal apex domain or subdomain with DNS verification',
          'Pro All-Access Pass (₹999 one-time): Unlocks all Pro templates, Pro themes, and Custom Domain Pass together',
        ],
      },
    ],
    faqs: [
      {
        question: 'Are there any monthly or annual subscription renewals?',
        answer:
          'No. PR Builder uses one-time passes processed securely through Cashfree Payments (UPI, Cards, NetBanking, Wallets).',
      },
    ],
    relatedLinks: [
      { label: 'ATS Resume Builder', description: 'Try free ATS templates right away', path: '/ats-resume-builder' },
      { label: 'Custom Domain Hosting', description: 'Learn how Custom Domain Pass works', path: '/custom-domain' },
    ],
  },

  about: {
    key: 'about',
    path: '/about',
    badge: 'About Shaivika Groups',
    title: 'PR Builder — A Career Identity & Portfolio Platform by Shaivika Groups',
    metaTitle: 'About PR Builder & Shaivika Groups | Career Identity Platform',
    metaDescription:
      'Learn about PR Builder, a career identity and portfolio platform built by Shaivika Groups to help students and developers launch ATS resumes and personal websites.',
    keywords: ['PR Builder', 'Shaivika Groups', 'Shaivikait Technologies', 'Career Identity Platform'],
    heroSummary:
      'PR Builder is a flagship product of Shaivika Groups (Shaivikait Technologies), created to give students, freshers, and engineers full ownership of their resumes, portfolios, and personal domains.',
    primaryCtaLabel: 'Open PR Builder Studio',
    primaryCtaRoute: 'portfolio',
    secondaryCtaLabel: 'Contact Our Team',
    secondaryCtaRoute: 'contact',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
    sections: [
      {
        heading: 'Our Mission',
        paragraphs: [
          'Most resume and portfolio builders lock basic exports behind expensive monthly subscriptions and proprietary formats. Shaivika Groups built PR Builder to make professional career identity accessible globally—across India, the USA, UK, Canada, Ireland, Australia, Germany, and beyond.',
          'By combining Firebase Authentication, Cloud Firestore, Google Gemini AI writing assistance, and standalone static exports, PR Builder gives every builder speed in the browser and ownership of their work.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Who builds and maintains PR Builder?',
        answer:
          'PR Builder is developed and operated by Shaivika Groups (Shaivikait Technologies — www.shaivikaittechnologies.in).',
      },
    ],
    relatedLinks: [
      { label: 'Contact Us', description: 'Reach support or partnership teams', path: '/contact' },
      { label: 'Blog & Guides', description: 'Read career, ATS, and portfolio guides', path: '/blog' },
    ],
  },

  contact: {
    key: 'contact',
    path: '/contact',
    badge: 'Support & Partnerships',
    title: 'Contact PR Builder & Shaivika Groups',
    metaTitle: 'Contact PR Builder Support & Shaivika Groups',
    metaDescription:
      'Contact PR Builder by Shaivika Groups for account support, custom domain verification help, billing questions, or campus hackathon partnerships.',
    keywords: ['PR Builder Contact', 'PR Builder Support', 'Shaivika Groups Contact'],
    heroSummary:
      'Need help with your resume export, custom domain DNS verification, Cashfree billing, or campus sponsorship? Reach our team directly.',
    primaryCtaLabel: 'Open Workspace',
    primaryCtaRoute: 'dashboard',
    secondaryCtaLabel: 'About Shaivika Groups',
    secondaryCtaRoute: 'about',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
    sections: [
      {
        heading: 'Direct Support Channels',
        paragraphs: [
          'Platform Support & Account Deletion Requests: support@prbuilder.xyz',
          'Developer & OAuth / Verification Contact: prbuilder8979@gmail.com',
          'Parent Organization: Shaivika Groups (Shaivikait Technologies) — https://www.shaivikaittechnologies.in',
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I request account or data deletion?',
        answer:
          'Email support@prbuilder.xyz from your registered email address and our team will remove your Firestore profile, resume, and portfolio records.',
      },
    ],
    relatedLinks: [
      { label: 'Privacy Policy', description: 'How we protect and handle your data', path: '/privacy' },
      { label: 'Terms of Service', description: 'Platform terms and entitlements', path: '/terms' },
    ],
  },

  india: {
    key: 'india',
    path: '/india',
    badge: 'India Campus & Tech Hub',
    title: 'Free ATS Resume Builder & Student Portfolio Platform for India',
    metaTitle: 'ATS Resume Builder India & Fresher Portfolio Maker | PR Builder',
    metaDescription:
      'Built for Indian students, BTech/MCA freshers, and software engineers. Create campus placement ATS resumes, host portfolios, and unlock optional upgrades via UPI/Cashfree.',
    keywords: [
      'ATS resume builder India',
      'fresher resume maker India',
      'BTech CSE resume format',
      'campus placement resume builder',
      'developer portfolio builder India',
      'resume maker with UPI payment',
      'portfolio builder for Indian students',
      'off campus placement resume India',
    ],
    heroSummary:
      'Designed for engineering colleges, campus placements, off-campus drives, and hackathons across Bengaluru, Hyderabad, Pune, Chennai, Delhi NCR, and all of India—with zero watermarks and instant UPI/Cashfree upgrades.',
    primaryCtaLabel: 'Build Your India Placement Resume',
    primaryCtaRoute: 'resume',
    secondaryCtaLabel: 'Explore Student Features',
    secondaryCtaRoute: 'for-students',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'India', path: '/india' },
    ],
    sections: [
      {
        heading: 'Tailored for Indian Campus Placements & Off-Campus Hiring',
        subheading: 'From BTech & MCA freshers to full-stack engineers at Indian startups and MNCs.',
        paragraphs: [
          'Indian placement cells and tech recruiters rely heavily on clean one-page A4 resumes that highlight CGPA, internships, hackathon builds, and GitHub repositories. PR Builder structures these sections cleanly without decorative clutter that breaks ATS parsers.',
          'Unlike foreign resume tools that charge $15–$30/month, PR Builder keeps core ATS resume PDFs and /p/username portfolio hosting 100% free, with optional one-time UPI/Cashfree passes starting at ₹199.',
        ],
        bullets: [
          'Free Classic ATS & Minimal templates tailored for Indian campus & MNC drives',
          'Instant A4 PDF export with zero watermarks and personalized file naming',
          'Scannable QR code on your resume linking directly to your live developer portfolio',
          'UPI, QR, RuPay, NetBanking, and Card support via Cashfree Payments',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does PR Builder work for Indian campus placements and off-campus jobs?',
        answer:
          'Yes. Our Classic ATS and Technical templates follow the single-column A4 format preferred by Indian placement cells, product startups, and global IT companies.',
      },
      {
        question: 'Can I pay in INR via UPI without a recurring subscription?',
        answer:
          'Yes. Core features are free, and optional Pro passes are one-time INR payments via Cashfree UPI, QR, Cards, and NetBanking.',
      },
    ],
    relatedLinks: [
      { label: 'For Students', description: 'Fresher resume & hackathon showcase guide', path: '/for-students' },
      { label: 'Fresher Resume Format', description: 'Step-by-step guide for Indian freshers', path: '/blog/fresher-resume-format-india-global' },
      { label: 'Pricing (INR)', description: 'See free tier and ₹199–₹999 one-time passes', path: '/pricing' },
    ],
  },

  global: {
    key: 'global',
    path: '/global',
    badge: 'Global Tech Careers',
    title: 'Global ATS Resume & Developer Portfolio Builder (USA, UK, Canada, EU & AU)',
    metaTitle: 'Global ATS Resume & CV Builder (USA, UK, Canada, EU, AU) | PR Builder',
    metaDescription:
      'Build an international ATS-compliant resume or CV and personal developer website for tech roles in the USA, UK, Canada, Ireland, Australia, and Germany.',
    keywords: [
      'ATS compliant resume builder USA',
      'software engineer CV builder UK',
      'graduate resume maker Canada',
      'tech portfolio builder Australia',
      'English CV builder Germany',
      'developer portfolio builder Ireland',
      'international developer portfolio',
      'free ATS resume maker no watermark',
    ],
    heroSummary:
      'Craft clean, privacy-first ATS resumes and personal developer portfolios ready for international engineering hiring across the United States, United Kingdom, Canada, Ireland, Australia, and Germany.',
    primaryCtaLabel: 'Create Global ATS Resume',
    primaryCtaRoute: 'ats-resume-builder',
    secondaryCtaLabel: 'Connect Custom Domain',
    secondaryCtaRoute: 'custom-domain',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Global', path: '/global' },
    ],
    sections: [
      {
        heading: 'Built for International ATS & Privacy Standards',
        subheading: 'Clean semantic structure with zero sensitive personal IDs or street addresses.',
        paragraphs: [
          'Hiring standards across North America, Europe, and APAC emphasize concise, action-oriented impact statements, verified GitHub repositories, and strict privacy hygiene (omitting national IDs, photos on US/UK/CA resumes, and full street addresses).',
          'PR Builder pairs an ATS-compliant resume studio with a Gemini AI bullet enhancer and global Edge-hosted developer portfolios on prbuilder.xyz or your own custom domain.',
        ],
        bullets: [
          'Privacy-first schema omitting SSN, national IDs, and full street addresses',
          'STAR-method bullet enhancement powered by Google Gemini AI',
          'Standalone portfolio ZIP export for global self-hosting on GitHub Pages, Vercel, or Netlify',
          'Custom domain support (.dev, .com, .io, .xyz) with DNS verification',
        ],
      },
    ],
    faqs: [
      {
        question: 'Are PR Builder resumes compatible with US, UK, Canadian, and European ATS platforms?',
        answer:
          'Yes. Our single-column and structured two-column layouts export clean text-based PDFs designed for Greenhouse, Lever, Workday, and iCIMS.',
      },
    ],
    relatedLinks: [
      { label: 'Software Engineer Checklist', description: 'Global resume structure guide', path: '/blog/software-engineer-resume-checklist' },
      { label: 'AI Resume Builder', description: 'Tailor your resume to international job descriptions', path: '/ai-resume-builder' },
      { label: 'Custom Domain Hosting', description: 'Use yourname.dev or portfolio.com', path: '/custom-domain' },
    ],
  },
}
