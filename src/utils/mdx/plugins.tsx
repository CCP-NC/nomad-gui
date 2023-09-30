import fg from 'fast-glob'
import fm from 'front-matter'
import {readFileSync} from 'fs'
import {Element} from 'hast'
import {Code, Paragraph, Root, Table, TableRow} from 'mdast'
import {fromMarkdown} from 'mdast-util-from-markdown'
import {Plugin} from 'unified'
import {visit} from 'unist-util-visit'
import parseTsAndFindProps from './parseTsAndFindProps'
import './prism.css'

/**
 * A vite plugin for a virtual import `virtual:sitemap` that creates sitemap
 * data of all *.doc.[mdx|tsx] files.
 */
export function sitemap() {
  const virtualModuleId = 'virtual:sitemap'
  const resolvedVirtualModuleId = '\0' + virtualModuleId

  return {
    name: 'vaite-plugin-mdx-sitemap',
    resolveId(id: string) {
      if (id === virtualModuleId) {
        return resolvedVirtualModuleId
      }
    },
    load(id: string) {
      if (id === resolvedVirtualModuleId) {
        const sourcePaths = fg.sync('src/**/*.doc.(mdx|tsx)')
        const entries = sourcePaths.map((sourcePath) => ({
          path: sourcePath.match(/(\w*)\.doc\.(mdx|tsx)$/)?.[1] as string,
          ...(sourcePath.endsWith('.mdx')
            ? (fm(readFileSync(sourcePath).toString()).attributes as object)
            : {}),
          mdx: sourcePath.endsWith('.mdx'),
          sourcePath,
          // we know it will always match due to the glob pattern
          importVariable: sourcePath.replace(/\W/g, '_'),
        }))
        const code = `
          import React from 'react'
          import {components} from '/src/utils/mdx/components'
          ${entries
            .map(
              (entry) =>
                `import ${entry.importVariable} from '/${entry.sourcePath}'`,
            )
            .join(';')}
          export default [
            ${entries
              .map(
                (entry) => `
              {
                component: ${
                  entry.mdx
                    ? `() => React.createElement(${entry.importVariable}, {components: components})`
                    : entry.importVariable
                },
                ${Object.keys(entry)
                  .map(
                    (key) =>
                      `${key}: ${JSON.stringify(
                        entry[key as keyof typeof entry],
                      )}`,
                  )
                  .join(',')}
              }
            `,
              )
              .join(',')}
          ]
        `
        return code
      }
    },
  }
}

/**
 * Rehype plugin for post processing the html from .mdx files. It splits the
 * nav/toc element created with rehype-toc and the content into a flex box.
 */
export function rehypePost() {
  const processor = (tree: Element) => {
    const nav = tree.children[0] as Element
    nav.children = [
      {
        type: 'element',
        tagName: 'h1',
        children: [
          {
            type: 'text',
            value: 'Table of contents',
          },
        ],
      },
      ...nav.children,
    ]
    const content = tree.children.slice(1)
    tree.children = [
      nav,
      {
        type: 'element',
        tagName: 'div',
        properties: {
          className: 'content',
        },
        children: content,
      },
    ]
  }
  return processor
}

/**
 * Remark plugin that replaces all `[[code(<some file name>)]]` with
 * a code block that contains the given files content.
 */
export const remarkLoadContent: Plugin<[], Root> = () => {
  return (ast) => {
    visit(ast, 'paragraph', (node: Paragraph) => {
      if (node.children.length === 1 && node.children[0].type === 'text') {
        const inputMatch = node.children[0].value.match(
          /^\s*\[\[\s*code\s*\(\s*(.*)\s*\)\s*\]\]\s*$/,
        )
        if (inputMatch) {
          const filename = inputMatch[1]
          const lang = filename.substring(filename.lastIndexOf('.') + 1)
          const content = readFileSync(filename).toString().trim()
          const code = node as unknown as Code
          code.type = 'code'
          code.value = content
          code.lang = lang
        }
      }
    })
  }
}

/**
 * Remark plugin that replaced all `[[doc(<some file name>)]]` with a table
 * of all property definition doc strings.
 */
export const remarkLoadDoc: Plugin<[], Root> = () => {
  return (ast) => {
    visit(ast, 'paragraph', (node: Paragraph) => {
      if (node.children.length === 1 && node.children[0].type === 'text') {
        const args =
          node.children[0].value
            .match(/^\s*\[\[\s*docs\s*\(\s*(.*)\s*\)\s*\]\]\s*$/)?.[1]
            .split(',') || []
        const inputFilename = args[0]
        const interfaceNames = args
          .slice(1)
          .map((interfaceName) => interfaceName.trim())
        if (inputFilename) {
          const props = parseTsAndFindProps(inputFilename, interfaceNames)
          const table = node as unknown as Table
          table.type = 'table'
          table.align = ['left', 'left', 'left']
          table.children = [
            {
              type: 'tableRow',
              children: [
                {
                  type: 'tableCell',
                  children: [{type: 'text', value: 'Prop'}],
                },
                {
                  type: 'tableCell',
                  children: [{type: 'text', value: 'Type'}],
                },
                {
                  type: 'tableCell',
                  children: [{type: 'text', value: 'Description'}],
                },
              ],
            },
            ...props.map((prop) => {
              const docMdast = fromMarkdown(prop.doc)
              return {
                type: 'tableRow',
                children: [
                  {
                    type: 'tableCell',
                    children: [{type: 'inlineCode', value: prop.name}],
                  },
                  {
                    type: 'tableCell',
                    children: [{type: 'inlineCode', value: prop.type}],
                  },
                  {
                    type: 'tableCell',
                    children: docMdast.children,
                  },
                ],
              } as TableRow
            }),
          ]
        }
      }
    })
  }
}
