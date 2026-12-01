/**
 * Template 3 (ub) footer laid out like the buffalo.edu footer, with University of Delhi content:
 * link columns with yellow headings, social icons, a map shown behind the right-hand side,
 * address / phone / red Contact button, copyright and legal links.
 * Usage: npm run seed:ub-footer
 */
process.env.PAYLOAD_PUSH = 'false'
import { getPayload } from 'payload'
import { makeUbMedia } from './ub-du-media'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const photo = makeUbMedia(payload)
const L = (label: string, url: string, newTab = false) => ({ label, url, newTab })

await payload.updateGlobal({
  slug: 'ub-footer',
  data: {
    columns: [
      { groups: [
        { heading: 'Faculties and Colleges', url: '/academics/colleges', links: [L('Faculty of Arts', '/departments'), L('Faculty of Science', '/departments'), L('Faculty of Commerce', '/departments'), L('Faculty of Law', '/departments'), L('Faculty of Social Sciences', '/departments'), L('Faculty of Medical Sciences', '/departments'), L('Delhi School of Economics', '/departments'), L('Campus of Open Learning', '/academics/colleges'), L('All colleges', '/academics/colleges')] },
      ] },
      { groups: [
        { heading: 'Find People and Departments', url: '/departments', links: [L('Find people and departments', '/departments'), L('A to Z index', '/a-z')] },
        { heading: 'Join the DU Family', url: '/admissions', links: [L('Apply now', 'https://admission.uod.ac.in/', true), L('Careers at DU', '/careers')] },
        { heading: 'For Media', url: '/news', links: [] },
      ] },
      { groups: [
        { heading: 'Maps and Directions', url: '/contact', links: [L('North Campus', '/contact'), L('South Campus', '/contact'), L('Directions and detailed maps', '/contact')] },
      ] },
    ],
    social: {
      heading: 'DU Social Media',
      links: [
        { network: 'facebook', url: 'https://www.facebook.com/' },
        { network: 'instagram', url: 'https://www.instagram.com/' },
        { network: 'linkedin', url: 'https://www.linkedin.com/' },
        { network: 'x', url: 'https://x.com/' },
        { network: 'youtube', url: 'https://www.youtube.com/' },
      ],
    },
    map: { heading: '', image: await photo('mosaic-1.webp', 'Aerial view of the University of Delhi campus'), url: '/contact' },
    extra: { heading: '', links: [] },
    address: 'Benito Juarez Marg, South Campus, New Delhi 110021',
    phone: '+91 11 2700 6900',
    contact: L('Contact Us', '/contact'),
    copyright: 'University of Delhi',
    legal: [L('Privacy', '/privacy-policies'), L('Accessibility', '/disclaimer')],
  } as any,
  depth: 0,
})
console.log('ub-footer seeded (buffalo.edu layout, DU content).')
process.exit(0)
