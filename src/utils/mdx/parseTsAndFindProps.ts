import ts from 'typescript'

interface Prop {
  name: string
  type: string
  doc: string
}

/**
 * Parses the given ".ts" file and returns all the property signatures and
 * their doc strings contained in the given interfaces.
 */
export default function parseTsAndFindProps(
  inputFilename: string,
  declarationNames: string[],
) {
  const program: ts.Program = ts.createProgram([inputFilename], {
    target: ts.ScriptTarget.ES5,
  })
  program.getSemanticDiagnostics()
  const sourceFile = program.getSourceFile(inputFilename)
  if (!sourceFile) {
    throw `The file ${inputFilename} could not be parsed or is not a typescript file.`
  }

  function walk(node: ts.Node, props: Prop[], inDeclaration: boolean) {
    // We are only interested in top-level module declarations and we break
    // the walk if we go into any block.
    if (node.kind === ts.SyntaxKind.Block) {
      return
    }

    // Remember if we are within one of the targeted declarations
    if (
      node.kind === ts.SyntaxKind.InterfaceDeclaration ||
      node.kind === ts.SyntaxKind.TypeAliasDeclaration ||
      node.kind === ts.SyntaxKind.FunctionDeclaration ||
      node.kind === ts.SyntaxKind.VariableDeclaration
    ) {
      const declaration = node as ts.NamedDeclaration
      const name = (declaration.name as ts.Identifier).escapedText || ''
      if (declarationNames.indexOf(name) >= 0) {
        inDeclaration = true
      } else {
        return
      }
    }

    // Add property information to the results if we are in a targeted
    // declaration
    if (node.kind === ts.SyntaxKind.PropertySignature && inDeclaration) {
      const property = node as ts.PropertySignature
      props.push({
        name: (property.name as ts.Identifier).escapedText as string,
        type: property.type
          ? node
              .getSourceFile()
              .getFullText()
              .substring(property.type.pos, property.type.end)
          : '',
        doc: ts
          .getJSDocCommentsAndTags(property)
          .map((comment) => comment.comment)
          .join(' '),
      })
    }

    // Look deeper.
    node.forEachChild((child) => walk(child, props, inDeclaration))
  }

  const props: Prop[] = []
  walk(sourceFile, props, false)
  return props
}
