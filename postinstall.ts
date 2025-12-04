import * as fs from 'fs'
import * as path from 'path'
import {Options, format} from 'prettier'

import prettierOptions from './.prettierrc.json'
import {createH5WebCss} from './createH5WebCss'

// This script generates the CSS file for the H5Web file viewer component. It is required
// so that the H5Web styling is synced with our theme colors.
function writeCSSFile(cssFilePath: string, cssContent: string) {
  try {
    fs.writeFileSync(cssFilePath, cssContent)
    console.log(`CSS file written successfully to ${cssFilePath}`)
  } catch (error) {
    console.error('Error writing CSS file:', error)
  }
}

const h5webFilePath = path.join(
  __dirname,
  'src/components/fileviewer/H5Web.css',
)

const cssContent = '/* Created by postinstall.ts */\n' + createH5WebCss()
format(cssContent, {...(prettierOptions as Options), parser: 'css'})
  .then((cleanCssContent) => writeCSSFile(h5webFilePath, cleanCssContent))
  .catch((error) => {
    console.error('Error formatting CSS content:', error)
  })
