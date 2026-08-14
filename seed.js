/* ==========================================================================
   LUMMORA — api/_lib/seed.js
   Default site content. Used once to auto-seed Redis on first ever request;
   after that, Redis (edited via /admin.html) is the single source of truth.
   ========================================================================== */
'use strict';

module.exports = {
  company: {
    name: 'LUMMORA Engineering Projects Private Limited',
    shortName: 'LUMMORA',
    tagline: 'Building Excellence, Engineering Success',
    metaDescription: 'Excellence in construction and mechanical engineering solutions.',
    logoMedia: null,
    faviconMedia: null,
    emails: ['lumora.aura369@gmail.com'],
    phones: ['+91 91574 73449', '+91 63889 47064'],
    whatsapp: '+91 91574 73449',
    address: '',
    mapQuery: '',
    legal: {
      gstin: '24AAGCL6397Q1ZM',
      cin: 'U70200GJ2025PTC171081',
      pan: 'AAGCL6397Q',
      tan: 'BRDL01524F',
      startupIndia: 'DIPP237601'
    },
    about: {
      foundationTitle: 'Our Foundation',
      foundationText: 'LUMMORA Engineering Projects Private Limited stands at the forefront of construction and mechanical engineering innovation. With decades of combined expertise, we deliver comprehensive solutions that transform vision into reality.',
      visionTitle: 'Our Vision',
      visionText: 'We strive to be the most trusted partner in engineering excellence, combining cutting-edge technology with proven methodologies to deliver projects that exceed expectations.',
      extra1: 'Our multidisciplinary approach integrates construction management, mechanical systems design, and project execution to provide seamless, end-to-end solutions for our clients.',
      extra2: 'Our commitment to excellence drives every project, ensuring exceptional quality and client satisfaction across diverse sectors including commercial, industrial, and infrastructure development.'
    },
    accent: '#E37D56',
    ink: '#0F2B29'
  },

  hero: {
    eyebrow: 'Construction & Mechanical Engineering',
    headline: 'Building Excellence,\nEngineering Success.',
    subheadline: 'LUMMORA delivers comprehensive construction and mechanical engineering solutions — from concept to handover — for commercial, industrial and infrastructure projects across India.',
    ctaPrimaryText: 'Book a Consultation',
    ctaPrimaryLink: '#contact',
    ctaSecondaryText: 'Explore Our Work',
    ctaSecondaryLink: '#portfolio',
    animationStyle: 'blueprint',
    bgMedia: null
  },

  stats: [
    { id: 'st_1', value: '150+', label: 'Projects Completed', sub: 'Successfully delivered across multiple sectors' },
    { id: 'st_2', value: '98%', label: 'Client Satisfaction', sub: 'Consistently exceeding expectations' },
    { id: 'st_3', value: '14+', label: 'Years Experience', sub: 'Combined team expertise' }
  ],

  services: [
    {
      id: 'sv_1', icon: 'building', title: 'Construction Services',
      summary: 'Commercial, industrial and infrastructure construction delivered end-to-end, from planning through handover.',
      features: ['Commercial building construction', 'Industrial facility development', 'Infrastructure projects', 'Renovation and refurbishment'],
      coverMedia: null, gallery: [], videos: []
    },
    {
      id: 'sv_2', icon: 'wrench', title: 'Mechanical Engineering',
      summary: 'Specialised mechanical systems work including pipeline, fabrication and industrial equipment installation.',
      features: ['Pipeline installation', 'Blasting & painting', 'Piping fabrication', 'Industrial equipment installation', 'Maintenance and servicing'],
      coverMedia: null, gallery: [], videos: []
    },
    {
      id: 'sv_3', icon: 'clipboardCheck', title: 'Project Management',
      summary: 'Full project lifecycle management — planning, budgeting, scheduling and quality control — under one accountable team.',
      features: ['Comprehensive project planning', 'Cost estimation and budgeting', 'Timeline management', 'Quality control and assurance', 'PMC & CSM'],
      coverMedia: null, gallery: [], videos: []
    }
  ],

  capabilities: [
    { id: 'cp_1', icon: 'compass', title: 'Advanced Design Capabilities', description: 'We utilise state-of-the-art CAD and BIM software to create precise, optimised designs. Our engineering team employs the latest simulation tools to ensure structural integrity and system efficiency before construction begins.' },
    { id: 'cp_2', icon: 'badge', title: 'Industry Compliance', description: 'All our projects adhere to international standards including ISO 9001:2015 for quality management, ISO 14001 for environmental management, and relevant local building codes and regulations.' },
    { id: 'cp_3', icon: 'layers', title: 'Technical Innovation', description: 'We continuously invest in emerging technologies and methodologies, incorporating sustainable practices, energy-efficient systems, and smart building solutions into our project delivery.' },
    { id: 'cp_4', icon: 'shieldCheck', title: 'Safety Excellence', description: 'Our commitment to safety is unwavering, with ISO 45001 compliant occupational health and safety management systems protecting our workforce and stakeholders throughout every project phase.' }
  ],

  team: [
    { id: 'tm_1', icon: 'users', title: 'Expert Leadership', description: 'Our team comprises chartered engineers, certified project managers, and skilled technicians, each bringing specialised expertise to deliver exceptional results.', points: ['Chartered mechanical and civil engineers', 'PMP-certified project managers', 'Licensed contractors and supervisors', 'Qualified safety officers and inspectors'] },
    { id: 'tm_2', icon: 'link2', title: 'Multidisciplinary Collaboration', description: 'Our collaborative approach brings together diverse specialisations, fostering innovation and ensuring comprehensive solutions that address all project requirements.', points: [] },
    { id: 'tm_3', icon: 'trendingUp', title: 'Continuous Professional Development', description: 'We invest significantly in ongoing training and certification programmes, ensuring our team remains at the cutting edge of industry developments and best practices.', points: [] }
  ],

  certifications: [
    { id: 'ce_1', code: 'ISO 9001:2015', title: 'Quality Management', description: 'Quality Management System certification ensuring consistent delivery of high-quality projects through robust processes and continuous improvement methodologies.', icon: 'badge' },
    { id: 'ce_2', code: 'ISO 14001:2015', title: 'Environmental Management', description: 'Environmental Management System demonstrating our commitment to minimising environmental impact and promoting sustainable construction practices.', icon: 'leaf' },
    { id: 'ce_3', code: 'ISO 45001:2018', title: 'Health & Safety', description: 'Occupational Health & Safety Management certification protecting our workforce through comprehensive risk assessment and mitigation protocols.', icon: 'hardHat' }
  ],
  safetyQuote: 'Safety is our top priority. Every team member returns home safely, every single day.',

  testimonials: [
    { id: 'ts_1', quote: 'LUMMORA delivered our 50,000 sq ft manufacturing facility three weeks ahead of schedule. Their mechanical systems expertise and attention to detail were exceptional. The project was completed within budget whilst exceeding our quality expectations.', name: 'Manufacturing Sector Leader', role: 'Client' },
    { id: 'ts_2', quote: "Working with LUMMORA on our flagship office development was seamless. Their project management capabilities and technical knowledge ensured smooth execution. We've since partnered on five additional projects.", name: 'Commercial Property Developer', role: 'Client' }
  ],

  caseStudies: [
    {
      id: 'cs_1', title: 'Industrial Complex Development', media: null,
      challenge: 'Design and construct a 75,000 sq ft industrial facility with complex mechanical systems within an aggressive 14-month timeline.',
      solution: 'Our integrated approach combined advanced project planning, prefabrication techniques, and parallel construction methodologies to optimise the schedule.',
      result: 'Project delivered two weeks early, 8% under budget, with zero safety incidents and full compliance with all regulatory requirements.'
    }
  ],

  whyChooseUs: [
    { id: 'wc_1', icon: 'target', title: 'Proven Track Record', description: 'With over 150 successfully completed projects and a 98% client satisfaction rate, our results speak for themselves.' },
    { id: 'wc_2', icon: 'link2', title: 'Integrated Solutions', description: 'Our multidisciplinary expertise means you work with a single, accountable partner for all construction and mechanical engineering needs.' },
    { id: 'wc_3', icon: 'badge', title: 'Quality Commitment', description: 'ISO-certified processes and rigorous quality control ensure every project meets the highest standards of excellence and durability.' },
    { id: 'wc_4', icon: 'shieldCheck', title: 'Safety First', description: 'Our exemplary safety record and comprehensive protocols protect your investment and our people throughout every project phase.' },
    { id: 'wc_5', icon: 'trendingUp', title: 'Competitive Value', description: 'We deliver exceptional value through efficient project execution, innovative solutions, and transparent pricing without compromising quality.' },
    { id: 'wc_6', icon: 'clock', title: 'Timely Delivery', description: 'Our proven project management methodologies and resource planning ensure on-time completion, protecting your schedule and budget.' }
  ],

  process: [
    { id: 'pr_1', title: 'Initial Consultation', description: 'Schedule a complimentary consultation to discuss your project requirements and objectives.' },
    { id: 'pr_2', title: 'Proposal Development', description: 'Receive a comprehensive proposal outlining scope, timeline, and investment.' },
    { id: 'pr_3', title: 'Project Execution', description: 'Experience seamless delivery with regular updates and transparent communication.' },
    { id: 'pr_4', title: 'Successful Handover', description: 'Receive your completed project with full documentation and ongoing support.' }
  ],

  gallery: [
    { id: 'ga_1', title: 'Commercial Complexes', category: 'Commercial', type: 'note', media: null, url: '', note: 'State-of-the-art office buildings and retail centres featuring advanced mechanical systems and sustainable design principles.' },
    { id: 'ga_2', title: 'Industrial Facilities', category: 'Industrial', type: 'note', media: null, url: '', note: 'Large-scale manufacturing plants and warehouses with specialised mechanical installations and process systems.' },
    { id: 'ga_3', title: 'Infrastructure Projects', category: 'Infrastructure', type: 'note', media: null, url: '', note: 'Critical infrastructure developments including transportation facilities, utilities, and public works projects.' }
  ],

  socials: [],

  footer: {
    note: 'Building Excellence, Engineering Success.'
  }
};
