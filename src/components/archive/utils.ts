import {Quantity, Type, metainfoDataTypePackage} from '../../utils/metainfo'
import {getPropertyLabel} from '../editor/PropertyEditor'
import {
  ContainerKey,
  Containers,
  PrimitiveKey,
  Primitives,
  ValueSpec,
} from '../values/utils/createValue'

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
      // TODO
      return 'Text'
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
    // TODO
    return 'Text'
  }

  throw new Error(`Unknown quantity type kind ${(type as Type).type_kind}`)
}

function getContainer(quantity: Quantity): Containers | ContainerKey {
  const {type, shape = []} = quantity
  const primitive = getPrimitive(type)

  const isNumpy = type.type_kind === 'numpy'
  const forceMatrix = isNumpy && shape.length >= 2

  if (forceMatrix) {
    return {
      Matrix: {
        valueComponent: primitive,
      },
    }
  }
  if (shape.length >= 1) {
    return {
      List: {
        valueComponent: primitive,
      },
    }
  }
  return {
    Value: {
      valueComponent: primitive,
    },
  }
}

function createComponent(quantity: Quantity): ValueSpec['component'] {
  return getContainer(quantity)
}

export function createValueSpec(quantity: Quantity): ValueSpec {
  const props = {
    label: getPropertyLabel(quantity.name),
    placeholder: 'no value',
    fullWidth: true,
    component: createComponent(quantity),
  }
  return props
}
