// This script patches the react-grid-layout package to use flushSync from react-dom. See:
// https://github.com/react-grid-layout/react-grid-layout/pull/2043#issuecomment-2154637714
const fs = require('fs')
const path = require('path')

// Path to the GridItem.js file
const gridItemPath = path.join(
  __dirname,
  'node_modules/react-grid-layout/build/GridItem.js',
)

// Read the content of the file
fs.readFile(gridItemPath, 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading GridItem.js:', err)
    return
  }

  // Check if flushSync is already required
  const importStatement = "const { flushSync } = require('react-dom');\n"
  if (!data.includes(importStatement)) {
    // Add the import statement at the top of the file
    data = importStatement + data
  }

  // Wrap all this.setState(...) calls with flushSync from react-dom
  const updatedData = data.replace(
    /this\.setState\(([^)]+)\)/g,
    'flushSync(() => this.setState($1))',
  )

  // Write the updated content back to the file
  fs.writeFile(gridItemPath, updatedData, 'utf8', (err) => {
    if (err) {
      console.error('Error writing to GridItem.js:', err)
      return
    }

    console.log('GridItem.js has been successfully updated.')
  })
})

const themeOptionsPath = path.join(
  __dirname,
  'src/components/theme/themeOptions.ts',
)

function extractThemeColors() {
  try {
    const themeOptionsContent = fs.readFileSync(themeOptionsPath, 'utf-8')

    // Extract lightTheme definition
    const lightThemeRegex =
      /export\s+const\s+lightTheme\s*=\s*createTheme\s*\(\s*\{([\s\S]*)\}\s*\)/
    const lightThemeMatch = themeOptionsContent.match(lightThemeRegex)

    if (!lightThemeMatch || !lightThemeMatch[1]) {
      console.error(
        "Could not find 'export const lightTheme' in themeOptions.ts",
      )
      return null
    }

    const lightThemeContent = lightThemeMatch[1]

    // *** Extract Color Sets (Primary, Secondary, Background, Text) ***
    const extractColorSet = (setName, content) => {
      const regex = new RegExp(`${setName}:\\s*\\{([\\s\\S]*?)\\}`, 'm')
      const match = content.match(regex)

      if (!match || !match[1]) {
        console.warn(`Could not find '${setName}' definition in lightTheme.`) // Use warn instead of error so execution can continue
        return null
      }

      const colorSetContent = match[1]
      const colorValues = {}

      const valueRegexes = {
        main: /main:\s*'([^']+)'/,
        dark: /dark:\s*'([^']+)'/,
        light: /light:\s*'([^']+)'/,
        lighter: /lighter:\s*'([^']+)'/,
        paper: /paper:\s*'([^']+)'/,
        default: /default:\s*'([^']+)'/,
        highlight: /highlight:\s*'([^']+)'/,
        primary: /primary:\s*'([^']+)'/,
        secondary: /secondary:\s*'([^']+)'/,
        disabled: /disabled:\s*'([^']+)'/,
      }

      for (const valueName in valueRegexes) {
        const valueMatch = colorSetContent.match(valueRegexes[valueName])
        if (valueMatch) {
          colorValues[valueName] = valueMatch[1]
        }
      }

      return colorValues
    }

    const primaryColors = extractColorSet('primary', lightThemeContent)
    const backgroundColors = extractColorSet('background', lightThemeContent)
    const textColors = extractColorSet('text', lightThemeContent)

    return {
      primary: primaryColors,
      background: backgroundColors,
      text: textColors,
    }
  } catch (error) {
    console.error('Error reading or parsing themeOptions.ts:', error)
    return null
  }
}
function generateH5WebCSS(themeColors) {
  if (!themeColors) {
    return ''
  }
  const getColor = (colorSet, colorName, defaultValue = '') => {
    return (colorSet && colorSet[colorName]) || defaultValue
  }

  return `._root_0284d33 {
  --primary-main: ${getColor(themeColors.primary, 'main')};
  --primary-dark: ${getColor(themeColors.primary, 'dark')};
  --primary-light: ${getColor(themeColors.primary, 'light')};
  --primary-lighter: ${getColor(themeColors.primary, 'lighter')};
  --paper-bg: ${getColor(themeColors.background, 'paper')};
  --default-bg: ${getColor(themeColors.background, 'default')};
  --highlight-bg: ${getColor(themeColors.background, 'highlight')};
  --text-primary: ${getColor(themeColors.text, 'primary')};
  --text-secondary: ${getColor(themeColors.text, 'secondary')};
  --text-disabled: ${getColor(themeColors.text, 'disabled')};

  --primary: var(--primary-main);
  --secondary-lighter: var(--primary-lighter) !important;
  --secondary-main: var(--primary-main) !important;
  --secondary-dark: var(--primary-dark);
  --secondary-light: var(--primary-light);
    
  --secondary-bg: var(--primary-lighter) !important;
  --secondary-light-bg: var(--primary-lighter) !important;
  --secondary-lighter: var(--primary-lighter) !important;
  --secondary: var(--primary);
  --secondary-light: var(--primary-light);
  --secondary-dark: var(--primary-dark);


  --h5w-matrix-cell--bgColorAlt: var(--secondary-light-bg);
  --h5w-matrix-indexCell--bgColor: var(--primary-bg);
  --h5w-matrix-indexCell--bgColorAlt: var(--highlight-bg);
  --h5w-matrix-anchorCell--bgColor: var(--primary-dark-bg);
  --h5w-btn-hover--bgColor: var(--secondary-light);
  --h5w-btnPressed--bgColor: var(--secondary-light);
  --h5w-toolbar--bgColor: var(--paper-bg);
  --h5w-toolbar-label--color: var(--text-secondary);
  --h5w-toolbar-input-focus--shadowColor: var(--primary-main);
  --h5w-domainSlider-track--bgColor: var(--secondary-dark-15);
  --h5w-domainSlider-dataTrack--bgColor: var(--secondary-dark);
  --h5w-domainSlider-dataTrack--shadowColor: var(--secondary-darker);
  --h5w-domainSlider-thumb--bgColor: var(--secondary-main);
  --h5w-domainSlider-thumb-auto--bgColor: var(--secondary-light);
  --h5w-domainControls-boundInput-focus--shadowColor: var(--primary-main);
  --h5w-domainControls-boundInput-editing--borderColor: var(--primary-main);
  --h5w-selector-option-hover--bgColor: var(--primary-lighter);
  --h5w-selector-option-selected--bgColor: var(--primary-light);
  --h5w-histogram--color: var(--secondary-main);
  --h5w-histogram-marker--color: var(--secondary-darker);
  --h5w-interactionHelp-shortcut--bgColor: var(--highlight-bg);
  --h5w-line--color: var(--primary-dark);
  --h5w-line--colorAux: orangered, forestgreen, red, mediumorchid, olive;
}`
}

function writeCSSFile(cssFilePath, cssContent) {
  try {
    fs.writeFileSync(cssFilePath, cssContent)
    console.log(`CSS file written successfully to ${cssFilePath}`)
  } catch (error) {
    console.error('Error writing CSS file:', error)
  }
}

const themeColors = extractThemeColors()
if (themeColors) {
  const cssContent = generateH5WebCSS(themeColors)
  const h5webFilePath = path.join(
    __dirname,
    'src/components/fileviewer/H5Web.css',
  )
  writeCSSFile(h5webFilePath, cssContent)
} else {
  console.error('Failed to extract theme colors. CSS file not updated.')
}
