'use client'
/**
 * Built-in University of Delhi Kulgeet (/du-kulgeet): official audio recording (MP3),
 * typeset Hindi (Devanagari) & English lyrics, and the official Centenary Kulgeet poster.
 */
import React, { useState } from 'react'
import { Icon } from './DuIcons'

type LangMode = 'both' | 'hi' | 'en'

type Stanza = {
  id: string
  labelEn: string
  labelHi: string
  hi: string[]
  en: string[]
}

const STANZAS: Stanza[] = [
  {
    id: 'refrain',
    labelEn: 'Refrain',
    labelHi: 'स्थायी',
    hi: [
      'जयति जय जय–जयति जय जय',
      'ज्ञान का आलोक अनुपम',
      'श्रेष्ठ सुन्दर दिव्य दिल्ली',
      'विश्व विद्यालय विहंगम',
    ],
    en: [
      'Victory, victory — hail, ever hail!',
      'Unparalleled radiance of wisdom,',
      'Noble, splendid, radiant Delhi —',
      'University magnificent and far-reaching.',
    ],
  },
  {
    id: 'verse-1',
    labelEn: 'Verse I',
    labelHi: 'प्रथम अंतरा',
    hi: [
      'सकल वसुधा निज कुटुंब की',
      'भावना संस्कृति सनातन',
      'आधुनिक शिक्षा पुरातन',
      'ज्ञान धाराओं का संगम',
      'देश की स्वाधीनता हित',
      'भूमिका शत कोटि वंदन',
      'निष्ठा धृति सत्यम के मंगल',
      'दिव्य भावों का समागम',
      'जयति जय जय–जयति जय जय',
      'ज्ञान का आलोक अनुपम',
    ],
    en: [
      'Embracing the whole earth as one family,',
      'Guided by enduring culture and spirit;',
      'A confluence of modern learning',
      'With timeless streams of knowledge.',
      'Boundless salutations for its historic role',
      'In the service of the nation’s freedom;',
      'An auspicious gathering of noble ideals',
      'Rooted in Dedication, Steadfastness, and Truth.',
      'Victory, victory — hail, ever hail!',
      'Unparalleled radiance of wisdom.',
    ],
  },
  {
    id: 'verse-2',
    labelEn: 'Verse II',
    labelHi: 'द्वितीय अंतरा',
    hi: [
      'भव्य महाविद्यालयों के',
      'परिसरों से चिर सुशोभित',
      'श्रेष्ठ गुरुजन कर रहे नित',
      'छात्र और छात्राएँ दीक्षित',
      'सद्चरित्राचार पावन',
      'साधना संकल्प संयम',
      'नवल वैश्विक चेतना',
      'नव क्रान्ति संस्कारों का उद्गम',
      'जयति जय जय–जयति जय जय',
      'ज्ञान का आलोक अनुपम',
      'श्रेष्ठ सुन्दर दिव्य दिल्ली',
      'विश्व विद्यालय विहंगम',
    ],
    en: [
      'Ever adorned with the grand campuses',
      'Of its illustrious constituent colleges;',
      'Distinguished teachers continually mentoring',
      'And inspiring generations of students.',
      'Sacred conduct of noble character,',
      'Devotion, resolve, and self-discipline;',
      'A fountainhead of renewed global consciousness',
      'And transformative, enlightened values.',
      'Victory, victory — hail, ever hail!',
      'Unparalleled radiance of wisdom,',
      'Noble, splendid, radiant Delhi —',
      'University magnificent and far-reaching.',
    ],
  },
]

export function DuKulgeetBlock() {
  const [mode, setMode] = useState<LangMode>('both')

  return (
    <div className="du-interior kul-page">
      <section className="du-art-hero kul-hero">
        <div className="wrap">
          <p className="du-art-hero__kicker">Official Song</p>
          <h1>
            <span lang="hi">डीयू कुलगीत</span>{' '}
            <span className="kul-hero__en">University of Delhi Anthem</span>
          </h1>
          <p className="du-art-hero__lead">
            Written by poet &amp; lyricist Gajendra Solanki (<span lang="hi">रचनाकार: गजेन्द्र सोलंकी</span>)
          </p>
        </div>
      </section>

      <div className="wrap kul">
        <section className="kul-player" aria-label="Kulgeet audio player">
          <div className="kul-player__info">
            <h2>Listen to the Kulgeet</h2>
            <p className="kul-player__meta">
              MP3 audio · University of Delhi
            </p>
          </div>
          <div className="kul-player__ctrl">
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <audio className="kul-audio" controls preload="metadata" src="/du-assets/audio/du-kulgeet.mp3">
              Your browser does not support the HTML5 audio player.{' '}
              <a href="/du-assets/audio/du-kulgeet.mp3">Download MP3</a>.
            </audio>
            <div className="kul-player__actions">
              <a className="kul-dl" href="/du-assets/audio/du-kulgeet.mp3" download="DU-Kulgeet.mp3">
                <Icon name="download" size={16} /> Download MP3
              </a>
            </div>
          </div>
        </section>

        <div className="kul-grid">
          <div className="kul-lyrics">
            <div className="kul-lyrics__bar">
              <h2>Lyrics / <span lang="hi">बोल</span></h2>
              <div className="kul-tabs" role="group" aria-label="Lyrics language display">
                {([
                  ['both', 'Hindi + English'],
                  ['hi', 'हिन्दी'],
                  ['en', 'English'],
                ] as [LangMode, string][]).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={mode === k}
                    onClick={() => setMode(k)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="kul-stanzas">
              {STANZAS.map((st) => (
                <article key={st.id} className={`kul-stanza kul-stanza--${mode}`}>
                  <header className="kul-stanza__head">
                    <span className="kul-stanza__tag">{st.labelEn}</span>
                    <span className="kul-stanza__hiTag" lang="hi">{st.labelHi}</span>
                  </header>
                  <div className="kul-stanza__cols">
                    {mode !== 'en' ? (
                      <p className="kul-verse kul-verse--hi" lang="hi">
                        {st.hi.map((line, i) => (
                          <span key={i}>{line}</span>
                        ))}
                      </p>
                    ) : null}
                    {mode !== 'hi' ? (
                      <p className="kul-verse kul-verse--en" lang="en">
                        {st.en.map((line, i) => (
                          <span key={i}>{line}</span>
                        ))}
                      </p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>

            <p className="kul-credit">
              <strong>Lyricist / <span lang="hi">रचनाकार</span>:</strong> Gajendra Solanki (<span lang="hi">गजेन्द्र सोलंकी — अंतरराष्ट्रीय कवि, गीतकार</span>)
            </p>
          </div>

          <aside className="kul-poster" aria-label="Official DU Kulgeet Poster">
            <div className="kul-poster__card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/du-assets/images/du-kulgeet.jpg"
                alt="Official University of Delhi Kulgeet centenary poster displaying the full Hindi lyrics and composer credit Gajendra Solanki"
                loading="eager"
              />
              <div className="kul-poster__bar">
                <span>Official Centenary Poster</span>
                <div className="kul-poster__links">
                  <a href="/du-assets/images/du-kulgeet.jpg" target="_blank" rel="noopener noreferrer">
                    Full view <Icon name="external" size={14} />
                  </a>
                  <a href="/du-assets/images/du-kulgeet.jpg" download="DU-Kulgeet-Poster.jpg">
                    Save <Icon name="download" size={14} />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
