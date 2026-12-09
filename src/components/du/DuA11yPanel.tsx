/**
 * Template 5 (du) "Accessibility Adjustments" panel: a built-in dialog opened by the header's accessibility button
 * (and any other [data-a11y-open] button). It contains no third-party widget or script. The markup is static; the
 * behaviour (switches, steppers, colours, profiles, reading aids, read mode, saving to localStorage) lives in
 * /public/du-assets/js/du.js, and the styles and page effects ("Accessibility Adjustments panel") in du.css.
 *
 * The panel and backdrop carry .a11yx, so the page effects (fonts, colours, filters, spacing) never apply to the
 * panel itself, and it stays usable whatever is switched on.
 */
import React from 'react'
import {
  ALargeSmall,
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeftRight,
  ArrowRight,
  AudioLines,
  Blend,
  BookOpen,
  Brain,
  CirclePause,
  Contrast,
  Droplet,
  Droplets,
  Eye,
  EyeOff,
  Focus,
  Glasses,
  Heading,
  ImageOff,
  Keyboard,
  Link as LinkIcon,
  Link2,
  Minus,
  Moon,
  MousePointer2,
  MousePointerClick,
  Palette,
  Plus,
  RotateCcw,
  Ruler,
  Scaling,
  ScanLine,
  Search,
  Sun,
  Target,
  Type,
  UnfoldVertical,
  VolumeX,
  X,
  ZapOff,
  ZoomIn,
  type LucideIcon,
} from 'lucide-react'
import { A, cx } from './lib'
import { Accessibility } from './DuIcons' // the header button's icon, so the floating button matches it

const ico = (I: LucideIcon, size = 22) => <I className="ico" size={size} strokeWidth={1.75} aria-hidden="true" />

/** Visual OFF | ON state of a switch. Hidden from screen readers: the switch role already reports on/off. */
function Pill() {
  return (
    <span className="a11yp__pill" aria-hidden="true">
      <span className="a11yp__off">OFF</span>
      <span className="a11yp__on">ON</span>
    </span>
  )
}

function Profile({ k, title, desc, icon }: { k: string; title: string; desc: string; icon: LucideIcon }) {
  const id = `a11yp-p-${k}`
  return (
    <li className="a11yp__row">
      <button
        type="button"
        role="switch"
        aria-checked="false"
        className="a11yp__sw"
        data-a11y={`p-${k}`}
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
      >
        <Pill />
      </button>
      <span className="a11yp__rowtxt">
        <span className="a11yp__rowt" id={`${id}-t`}>
          {title}
        </span>
        <span className="a11yp__rowd" id={`${id}-d`}>
          {desc}
        </span>
      </span>
      <span className="a11yp__rowi">{ico(icon)}</span>
    </li>
  )
}

/** One on/off tile. `v` makes it one choice of a group that shares the key `k` (e.g. align: left | center | right). */
function Tile({ k, v, label, icon, className }: { k: string; v?: string; label: string; icon: LucideIcon; className?: string }) {
  return (
    <button type="button" role="switch" aria-checked="false" className={cx('a11yp__tile', className)} data-a11y={k} data-v={v}>
      {ico(icon, 24)}
      <span className="a11yp__lbl">{label}</span>
      <Pill />
    </button>
  )
}

function Stepper({ k, label, icon }: { k: string; label: string; icon: LucideIcon }) {
  const id = `a11yp-s-${k}`
  const noun = label.replace(/^Adjust /, '').toLowerCase()
  return (
    <div className="a11yp__box a11yp__wide" role="group" aria-labelledby={id}>
      <p className="a11yp__boxh" id={id}>
        {ico(icon, 20)}
        <span>{label}</span>
      </p>
      <div className="a11yp__stepc">
        <button type="button" className="a11yp__stepb" data-a11y-step={k} data-dir="-1" aria-label={`Decrease ${noun}`} aria-describedby={`${id}-v`}>
          {ico(Minus, 18)}
        </button>
        <span className="a11yp__out" id={`${id}-v`} data-a11y-out={k}>
          Default
        </span>
        <button type="button" className="a11yp__stepb" data-a11y-step={k} data-dir="1" aria-label={`Increase ${noun}`} aria-describedby={`${id}-v`}>
          {ico(Plus, 18)}
        </button>
      </div>
    </div>
  )
}

const SWATCHES: [string, string][] = [
  ['Blue', '#0b5cad'],
  ['Purple', '#6b3fa0'],
  ['Red', '#b42318'],
  ['Orange', '#b54708'],
  ['Teal', '#0e7490'],
  ['Green', '#2e7d32'],
  ['White', '#ffffff'],
  ['Black', '#000000'],
]

function Colors({ k, label, noun }: { k: string; label: string; noun: string }) {
  const id = `a11yp-c-${k}`
  return (
    <div className="a11yp__box a11yp__wide" role="group" aria-labelledby={id}>
      <p className="a11yp__boxh" id={id}>
        {ico(Palette, 20)}
        <span>{label}</span>
      </p>
      <ul className="a11yp__sws">
        {SWATCHES.map(([name, hex]) => (
          <li key={hex}>
            <button
              type="button"
              className="a11yp__swatch"
              style={{ ['--sw' as string]: hex } as React.CSSProperties}
              data-a11y-color={k}
              data-v={hex}
              aria-pressed="false"
              aria-label={name}
              title={name}
            />
          </li>
        ))}
      </ul>
      <button type="button" className="a11yp__cancel" data-a11y-color-reset={k} aria-label={`Cancel ${noun} color`}>
        Cancel
      </button>
    </div>
  )
}

/**
 * Floating accessibility button, fixed to the bottom-left corner of every page. It opens the same panel as the
 * header's accessibility button and uses the same icon. Rendered after the footer, so keyboard users reach it last,
 * where it sits visually, instead of meeting a second accessibility button straight after the header one.
 * .a11yx keeps the page effects (filters, colours, read mode hiding) off it, so it can always be found.
 */
export function DuA11yFab() {
  return (
    <button
      type="button"
      className="a11y-fab a11yx"
      data-a11y-open
      aria-haspopup="dialog"
      aria-expanded="false"
      aria-controls="a11y-panel"
      aria-label="Accessibility options"
      title="Accessibility options"
    >
      <Accessibility size={28} />
    </button>
  )
}

export function DuA11yPanel({ srAccessUrl }: { srAccessUrl?: string }) {
  return (
    <>
      <div className="a11yp-backdrop a11yx" hidden />
      <div className="a11yp a11yx" id="a11y-panel" role="dialog" aria-modal="true" aria-labelledby="a11yp-title" hidden>
        <div className="a11yp__head">
          <h2 className="a11yp__title" id="a11yp-title">
            Accessibility Adjustments
          </h2>
          <button type="button" className="a11yp__close" aria-label="Close accessibility adjustments">
            {ico(X, 20)}
          </button>
        </div>

        <div className="a11yp__body">
          <div className="a11yp__actions">
            <button type="button" className="a11yp__act" data-a11y-reset>
              {ico(RotateCcw, 18)}
              Reset Settings
            </button>
            <button type="button" className="a11yp__act" data-a11y-hide>
              {ico(EyeOff, 18)}
              Hide Interface
            </button>
          </div>

          <form className="a11yp__dict" action="https://en.wiktionary.org/wiki/Special:Search" method="get" target="_blank" role="search" aria-label="Dictionary">
            <label className="sr" htmlFor="a11yp-dict">
              Search a word in the dictionary (opens Wiktionary in a new tab)
            </label>
            <input id="a11yp-dict" name="search" type="search" placeholder="Unclear content? Search in dictionary..." autoComplete="off" />
            <input type="hidden" name="go" value="Go" />
            <button type="submit" aria-label="Search the dictionary">
              {ico(Search, 18)}
            </button>
          </form>

          <section className="a11yp__sec" aria-labelledby="a11yp-h-prof">
            <h3 className="a11yp__h" id="a11yp-h-prof">
              Choose the right accessibility profile for you
            </h3>
            <ul className="a11yp__rows">
              <Profile k="seizure" title="Seizure Safe Profile" desc="Clear flashes & reduces color" icon={ZapOff} />
              <Profile k="vision" title="Vision Impaired Profile" desc="Enhances website's visuals" icon={Eye} />
              <Profile k="adhd" title="ADHD Friendly Profile" desc="More focus & fewer distractions" icon={Target} />
              <Profile k="cognitive" title="Cognitive Disability Profile" desc="Assists with reading & focusing" icon={Brain} />
              <Profile k="keyboard" title="Keyboard Navigation (Motor)" desc="Use website with the keyboard" icon={Keyboard} />
              <Profile k="blind" title="Blind Users (Screen Reader)" desc="Optimize website for screen-readers" icon={AudioLines} />
              <Profile k="older" title="Older Adults" desc="Enhance visibility and reading comfort" icon={Glasses} />
            </ul>
          </section>

          <section className="a11yp__sec" aria-labelledby="a11yp-h-content">
            <h3 className="a11yp__h" id="a11yp-h-content">
              Content Adjustments
            </h3>
            <div className="a11yp__grid">
              <Stepper k="zoom" label="Content Scaling" icon={Scaling} />
              <Tile k="font" label="Readable Font" icon={Type} />
              <Tile k="titles" label="Highlight Titles" icon={Heading} />
              <Tile k="links" label="Highlight Links" icon={LinkIcon} />
              <Tile k="magnify" label="Text Magnifier" icon={ZoomIn} />
              <Stepper k="size" label="Adjust Font Sizing" icon={ALargeSmall} />
              <Tile k="align" v="center" label="Align Center" icon={AlignCenter} />
              <Tile k="align" v="left" label="Align Left" icon={AlignLeft} />
              <Stepper k="lh" label="Adjust Line Height" icon={UnfoldVertical} />
              <Tile k="align" v="right" label="Align Right" icon={AlignRight} />
              <Tile k="read" label="Read Mode" icon={BookOpen} />
              <Stepper k="ls" label="Adjust Letter Spacing" icon={ArrowLeftRight} />
            </div>
          </section>

          <section className="a11yp__sec" aria-labelledby="a11yp-h-color">
            <h3 className="a11yp__h" id="a11yp-h-color">
              Color Adjustments
            </h3>
            <div className="a11yp__grid">
              <Tile k="contrast" v="dark" label="Dark Contrast" icon={Moon} />
              <Tile k="contrast" v="light" label="Light Contrast" icon={Sun} />
              <Tile k="hc" label="High Contrast" icon={Contrast} />
              <Tile k="sat" v="mono" label="Monochrome" icon={Blend} />
              <Tile k="sat" v="high" label="High Saturation" icon={Droplets} />
              <Tile k="sat" v="low" label="Low Saturation" icon={Droplet} />
              <Colors k="txt" label="Adjust Text Colors" noun="text" />
              <Colors k="ttl" label="Adjust Title Colors" noun="title" />
              <Colors k="bgc" label="Adjust Background Colors" noun="background" />
            </div>
          </section>

          <section className="a11yp__sec" aria-labelledby="a11yp-h-orient">
            <h3 className="a11yp__h" id="a11yp-h-orient">
              Orientation Adjustments
            </h3>
            <div className="a11yp__grid">
              <Tile k="mute" label="Mute Sounds" icon={VolumeX} />
              <Tile k="noimg" label="Hide Images" icon={ImageOff} />
              <Tile k="stop" label="Stop Animations" icon={CirclePause} />
              <Tile k="guide" label="Reading Guide" icon={Ruler} />
              <Tile k="mask" label="Reading Mask" icon={ScanLine} />
              <Tile k="hover" label="Highlight Hover" icon={MousePointerClick} />
              <Tile k="focus" label="Highlight Focus" icon={Focus} />
              <Tile k="cursor" v="black" label="Big Black Cursor" icon={MousePointer2} />
              <Tile k="cursor" v="white" label="Big White Cursor" icon={MousePointer2} className="a11yp__tile--white" />
              <div className="a11yp__box a11yp__wide">
                <label className="a11yp__boxh" htmlFor="a11yp-links">
                  {ico(Link2, 20)}
                  <span>Useful Links</span>
                </label>
                <div className="a11yp__linkrow">
                  <select id="a11yp-links" defaultValue="">
                    <option value="" disabled>
                      Select an option
                    </option>
                    <option value="/">Home page</option>
                    <option value="#main">Main content</option>
                    <option value="#navrow">Main menu</option>
                    <option value="#hq">Search</option>
                    <option value="#footer">Footer</option>
                    <option value={srAccessUrl || '/screen-reader-access'}>Screen reader access</option>
                    <option value="/a-z">Site map &amp; important links</option>
                    <option value="/help#accessibility">Help: using this website</option>
                  </select>
                  <button type="button" className="a11yp__go" data-a11y-go>
                    Go
                  </button>
                </div>
              </div>
            </div>
          </section>

          <p className="a11yp__note">Your choices are saved in this browser and apply to every page of this website.</p>
          <p className="a11yp__foot">
            <A href="/accessibility-statement" className="a11yp__stmt" data-a11y-close="">
              Accessibility statement
              {ico(ArrowRight, 16)}
            </A>
          </p>
        </div>
      </div>
    </>
  )
}
