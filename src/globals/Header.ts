import type { GlobalConfig } from 'payload'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header & Navigation',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'universityName',
      type: 'text',
      label: 'University Name',
      defaultValue: 'University of South Florida',
      required: true,
    },
    {
      name: 'anniversaryLogoTag',
      type: 'text',
      label: 'Logo Anniversary Text (e.g., 70 Est. 1956)',
      defaultValue: '70 Est. 1956',
    },
    {
      name: 'customLogo',
      type: 'upload',
      relationTo: 'media',
      label: 'Custom Logo Image (Leave empty to use SVG branding)',
    },
    {
      name: 'quickAudienceLinks',
      type: 'array',
      label: 'Audience Quick Links (Top Bar)',
      defaultValue: [
        { label: 'Students', url: '/about-usf/students.html' },
        { label: 'Faculty & Staff', url: '/about-usf/faculty-staff.html' },
        { label: 'Alumni', url: '/about-usf/alumni.html' },
        { label: 'Parents & Family', url: '/about-usf/parents-family.html' },
        { label: 'Community', url: '/about-usf/community.html' },
      ],
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'mainNavItems',
      type: 'array',
      label: 'Primary Navigation Items',
      defaultValue: [
        {
          label: 'About USF',
          url: '/about-usf',
          subItems: [
            { label: 'Overview', url: '/about-usf' },
            { label: 'Leadership', url: '/about-usf/leadership.html' },
            { label: 'Mission & Vision', url: '/about-usf/mission-vision.html' },
            { label: 'Facts & Statistics', url: '/about-usf/facts-statistics.html' },
            { label: 'History & Traditions', url: '/about-usf/history-traditions.html' },
            { label: 'Visit USF', url: '/about-usf/visit-usf.html' },
          ],
        },
        {
          label: 'Academics',
          url: '/academics',
          subItems: [
            { label: 'Colleges', url: '/academics/colleges.html' },
            { label: 'Undergraduate & Graduate Studies', url: '/academics/undergraduate-graduate-studies.html' },
            { label: 'Courses & Calendar', url: '/academics/courses-calendar.html' },
            { label: 'Academic Resources', url: '/academics/academic-resources.html' },
            { label: 'Libraries', url: '/academics/libraries.html' },
          ],
        },
        {
          label: 'Admissions',
          url: '/admissions',
          subItems: [
            { label: 'Freshmen', url: '/admissions/freshmen' },
            { label: 'Graduate', url: '/admissions/graduate' },
            { label: 'Transfer', url: '/admissions/transfer' },
            { label: 'International', url: '/admissions/international' },
            { label: 'Campus Visits', url: '/admissions/visit' },
          ],
        },
        {
          label: 'Campus Life',
          url: '/campus-life',
          subItems: [
            { label: 'Housing & Dining', url: '/campus-life/housing-dining.html' },
            { label: 'Activities & Programs', url: '/campus-life/activities-programs.html' },
            { label: 'Athletics & Fitness', url: '/campus-life/athletics-fitness.html' },
            { label: 'Arts & Culture', url: '/campus-life/arts-culture.html' },
            { label: 'Health & Safety', url: '/campus-life/health-safety.html' },
          ],
        },
        {
          label: 'Research',
          url: '/research',
          subItems: [
            { label: 'Research Overview', url: '/research' },
            { label: 'Research & Innovation', url: '/research-innovation' },
            { label: 'Undergraduate Research', url: '/research-innovation/undergraduate-research' },
            { label: 'Research Impact', url: '/research/impact' },
          ],
        },
        {
          label: 'Locations',
          url: '/locations',
          subItems: [
            { label: 'All Campuses', url: '/locations' },
            { label: 'Tampa Campus', url: '/locations/tampa-campus.html' },
            { label: 'St. Petersburg Campus', url: '/locations/stpetersburg-campus.html' },
          ],
        },
      ],
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        {
          name: 'subItems',
          type: 'array',
          label: 'Dropdown Sub-links',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'ctaButtons',
      type: 'array',
      label: 'Header Action Buttons',
      defaultValue: [
        { label: 'MyUSF', url: 'https://my.usf.edu', variant: 'secondary' },
        { label: 'Apply', url: '/admissions', variant: 'primary' },
      ],
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        {
          name: 'variant',
          type: 'select',
          defaultValue: 'primary',
          options: [
            { label: 'Primary (Green)', value: 'primary' },
            { label: 'Secondary (Gold/Outline)', value: 'secondary' },
          ],
        },
      ],
    },
  ],
}

