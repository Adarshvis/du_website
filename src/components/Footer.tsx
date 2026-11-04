'use client'

import React from 'react'
import Link from 'next/link'
import type { Footer as FooterType } from '@/payload-types'

export type FooterProps = {
  footerData?: FooterType | Partial<FooterType> | null
}

export const Footer: React.FC<FooterProps> = ({ footerData }) => {
  const address = footerData?.address || '4202 E. Fowler Avenue\nTampa, FL 33620, USA'
  const phone = footerData?.phone || '813-974-2011'
  const socials = footerData?.socialLinks || {
    facebook: 'https://facebook.com/USouthFlorida',
    twitter: 'https://twitter.com/USouthFlorida',
    instagram: 'https://www.instagram.com/usouthflorida',
    youtube: 'https://www.youtube.com/usfchannel',
    linkedin: 'https://www.linkedin.com/school/university-of-south-florida/',
  }

  const defaultNavLinks = [
    { label: 'About USF', url: '/about-usf' },
    { label: 'Academics', url: '/academics' },
    { label: 'Admissions', url: '/admissions' },
    { label: 'Locations', url: '/locations' },
    { label: 'Campus Life', url: '/campus-life' },
    { label: 'Research', url: '/research' },
    { label: 'Administrative Units', url: '/about-usf/administrative-units.html' },
    { label: 'Regulations & Policies', url: '/regulations-policies' },
    { label: 'Human Resources', url: '/hr' },
    { label: 'Work at USF', url: 'https://jobs.usf.edu/' },
    { label: 'Emergency & Safety', url: '/public-safety/emergency-management' },
    { label: 'Title IX', url: '/title-ix' },
    { label: 'USF Health', url: 'https://health.usf.edu/' },
    { label: 'USF Athletics', url: 'https://gousfbulls.com/' },
    { label: 'USF Alumni', url: '/about-usf/alumni.html' },
    { label: 'Support USF', url: 'https://giving.usf.edu/' },
    { label: 'USF Libraries', url: '/academics/libraries.html' },
    { label: 'USF World', url: '/world' },
  ]

  const legalLinks = footerData?.legalLinks || [
    { label: 'Privacy', url: '/about-usf/about-this-site.html' },
    { label: 'Site Map', url: '/about-usf' },
    { label: 'Contact USF', url: '/about-usf/visit-usf.html' },
    { label: 'Visit USF', url: '/about-usf/visit-usf.html' },
    { label: 'Accessibility', url: '/about-usf/about-this-site.html#accessibility' },
  ]

  return (
    <footer className="footer--map">
      <div className="footer__inner container">
        <div className="footer__content">
          <Link className="footer__logo-link" href="/" aria-label="USF Home">
            <span className="u-hidden">University of South Florida</span>
            <span className="footer__logo u-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 884.46 149.99" aria-hidden="true">
                <path d="M165,23.16c0-3.25,3-13.11,3-13.11s-18.31,10.78-18.31,23c0,8.55,5.41,13.64,5.41,15.77,0,2.55-11.07,7.64-44.19,7.64L86.74,96.53l-8.26,5.3-10,18.89H49.71l11.4-18.52-2.73-5.79L85.8,55.29c-42.86,0-48.43-5.15-48.43-6C37.37,46.86,56,38.36,56,23.94c0-6.69-6.62-14.73-6.62-14.73C46.22,37.2,3.93,30.52,3.93,62.29c0,13,15.83,18.58,31.45,19.69l-5.32,8c-2,3-.43,6.38,2.05,11.38l-10.5,16.85s-4.84,3.48-5.89,5.51c-2.19,4.29,2.34,10.7,9.54,22.5H76.45c17.21-9.73,24.3-13.73,24.3-17.79l-.29-4.24,9.84-17.2c2.57-1.17,8.9-4.37,11.57-8.71l9-14.63c25.7-.48,52.63-10.78,52.63-32.82C183.49,35.93,165,34,165,23.16M129,80.35l-9.93,16.16c-2.71,4.42-11.08,7.86-11.08,7.86l-10.88,19,.36,4.9c.15,2.65-16.84,11.69-22,14.69H27.13c-1.76-3-10-14.81-8.5-17.78.6-1.15,3-2.82,5.47-4.8l11.76-18.9c-2.47-5-4.18-8.07-3.07-9.73L41.4,78.91c-9.69,0-34.19-2.33-34.19-16.62,0-26.4,37.32-25.12,43.34-45.37a14.6,14.6,0,0,1,2.19,7c0,13.52-18.68,19.73-18.68,25.25,0,7.71,26,9.39,45.59,9.39l-25,37.55L57.38,102,43.83,124H70.42L81,104.13l8.19-5.25L112.7,59.76c32,0,45.62-5.2,45.62-10.93,0-3.81-5.41-7.77-5.41-15.77s9.45-14.85,9.45-14.85c-4.82,18.11,17.84,18.1,17.84,32.57C180.2,71.15,153,80.35,129,80.35" style={{ fill: '#fff' }} />
                <path d="M168.87,23.16c0-5.78,5.71-22.86,5.71-22.86s-28.89,16-28.89,32.76c0,8.07,4.63,14.75,4.63,14.75-8.48,3.93-25.38,4.74-41.7,4.74L83.85,93.72,75.5,99.09,66.08,116.8H56.74l8.83-14.36-2.69-5.7L93.14,51.37c-34.29,0-41.38-1.09-49.08-3.06,0,0,15.9-10.16,15.9-24.37C60,14.49,48.05,0,48.05,0L43.63,14.87C38.85,31,0,30.8,0,62.29,0,76.08,13.18,82.88,28.51,85.18L26.8,87.74c-2.88,4.3-1.37,8.71.83,13.33l-9,14.42s-4.93,3.44-6.42,6.37c-3.07,6.06.92,12.41,10.8,28.13H77.66c21.44-12.12,27-15.26,27-22.11,0-.06-.11-1.51-.2-2.83L113.09,110c3.42-1.68,9.27-5,12.12-9.69l7.88-12.82c26.9-1.07,54.33-12.63,54.33-36.68,0-16.33-18.55-20.41-18.55-27.62m-38,60.43-9,14.64c-2.67,4.34-9,7.54-11.57,8.71l-9.84,17.2.29,4.24c0,4.05-7.09,8.07-24.3,17.79H25.26c-7.21-11.8-11.73-18.21-9.54-22.5,1-2,5.89-5.51,5.89-5.51L32.1,101.31c-2.47-5-4.08-8.35-2-11.38l5.32-8C19.75,80.87,3.92,75.3,3.92,62.29c0-31.77,42.3-25.09,45.49-53.08,0,0,6.62,8,6.62,14.73,0,14.42-18.66,22.92-18.66,25.33,0,.88,5.57,6,48.43,6L58.38,96.41l2.73,5.78-11.4,18.53H68.44l10-18.89,8.26-5.3,24.1-40.06C144,56.47,155,51.38,155,48.83c0-2.13-5.41-7.22-5.41-15.76,0-12.24,18.31-23,18.31-23s-3,9.86-3,13.11c0,10.86,18.53,12.77,18.53,27.62,0,22-26.93,32.34-52.63,32.81" style={{ fill: '#cfc493' }} />
                <path d="M162.36,18.21s-9.45,6.93-9.45,14.85,5.41,12,5.41,15.77c0,5.73-13.65,10.93-45.62,10.93L89.17,98.88,81,104.14,70.42,124H43.83l13.55-22-2.77-5.86,25-37.55c-19.63,0-45.59-1.68-45.59-9.39,0-5.52,18.68-11.73,18.68-25.25a14.6,14.6,0,0,0-2.19-7c-6,20.25-43.34,19-43.34,45.37,0,14.29,24.5,16.62,34.19,16.62L32.79,91.76c-1.11,1.66.6,4.69,3.07,9.73L24.1,120.39c-2.49,2-4.87,3.65-5.47,4.8-1.53,3,6.74,14.77,8.5,17.78H75.44c5.18-3,22.17-12,22-14.69l-.36-4.9,10.88-19s8.37-3.44,11.08-7.86L129,80.35c24,0,51.21-9.2,51.21-29.57,0-14.47-22.66-14.46-17.84-32.57" style={{ fill: '#006747' }} />
              </svg>
            </span>
          </Link>
          <div className="footer__contact">
            <div className="footer__address">
              <p>
                {address.split('\n').map((line, i) => (
                  <React.Fragment key={i}>
                    {line}
                    <br />
                  </React.Fragment>
                ))}
                {phone}
              </p>
            </div>
            <div className="footer__social">
              <p>Connect with us:</p>
              <ul className="footer__social-list" role="list">
                {socials.facebook && (
                  <li>
                    <a target="_blank" rel="noopener noreferrer" href={socials.facebook}>
                      <span className="footer__social-icon footer__social-icon--facebook u-icon">
                        <span className="u-hidden">Facebook</span>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                          <path fill="currentColor" d="M576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 440 146.7 540.8 258.2 568.5L258.2 398.2L205.4 398.2L205.4 320L258.2 320L258.2 286.3C258.2 199.2 297.6 158.8 383.2 158.8C399.4 158.8 427.4 162 438.9 165.2L438.9 236C432.9 235.4 422.4 235 409.3 235C367.3 235 351.1 250.9 351.1 292.2L351.1 320L434.7 320L420.3 398.2L351 398.2L351 574.1C477.8 558.8 576 450.9 576 320z" />
                        </svg>
                      </span>
                    </a>
                  </li>
                )}
                {socials.twitter && (
                  <li>
                    <a target="_blank" rel="noopener noreferrer" href={socials.twitter}>
                      <span className="footer__social-icon footer__social-icon--x u-icon">
                        <span className="u-hidden">X</span>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                          <path fill="currentColor" d="M453.2 112L523.8 112L369.6 288.2L551 528L409 528L297.7 382.6L170.5 528L99.8 528L264.7 339.5L90.8 112L236.4 112L336.9 244.9L453.2 112zM428.4 485.8L467.5 485.8L215.1 152L173.1 152L428.4 485.8z" />
                        </svg>
                      </span>
                    </a>
                  </li>
                )}
                {socials.youtube && (
                  <li>
                    <a target="_blank" rel="noopener noreferrer" href={socials.youtube}>
                      <span className="footer__social-icon footer__social-icon--youtube u-icon">
                        <span className="u-hidden">YouTube</span>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                          <path fill="currentColor" d="M581.7 188.1C575.5 164.4 556.9 145.8 533.4 139.5C490.9 128 320.1 128 320.1 128C320.1 128 149.3 128 106.7 139.5C83.2 145.8 64.7 164.4 58.4 188.1C47 231 47 320.4 47 320.4C47 320.4 47 409.8 58.4 452.7C64.7 476.3 83.2 494.2 106.7 500.5C149.3 512 320.1 512 320.1 512C320.1 512 490.9 512 533.5 500.5C557 494.2 575.5 476.3 581.8 452.7C593.2 409.8 593.2 320.4 593.2 320.4C593.2 320.4 593.2 231 581.8 188.1zM264.2 401.6L264.2 239.2L406.9 320.4L264.2 401.6z" />
                        </svg>
                      </span>
                    </a>
                  </li>
                )}
                {socials.linkedin && (
                  <li>
                    <a target="_blank" rel="noopener noreferrer" href={socials.linkedin}>
                      <span className="footer__social-icon footer__social-icon--linkedin u-icon">
                        <span className="u-hidden">LinkedIn</span>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                          <path fill="currentColor" d="M512 96L127.9 96C110.3 96 96 110.5 96 128.3L96 511.7C96 529.5 110.3 544 127.9 544L512 544C529.6 544 544 529.5 544 511.7L544 128.3C544 110.5 529.6 96 512 96zM231.4 480L165 480L165 266.2L231.5 266.2L231.5 480L231.4 480zM198.2 160C219.5 160 236.7 177.2 236.7 198.5C236.7 219.8 219.5 237 198.2 237C176.9 237 159.7 219.8 159.7 198.5C159.7 177.2 176.9 160 198.2 160zM480.3 480L413.9 480L413.9 376C413.9 351.2 413.4 319.3 379.4 319.3C344.8 319.3 339.5 346.3 339.5 374.2L339.5 480L273.1 480L273.1 266.2L336.8 266.2L336.8 295.4L337.7 295.4C346.6 278.6 368.3 260.9 400.6 260.9C467.8 260.9 480.3 305.2 480.3 362.8L480.3 480z" />
                        </svg>
                      </span>
                    </a>
                  </li>
                )}
                {socials.instagram && (
                  <li>
                    <a target="_blank" rel="noopener noreferrer" href={socials.instagram}>
                      <span className="footer__social-icon footer__social-icon--instagram u-icon">
                        <span className="u-hidden">Instagram</span>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                          <path fill="currentColor" d="M320.3 205C256.8 204.8 205.2 256.2 205 319.7C204.8 383.2 256.2 434.8 319.7 435C383.2 435.2 434.8 383.8 435 320.3C435.2 256.8 383.8 205.2 320.3 205zM319.7 245.4C360.9 245.2 394.4 278.5 394.6 319.7C394.8 360.9 361.5 394.4 320.3 394.6C279.1 394.8 245.6 361.5 245.4 320.3C245.2 279.1 278.5 245.6 319.7 245.4zM413.1 200.3C413.1 185.5 425.1 173.5 439.9 173.5C454.7 173.5 466.7 185.5 466.7 200.3C466.7 215.1 454.7 227.1 439.9 227.1C425.1 227.1 413.1 215.1 413.1 200.3zM542.8 227.5C541.1 191.6 532.9 159.8 506.6 133.6C480.4 107.4 448.6 99.2 412.7 97.4C375.7 95.3 264.8 95.3 227.8 97.4C192 99.1 160.2 107.3 133.9 133.5C107.6 159.7 99.5 191.5 97.7 227.4C95.6 264.4 95.6 375.3 97.7 412.3C99.4 448.2 107.6 480 133.9 506.2C160.2 532.4 191.9 540.6 227.8 542.4C264.8 544.5 375.7 544.5 412.7 542.4C448.6 540.7 480.4 532.5 506.6 506.2C532.8 480 541 448.2 542.8 412.3C544.9 375.3 544.9 264.5 542.8 227.5zM495 452C487.2 471.6 472.1 486.7 452.4 494.6C422.9 506.3 352.9 503.6 320.3 503.6C287.7 503.6 217.6 506.2 188.2 494.6C168.6 486.8 153.5 471.7 145.6 452C133.9 422.5 136.6 352.5 136.6 319.9C136.6 287.3 134 217.2 145.6 187.8C153.4 168.2 168.5 153.1 188.2 145.2C217.7 133.5 287.7 136.2 320.3 136.2C352.9 136.2 423 133.6 452.4 145.2C472 153 487.1 168.1 495 187.8C506.7 217.3 504 287.3 504 319.9C504 352.5 506.7 422.6 495 452z" />
                        </svg>
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
          <nav className="footer__nav">
            <ul className="footer__nav-list" role="list">
              {defaultNavLinks.map((link, idx) => (
                <li key={idx}>
                  <Link href={link.url || '#'}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer__details">
            <p>
              {footerData?.copyrightNotice ||
                'Copyright © 2026, University of South Florida. All rights reserved.'}
            </p>
            <p>
              This website is maintained by{' '}
              <a className="footer__details-email" href="mailto:ucm@usf.edu">
                University Communications and Marketing
              </a>
              .
            </p>
            <ul className="footer__details-list" role="list">
              {legalLinks.map((ll: { label: string; url: string }, idx: number) => (
                <li key={idx}>
                  <Link href={ll.url || '#'}>{ll.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}

