export const profile = {
  name: 'Zidan',
  role: 'IT Graduate · Full-Stack Developer',
  id: 'IT-2025-0417',
  location: 'Jakarta, ID',
  photo: '/profile.svg',
  tagline: 'I build fast, accessible interfaces and the systems behind them.',
  email: 'zidanrz1308@gmail.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Zyydnn' },
    { label: 'LinkedIn', href: 'https://linkedin.com/' },
    { label: 'Email', href: 'mailto:zidanrz1308@gmail.com' },
  ],
}

export const whoami = [
  'Information Technology graduate, class of 2025.',
  'Full-stack developer focused on React, TypeScript and Node.',
  'Currently exploring 3D on the web, DX tooling and cloud infrastructure.',
]

export type Skill = { name: string; level: string; color: string }

export const skills: Skill[] = [
  { name: 'React', level: 'advanced', color: '#61dafb' },
  { name: 'TypeScript', level: 'advanced', color: '#3178c6' },
  { name: 'Tailwind', level: 'advanced', color: '#38bdf8' },
  { name: 'Node.js', level: 'intermediate', color: '#5fa04e' },
  { name: 'Python', level: 'intermediate', color: '#ffd43b' },
  { name: 'PostgreSQL', level: 'intermediate', color: '#4169e1' },
  { name: 'Docker', level: 'intermediate', color: '#2496ed' },
  { name: 'Three.js', level: 'learning', color: '#a78bfa' },
  { name: 'Git', level: 'advanced', color: '#f05032' },
  { name: 'AWS', level: 'learning', color: '#ff9900' },
]

export type Project = {
  title: string
  blurb: string
  stack: string[]
  href: string
  accent: 'cyan' | 'purple'
}

export const projects: Project[] = [
  {
    title: 'Navodaya',
    blurb: 'Full-stack web platform with a React front end and a FastAPI service layer.',
    stack: ['React', 'FastAPI', 'MongoDB'],
    href: 'https://github.com/Zyydnn/Navodaya',
    accent: 'cyan',
  },
  {
    title: 'Orbit Dashboard',
    blurb: 'Realtime metrics dashboard streaming websocket events into animated charts.',
    stack: ['TypeScript', 'Node', 'WebSocket'],
    href: '#',
    accent: 'purple',
  },
  {
    title: 'Nebula UI',
    blurb: 'Headless component library with a neon design system and full a11y coverage.',
    stack: ['React', 'Tailwind', 'Radix'],
    href: '#',
    accent: 'cyan',
  },
  {
    title: 'Cargo Deploy',
    blurb: 'Zero-config CLI that containerises small services and ships them to the cloud.',
    stack: ['Python', 'Docker', 'AWS'],
    href: '#',
    accent: 'purple',
  },
]

export type TimelineEntry = {
  hash: string
  branch: string
  title: string
  org: string
  period: string
  bullets: string[]
}

export const timeline: TimelineEntry[] = [
  {
    hash: 'f3a91c7',
    branch: 'main',
    title: 'Frontend Developer',
    org: 'Freelance',
    period: '2025 — present',
    bullets: [
      'Shipped marketing sites and dashboards for small teams.',
      'Cut median page load to under 1.2s with route-level code splitting.',
    ],
  },
  {
    hash: 'b71d204',
    branch: 'feat/internship',
    title: 'Software Engineer Intern',
    org: 'Tech Startup',
    period: '2024',
    bullets: [
      'Built internal tooling in React + TypeScript used by 40+ staff.',
      'Added CI checks that dropped regression bugs by a third.',
    ],
  },
  {
    hash: '9c02ae5',
    branch: 'feat/campus',
    title: 'Lab Assistant, Web Programming',
    org: 'University',
    period: '2023 — 2024',
    bullets: ['Mentored 60 students through weekly labs.', 'Authored practical modules on REST APIs and auth.'],
  },
  {
    hash: '1ff5b8e',
    branch: 'init',
    title: 'B.Sc. Information Technology',
    org: 'University',
    period: '2021 — 2025',
    bullets: ['Focus on software engineering and distributed systems.'],
  },
]
