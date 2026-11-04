import type { Block, Field } from 'payload'

// Reusable styling field group
export const styleFields: Field[] = [
  {
    name: 'backgroundColor',
    type: 'select',
    label: 'Background Color',
    defaultValue: 'white',
    options: [
      { label: 'White (#FFFFFF)', value: 'white' },
      { label: 'USF Green (#005432)', value: 'usfgreen' },
      { label: 'Evergreen (#006747)', value: 'evergreen' },
      { label: 'Apple Green Accent (#00875A)', value: 'apple' },
      { label: 'USF Gold / Bull Gold (#CFC096)', value: 'gold' },
      { label: 'Sand (#ECE8DF)', value: 'sand' },
      { label: 'Dark Charcoal (#1B1B1B)', value: 'dark' },
      { label: 'Slate (#333333)', value: 'slate' },
      { label: 'Transparent', value: 'transparent' },
    ],
  },
  {
    name: 'textColor',
    type: 'select',
    label: 'Text Color Theme',
    defaultValue: 'default',
    options: [
      { label: 'Default (Auto based on background)', value: 'default' },
      { label: 'Light / White (#FFFFFF)', value: 'white' },
      { label: 'Dark Charcoal (#1B1B1B)', value: 'charcoal' },
      { label: 'USF Green (#005432)', value: 'green' },
      { label: 'USF Gold (#CFC096)', value: 'gold' },
    ],
  },
  {
    name: 'backgroundPattern',
    type: 'select',
    label: 'Background Pattern / Accent',
    defaultValue: 'none',
    options: [
      { label: 'None (Solid Color)', value: 'none' },
      { label: 'Chevron Pattern', value: 'chevron' },
      { label: 'Connected Lines (Left)', value: 'lines-left' },
      { label: 'Connected Lines (Right)', value: 'lines-right' },
      { label: 'Bulls Silhouette Watermark', value: 'bull-watermark' },
      { label: 'Gradient Overlay (Left to Right)', value: 'gradient-left' },
      { label: 'Top / Bottom Decorative Borders', value: 'borders' },
    ],
  },
  {
    name: 'bgImageUrl',
    type: 'text',
    label: 'Background Image Path (e.g. /assets/images/about-hero.jpg)',
  },
  {
    name: 'bgImageMedia',
    type: 'upload',
    relationTo: 'media',
    label: 'Or Upload Background Image',
  },
  {
    name: 'backgroundOverlay',
    type: 'select',
    label: 'Image Overlay Effect',
    defaultValue: 'none',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Dark Dim Overlay (for high contrast text)', value: 'dark' },
      { label: 'USF Green Tint Overlay', value: 'green-tint' },
      { label: 'Gradient Fade Overlay', value: 'gradient' },
      { label: 'Light Translucent Overlay', value: 'light' },
    ],
  },
  {
    name: 'fontStyle',
    type: 'select',
    label: 'Heading Typography Style',
    defaultValue: 'condensed',
    options: [
      { label: 'Bold Condensed Headline (USF Signature)', value: 'condensed' },
      { label: 'Clean Modern Sans-Serif', value: 'sans' },
      { label: 'Classic Editorial Serif Accent', value: 'serif' },
    ],
  },
]

export const HeroBannerBlock: Block = {
  slug: 'heroBanner',
  labels: {
    singular: 'Hero Video / Banner Block',
    plural: 'Hero Video / Banner Blocks',
  },
  fields: [
    {
      name: 'badge',
      type: 'text',
      label: 'Badge / Tagline (e.g., 70 Years of Bold)',
      defaultValue: '70 Years of Bold',
    },
    {
      name: 'headline',
      type: 'text',
      label: 'Main Headline',
      defaultValue: 'Boundless Curiosity. Unstoppable Momentum.',
      required: true,
    },
    {
      name: 'subheadline',
      type: 'textarea',
      label: 'Subheadline / Description',
      defaultValue:
        'The University of South Florida is a high-impact global research university dedicated to student success and groundbreaking discovery.',
    },
    {
      name: 'videoUrl',
      type: 'text',
      label: 'Background Video URL or Relative Path',
      defaultValue: '/assets/videos/home-hero.mp4',
    },
    {
      name: 'posterImageUrl',
      type: 'text',
      label: 'Video Poster / Fallback Image URL',
      defaultValue: '/assets/images/home-hero-poster.jpg',
    },
    {
      name: 'videoMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Or Upload Video File Directly',
    },
    {
      name: 'primaryButtonText',
      type: 'text',
      label: 'Primary Button Label',
      defaultValue: 'Explore USF',
    },
    {
      name: 'primaryButtonUrl',
      type: 'text',
      label: 'Primary Button Link',
      defaultValue: '/about-usf',
    },
    {
      name: 'secondaryButtonText',
      type: 'text',
      label: 'Secondary Button Label',
      defaultValue: 'Plan a Visit',
    },
    {
      name: 'secondaryButtonUrl',
      type: 'text',
      label: 'Secondary Button Link',
      defaultValue: '/admissions/visit',
    },
    ...styleFields,
  ],
}

export const InteriorHeroBlock: Block = {
  slug: 'interiorHero',
  labels: {
    singular: 'Interior Page Hero Banner',
    plural: 'Interior Page Hero Banners',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Banner Title (e.g. About USF, Academics)',
      defaultValue: 'About USF',
    },
    {
      name: 'tagline',
      type: 'textarea',
      label: 'Banner Subtitle / Tagline',
      defaultValue:
        'An AAU member with campuses across the Tampa Bay region, the University of South Florida is dedicated to empowering students to maximize their potential for lifelong success.',
    },
    {
      name: 'bgImageUrl',
      type: 'text',
      label: 'Hero Background Image (e.g. /assets/images/about-hero.jpg)',
      defaultValue: '/assets/images/about-hero.jpg',
    },
    {
      name: 'bgImageMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Or Upload Hero Background Image',
    },
    {
      name: 'backgroundColor',
      type: 'select',
      label: 'Hero Background Color Fallback',
      defaultValue: 'evergreen',
      options: [
        { label: 'Evergreen (#005432)', value: 'evergreen' },
        { label: 'USF Green (#006747)', value: 'usfgreen' },
        { label: 'Sand (#ECE8DF)', value: 'sand' },
        { label: 'Dark Slate (#1B1B1B)', value: 'dark' },
        { label: 'Gold (#CFC096)', value: 'gold' },
      ],
    },
    {
      name: 'overlay',
      type: 'select',
      label: 'Hero Gradient Overlay Style',
      defaultValue: 'overlay',
      options: [
        { label: 'USF Jumbotron Green/Dark Overlay', value: 'overlay' },
        { label: 'Light Gradient Overlay', value: 'light-overlay' },
        { label: 'No Overlay (Crisp Image)', value: 'none' },
      ],
    },
    {
      name: 'alignment',
      type: 'select',
      label: 'Text Alignment',
      defaultValue: 'left',
      options: [
        { label: 'Left Aligned', value: 'left' },
        { label: 'Center Aligned', value: 'center' },
      ],
    },
  ],
}

export const SidebarPageLayoutBlock: Block = {
  slug: 'sidebarPageLayout',
  labels: {
    singular: 'Interior Two-Column Page Layout',
    plural: 'Interior Two-Column Page Layouts',
  },
  fields: [
    {
      name: 'sidebarTitle',
      type: 'text',
      label: 'Sidebar Navigation Title',
      defaultValue: 'Secondary Navigation',
    },
    {
      name: 'sidebarLinks',
      type: 'array',
      label: 'Sidebar Menu Items',
      defaultValue: [
        { label: 'Overview', url: '/about-usf', isActive: true },
        { label: 'Mission', url: '/about-usf/mission-vision.html' },
        { label: 'History and Traditions', url: '/about-usf/history-traditions.html' },
        { label: 'Facts and Statistics', url: '/about-usf/facts-statistics.html' },
        { label: 'Points of Pride', url: 'https://www.usf.edu/about-usf/points-of-pride.aspx', isExternal: true },
        { label: 'Economic Impact', url: 'https://www.usf.edu/about-usf/economic-impact.aspx', isExternal: true },
        { label: 'Student Consumer Information', url: '/about-usf/student-consumer-information.html' },
        { label: 'Key Reporting Resources', url: 'https://www.usf.edu/about-usf/reporting-resources.aspx', isExternal: true },
        { label: 'Leadership', url: '/about-usf/leadership.html' },
        { label: 'Accreditation', url: '/about-usf/accreditation.html' },
        { label: 'Work at USF', url: 'https://jobs.usf.edu/', isExternal: true },
        { label: 'Visit USF', url: '/about-usf/visit-usf.html' },
      ],
      fields: [
        { name: 'label', type: 'text', required: true, label: 'Link Label' },
        { name: 'url', type: 'text', required: true, label: 'Destination URL' },
        { name: 'isActive', type: 'checkbox', label: 'Mark as Current / Active Page' },
        { name: 'isExternal', type: 'checkbox', label: 'Opens in New Tab (External)' },
      ],
    },
    {
      name: 'mainHeading',
      type: 'text',
      label: 'Main Content Heading',
      defaultValue: 'Overview',
    },
    {
      name: 'leadParagraph',
      type: 'textarea',
      label: 'Lead Paragraph / Introduction',
      defaultValue:
        'Founded in 1956, the University of South Florida is rich with tradition, known for our academic excellence, groundbreaking research, service to surrounding communities and wide-ranging student opportunities.',
    },
    {
      name: 'featuredImage',
      type: 'group',
      label: 'Featured Media in Content (Optional)',
      fields: [
        { name: 'imageUrl', type: 'text', label: 'Image URL or Relative Path', defaultValue: '/assets/images/medium-bull-statue.jpg' },
        { name: 'imageMedia', type: 'upload', relationTo: 'media', label: 'Or Upload Image' },
        { name: 'altText', type: 'text', label: 'Alt Text', defaultValue: 'USF Bull statue' },
        {
          name: 'position',
          type: 'select',
          label: 'Image Placement',
          defaultValue: 'right',
          options: [
            { label: 'Floated Right (Medium)', value: 'right' },
            { label: 'Floated Left (Medium)', value: 'left' },
            { label: 'Full Width', value: 'full' },
            { label: 'None (Hide Image)', value: 'none' },
          ],
        },
      ],
    },
    {
      name: 'glance',
      type: 'group',
      label: '"At A Glance" Quick Facts Box (Optional)',
      fields: [
        { name: 'showBox', type: 'checkbox', label: 'Display "At A Glance" Facts Box', defaultValue: true },
        { name: 'boxTitle', type: 'text', label: 'Box Heading', defaultValue: 'AT A GLANCE' },
        {
          name: 'items',
          type: 'array',
          label: 'Fact Bullet Points',
          defaultValue: [
            { text: 'Founded in 1956' },
            { text: 'Nearly 50,000 students' },
            { text: '14 colleges across three campuses' },
            { text: 'SACSCOC accredited' },
            { text: 'Over 16,000 employees' },
          ],
          fields: [{ name: 'text', type: 'text', required: true, label: 'Fact Item' }],
        },
        { name: 'footnote', type: 'text', label: 'Footnote / Source', defaultValue: 'Enrollment Data from Drop/Add Fall 2025' },
        { name: 'buttonText', type: 'text', label: 'CTA Button Text', defaultValue: 'Full List of USF Facts' },
        { name: 'buttonUrl', type: 'text', label: 'CTA Button Link', defaultValue: 'https://www.usf.edu/ods/data-tools/facts.aspx' },
      ],
    },
    {
      name: 'sections',
      type: 'array',
      label: 'Content Sub-Sections',
      defaultValue: [
        {
          heading: 'Strong Academics',
          body:
            'USF offers more than 200 programs from 14 colleges including undergraduate majors, minors and concentrations as well as undergraduate, graduate, specialist and professional degrees. In 2026, U.S. News & World Report recognized USF as a top 50 public university for the eighth consecutive year.',
          linkText: 'Explore Our Colleges',
          linkUrl: '/academics/colleges.html',
        },
        {
          heading: 'Research that Matters',
          body:
            'As a member of the Association of American Universities (AAU), USF is now among the top research schools in North America. With $6.6 billion in added income specifically for the Tampa Bay Region, USF supports over 76,000 jobs. Our faculty and students work on real-world problems that improve lives locally and around the globe.',
          linkText: 'Learn About AAU Membership',
          linkUrl: 'https://usf.edu/news/2023/aau-membership-to-bring-extraordinary-benefits-to-usf-tampa-bay-and-state-of-florida.aspx',
        },
        {
          heading: 'USF Health',
          body:
            'As Tampa Bay’s only academic medical center, USF Health thrives in partnership with Morsani College of Medicine, College of Nursing, College of Public Health, Taneja College of Pharmacy, School of Physical Therapy, and Tampa General Hospital to make life better through world-class care and clinical innovation.',
          linkText: 'Visit USF Health',
          linkUrl: 'https://health.usf.edu/',
        },
        {
          heading: 'A Place to Belong and Grow',
          body:
            'At USF, we believe every student will succeed if given the opportunity. Here, students do more than attend class; they get involved, explore bold ideas, and prepare for their future in our welcoming, diverse community.',
          linkText: 'Discover Campus Life',
          linkUrl: '/campus-life',
        },
      ],
      fields: [
        { name: 'heading', type: 'text', required: true, label: 'Section Subheading' },
        { name: 'body', type: 'textarea', required: true, label: 'Section Body Copy' },
        { name: 'linkText', type: 'text', label: 'Optional Link Text' },
        { name: 'linkUrl', type: 'text', label: 'Optional Link URL' },
      ],
    },
    {
      name: 'calloutBanner',
      type: 'group',
      label: 'Bottom Highlight / AAU Callout Banner',
      fields: [
        { name: 'showCallout', type: 'checkbox', label: 'Show Bottom Callout Banner', defaultValue: true },
        { name: 'calloutHeading', type: 'text', label: 'Callout Title', defaultValue: 'USF joins prestigious AAU' },
        {
          name: 'calloutDescription',
          type: 'textarea',
          label: 'Callout Description',
          defaultValue:
            "USF's historic invitation to join the Association of American Universities has taken what many in Tampa Bay considered a 'best-kept secret' to an unprecedented new level. As the first Florida public university invited in nearly 40 years, USF formalizes its position among North America’s elite research institutions.",
        },
        { name: 'calloutImageUrl', type: 'text', label: 'Callout Image Path', defaultValue: '/assets/images/about-aau-400x400.jpg' },
        { name: 'calloutImageMedia', type: 'upload', relationTo: 'media', label: 'Or Upload Callout Image' },
        { name: 'calloutLinkUrl', type: 'text', label: 'Callout Link URL', defaultValue: 'https://www.usf.edu/news/2024/aau-membership-helping-accelerate-usfs-impact.aspx' },
        { name: 'calloutLinkText', type: 'text', label: 'Callout Link Label', defaultValue: 'Read AAU Announcement' },
      ],
    },
    ...styleFields,
  ],
}

export const InfoSectionGridBlock: Block = {
  slug: 'infoSectionGrid',
  labels: {
    singular: 'Resource Directory / Info Section Grid',
    plural: 'Resource Directory / Info Section Grids',
  },
  fields: [
    {
      name: 'sidebarTitle',
      type: 'text',
      label: 'Sidebar Navigation Title',
      defaultValue: 'Secondary Navigation',
    },
    {
      name: 'sidebarLinks',
      type: 'array',
      label: 'Sidebar Menu Items',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'isActive', type: 'checkbox' },
        { name: 'isExternal', type: 'checkbox' },
      ],
    },
    {
      name: 'mainHeading',
      type: 'text',
      label: 'Page Heading (e.g. Student Consumer Information)',
      defaultValue: 'Student Consumer Information',
    },
    {
      name: 'categories',
      type: 'array',
      label: 'Resource Categories',
      defaultValue: [
        {
          categoryHeading: 'General Information About Our Institution',
          description:
            'Learn about the associations, agencies and governmental entities that accredit, approve and license our institution and programs. Read our articulation agreements and transfer of credit policies.',
          items: [
            { label: 'Accreditation', url: '/about-usf/accreditation.html' },
            { label: 'Articulation Agreements', url: 'https://www.usf.edu/undergrad/about-us/usf-articulation-agreements.aspx', isExternal: true },
            { label: 'Student Records Privacy (FERPA)', url: 'https://www.usf.edu/registrar/services/privacy.aspx', isExternal: true },
            { label: 'Textbook Information', url: 'https://www.usf.edu/campus-life/bookstore.aspx', isExternal: true },
            { label: 'Voter Registration', url: 'http://dos.myflorida.com/elections/for-voters/voter-registration/', isExternal: true },
          ],
        },
        {
          categoryHeading: 'Student Life & Campus Services',
          description:
            'Find out about student life and activities at our campuses. Learn about the services we provide to ensure that all aspects of university life are accessible to all students.',
          items: [
            { label: 'Tampa Campus Life', url: '/campus-life' },
            { label: 'St. Petersburg Campus Life', url: 'https://www.stpetersburg.usf.edu/student-life/index.aspx', isExternal: true },
            { label: 'Students Accessibility Services', url: 'https://www.usf.edu/student-affairs/student-accessibility/index.aspx', isExternal: true },
            { label: 'Student Reporting Tool', url: 'https://www.usf.edu/ods/data-tools/index.aspx', isExternal: true },
          ],
        },
        {
          categoryHeading: 'Career Services & Post-Graduation Data',
          description:
            'View our career services by USF campus location to see what we offer our students during and after enrollment. Peruse the types of graduate and professional education.',
          items: [
            { label: 'Career Services (Tampa Campus)', url: 'https://www.usf.edu/career-services/', isExternal: true },
            { label: 'Career Services (St. Petersburg Campus)', url: 'https://www.stpetersburg.usf.edu/career-center/', isExternal: true },
            { label: 'USF Alumni Career Network', url: 'https://www.usfalumni.org/', isExternal: true },
          ],
        },
        {
          categoryHeading: 'Health, Safety & Campus Security',
          description:
            'We provide an array of services and information to help keep you safe and healthy on all USF campuses.',
          items: [
            { label: 'Annual Campus Security & Fire Safety Report', url: 'https://www.usf.edu/administrative-services/university-police/your-safety/clery.aspx', isExternal: true },
            { label: 'Emergency Notification System (USF Alerts)', url: 'https://www.usf.edu/usfalerts', isExternal: true },
            { label: 'Student Health & Wellness Services', url: 'https://www.usf.edu/student-affairs/student-health-services/', isExternal: true },
          ],
        },
      ],
      fields: [
        { name: 'categoryHeading', type: 'text', required: true, label: 'Category Heading' },
        { name: 'description', type: 'textarea', label: 'Category Description' },
        {
          name: 'items',
          type: 'array',
          label: 'Resource Links',
          fields: [
            { name: 'label', type: 'text', required: true, label: 'Link Text' },
            { name: 'url', type: 'text', required: true, label: 'URL' },
            { name: 'isExternal', type: 'checkbox', label: 'External Link' },
            { name: 'badge', type: 'text', label: 'Badge / Tag (Optional)' },
          ],
        },
      ],
    },
    ...styleFields,
  ],
}

export const FeatureCalloutBlock: Block = {
  slug: 'featureCallout',
  labels: {
    singular: 'Feature Callout / Highlight Banner',
    plural: 'Feature Callout Blocks',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      label: 'Callout Heading',
      defaultValue: 'USF joins prestigious AAU',
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      label: 'Callout Body Text',
      defaultValue:
        'Being an AAU member formalizes USF’s position as a premier national research university and Florida’s fastest-rising institution of higher learning.',
    },
    {
      name: 'imageUrl',
      type: 'text',
      label: 'Image URL or Relative Path',
      defaultValue: '/assets/images/about-aau-400x400.jpg',
    },
    {
      name: 'imageMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Or Upload Callout Image',
    },
    {
      name: 'imagePosition',
      type: 'select',
      label: 'Image Side',
      defaultValue: 'left',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
    },
    {
      name: 'linkText',
      type: 'text',
      label: 'CTA Link Text',
      defaultValue: 'Learn more about AAU membership',
    },
    {
      name: 'linkUrl',
      type: 'text',
      label: 'CTA Link URL',
      defaultValue: 'https://usf.edu/news/2023/aau-membership-to-bring-extraordinary-benefits-to-usf-tampa-bay-and-state-of-florida.aspx',
    },
    ...styleFields,
  ],
}

export const AudienceGatewayBlock: Block = {
  slug: 'audienceGateway',
  labels: {
    singular: 'Audience Gateway (Start Your Journey)',
    plural: 'Audience Gateway Blocks',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Section Heading',
      defaultValue: 'Start Your Journey',
    },
    {
      name: 'subtitle',
      type: 'text',
      label: 'Subtitle / Instructions',
      defaultValue: 'Select the path that fits you best:',
    },
    {
      name: 'options',
      type: 'array',
      label: 'Gateway Options',
      defaultValue: [
        { label: 'Freshman Admissions', url: '/admissions/freshmen' },
        { label: 'Transfer Students', url: '/admissions/transfer' },
        { label: 'Graduate Degrees', url: '/admissions/graduate' },
        { label: 'International Students', url: '/admissions/international' },
        { label: 'Continuing Education', url: '/continuing-education/lifelong-learning' },
        { label: 'Current Students', url: '/about-usf/students.html' },
      ],
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'buttonLabelPrefix',
      type: 'text',
      label: 'Button Label Prefix',
      defaultValue: 'Go to',
    },
    ...styleFields,
  ],
}

export const TrendingHighlightsBlock: Block = {
  slug: 'trendingHighlights',
  labels: {
    singular: 'Trending Highlights Block',
    plural: 'Trending Highlights Blocks',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Section Heading',
      defaultValue: 'Trending at USF',
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Highlight Cards',
      defaultValue: [
        {
          badge: 'Research',
          title: 'Record $775M in Research Funding Powers Innovation',
          excerpt: 'USF sets another historic research milestone, advancing discoveries across medicine, engineering, and cybersecurity.',
          imageUrl: '/assets/images/research-highlight.jpg',
          linkUrl: '/research/impact',
        },
        {
          badge: 'Academics',
          title: 'USF Ranked Among Top 50 Public Universities',
          excerpt: 'U.S. News & World Report highlights USF as Florida’s fastest-rising institution of higher learning.',
          imageUrl: '/assets/images/academics-highlight.jpg',
          linkUrl: '/about-usf/facts-statistics.html',
        },
        {
          badge: 'Student Success',
          title: 'Career Outcomes Outpace National Averages',
          excerpt: '93% of USF graduates enter high-demand careers or continue advanced degrees within one year.',
          imageUrl: '/assets/images/student-highlight.jpg',
          linkUrl: '/campus-life/internships-student-employment.html',
        },
      ],
      fields: [
        { name: 'badge', type: 'text', label: 'Card Badge (e.g., Research)' },
        { name: 'title', type: 'text', required: true, label: 'Card Title' },
        { name: 'excerpt', type: 'textarea', label: 'Short Excerpt' },
        { name: 'imageUrl', type: 'text', label: 'Card Image URL / Path' },
        { name: 'imageMedia', type: 'upload', relationTo: 'media', label: 'Or Upload Card Image' },
        { name: 'linkUrl', type: 'text', required: true, label: 'Card Link URL' },
      ],
    },
    ...styleFields,
  ],
}

export const BuiltForFutureBlock: Block = {
  slug: 'builtForFuture',
  labels: {
    singular: 'Built For Your Future Block',
    plural: 'Built For Your Future Blocks',
  },
  fields: [
    {
      name: 'headline',
      type: 'text',
      label: 'Headline',
      defaultValue: 'Built for Your Future',
    },
    {
      name: 'body',
      type: 'textarea',
      label: 'Description Text',
      defaultValue:
        'Located in the vibrant, fast-growing Tampa Bay region, USF connects students with Fortune 500 employers, global health innovators, and tech startups.',
    },
    {
      name: 'imageUrl',
      type: 'text',
      label: 'Feature Image Path',
      defaultValue: '/assets/images/student.jpeg',
    },
    {
      name: 'imageMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Or Upload Image',
    },
    {
      name: 'buttonText',
      type: 'text',
      label: 'CTA Button Text',
      defaultValue: 'Discover Our Campuses',
    },
    {
      name: 'buttonUrl',
      type: 'text',
      label: 'CTA Button URL',
      defaultValue: '/locations',
    },
    {
      name: 'links',
      type: 'array',
      label: 'Action Chevron Links',
      defaultValue: [
        { label: 'Find Your Major', url: 'https://catalog.usf.edu/' },
        { label: 'Calculate Cost of Attendance', url: '/financial-aid/cost-of-attendance' },
        { label: 'Plan Your Visit', url: '/admissions/visit' },
        { label: 'Request More Information', url: 'https://discover.usf.edu/register/undergraduate-admissions-info' },
      ],
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    ...styleFields,
  ],
}

export const StatsCounterBlock: Block = {
  slug: 'statsCounter',
  labels: {
    singular: 'Stats Counter Block',
    plural: 'Stats Counter Blocks',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Section Heading (Optional)',
      defaultValue: 'USF by the Numbers',
    },
    {
      name: 'stats',
      type: 'array',
      label: 'Key Statistics',
      defaultValue: [
        { value: '50,000+', label: 'Total Students', description: 'Enrolled across Tampa, St. Petersburg, and online' },
        { value: '$775M', label: 'Research Funding', description: 'Record-setting economic impact and discoveries' },
        { value: 'Top 50', label: 'Public Universities', description: 'Ranked among America’s premier institutions' },
        { value: '180+', label: 'Undergraduate Majors', description: 'Preparing students for high-demand global careers' },
      ],
      fields: [
        { name: 'value', type: 'text', required: true, label: 'Stat Value (e.g., 50,000+ or $775M)' },
        { name: 'label', type: 'text', required: true, label: 'Stat Label' },
        { name: 'description', type: 'text', label: 'Brief Description' },
      ],
    },
    ...styleFields,
  ],
}

export const LiveLifeBlock: Block = {
  slug: 'liveLife',
  labels: {
    singular: 'Live the Bulls Life',
    plural: 'Live the Bulls Life Blocks',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Section Heading',
      defaultValue: 'Live the Bulls Life',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Introductory Description',
      defaultValue:
        'From sunny campus lawns and championship athletics to vibrant arts and over 600 student organizations, there’s never a dull moment at USF.',
    },
    {
      name: 'buttonText',
      type: 'text',
      label: 'CTA Button Text',
      defaultValue: 'Watch more videos',
    },
    {
      name: 'buttonUrl',
      type: 'text',
      label: 'CTA Button URL',
      defaultValue: 'https://www.youtube.com/usfchannel',
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Video Cards (4-Column Grid)',
      defaultValue: [
        {
          title: 'Watch Homecoming at USF',
          imageUrl: '/assets/images/hoco-26-tb.jpeg',
          videoUrl: 'https://www.youtube.com/embed/X7c-1-Kvaxk',
        },
        {
          title: 'Watch USF Week of Welcome',
          imageUrl: '/assets/images/wow-2026-live-the-bulls-life.jpeg',
          videoUrl: 'https://www.youtube.com/embed/HaSybFYvVoE',
        },
        {
          title: 'Watch Campus Scenes',
          imageUrl: '/assets/images/campus-2026-live-the-bulls-life.jpeg',
          videoUrl: 'https://www.youtube.com/embed/HaSybFYvVoE',
        },
        {
          title: 'Watch What Being a Bull Means',
          imageUrl: '/assets/images/what-bulls-mean-tbnl.jpeg',
          videoUrl: 'https://www.youtube.com/embed/X7c-1-Kvaxk',
        },
      ],
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Video Title / Alt Text' },
        { name: 'imageUrl', type: 'text', label: 'Image URL Path' },
        { name: 'imageMedia', type: 'upload', relationTo: 'media', label: 'Or Upload Image' },
        { name: 'videoUrl', type: 'text', label: 'Video Embed URL' },
      ],
    },
    {
      name: 'tabs',
      type: 'array',
      label: 'Optional Interactive Tabs',
      fields: [
        { name: 'tabName', type: 'text', required: true, label: 'Tab Button Label' },
        { name: 'title', type: 'text', required: true, label: 'Panel Headline' },
        { name: 'description', type: 'textarea', required: true, label: 'Panel Description' },
        { name: 'linkLabel', type: 'text', label: 'Link Button Text' },
        { name: 'linkUrl', type: 'text', label: 'Link URL' },
        { name: 'imageUrl', type: 'text', label: 'Image URL / Path' },
        { name: 'imageMedia', type: 'upload', relationTo: 'media', label: 'Or Upload Image' },
      ],
    },
    ...styleFields,
  ],
}

export const OneUsfBlock: Block = {
  slug: 'oneUsf',
  labels: {
    singular: 'We Are One USF Block',
    plural: 'We Are One USF Blocks',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      defaultValue: 'We Are One USF',
    },
    {
      name: 'quote',
      type: 'textarea',
      label: 'Inspirational Quote or Highlight',
      defaultValue: 'A connected university spanning vibrant coastal campuses and boundless innovation.',
    },
    {
      name: 'linkText',
      type: 'text',
      label: 'Link Text',
      defaultValue: 'Explore Our Story',
    },
    {
      name: 'linkUrl',
      type: 'text',
      label: 'Link URL',
      defaultValue: '/about-usf/history-traditions.html',
    },
    {
      name: 'links',
      type: 'array',
      label: 'Campus Links',
      defaultValue: [
        { label: 'Tampa', url: '/locations/tampa-campus.html' },
        { label: 'St. Petersburg', url: '/locations/stpetersburg-campus.html' },
        { label: 'USF Health', url: 'https://health.usf.edu/' },
      ],
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    ...styleFields,
  ],
}

export const EventsFeedBlock: Block = {
  slug: 'eventsFeed',
  labels: {
    singular: 'Events Feed Block',
    plural: 'Events Feed Blocks',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      defaultValue: 'Events',
    },
    {
      name: 'maxEvents',
      type: 'number',
      label: 'Maximum Events to Display',
      defaultValue: 3,
    },
    {
      name: 'viewAllUrl',
      type: 'text',
      label: 'View All Events URL',
      defaultValue: '/calendar',
    },
    ...styleFields,
  ],
}

export const FeaturedNewsBlock: Block = {
  slug: 'featuredNews',
  labels: {
    singular: 'Featured News Block',
    plural: 'Featured News Blocks',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      defaultValue: 'Featured News',
    },
    {
      name: 'viewAllText',
      type: 'text',
      label: 'View All Link Text',
      defaultValue: 'Read more news',
    },
    {
      name: 'viewAllUrl',
      type: 'text',
      label: 'View All News URL',
      defaultValue: '/news',
    },
    {
      name: 'maxArticles',
      type: 'number',
      label: 'Maximum Articles to Display',
      defaultValue: 4,
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Featured News Cards',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Headline',
          required: true,
        },
        {
          name: 'category',
          type: 'text',
          label: 'Category Badge (e.g. Research, Student Success, Innovation)',
        },
        {
          name: 'imageUrl',
          type: 'text',
          label: 'Image URL',
        },
        {
          name: 'imageMedia',
          type: 'upload',
          relationTo: 'media',
          label: 'Or Upload Image',
        },
        {
          name: 'url',
          type: 'text',
          label: 'Link URL',
        },
        {
          name: 'isExternal',
          type: 'checkbox',
          label: 'Open in new tab',
          defaultValue: false,
        },
      ],
    },
    ...styleFields,
  ],
}

export const MomentStartsNowBlock: Block = {
  slug: 'momentStartsNow',
  labels: {
    singular: 'Your Moment Starts Now (Collage & Social)',
    plural: 'Moment Starts Now Blocks',
  },
  fields: [
    {
      name: 'headline',
      type: 'text',
      label: 'Headline',
      defaultValue: 'Your Moment Starts Now',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Description Text',
      defaultValue:
        'Connect with us on social media to stay inspired by campus moments, student stories, and the people who make USF extraordinary.',
    },
    {
      name: 'collageImageUrl',
      type: 'text',
      label: 'Collage Image URL',
      defaultValue: '/assets/images/moment-starts-now-collage.jpg',
    },
    {
      name: 'collageImageMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Or Upload Collage Image',
    },
    {
      name: 'collageAlt',
      type: 'text',
      label: 'Collage Alt Text',
      defaultValue:
        'A vibrant collage depicting university life: kayaking, discussions, gardening, cooking, city skyline, mascot cheering, research, and celebrations.',
    },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Social & Chevron Links',
      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Label',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          label: 'URL',
          required: true,
        },
        {
          name: 'isExternal',
          type: 'checkbox',
          label: 'Open in new tab',
          defaultValue: true,
        },
      ],
    },
    {
      name: 'primaryButtonLabel',
      type: 'text',
      label: 'Primary Button Label',
      defaultValue: 'Apply Now',
    },
    {
      name: 'primaryButtonUrl',
      type: 'text',
      label: 'Primary Button URL',
      defaultValue: '/admissions',
    },
    {
      name: 'secondaryButtonLabel',
      type: 'text',
      label: 'Secondary Button Label',
      defaultValue: 'Schedule a Visit',
    },
    {
      name: 'secondaryButtonUrl',
      type: 'text',
      label: 'Secondary Button URL',
      defaultValue: '/admissions/visit',
    },
    {
      name: 'tertiaryButtonLabel',
      type: 'text',
      label: 'Tertiary Button Label',
      defaultValue: 'Request Information',
    },
    {
      name: 'tertiaryButtonUrl',
      type: 'text',
      label: 'Tertiary Button URL',
      defaultValue: '/financial-aid/getstarted.html',
    },
    ...styleFields,
  ],
}

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: {
    singular: 'Rich Text Content Block',
    plural: 'Rich Text Content Blocks',
  },
  fields: [
    {
      name: 'content',
      type: 'richText',
      label: 'Page Content',
    },
    ...styleFields,
  ],
}

export const AccordionBlock: Block = {
  slug: 'accordion',
  labels: {
    singular: 'Collapsible Accordion / FAQ',
    plural: 'Collapsible Accordions',
  },
  fields: [
    {
      name: 'sectionTitle',
      type: 'text',
      label: 'Section Title',
      defaultValue: 'Frequently Asked Questions',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Accordion Panels',
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Panel Title / Question' },
        { name: 'content', type: 'richText', required: true, label: 'Panel Body Content' },
      ],
    },
    ...styleFields,
  ],
}
