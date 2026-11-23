import { UB_FONTS } from '@/globals/UbChrome'

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const VARS = ['blue', 'navy', 'sky', 'gold', 'red', 'green'] as const

/** Google Fonts URL + `:root` overrides from the `ub-theme-settings` global (validated values only). */
export function ubThemeCss(theme: any) {
  const font = UB_FONTS[(theme?.fonts as keyof typeof UB_FONTS) in UB_FONTS ? (theme.fonts as keyof typeof UB_FONTS) : 'figtree']
  const fam = (f: string, axes: string) => `family=${f.replace(/ /g, '+')}:${axes}`
  const fontsHref = `https://fonts.googleapis.com/css2?${fam(font.sans, 'ital,wght@0,400;0,500;0,700;0,800;1,400')}&${fam(font.serif, 'ital,wght@0,400;0,500;1,400')}&display=swap`
  const decl = [
    `--ub-sans:"${font.sans}",Arial,sans-serif`,
    `--ub-serif:"${font.serif}",Georgia,serif`,
    ...VARS.filter((k) => typeof theme?.[k] === 'string' && HEX.test(theme[k])).map((k) => `--ub-${k}:${theme[k]}`),
  ]
  return { fontsHref, css: `:root{${decl.join(';')}}` }
}
