import { getPayload } from 'payload'
import configPromise from '../payload.config'
import { getAllPrototypePages } from '../lib/prototypeLoader'

export async function seed() {
  console.log('🌱 Starting Payload CMS database seed with fully configurable blocks...')

  try {
    const payload = await getPayload({ config: configPromise })

    // 1. Seed Admin User
    const existingUsers = await payload.find({
      collection: 'users',
      limit: 1,
    })

    if (existingUsers.totalDocs === 0) {
      console.log('👤 Creating initial superadmin user (admin@usf.edu)...')
      await payload.create({
        collection: 'users',
        data: {
          email: 'admin@usf.edu',
          password: 'AdminPassword2026!',
          name: 'USF Site Administrator',
          role: 'admin',
        },
      })
      console.log('✅ Admin user created: admin@usf.edu / AdminPassword2026!')
    }

    // 2. Seed Site Settings Global
    console.log('⚙️ Updating Site Settings Global...')
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        siteTitle: 'Welcome to the University of South Florida | Tampa, St. Petersburg, FL',
        metaDescription:
          'The University of South Florida (USF) is a high-impact, global research university dedicated to student success serving Tampa and St. Petersburg.',
        keywords:
          'USF, University of South Florida, Tampa, St. Petersburg, USF Health, USF Athletics, USF News, events, calendar, apply, admissions',
      },
    })

    // 3. Seed Alerts Global
    console.log('🚨 Updating Alerts Global...')
    await payload.updateGlobal({
      slug: 'alerts',
      data: {
        emergencyActive: false,
        emergencyType: 'Advisory',
        emergencyDate: 'November 4, 2026 - 10:00 AM',
        emergencyText: 'Campus operations normal. Weather updates will be posted here.',
        emergencyLink: 'https://www.usf.edu/usfalerts',
        emergencyLinkLabel: 'usf.edu/usfalerts',
        secondaryActive: false,
      },
    })

    // 4. Seed Header Global
    console.log('🧭 Updating Header Navigation Global...')
    await payload.updateGlobal({
      slug: 'header',
      data: {
        universityName: 'University of South Florida',
        anniversaryLogoTag: '70 Est. 1956',
        quickAudienceLinks: [
          { label: 'Students', url: '/about-usf/students.html' },
          { label: 'Faculty & Staff', url: '/about-usf/faculty-staff.html' },
          { label: 'Alumni', url: '/about-usf/alumni.html' },
          { label: 'Parents & Family', url: '/about-usf/parents-family.html' },
          { label: 'Community', url: '/about-usf/community.html' },
        ],
        mainNavItems: [
          {
            label: 'About USF',
            url: '/about-usf',
            subItems: [
              { label: 'Overview', url: '/about-usf' },
              { label: 'Mission', url: '/about-usf/mission-vision.html' },
              { label: 'History and Traditions', url: '/about-usf/history-traditions.html' },
              { label: 'Facts and Statistics', url: '/about-usf/facts-statistics.html' },
              { label: 'Locations', url: '/locations' },
              { label: 'Student Consumer Information', url: '/about-usf/student-consumer-information.html' },
              { label: 'Leadership', url: '/about-usf/leadership.html' },
              { label: 'Accreditation', url: '/about-usf/accreditation.html' },
              { label: 'Work at USF', url: 'https://jobs.usf.edu/' },
              { label: 'Visit USF', url: '/about-usf/visit-usf.html' },
            ],
          },
          {
            label: 'Academics',
            url: '/academics',
            subItems: [
              { label: 'Overview', url: '/academics' },
              { label: 'Colleges', url: '/academics/colleges.html' },
              { label: 'Undergraduate Majors', url: 'https://www.usf.edu/majors' },
              { label: 'Graduate Programs', url: 'https://www.usf.edu/gradprograms' },
              { label: 'Courses and Calendars', url: '/academics/courses-calendar.html' },
              { label: 'Undergraduate and Graduate Studies', url: '/academics/undergraduate-graduate-studies.html' },
              { label: 'Continuing Education', url: '/continuing-education/lifelong-learning' },
            ],
          },
          {
            label: 'Admissions & Aid',
            url: '/admissions',
            subItems: [
              { label: 'Overview', url: '/admissions' },
              { label: 'Freshmen', url: '/admissions/freshmen' },
              { label: 'Transfer', url: '/admissions/transfer' },
              { label: 'Graduate', url: '/admissions/graduate' },
              { label: 'International', url: '/admissions/international' },
              { label: 'Tuition & Financial Aid', url: '/financial-aid' },
              { label: 'Plan a Visit', url: '/admissions/visit' },
              { label: 'Cost of Attendance', url: '/financial-aid/cost-of-attendance' },
            ],
          },
          {
            label: 'Campus Life',
            url: '/campus-life',
            subItems: [
              { label: 'Overview', url: '/campus-life' },
              { label: 'Housing & Residential Life', url: '/campus-life/housing.html' },
              { label: 'Dining', url: '/campus-life/dining.html' },
              { label: 'Student Organizations', url: '/campus-life/student-organizations.html' },
              { label: 'Arts & Culture', url: '/campus-life/arts.html' },
              { label: 'Recreation & Fitness', url: '/campus-life/recreation.html' },
            ],
          },
          {
            label: 'Athletics',
            url: 'https://gousfbulls.com/',
            subItems: [
              { label: 'GoUSFBulls.com (Official Site)', url: 'https://gousfbulls.com/' },
              { label: 'Football & Stadium 2027', url: 'https://gousfbulls.com/sports/football' },
              { label: 'Student Tickets', url: 'https://am.ticketmaster.com/univsouthflorida/Student-Tickets' },
            ],
          },
          {
            label: 'Research',
            url: '/research',
            subItems: [
              { label: 'Overview', url: '/research' },
              { label: 'Research Impact & $775M Milestone', url: '/research/impact' },
              { label: 'Student Research', url: '/research/undergraduate' },
            ],
          },
        ],
      },
    })

    // 5. Common Navigation Links for Interior Pages
    const aboutUsfNavLinks = [
      { label: 'Overview', url: '/about-usf' },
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
      { label: 'Contact USF', url: 'https://www.usf.edu/about-usf/contact-usf.aspx', isExternal: true },
    ]

    // 6. Define Structured Blocks for Key Pages
    const pagesToSeed: any[] = []

    // --- A. HOME PAGE ---
    pagesToSeed.push({
      title: 'Home',
      slug: 'home',
      metaDescription: 'Welcome to the University of South Florida official website.',
      layout: [
        {
          blockType: 'heroBanner',
          badge: '70 Years of Bold',
          headline: '70 Years of Bold',
          subheadline: 'Celebrating how far we’ve come while building a bolder future',
          videoUrl: '/assets/videos/hoco-26-hero.mp4',
          posterImageUrl: '/assets/images/hoco-26.jpeg',
          primaryButtonText: 'Explore our story',
          primaryButtonUrl: '/campaigns/bold70',
          secondaryButtonText: 'Plan a Visit',
          secondaryButtonUrl: '/admissions/visit',
          backgroundColor: 'dark',
        },
        {
          blockType: 'audienceGateway',
          title: 'Start your journey:',
          options: [
            { label: 'Undergraduate Majors', url: 'https://www.usf.edu/undergrad-catalog-programs-a-z' },
            { label: 'Cost Calculator', url: 'https://tup-ofa.forest.usf.edu/cost_calculator' },
            { label: 'Financial Aid', url: '/financial-aid/getstarted.html' },
            { label: 'Check Application Status', url: 'https://discover.usf.edu/apply/status' },
            { label: 'Graduate Programs', url: 'https://www.usf.edu/gradprograms' },
            { label: 'Future Freshman Students', url: '/admissions/freshmen' },
            { label: 'Future Transfer Students', url: '/admissions/transfer' },
            { label: 'Future International Students', url: '/admissions/international' },
            { label: 'Future Medical Students', url: 'https://health.usf.edu/education' },
          ],
          backgroundColor: 'sand',
        },
        {
          blockType: 'trendingHighlights',
          heading: 'Trending at USF',
          backgroundColor: 'white',
          cards: [
            {
              badge: '',
              title: 'Visit USF',
              excerpt: 'Take a guided tour for an up-close look at each USF campus.',
              imageUrl: '/assets/images/tour.jpeg',
              linkUrl: '/admissions/visit',
            },
            {
              badge: '',
              title: 'Apply Now',
              excerpt: 'Ready to become a Bull? Our application is open!',
              imageUrl: '/assets/images/700x525-student-go-bulls.jpeg',
              linkUrl: '/admissions',
            },
            {
              badge: '',
              title: 'The FAFSA Is Open',
              excerpt: 'Apply early to maximize your financial aid opportunities.',
              imageUrl: '/assets/images/msc.jpg',
              linkUrl: '/financial-aid/apply',
            },
          ],
        },
        {
          blockType: 'builtForFuture',
          headline: 'Built for Your Future',
          body: 'At the University of South Florida, your goals fuel everything we do. Explore a community driven by innovation, and the power to shape what comes next.',
          imageUrl: '/assets/images/student.jpeg',
          backgroundColor: 'usfgreen',
          backgroundPattern: 'lines-left',
        },
        {
          blockType: 'statsCounter',
          heading: 'USF by the Numbers',
          backgroundColor: 'sand',
          backgroundPattern: 'borders',
          stats: [
            { value: '50,000+', label: 'Total Students' },
            { value: '$775M', label: 'Research Funding' },
            { value: 'Top 50', label: 'Public Universities' },
            { value: '180+', label: 'Undergraduate Majors' },
          ],
        },
        {
          blockType: 'liveLife',
          heading: 'Live the Bulls Life',
          subtitle: 'From sunny campus lawns and championship athletics to vibrant arts and over 600 student organizations, there’s never a dull moment at USF.',
          buttonText: 'Watch more videos',
          buttonUrl: 'https://www.youtube.com/usfchannel',
          bgImageUrl: '/assets/images/bull-statue-cropped.jpg',
          backgroundColor: 'white',
        },
        {
          blockType: 'oneUsf',
          heading: 'We are One USF',
          quote: "Located in the vibrant Tampa Bay region, USF's campuses and USF Health connect to serve nearly 50,000 students. Explore each location below.",
          backgroundColor: 'usfgreen',
          backgroundPattern: 'gradient-left',
        },
        {
          blockType: 'eventsFeed',
          heading: 'Events',
          maxEvents: 3,
          viewAllUrl: '/calendar',
          backgroundColor: 'evergreen',
          bgImageUrl: '/assets/images/events-background.jpg',
        },
        {
          blockType: 'featuredNews',
          heading: 'Featured News',
          maxArticles: 4,
          viewAllUrl: '/news',
          viewAllText: 'Read more news',
          backgroundColor: 'white',
          cards: [
            {
              title:
                'USF reaches record $775 million in research funding, leading to more real-world impact and solutions',
              category: 'Research',
              imageUrl: '/assets/images/research-homepage.jpg',
              url: '/news/2026/federal-support-private-investment-drive-usfs-record-775-million-in-research-funding.html',
              isExternal: false,
            },
            {
              title: 'How USF’s partnership with Embarc Collective is opening doors for students',
              category: 'Student Success',
              imageUrl: '/assets/images/embarc-homepage.jpg',
              url: '/news/2026/how-usfs-partnership-with-embarc-collective-is-opening-doors-for-students.html',
              isExternal: false,
            },
            {
              title: 'New AI-powered mosquito trap could help curb dengue outbreaks',
              category: 'Innovation',
              imageUrl: '/assets/images/homepage.jpg',
              url: '/news/2026/new-ai-powered-mosquito-trap-could-help-curb-dengue-outbreaks.html',
              isExternal: false,
            },
            {
              title: 'USF-founded startup tests personalized hydration tracker with student-athletes',
              category: 'Research',
              imageUrl: '/assets/images/syp-homepage.jpg',
              url: '/news/2026/usf-founded-startup-tests-personalized-hydration-tracker-with-student-athletes.html',
              isExternal: true,
            },
          ],
        },
        {
          blockType: 'momentStartsNow',
          headline: 'Your Moment Starts Now',
          subtitle:
            'Connect with us on social media to stay inspired by campus moments, student stories, and the people who make USF extraordinary.',
          collageImageUrl: '/assets/images/moment-starts-now-collage.jpg',
          collageAlt:
            'A vibrant collage depicting university life: kayaking, discussions, gardening, cooking, city skyline, mascot cheering, research, and celebrations.',
          socialLinks: [
            { label: 'Instagram', url: 'https://www.instagram.com/usouthflorida/?hl=en', isExternal: true },
            { label: 'YouTube', url: 'https://www.youtube.com/usfchannel', isExternal: true },
            { label: 'Facebook', url: 'https://www.facebook.com/USouthFlorida/', isExternal: true },
            { label: 'LinkedIn', url: 'https://www.linkedin.com/school/usouthflorida/posts/?feedView=all', isExternal: true },
            { label: 'X', url: 'https://x.com/USouthFlorida', isExternal: true },
          ],
          backgroundColor: 'evergreen',
          textColor: 'white',
          backgroundOverlay: 'green-tint',
          primaryButtonLabel: 'Apply Now',
          primaryButtonUrl: '/admissions',
          secondaryButtonLabel: 'Plan a Visit',
          secondaryButtonUrl: '/admissions/visit',
        },
      ],
    })

    // --- B. ABOUT USF PAGE (/about-usf) ---
    pagesToSeed.push({
      title: 'About USF',
      slug: 'about-usf',
      metaDescription:
        'An AAU member with campuses across the Tampa Bay region, the University of South Florida is dedicated to empowering students to maximize their potential for lifelong success.',
      breadcrumbs: [
        { label: 'USF Home', url: '/' },
        { label: 'About USF', url: '/about-usf' },
        { label: 'Overview' },
      ],
      layout: [
        {
          blockType: 'interiorHero',
          title: 'About USF',
          tagline:
            'An AAU member with campuses across the Tampa Bay region, the University of South Florida is dedicated to empowering students to maximize their potential for lifelong success.',
          bgImageUrl: '/assets/images/about-hero.jpg',
          backgroundColor: 'evergreen',
          overlay: 'overlay',
          alignment: 'left',
        },
        {
          blockType: 'sidebarPageLayout',
          sidebarTitle: 'Secondary Navigation',
          sidebarLinks: aboutUsfNavLinks.map((l) => ({ ...l, isActive: l.url === '/about-usf' })),
          mainHeading: 'Overview',
          leadParagraph:
            'Founded in 1956, the University of South Florida is rich with tradition, known for our academic excellence, groundbreaking research, service to surrounding communities and wide-ranging student opportunities. Situated in the vibrant Tampa Bay region, USF serves nearly 50,000 students across our main campus in Tampa and a branch campus in St. Petersburg.',
          featuredImage: {
            imageUrl: '/assets/images/medium-bull-statue.jpg',
            position: 'right',
            altText: 'USF bull statue',
          },
          glance: {
            showBox: true,
            boxTitle: 'AT A GLANCE',
            items: [
              { text: 'Founded in 1956' },
              { text: 'Nearly 50,000 students' },
              { text: '14 colleges across three campuses' },
              { text: 'SACSCOC accredited' },
              { text: 'Over 16,000 employees' },
            ],
            footnote: 'Enrollment Data from Drop/Add Fall 2025',
            buttonText: 'Full List of USF Facts',
            buttonUrl: 'https://www.usf.edu/ods/data-tools/facts.aspx',
          },
          sections: [
            {
              heading: 'Strong Academics',
              body:
                'USF offers more than 200 programs from 14 colleges including undergraduate majors, minors and concentrations as well as undergraduate, graduate, specialist and professional degrees. In 2026, U.S. News & World Report recognized USF as a top 50 public university for the eighth consecutive year and as one of the top 30 best values among all public universities in the nation.',
              linkText: 'Explore Our 14 Colleges',
              linkUrl: '/academics/colleges.html',
            },
            {
              heading: 'Research that Matters',
              body:
                'As a member of the Association of American Universities (AAU), USF is now among the top research schools in North America. With $6.6 billion in added income specifically for the Tampa Bay Region, USF supports 76,649 jobs within the region. Our faculty and students are working on real-world problems, conducting research that impacts and improves lives—locally and around the world.',
              linkText: 'Learn About AAU Membership',
              linkUrl:
                'https://usf.edu/news/2023/aau-membership-to-bring-extraordinary-benefits-to-usf-tampa-bay-and-state-of-florida.aspx',
            },
            {
              heading: 'USF Health',
              body:
                'As Tampa Bay’s only academic medical center, USF Health thrives in partnership with Morsani College of Medicine, College of Nursing, College of Public Health, Taneja College of Pharmacy, School of Physical Therapy & Rehabilitation Sciences, Biomedical Sciences Graduate & Postdoctoral Programs, and USF Health’s multispecialty physicians group. Together with Tampa General Hospital, we continue to integrate education, research, and patient care, working toward our shared value: Making Life Better.',
              linkText: 'Visit USF Health',
              linkUrl: 'https://health.usf.edu/',
            },
            {
              heading: 'A Place to Belong and Grow',
              body:
                'At USF, we believe every student will succeed if given the opportunity. Here, students do more than attend class; they get involved, explore ideas, and prepare for their future. From academic support to career planning, we help students reach their goals. We invite you to explore more about our university—in person and online—to discover how you can prosper at USF.',
              linkText: 'Discover Campus Life',
              linkUrl: '/campus-life',
            },
          ],
          calloutBanner: {
            showCallout: true,
            calloutHeading: 'USF joins prestigious AAU',
            calloutDescription:
              "USF’s historic invitation to join the Association of American Universities has taken what many in Tampa Bay have once considered a 'best-kept secret' to an unprecedented new level. Being an AAU member is a tremendous milestone for USF as it formalizes USF's position as a leading research university. As the first public university in Florida to be invited to join the AAU in nearly 40 years, USF is proud to now be one of only two institutions from the State University System of Florida to serve as an AAU member.",
            calloutImageUrl: '/assets/images/about-aau-400x400.jpg',
            calloutLinkUrl:
              'https://www.usf.edu/news/2024/aau-membership-helping-accelerate-usfs-impact.aspx',
            calloutLinkText: 'Read Announcement',
          },
        },
      ],
    })

    // --- C. STUDENT CONSUMER INFORMATION PAGE ---
    const sciBlocks = [
      {
        blockType: 'interiorHero',
        title: 'Student Consumer Information',
        tagline:
          'Learn about the associations, agencies, and governmental entities that accredit, approve and license our institution and programs. Access consumer disclosures, privacy rights, voter registration, and student safety resources.',
        bgImageUrl: '/assets/images/about-hero.jpg',
        backgroundColor: 'evergreen',
        overlay: 'overlay',
        alignment: 'left',
      },
      {
        blockType: 'infoSectionGrid',
        sidebarTitle: 'Secondary Navigation',
        sidebarLinks: aboutUsfNavLinks.map((l) => ({
          ...l,
          isActive: l.url.includes('student-consumer'),
        })),
        mainHeading: 'Student Consumer Information',
        categories: [
          {
            categoryHeading: 'General Information About Our Institution',
            description:
              'Learn about the associations, agencies and governmental entities that accredit, approve and license our institution and programs. Read our articulation agreements and transfer of credit policies posted in current catalogs. Check out how we protect the privacy of student records under FERPA. Access voter registration forms.',
            items: [
              { label: 'Accreditation', url: '/about-usf/accreditation.html' },
              {
                label: 'Articulation Agreements',
                url: 'https://www.usf.edu/undergrad/about-us/usf-articulation-agreements.aspx',
                isExternal: true,
              },
              {
                label: 'Student Records Privacy (FERPA)',
                url: 'https://www.usf.edu/registrar/services/privacy.aspx',
                isExternal: true,
              },
              {
                label: 'Textbook Information',
                url: 'https://www.usf.edu/campus-life/bookstore.aspx',
                isExternal: true,
              },
              {
                label: 'Voter Registration',
                url: 'http://dos.myflorida.com/elections/for-voters/voter-registration/',
                isExternal: true,
              },
            ],
          },
          {
            categoryHeading: 'Student Life & Campus Accessibility',
            description:
              'Find out about student life and activities at our campuses. Learn about the services we provide to ensure that all aspects of university life are accessible to all students. Use our student reporting tool to learn more about our student body.',
            items: [
              { label: 'Tampa Campus Life', url: '/campus-life' },
              {
                label: 'St. Petersburg Campus Life',
                url: 'https://www.stpetersburg.usf.edu/student-life/index.aspx',
                isExternal: true,
              },
              {
                label: 'Students Accessibility Services',
                url: 'https://www.usf.edu/student-affairs/student-accessibility/index.aspx',
                isExternal: true,
              },
              {
                label: 'Student Reporting Tool',
                url: 'https://www.usf.edu/ods/data-tools/index.aspx',
                isExternal: true,
              },
            ],
          },
          {
            categoryHeading: 'Career Services & Post-Graduation Data',
            description:
              'View our career services by USF campus location to see what we offer our students during and after enrollment. Peruse the types of graduate and professional education.',
            items: [
              {
                label: 'Tampa Campus Career Services',
                url: 'https://www.usf.edu/career-services/',
                isExternal: true,
              },
              {
                label: 'St. Petersburg Career Center',
                url: 'https://www.stpetersburg.usf.edu/career-center/',
                isExternal: true,
              },
              {
                label: 'USF Alumni Career Network',
                url: 'https://www.usfalumni.org/',
                isExternal: true,
              },
            ],
          },
          {
            categoryHeading: 'Health, Safety & Campus Security',
            description:
              'We provide an array of services and information to help keep you safe and healthy on all USF campuses.',
            items: [
              {
                label: 'Annual Campus Security & Fire Safety Report (Clery Act)',
                url: 'https://www.usf.edu/administrative-services/university-police/your-safety/clery.aspx',
                isExternal: true,
              },
              {
                label: 'Emergency Notification System (USF Alerts)',
                url: 'https://www.usf.edu/usfalerts',
                isExternal: true,
              },
              {
                label: 'Student Health & Wellness Services',
                url: 'https://www.usf.edu/student-affairs/student-health-services/',
                isExternal: true,
              },
            ],
          },
          {
            categoryHeading: 'Student Financial Assistance',
            description:
              'Contact our financial aid offices to learn about federal, state and institutional aid programs, application procedures, cost of attendance, and eligibility criteria.',
            items: [
              {
                label: 'University Financial Aid Offices Contact',
                url: '/financial-aid',
              },
              {
                label: 'Net Price & Cost of Attendance Calculator',
                url: '/financial-aid/cost-of-attendance',
              },
              {
                label: 'Federal Student Aid Ombudsman',
                url: 'https://studentaid.gov/feedback-ombudsman/disputes/prepare',
                isExternal: true,
              },
            ],
          },
        ],
      },
    ]

    pagesToSeed.push({
      title: 'Student Consumer Information',
      slug: 'about-usf/student-consumer-information',
      metaDescription:
        'Access all student consumer disclosures, accreditation details, voter registration, FERPA privacy policies, and campus security information for USF.',
      breadcrumbs: [
        { label: 'USF Home', url: '/' },
        { label: 'About USF', url: '/about-usf' },
        { label: 'Student Consumer Information' },
      ],
      layout: sciBlocks,
    })

    // Also seed with .html slug alias so either link works
    pagesToSeed.push({
      title: 'Student Consumer Information',
      slug: 'about-usf/student-consumer-information.html',
      metaDescription:
        'Access all student consumer disclosures, accreditation details, voter registration, FERPA privacy policies, and campus security information for USF.',
      breadcrumbs: [
        { label: 'USF Home', url: '/' },
        { label: 'About USF', url: '/about-usf' },
        { label: 'Student Consumer Information' },
      ],
      layout: sciBlocks,
    })

    // --- D. ACADEMICS PAGE (/academics) ---
    pagesToSeed.push({
      title: 'Academics',
      slug: 'academics',
      metaDescription:
        'Explore more than 200 undergraduate and graduate academic programs across 14 colleges at the University of South Florida.',
      breadcrumbs: [
        { label: 'USF Home', url: '/' },
        { label: 'Academics' },
      ],
      layout: [
        {
          blockType: 'interiorHero',
          title: 'Academics at USF',
          tagline:
            'Preparing students for high-demand careers through over 200 undergraduate and graduate programs across 14 prestigious colleges.',
          bgImageUrl: '/assets/images/about-hero.jpg',
          backgroundColor: 'evergreen',
          overlay: 'overlay',
          alignment: 'left',
        },
        {
          blockType: 'sidebarPageLayout',
          sidebarTitle: 'Academics Navigation',
          sidebarLinks: [
            { label: 'Overview', url: '/academics', isActive: true },
            { label: 'Colleges', url: '/academics/colleges.html' },
            { label: 'Undergraduate Majors', url: 'https://www.usf.edu/majors', isExternal: true },
            { label: 'Graduate Programs', url: 'https://www.usf.edu/gradprograms', isExternal: true },
            { label: 'Courses and Calendars', url: '/academics/courses-calendar.html' },
            { label: 'Undergraduate and Graduate Studies', url: '/academics/undergraduate-graduate-studies.html' },
            { label: 'Continuing Education', url: '/continuing-education/lifelong-learning' },
          ],
          mainHeading: 'Excellence in Education',
          leadParagraph:
            'At USF, academic excellence is paired with experiential learning, faculty mentorship, and research opportunities that prepare students to solve grand challenges in our communities and around the world.',
          featuredImage: {
            imageUrl: '/assets/images/student.jpeg',
            position: 'right',
            altText: 'USF classroom and laboratory learning',
          },
          glance: {
            showBox: true,
            boxTitle: 'ACADEMIC HIGHLIGHTS',
            items: [
              { text: 'Top 50 Public University for 8 consecutive years' },
              { text: '14 Colleges across Tampa, St. Petersburg & Sarasota-Manatee' },
              { text: '200+ Undergraduate & Graduate Degree Programs' },
              { text: 'Top 30 Best Values in America (U.S. News)' },
            ],
            footnote: 'Source: U.S. News & World Report 2026',
            buttonText: 'Explore All Majors',
            buttonUrl: 'https://catalog.usf.edu/',
          },
          sections: [
            {
              heading: '14 Distinguished Colleges',
              body:
                'From the Morsani College of Medicine and the Muma College of Business to the College of Engineering and College of the Arts, our academic units offer innovative curricula tailored to the workforce of tomorrow.',
              linkText: 'View All Colleges',
              linkUrl: '/academics/colleges.html',
            },
            {
              heading: 'Undergraduate & Graduate Studies',
              body:
                'Whether you are an incoming freshman embarking on your undergraduate journey or a doctoral candidate advancing groundbreaking research, USF provides extensive academic advising, tutoring, and career pathways.',
              linkText: 'Learn More',
              linkUrl: '/academics/undergraduate-graduate-studies.html',
            },
          ],
          calloutBanner: {
            showCallout: true,
            calloutHeading: 'USF joins prestigious AAU',
            calloutDescription:
              'Being an AAU member formalizes USF’s position as a premier national research university and Florida’s fastest-rising institution of higher learning.',
            calloutImageUrl: '/assets/images/about-aau-400x400.jpg',
            calloutLinkUrl:
              'https://www.usf.edu/news/2024/aau-membership-helping-accelerate-usfs-impact.aspx',
            calloutLinkText: 'Read Announcement',
          },
        },
      ],
    })

    // --- E. CAMPUS LIFE PAGE (/campus-life) ---
    pagesToSeed.push({
      title: 'Campus Life',
      slug: 'campus-life',
      metaDescription:
        'From sunny campus lawns and championship athletics to vibrant arts and over 600 student organizations, there’s never a dull moment at USF.',
      breadcrumbs: [
        { label: 'USF Home', url: '/' },
        { label: 'Campus Life' },
      ],
      layout: [
        {
          blockType: 'interiorHero',
          title: 'Campus Life',
          tagline:
            'From sunny campus lawns and championship athletics to vibrant arts and over 600 student organizations, there’s never a dull moment at USF.',
          bgImageUrl: '/assets/images/about-hero.jpg',
          backgroundColor: 'evergreen',
          overlay: 'overlay',
          alignment: 'left',
        },
        {
          blockType: 'liveLife',
          heading: 'Live the Bulls Life',
          subtitle:
            'With sunny Florida weather year-round, vibrant student recreation facilities, Greek life, and cultural arts, USF offers an unparalleled student experience.',
          buttonText: 'Watch more videos',
          buttonUrl: 'https://www.youtube.com/usfchannel',
          bgImageUrl: '/assets/images/bull-statue-cropped.jpg',
          backgroundColor: 'white',
        },
        {
          blockType: 'builtForFuture',
          headline: 'Get Involved and Connect',
          body:
            'Join any of our 600+ student organizations, attend Bulls basketball and football game-days, or participate in intramural sports in our modern recreation complexes.',
          imageUrl: '/assets/images/hoco-26-tb.jpeg',
          backgroundColor: 'sand',
          links: [
            { label: 'Explore Student Organizations (BullsConnect)', url: 'https://bullsconnect.usf.edu/' },
            { label: 'Housing & Residential Communities', url: '/campus-life/housing.html' },
            { label: 'Dining on Campus', url: '/campus-life/dining.html' },
            { label: 'USF Recreation & Fitness', url: '/campus-life/recreation.html' },
          ],
        },
      ],
    })

    // --- F. LOCATIONS PAGE (/locations) ---
    pagesToSeed.push({
      title: 'Locations',
      slug: 'locations',
      metaDescription:
        'Explore the University of South Florida campuses in Tampa, St. Petersburg, and Sarasota-Manatee, plus USF Health locations across the Tampa Bay region.',
      breadcrumbs: [
        { label: 'USF Home', url: '/' },
        { label: 'Locations' },
      ],
      layout: [
        {
          blockType: 'interiorHero',
          title: 'Campuses and Locations',
          tagline:
            'The University of South Florida serves nearly 50,000 students across three dynamic campuses in the Tampa Bay region, plus USF Health facilities.',
          bgImageUrl: '/assets/images/about-hero.jpg',
          backgroundColor: 'evergreen',
          overlay: 'overlay',
          alignment: 'left',
        },
        {
          blockType: 'oneUsf',
          heading: 'We are One USF',
          quote:
            'Located in the vibrant Tampa Bay region, USF campuses and USF Health connect to serve nearly 50,000 students across Tampa, St. Petersburg, and beyond.',
          backgroundColor: 'usfgreen',
          backgroundPattern: 'gradient-left',
        },
        {
          blockType: 'trendingHighlights',
          heading: 'Plan Your Campus Visit',
          backgroundColor: 'white',
          cards: [
            {
              badge: 'Tampa',
              title: 'Tampa Campus Tour',
              excerpt: 'Experience our vibrant, 1,500-acre flagship campus in the heart of Tampa Bay.',
              imageUrl: '/assets/images/usftpa.jpeg',
              linkUrl: '/locations/tampa-campus.html',
            },
            {
              badge: 'St. Petersburg',
              title: 'St. Petersburg Campus Tour',
              excerpt: 'Discover our scenic waterfront campus steps from downtown St. Pete’s arts and innovation district.',
              imageUrl: '/assets/images/usfsp-campus.jpeg',
              linkUrl: '/locations/stpetersburg-campus.html',
            },
            {
              badge: 'USF Health',
              title: 'USF Health & Morsani College',
              excerpt: 'Explore state-of-the-art medical education and clinical research facilities in downtown Tampa.',
              imageUrl: '/assets/images/one-usf-health.jpg',
              linkUrl: 'https://health.usf.edu/',
            },
          ],
        },
      ],
    })

    // --- G. SEED ALL REMAINING PROTOTYPE PAGES WITH STRUCTURED BLOCKS ---
    const protoPages = getAllPrototypePages()
    const seededSlugs = new Set(pagesToSeed.map((p) => p.slug))

    for (const protoPage of protoPages) {
      if (seededSlugs.has(protoPage.slug)) continue

      const cleanTitle = protoPage.title.replace(' | University of South Florida', '')
      const cleanDesc = protoPage.metaDescription || `Explore ${cleanTitle} at the University of South Florida.`

      pagesToSeed.push({
        title: cleanTitle,
        slug: protoPage.slug,
        metaDescription: cleanDesc,
        breadcrumbs: protoPage.breadcrumbs,
        layout: [
          {
            blockType: 'interiorHero',
            title: cleanTitle,
            tagline: cleanDesc,
            bgImageUrl: '/assets/images/about-hero.jpg',
            backgroundColor: 'evergreen',
            overlay: 'overlay',
            alignment: 'left',
          },
          {
            blockType: 'sidebarPageLayout',
            sidebarTitle: 'Secondary Navigation',
            sidebarLinks: aboutUsfNavLinks.map((l) => ({
              ...l,
              isActive: l.url.includes(protoPage.slug) || protoPage.slug.includes(l.url.replace('/about-usf/', '')),
            })),
            mainHeading: cleanTitle,
            leadParagraph: cleanDesc,
            featuredImage: {
              imageUrl: '/assets/images/medium-bull-statue.jpg',
              position: 'right',
              altText: cleanTitle,
            },
            sections: [
              {
                heading: `About ${cleanTitle}`,
                body:
                  'The University of South Florida is dedicated to student success and empowering individuals to maximize their potential for lifelong achievement. We invite you to explore more about our programs and opportunities.',
                linkText: 'Explore More at USF',
                linkUrl: '/about-usf',
              },
            ],
            calloutBanner: {
              showCallout: true,
              calloutHeading: 'USF joins prestigious AAU',
              calloutDescription:
                'Being an AAU member formalizes USF’s position as a leading research university and Florida’s fastest-rising institution of higher learning.',
              calloutImageUrl: '/assets/images/about-aau-400x400.jpg',
              calloutLinkUrl:
                'https://www.usf.edu/news/2024/aau-membership-helping-accelerate-usfs-impact.aspx',
              calloutLinkText: 'Read Announcement',
            },
          },
        ],
      })
    }

    // --- SAVE TO PAYLOAD CMS DATABASE ---
    console.log(`📄 Seeding ${pagesToSeed.length} modular, block-based pages into Payload CMS...`)

    for (const page of pagesToSeed) {
      const existing = await payload.find({
        collection: 'pages',
        where: { slug: { equals: page.slug } },
        limit: 1,
      })

      if (existing.totalDocs === 0) {
        await payload.create({
          collection: 'pages',
          data: page,
        })
        console.log(`✅ Page created with blocks: ${page.title} (/${page.slug})`)
      } else {
        await payload.update({
          collection: 'pages',
          id: existing.docs[0].id,
          data: {
            title: page.title,
            slug: page.slug,
            metaDescription: page.metaDescription,
            breadcrumbs: page.breadcrumbs,
            layout: page.layout,
          },
        })
        console.log(`✅ Page updated with blocks: ${page.title} (/${page.slug})`)
      }
    }

    // 7. Seed News Collection
    console.log('📰 Verifying News Collection...')
    const newsArticles = [
      {
        title: 'USF researchers discover new compound targeting treatment-resistant cancer cells',
        slug: 'cancer-research-breakthrough',
        category: 'Research & Innovation',
        excerpt: 'Breakthrough discovery led by USF Health scientists could open new pathways for targeted therapies.',
        publishedAt: new Date('2026-10-15T10:00:00Z').toISOString(),
        author: 'USF Health Communications',
        status: 'published',
      },
      {
        title: 'USF lands record $775M in research funding for FY 2026',
        slug: 'record-research-funding-2026',
        category: 'Research & Innovation',
        excerpt: 'University hits historic high in research awards, propelling innovation across science and technology.',
        publishedAt: new Date('2026-09-28T09:30:00Z').toISOString(),
        author: 'USF Research News',
        status: 'published',
      },
      {
        title: 'Ground broken on state-of-the-art on-campus stadium set for 2027 kickoff',
        slug: 'stadium-groundbreaking',
        category: 'Athletics',
        excerpt: 'Bulls Nation celebrates a momentous milestone as construction officially begins on the new stadium.',
        publishedAt: new Date('2026-10-02T14:00:00Z').toISOString(),
        author: 'USF Athletics',
        status: 'published',
      },
      {
        title: 'USF rises to Top 46 among public universities in latest national rankings',
        slug: 'us-news-top-50-ranking',
        category: 'Campus News',
        excerpt: 'U.S. News & World Report highlights USF’s trajectory as America’s fastest-rising university.',
        publishedAt: new Date('2026-09-18T11:15:00Z').toISOString(),
        author: 'University Communications',
        status: 'published',
      },
    ]

    for (const article of newsArticles) {
      const existing = await payload.find({
        collection: 'news',
        where: { slug: { equals: article.slug } },
        limit: 1,
      })

      if (existing.totalDocs === 0) {
        await payload.create({
          collection: 'news',
          data: article as any,
        })
      }
    }

    // 8. Seed Events Collection
    console.log('📅 Verifying Events Collection...')
    const eventsList = [
      {
        title: 'USF Homecoming Week 2026',
        slug: 'usf-homecoming-week-2026',
        category: 'Campus Life',
        startDate: new Date('2026-10-12T09:00:00Z').toISOString(),
        endDate: new Date('2026-10-18T22:00:00Z').toISOString(),
        timeString: 'All Day',
        location: 'Tampa Campus',
        featured: true,
      },
      {
        title: 'Graduate School Open House',
        slug: 'graduate-school-open-house',
        category: 'Academic',
        startDate: new Date('2026-11-15T14:00:00Z').toISOString(),
        endDate: new Date('2026-11-15T17:00:00Z').toISOString(),
        timeString: '2:00 PM - 5:00 PM',
        location: 'Marshall Student Center & Online',
        featured: true,
      },
      {
        title: "President's Distinguished Lecture Series",
        slug: 'presidents-distinguished-lecture-series',
        category: 'Arts & Culture',
        startDate: new Date('2026-12-03T18:30:00Z').toISOString(),
        endDate: new Date('2026-12-03T20:30:00Z').toISOString(),
        timeString: '6:30 PM - 8:30 PM',
        location: 'USF School of Music Concert Hall',
        featured: true,
      },
    ]

    for (const ev of eventsList) {
      const existing = await payload.find({
        collection: 'events',
        where: { slug: { equals: ev.slug } },
        limit: 1,
      })

      if (existing.totalDocs === 0) {
        await payload.create({
          collection: 'events',
          data: ev as any,
        })
      }
    }

    console.log('🎉 Seeding successfully completed! All pages are now 100% modular and block-based.')
  } catch (err: any) {
    console.error('❌ Error during seeding:', err)
    if (err?.data) {
      console.error('Data error details:', JSON.stringify(err.data, null, 2))
    }
    process.exit(1)
  }
}

if (process.argv[1]?.includes('seed')) {
  seed().then(() => process.exit(0))
}
