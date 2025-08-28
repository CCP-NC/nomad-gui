import {Palette} from '@mui/material/styles'

import {
  DeepPartial,
  H5WebCssVariables,
  H5WebPalette,
} from './src/components/fileviewer/h5webTypes'
import {darkTheme, lightTheme} from './src/components/theme/themeOptions'

const lightNomadH5WebPalette: H5WebPalette = {
  primary: lightTheme.palette.action.hover,
  primaryLight: lightTheme.palette.action.hover,
  primaryLighter: lightTheme.palette.background.paper,
  primaryDark: lightTheme.palette.primary.dark,

  primaryBg: lightTheme.palette.background.paper,
  primaryLightBg: lightTheme.palette.background.paper,
  primaryDarkBg: lightTheme.palette.background.paper,

  secondary: lightTheme.palette.primary.main,
  secondaryLight: lightTheme.palette.primary.light,
  secondaryLighter: lightTheme.palette.primary.lighter || 'magenta',

  secondaryDark: lightTheme.palette.primary.dark,
  secondaryDark15: lightTheme.palette.primary.dark + '26',
  secondaryDarker: lightTheme.palette.primary.darker || 'magenta',

  secondaryBg: lightTheme.palette.background.paper,
  secondaryLightBg: lightTheme.palette.background.paper,
}

const darkNomadH5WebPalette: H5WebPalette = {
  primary: darkTheme.palette.action.hover,
  primaryLight: darkTheme.palette.action.hover,
  primaryLighter: darkTheme.palette.background.paper,
  primaryDark: darkTheme.palette.primary.dark,

  primaryBg: darkTheme.palette.background.paper,
  primaryLightBg: darkTheme.palette.background.paper,
  primaryDarkBg: darkTheme.palette.background.paper,

  secondary: darkTheme.palette.primary.main,
  secondaryLight: darkTheme.palette.primary.dark,
  secondaryLighter: darkTheme.palette.primary.darker || 'magenta',

  secondaryDark: darkTheme.palette.primary.light,
  secondaryDark15: darkTheme.palette.primary.light + '26',
  secondaryDarker: darkTheme.palette.primary.lighter || 'magenta',

  secondaryBg: darkTheme.palette.background.paper,
  secondaryLightBg: darkTheme.palette.background.paper,
}

function createH5WebOverride(palette: Palette): DeepPartial<H5WebCssVariables> {
  return {
    axisLabels: {
      color: palette.text.secondary,
    },
    line: {
      color: palette.plot[0],
      colorAux: palette.plot.slice(1),
    },
    ticks: {
      color: palette.text.secondary,
    },
    tickLabels: {
      color: palette.text.secondary,
    },
    btn: {
      hover: {
        bgColor: palette.action.hover,
      },
    },
    btnPressed: {
      bgColor: palette.action.selected,
    },
    btnRaised: {
      shadowColor: palette.grey[700],
    },
    toolbar: {
      popup: {
        bgColor: palette.background.paper,
      },
    },
    domainControls: {
      colorAlt: palette.text.secondary,
      boundInput: {
        editing: {
          bgColor: palette.background.paper,
          borderColor: palette.divider,
        },
      },
    },
    selector: {
      menu: {
        bgColor: palette.background.highlight,
      },
    },
    tooltip: {
      bgColor: palette.background.highlight,
    },
    colorBar: {
      bounds: {
        color: palette.text.secondary,
      },
    },
  }
}

function convertH5WebVariablesToCss(variables: object) {
  const flatList: Array<string> = []
  function recurse(obj: string | string[] | object, prefix: string) {
    for (const [key, value] of Object.entries(obj)) {
      if (value === null || value === undefined) continue
      if (Array.isArray(value)) {
        flatList.push(`  --h5w${prefix}--${key}: ${value.join(', ')};`)
      } else if (typeof value !== 'object') {
        flatList.push(`  --h5w${prefix}--${key}: ${value};`)
      } else {
        recurse(value, `${prefix}-${key}`)
      }
    }
  }
  recurse(variables, '')
  return flatList.join('\n')
}

function convertH5WebPaletteToCss(palette: Record<string, string>) {
  return Object.entries(palette)
    .map(([key, value]) => {
      const varName = key.replace(/([A-Z]|[0-9]+)/g, '-$1').toLowerCase()
      return `  --${varName}: ${value};`
    })
    .join('\n')
}

// h5web uses CSS modules; check class names on update!
function createH5WebCssForPalette(
  muiPalette: Palette,
  h5webPalette: H5WebPalette,
  prefix: string,
): string {
  const cssPalette = convertH5WebPaletteToCss(h5webPalette)
  const cssVariables = convertH5WebVariablesToCss(
    createH5WebOverride(muiPalette),
  )

  return `\
${prefix}._root_0284d33 {
  background-color: ${muiPalette.background.paper};
  color: ${muiPalette.text.primary};

${cssPalette}

${cssVariables}
}

${prefix}._root_0284d33 input,
${prefix}._root_0284d33 input[data-modified],
${prefix}._root_0284d33 ._btnLike_5797793 {
  background-color: ${muiPalette.background.highlight};
}
`
}

export function createH5WebCss() {
  const lightCss = createH5WebCssForPalette(
    lightTheme.palette,
    lightNomadH5WebPalette,
    '',
  )
  const darkCss = createH5WebCssForPalette(
    darkTheme.palette,
    darkNomadH5WebPalette,
    'main.dark-mode ',
  )

  return `${lightCss}\n${darkCss}`
}
