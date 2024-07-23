import {Quantity, Type, metainfoDataTypePackage} from '../../utils/metainfo'
import {
  Containers,
  PrimitiveKey,
  Primitives,
} from '../values/utils/DynamicValue'

function getPrimitive(type: Quantity['type']): Primitives | PrimitiveKey {
  if (type.type_kind === 'python') {
    if (type.type_data === 'str') {
      return 'Text'
    }
    if (type.type_data === 'int') {
      return 'Numeral'
    }
    if (type.type_data === 'float') {
      return 'Numeral'
    }
    if (type.type_data === 'bool') {
      return 'Boolean'
    }
    throw new Error(`Unknown quantity python type ${type.type_data}`)
  }
  if (type.type_kind === 'numpy') {
    return 'Numeral'
  }
  if (type.type_kind === 'custom') {
    if (type.type_data === `${metainfoDataTypePackage}.Datetime`) {
      return {
        Datetime: {
          variant: 'datetime',
        },
      }
    }
    if (type.type_data === `${metainfoDataTypePackage}.URL`) {
      return 'Link'
    }
    if (type.type_data === `${metainfoDataTypePackage}.File`) {
      return 'FileReference'
    }
    if (type.type_data === `${metainfoDataTypePackage}.Capitalized`) {
      // TODO
      return 'Text'
    }
    if (type.type_data === `${metainfoDataTypePackage}.Bytes`) {
      // TODO
      return 'Text'
    }
    if (type.type_data === `${metainfoDataTypePackage}.JSON`) {
      return 'JsonData'
    }
    if (type.type_data === `${metainfoDataTypePackage}.Unit`) {
      // TODO
      return 'Text'
    }
    if (type.type_data === `${metainfoDataTypePackage}.Dimension`) {
      // TODO
      return 'Text'
    }
    throw new Error(`Unknown quantity custom type ${type.type_data}`)
  }
  if (type.type_kind === 'enum') {
    return type.type_data.length <= 8
      ? {
          EnumRadio: {
            row: type.type_data.length <= 3,
            values: type.type_data,
          },
        }
      : {
          EnumSelect: {
            values: type.type_data,
          },
        }
  }
  if (type.type_kind === 'reference') {
    return {
      SectionReference: {
        sectionDefinition: type.type_data.m_ref,
      },
    }
  }

  throw new Error(`Unknown quantity type kind ${(type as Type).type_kind}`)
}

function getContainer(quantity: Quantity): Containers {
  const {type, shape = []} = quantity
  let primitive = getPrimitive(type)
  if (typeof primitive === 'string') {
    primitive = {
      [primitive]: {},
    }
  }

  const isNumpy = type.type_kind === 'numpy'
  const forceMatrix = (isNumpy && shape.length >= 1) || shape.length >= 2
  const unitProps = {...(quantity.unit && {unit: quantity.unit})}

  if (forceMatrix) {
    return {
      Matrix: {
        valueComponent: primitive,
        ...unitProps,
      },
    }
  }

  Object.assign(
    primitive[Object.keys(primitive)[0] as PrimitiveKey] as object,
    {
      actions: {
        CopyToClipboard: {},
      },
    },
  )

  if (shape.length >= 1) {
    return {
      List: {
        valueComponent: primitive,
        ...unitProps,
      },
    }
  }
  return {
    Value: {
      valueComponent: primitive,
      ...unitProps,
    },
  }
}

export function createDynamicComponentSpec(quantity: Quantity): Containers {
  return getContainer(quantity)
}
