type CssMetaValues = 'inherit' | 'initial'

type Color = string | CssMetaValues
type ColorItems = {
  color: Color
  colorAlt: Color
  bgColor: Color
  bgColorAlt: Color
  shadowColor: Color
  outlineColor: Color
  borderColor: Color
}

type FontFamily = string | CssMetaValues
type FontSize = string | CssMetaValues
type FontWeight = number | CssMetaValues
type FontItems = {
  fontFamily: FontFamily
  fontSize: FontSize
  fontWeight: FontWeight
}

type Length = number | string | CssMetaValues
type Opacity = number | CssMetaValues

export type DeepPartial<T> = T extends object
  ? {
      [K in keyof T]?: DeepPartial<T[K]>
    }
  : T

export type H5WebPalette = {
  primary: Color
  primaryLighter: Color
  primaryLight: Color
  primaryDark: Color
  // primaryDarker missing

  primaryBg: Color
  primaryLightBg: Color
  primaryDarkBg: Color

  secondary: Color
  secondaryLighter: Color
  secondaryLight: Color
  secondaryDark: Color
  secondaryDarker: Color
  secondaryDark15: Color // with 15% opacity

  secondaryBg: Color
  secondaryLightBg: Color
  // secondaryDarkBg missing
}

export type H5WebCssVariables = {
  canvas: Pick<ColorItems, 'bgColor'>
  plotTitle: FontItems & Pick<ColorItems, 'color'>
  ticks: Pick<ColorItems, 'color'>
  tickLabels: Pick<FontItems, 'fontFamily' | 'fontSize'> &
    Pick<ColorItems, 'color'>
  axisLabels: FontItems & Pick<ColorItems, 'color'>
  grid: Pick<ColorItems, 'color'> & {
    opacity: Opacity
  }
  tooltip: Pick<FontItems, 'fontFamily' | 'fontSize'> &
    Pick<ColorItems, 'color' | 'bgColor'> & {
      guide: Pick<ColorItems, 'color'> & {
        width: Length
        opacity: Opacity
      }
    }
  error: Pick<ColorItems, 'color'>
  line: Pick<ColorItems, 'color'> & {
    colorAux: Color[]
  }
  colorBar: {
    ticks: Pick<ColorItems, 'color'>
    ticksLabels: Pick<FontItems, 'fontFamily' | 'fontSize'> &
      Pick<ColorItems, 'color'>
    bounds: Pick<ColorItems, 'color'> & Pick<FontItems, 'fontSize'>
  }
  matrix: Pick<FontItems, 'fontFamily' | 'fontSize'> &
    Pick<ColorItems, 'color'> & {
      cell: Pick<ColorItems, 'bgColor' | 'bgColorAlt'>
      indexCell: FontItems &
        Pick<ColorItems, 'bgColor' | 'bgColorAlt' | 'color'>
      anchorCell: Pick<ColorItems, 'bgColor'>
    }
  toolbar: Pick<ColorItems, 'bgColor'> & {
    height: Length
    separator: Pick<ColorItems, 'color'>
    label: Pick<ColorItems, 'color'>
    input: Pick<ColorItems, 'shadowColor'> & {
      hover: Pick<ColorItems, 'shadowColor'>
      focus: Pick<ColorItems, 'shadowColor'>
    }
    popup: Pick<ColorItems, 'bgColor'>
  }
  btn: {
    height: Length
    hover: Pick<ColorItems, 'bgColor' | 'shadowColor'>
  }
  btnPressed: Pick<ColorItems, 'bgColor' | 'shadowColor'> & {
    hover: Pick<ColorItems, 'shadowColor'>
  }
  btnRaised: Pick<ColorItems, 'shadowColor'> & {
    hover: Pick<ColorItems, 'shadowColor'>
  }
  selector: {
    label: Pick<ColorItems, 'color'>
    arrowIcon: Pick<ColorItems, 'color'>
    menu: Pick<ColorItems, 'bgColor'>
    option: {
      hover: Pick<ColorItems, 'bgColor'>
      selected: Pick<ColorItems, 'bgColor'>
      focus: Pick<ColorItems, 'outlineColor'>
    }
    groupLabel: Pick<ColorItems, 'color'>
  }
  domainWidget: {
    popup: Pick<ColorItems, 'bgColor'>
  }
  domainSlider: {
    track: Pick<ColorItems, 'bgColor' | 'shadowColor'> & {
      width: Length
      height: Length
    }
    dataTrack: Pick<ColorItems, 'bgColor' | 'shadowColor'>
    thumb: Pick<ColorItems, 'bgColor'> & {
      auto: Pick<ColorItems, 'bgColor'>
    }
  }
  domainControls: Pick<ColorItems, 'colorAlt'> & {
    boundInput: Pick<ColorItems, 'shadowColor'> & {
      focus: Pick<ColorItems, 'shadowColor'>
      editing: Pick<ColorItems, 'bgColor' | 'borderColor'>
    }
  }
  histogram: Pick<ColorItems, 'bgColor' | 'color'> & {
    marker: Pick<ColorItems, 'color'>
  }
  interactionHelp: {
    shortcut: Pick<ColorItems, 'bgColor' | 'color'>
  }
  overflowMenu: {
    control: {
      justify: string
    }
  }
  dimMapper: Pick<ColorItems, 'bgColor'>
  slicingSlider: {
    bounds: Pick<ColorItems, 'color'>
    track: Pick<ColorItems, 'color'> & {
      width: Length
    }
    thumb: Pick<ColorItems, 'bgColor' | 'borderColor'>
    mark: Pick<ColorItems, 'bgColor' | 'borderColor'>
  }
}
