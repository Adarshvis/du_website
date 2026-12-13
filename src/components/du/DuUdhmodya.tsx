/**
 * Built-in Udhmodya Foundation page (/udhmodya-foundation):
 * Section-8 startup incubator overview, Vision & Mission, 7 Core Values, programmes & contact.
 */
import React from 'react'
import { A } from './lib'
import { BrandIcon, Icon } from './DuIcons'
import { ExtIcon } from './ExtIcon'

const SIDE_LINKS = [
  { label: 'Udhmodya Foundation', url: '/udhmodya-foundation' },
  { label: 'University of Delhi Foundation', url: '/university-of-delhi-foundation' },
  { label: 'Jobs & Opportunities', url: '/careers' },
  { label: 'Opportunities / Scholarships', url: '/opportunities-scholarships' },
  { label: 'Fellowships', url: '/fellowship' },
  { label: 'Internal Quality Assurance Cell', url: '/internal-quality-assurance-cell-iqac' },
  { label: 'DU - NAAC', url: '/about-du/du-naac' },
]

const SOCIALS: { name: 'facebook' | 'x' | 'instagram' | 'linkedin'; label: string; url: string }[] = [
  { name: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=100090392176977&mibextid=ZbWKwL' },
  { name: 'x', label: 'X (Twitter)', url: 'https://twitter.com/udhmodya' },
  { name: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/udhmodya_foundation/' },
  { name: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/udhmodya-foundation-du-391671267' },
]

const CORE_VALUES = [
  {
    title: 'Fostering a culture of innovation',
    text: 'Promoting a culture of innovation and creativity, encouraging out-of-the-box ideas and experimentation.',
  },
  {
    title: 'Envisioning a community of startups',
    text: 'Building an inclusive and diverse community of startups and entrepreneurs where collaboration, knowledge sharing, and mentorship are valued.',
  },
  {
    title: 'Driving economic growth',
    text: 'Boosting national economic growth through successful startups and innovative products and services contributing toward India’s $5 trillion economy goal.',
  },
  {
    title: 'Connecting startups with resources',
    text: 'Facilitating a network of investors, industry experts, and key stakeholders to help startups secure funding, partnerships, and strategic resources.',
  },
  {
    title: 'Hybrid incubation facilities',
    text: 'Providing shared office space and laboratories so incubated startups can collaborate and access infrastructure in both physical and virtual modes.',
  },
  {
    title: 'Mentorship & advisory guidance',
    text: 'Delivering expert mentorship, coaching, and business advisory to refine ideas, build teams, validate business models, and navigate growth.',
  },
  {
    title: 'Catalyst for entrepreneurship',
    text: 'Serving as a catalyst for innovation and entrepreneurship across the University and the broader startup ecosystem.',
  },
]

const REPORT_PHOTOS = [
  { src: '/api/du-media/file/DUF_1-1.JPG', alt: 'Udhmodya Foundation World IP Rights Day webinar session at Kanad Bhawan' },
  { src: '/api/du-media/file/DUF_2-1.JPG', alt: 'Keynote speaker Ms. Roma Arora addressing participants at the Udhmodya Foundation IPR webinar' },
  { src: '/api/du-media/file/DUF_3-1.JPG', alt: 'Deans, Principals, faculty and students participating in the IPR Day webinar' },
]

export function DuUdhmodyaBlock() {
  return (
    <div className="du-article-page">
      <section className="du-art-hero">
        <div className="wrap">
          <p className="du-art-hero__kicker">Important Links · Section-8 Company</p>
          <h1>Udhmodya Foundation</h1>
          <p className="du-art-hero__lead">
            A Section-8 entrepreneurial incubator of the University of Delhi supporting students, faculty, and budding founders from ideation to acceleration.
          </p>
        </div>
      </section>

      <div className="wrap du-art-grid">
        <div className="du-art-main duf">
          <section className="duf-intro" aria-label="About Udhmodya Foundation">
            <div className="duf-emblem udm-emblem">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/api/du-media/file/udhmodya-1.png" alt="Udhmodya Foundation logo" loading="eager" />
            </div>
            <div className="duf-intro__body">
              <span className="duf-badge">Innovation &amp; Startup Incubation · DU</span>
              <h2>About the Foundation</h2>
              <p>
                The word <em>Udhmodya</em> symbolises the rising Sun embarking on a journey to success through innovation. Established as a Section-8 company by the University of Delhi, its core objective is to drive innovation by supporting entrepreneurs to ideate, collaborate, develop, and scale their startups.
              </p>
              <p>
                From early-stage ideation to acceleration, Udhmodya extends resource support including seed money, infrastructure, co-working spaces, networking, mentorship, training, and multidisciplinary cohorts bridging the University and industry.
              </p>
              <div className="duf-actions">
                <a className="btn btn--primary" href="https://udhmodyadu.in/" target="_blank" rel="noopener noreferrer">
                  Visit udhmodyadu.in <ExtIcon />
                </a>
                <a
                  className="btn btn--outline"
                  href="https://www.du.ac.in/index.php?mact=News,cntnt01,detail,0&cntnt01articleid=11215&cntnt01returnid=219"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Viksit Bharat 2047 Special Call <ExtIcon />
                </a>
              </div>
              <div className="udm-socials" aria-label="Udhmodya Foundation social channels">
                <span>Follow Udhmodya:</span>
                {SOCIALS.map((s) => (
                  <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Udhmodya Foundation on ${s.label}`} title={s.label}>
                    <BrandIcon platform={s.name} size={15} />
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section className="duf-sec" aria-label="Vision and Mission">
            <div className="udm-vm">
              <div className="udm-vm__card udm-vm__card--purple">
                <span className="udm-vm__lbl">Vision Statement</span>
                <p>“To create and empower a dynamic entrepreneurial ecosystem where ideas inspire, innovate and sustain.”</p>
              </div>
              <div className="udm-vm__card">
                <span className="udm-vm__lbl">Mission Statement</span>
                <p>“Support and nurture new and early-stage enterprises to help them become successful and sustainable.”</p>
              </div>
            </div>
          </section>

          <section className="duf-sec" aria-labelledby="udm-values-h">
            <h2 id="udm-values-h">Core Values of the Foundation</h2>
            <div className="duf-cards">
              {CORE_VALUES.map((v, i) => (
                <article key={v.title} className="duf-card">
                  <span className="duf-card__num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="duf-sec" aria-labelledby="udm-prog-h">
            <h2 id="udm-prog-h">Programmes &amp; Initiatives</h2>
            <div className="udm-posters">
              <article className="udm-poster">
                <a
                  className="udm-poster__img"
                  href="/api/du-media/file/19032024_VC-Interns-for-Udhmodya-Foundation-2.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/api/du-media/file/19032024_VC-Interns-for-Udhmodya-Foundation-2.jpg"
                    alt="VC Internship Scheme poster for Udhmodya Foundation, University of Delhi"
                    loading="lazy"
                  />
                </a>
                <div className="udm-poster__body">
                  <h3>VC Internship for Udhmodya Foundation</h3>
                  <p>
                    Vice Chancellor Internship Scheme for students at Udhmodya Foundation, University of Delhi.
                  </p>
                  <a
                    href="/api/du-media/file/19032024_VC-Interns-for-Udhmodya-Foundation-2.jpg"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Full Poster <ExtIcon />
                  </a>
                </div>
              </article>

              <article className="udm-poster">
                <a
                  className="udm-poster__img"
                  href="/api/du-media/file/09082023_udit-1.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/api/du-media/file/09082023_udit-1.jpg"
                    alt="UDIT Udhmodya Incubation and Training Program poster"
                    loading="lazy"
                  />
                </a>
                <div className="udm-poster__body">
                  <h3>UDIT Incubation &amp; Training Program</h3>
                  <p>
                    Udhmodya Incubation and Training (UDIT) structured programme supporting early-stage student and faculty ventures.
                  </p>
                  <a href="/api/du-media/file/09082023_udit-1.jpg" target="_blank" rel="noopener noreferrer">
                    View Full Poster <ExtIcon />
                  </a>
                </div>
              </article>
            </div>
          </section>

          <section className="duf-sec" aria-labelledby="udm-ipr-h">
            <h2 id="udm-ipr-h">World Intellectual Property Rights Day Webinar</h2>
            <div className="udm-report">
              <p>
                On <strong>26 April 2023</strong>, Udhmodya Foundation organised a webinar on <em>IP Creation, Protection and Commercialization</em> titled <strong>“Women and IP: Accelerating Innovation and Creativity”</strong> from the 5th Floor, Maharishi Kanad Bhawan, University of Delhi.
              </p>
              <p>
                Chaired by Dr. Abhishek Tandon, Jt. CEO of Udhmodya Foundation, with Ms. Roma Arora, Head of Intellectual Property at Havells India Limited as keynote speaker, the session drew over 70 participants including faculty, students, Deans, and College Principals.
              </p>
              <div className="udm-gallery">
                {REPORT_PHOTOS.map((p) => (
                  <a key={p.src} href={p.src} target="_blank" rel="noopener noreferrer" className="udm-gallery__item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt={p.alt} loading="lazy" />
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section className="duf-sec" aria-labelledby="udm-contact-h">
            <h2 id="udm-contact-h">Contact Udhmodya Foundation</h2>
            <div className="duf-contact">
              <div className="duf-contact__row">
                <Icon name="users" size={20} />
                <div>
                  <strong>Coordinator</strong>
                  <p>Dr. Sanjay Kumar — Manager, Udhmodya Foundation</p>
                </div>
              </div>
              <div className="duf-contact__row">
                <Icon name="phone" size={20} />
                <div>
                  <strong>Mobile</strong>
                  <p>
                    <a href="tel:8826784646">8826784646</a>
                  </p>
                </div>
              </div>
              <div className="duf-contact__row">
                <Icon name="mail" size={20} />
                <div>
                  <strong>Email</strong>
                  <p>
                    <a href="mailto:operations@uf.du.ac.in">operations@uf.du.ac.in</a>
                  </p>
                </div>
              </div>
              <div className="duf-contact__row">
                <Icon name="map-pin" size={20} />
                <div>
                  <strong>Office</strong>
                  <p>5th Floor, Maharishi Kanad Bhawan, University of Delhi, Delhi-110007</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="du-art-side" aria-label="Important Links">
          <div className="du-sidecard">
            <h2>Important Links</h2>
            <ul>
              {SIDE_LINKS.map((l) => {
                const active = l.url === '/udhmodya-foundation'
                return (
                  <li key={l.url}>
                    <A href={l.url} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
                      {l.label}
                    </A>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
