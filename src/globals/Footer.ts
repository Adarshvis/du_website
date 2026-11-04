import type { GlobalConfig } from 'payload'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer & Legal Information',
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
      name: 'address',
      type: 'text',
      label: 'Campus Address',
      defaultValue: '4202 E. Fowler Avenue, Tampa, FL 33620, USA',
    },
    {
      name: 'phone',
      type: 'text',
      label: 'General Phone',
      defaultValue: '813-974-2011',
    },
    {
      name: 'emergencyPhone',
      type: 'text',
      label: 'Emergency Hotline',
      defaultValue: '813-974-2628',
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Footer Link Columns',
      defaultValue: [
        {
          columnTitle: 'About USF',
          links: [
            { label: 'Overview', url: '/about-usf' },
            { label: 'Leadership', url: '/about-usf/leadership.html' },
            { label: 'Administrative Units', url: '/about-usf/administrative-units.html' },
            { label: 'Accreditation', url: '/about-usf/accreditation.html' },
            { label: 'Community', url: '/about-usf/community.html' },
            { label: 'Facts & Statistics', url: '/about-usf/facts-statistics.html' },
          ],
        },
        {
          columnTitle: 'Academics & Admissions',
          links: [
            { label: 'Colleges & Schools', url: '/academics/colleges.html' },
            { label: 'Undergraduate Studies', url: '/academics/undergraduate-graduate-studies.html' },
            { label: 'Graduate Studies', url: '/admissions/graduate' },
            { label: 'Financial Aid', url: '/financial-aid' },
            { label: 'Libraries', url: '/academics/libraries.html' },
            { label: 'Academic Calendar', url: '/registrar/calendars' },
          ],
        },
        {
          columnTitle: 'Campus & Community',
          links: [
            { label: 'Campus Life', url: '/campus-life' },
            { label: 'Housing & Dining', url: '/campus-life/housing-dining.html' },
            { label: 'USF Athletics', url: '/campus-life/athletics-fitness.html' },
            { label: 'USF Health', url: 'https://health.usf.edu' },
            { label: 'Parking & Transportation', url: '/parking/permits/permit-types.html' },
            { label: 'Public Safety', url: '/public-safety/emergency-management' },
          ],
        },
      ],
      fields: [
        { name: 'columnTitle', type: 'text', required: true },
        {
          name: 'links',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'socialLinks',
      type: 'group',
      label: 'Social Media Links',
      fields: [
        { name: 'facebook', type: 'text', defaultValue: 'https://www.facebook.com/USouthFlorida' },
        { name: 'twitter', type: 'text', defaultValue: 'https://twitter.com/USouthFlorida' },
        { name: 'instagram', type: 'text', defaultValue: 'https://instagram.com/usouthflorida' },
        { name: 'youtube', type: 'text', defaultValue: 'https://www.youtube.com/user/USFchannel' },
        { name: 'linkedin', type: 'text', defaultValue: 'https://www.linkedin.com/school/university-of-south-florida/' },
      ],
    },
    {
      name: 'legalLinks',
      type: 'array',
      label: 'Bottom Legal / Policy Links',
      defaultValue: [
        { label: 'Privacy Policy', url: '/regulations-policies' },
        { label: 'Title IX', url: '/title-ix' },
        { label: 'Regulations & Policies', url: '/regulations-policies' },
        { label: 'Student Consumer Information', url: '/about-usf/student-consumer-information.html' },
        { label: 'Emergency Management', url: '/public-safety/emergency-management' },
      ],
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'copyrightNotice',
      type: 'text',
      label: 'Copyright Notice',
      defaultValue: '© 2026 University of South Florida. All rights reserved.',
    },
  ],
}

