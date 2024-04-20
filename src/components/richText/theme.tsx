import {SxProps} from '@mui/material'
import _ from 'lodash'

type ThemeObject<T> = {[key: string]: T}

interface ThemeNode extends ThemeObject<ThemeNode | SxProps> {}
interface LexicalThemeNode extends ThemeObject<LexicalThemeNode | string> {}

/**
 * A specification for the theme of the editor. We convert this spec into
 * a lexical theme. Those only assign class names to the nodes. We also convert
 * this to a sx object for the content editable that assigns specific styles
 * to the class names.
 *
 * There is a limitation in the current implementation. The style objects
 * must not comprise solely of values that are objects. Otherwise, we cannot
 * distinguish between a style object and a nested node.
 */
const theme: ThemeNode = {
  code: {},
  heading: {
    h1: {},
    h2: {},
    h3: {},
    h4: {},
    h5: {},
  },
  image: {},
  link: {},
  list: {
    listitem: {},
    nested: {
      listitem: {},
    },
    ol: {},
    ul: {},
  },
  ltr: {},
  paragraph: {},
  placeholder: {},
  quote: {},
  rtl: {},
  text: {
    bold: {},
    code: {},
    hashtag: {},
    italic: {},
    overflowed: {},
    strikethrough: {textDecoration: 'line-through'},
    underline: {textDecoration: 'underline'},
    underlineStrikethrough: {textDecoration: 'underline line-through'},
  },
}

function generatelexicalTheme() {
  const map: (node: ThemeNode, name: string) => LexicalThemeNode = (
    node,
    name,
  ) => {
    const result: LexicalThemeNode = {}
    for (const key in node) {
      const value = node[key]
      const childName = `${name}-${key}`
      if (_.isEmpty(value)) {
        result[key] = childName
      } else if (typeof value === 'object') {
        result[key] = map(value as ThemeNode, childName)
      } else {
        return name as unknown as LexicalThemeNode
      }
    }
    return result
  }

  return map(theme, 'editor')
}

function generateContentEditableSx() {
  const result: {[key: string]: SxProps} = {}
  const traverse: (node: ThemeNode, name: string) => void = (node, name) => {
    const isSxProps = Object.values(node).some(
      (value) => typeof value !== 'object',
    )
    if (isSxProps) {
      result[`& .${name}`] = node
    } else {
      for (const key in node) {
        const value = node[key]
        const childName = `${name}-${key}`
        if (typeof value === 'object' && !_.isEmpty(value)) {
          traverse(value as ThemeNode, childName)
        }
      }
    }
  }
  traverse(theme, 'editor')
  return result
}

const lexicalTheme = generatelexicalTheme()
export const contentEditableSx = generateContentEditableSx()

export default lexicalTheme
