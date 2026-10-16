import jmespath from 'jmespath'
import {has, isEqual, isInteger, isNil, isObject, merge} from 'lodash-es'

import {MSectionRequest} from '../../models/graphRequestModels'
import {
  EntryMetadataResponse,
  MSectionResponse,
} from '../../models/graphResponseModels'
import {Section as SectionDefinition} from '../../utils/metainfo'
import {assert} from '../../utils/utils'
import {LayoutItem} from '../layout/Layout'
import {Binding, collectBindings} from '../layout/appBindings'

/**
 * Default definition request.
 */
export const mDefRequest = {
  m_request: {
    directive: 'plain',
    m_def_format: 'short',
  },
}

/**
 * Request for a full section.
 */
export const sectionRequest = {
  m_request: {
    directive: 'plain',
    include_definition: 'both',
    m_def_format: 'short',
    depth: 1,
  },
  m_def: mDefRequest,
} as MSectionRequest

const topLevelDataSectionRequest = {
  ...sectionRequest,
  m_request: {
    ...sectionRequest.m_request,
    depth: 2,
  },
} as MSectionRequest

/**
 * Request for a section that only fetches the section but not its properties.
 */
export const sectionRequestContainer = {
  m_request: {
    directive: 'plain',
    include_definition: 'both',
    m_def_format: 'short',
    exclude: ['*'],
  },
  m_def: mDefRequest,
} as MSectionRequest

const maxWorkflowNestingDepth = 16

const createWorkflowTaskRequest = (
  referenceRequest: MSectionRequest,
  linkRequest: MSectionRequest,
  depth: number,
): MSectionRequest => ({
  name: '*',
  section: referenceRequest,
  task: referenceRequest,
  inputs: linkRequest,
  outputs: linkRequest,
  ...(depth > 0
    ? {
        tasks: createWorkflowTaskRequest(
          referenceRequest,
          linkRequest,
          depth - 1,
        ),
      }
    : {}),
})

/**
 * Evaluates a set of query conditions against provided data.
 *
 * The query object must be a plain object where each key represents
 * a condition defined by a JMESPath expression and an operator, separated by a colon.
 * The valid operators are:
 * - any: returns true if any of the expected values match
 * - all: returns true only if all expected values match
 * - none: returns true only if none of the expected values match
 *
 * Each value in the query can be a single expected value or an array of expected values.
 * The function uses the JMESPath expression to extract the actual value(s) from the data,
 * then compares these with the expected value(s) based on the specified operator.
 *
 * @param query - An object mapping conditions (formatted as "JMESPath: operator")
 *                to expected values. The expected value can be a single value or an array of values.
 * @param data - The data object, of type EntryMetadataResponse, on which the query conditions are evaluated.
 *
 * @throws {TypeError} If the provided query is not a plain object.
 * @throws {Error} If any query key does not contain a colon (":") to separate the JMESPath expression from the operator,
 *                 or if an unsupported operator is used.
 *
 * @returns Returns true if all conditions in the query are satisfied against the data, false otherwise.
 */
export function evaluateQuery(
  query = {},
  data: EntryMetadataResponse,
): boolean {
  if (typeof query !== 'object' || query === null) {
    throw new TypeError('conditions must be a plain object')
  }

  return Object.entries(query).every(([key, expected]) => {
    const sepIdx = key.lastIndexOf(':')
    if (sepIdx === -1) {
      throw new Error(
        `Condition key "${key}" must contain a ':' separating the JMESPath and operator`,
      )
    }

    const path = key.slice(0, sepIdx)
    const operator = key
      .slice(sepIdx + 1)
      .trim()
      .toLowerCase()
    // console.log(data, path)
    const actual = jmespath.search(data, path)
    const expectedList = Array.isArray(expected) ? expected : [expected]
    const actualList = Array.isArray(actual) ? actual : [actual]
    const matches = expectedList.map((v) => actualList.includes(v))

    switch (operator) {
      case 'any':
        return matches.some(Boolean)
      case 'all':
        return matches.every(Boolean)
      case 'none':
        return matches.every((m) => !m)
      default:
        throw new Error(
          `Unsupported operator "${operator}" in condition key "${key}" (use any | all | none)`,
        )
    }
  })
}

/**
 * Filters the provided layout item based on its type and the supplied metadata.
 *
 * This function performs the following actions:
 * - Returns undefined if either the layout or the metadata is not provided.
 * - If the layout type is not 'condition', the original layout item is returned.
 * - For a layout with type 'condition', the query is evaluated against the provided metadata.
 *   - If the query evaluates to true, all children of the layout are returned.
 *   - If the query evaluates to false, undefined is returned.
 *
 * @param layout - The layout item to filter. It may be of type 'condition' or another type.
 * @param index - The metadata used to evaluate conditions when the layout type is 'condition'.
 * @returns The filtered layout item(s) based on the specified logic, or undefined if conditions are not met.
 */
function filterLayout(
  layout?: LayoutItem,
  index?: EntryMetadataResponse,
): LayoutItem | LayoutItem[] | undefined {
  if (!layout || !index) return undefined
  if (layout.type !== 'condition') return layout
  if (evaluateQuery(layout.query, index)) return layout.children
  return undefined
}

/**
 * Adds a request object to the provided layout based on its type.
 *
 * Depending on the layout.type, this function assigns a pre-defined request structure for the
 * calculation or data extraction needed:
 *
 * @param layout - A layout item object which, based on its type, will be augmented with a specific request
 *                 structure.
 */
export function addRequest(layout: LayoutItem) {
  if (layout.type === 'brillouin_zone_electronic') {
    layout.request = {
      results: {
        properties: {
          electronic: {
            band_structure_electronic: {
              segment: {
                m_request: {
                  directive: 'resolved',
                  exclude: ['occupations'],
                },
              },
              reciprocal_cell: {
                m_request: {
                  directive: 'resolved',
                },
              },
            },
          },
        },
      },
    }
  } else if (layout.type == 'brillouin_zone_vibrational') {
    layout.request = {
      results: {
        properties: {
          vibrational: {
            band_structure_phonon: {
              segment: {
                m_request: {
                  directive: 'resolved',
                  exclude: ['occupations'],
                },
              },
              reciprocal_cell: {
                m_request: {
                  directive: 'resolved',
                },
              },
            },
          },
        },
      },
    }
  } else if (layout.type === 'band_structure_electronic') {
    layout.request = {
      results: {
        properties: {
          electronic: {
            band_structure_electronic: {
              segment: {
                m_request: {
                  directive: 'resolved',
                  exclude: ['occupations'],
                },
              },
              reciprocal_cell: {
                m_request: {
                  directive: 'resolved',
                },
              },
            },
          },
        },
      },
    }
  } else if (layout.type === 'band_structure_vibrational') {
    layout.request = {
      results: {
        properties: {
          vibrational: {
            band_structure_phonon: {
              segment: {
                m_request: {
                  directive: 'resolved',
                  exclude: ['occupations'],
                },
              },
              reciprocal_cell: {
                m_request: {
                  directive: 'resolved',
                },
              },
            },
          },
        },
      },
    }
  } else if (layout.type === 'material') {
    layout.request = {
      results: {
        material: '*',
      },
    }
  } else if (layout.type === 'dos_electronic') {
    layout.request = {
      results: {
        properties: {
          electronic: {
            dos_electronic: {
              m_request: {
                directive: 'resolved',
              },
            },
            // We explicitly ask for everything except the projected DOS:
            // retrieving the projected DOS can get very expensive and ATM we
            // don't visualize them.
            dos_electronic_new: {
              data: {
                energies: {
                  m_request: {
                    directive: 'resolved',
                  },
                },
                total: {
                  m_request: {
                    directive: 'resolved',
                  },
                },
                energy_fermi: '*',
                energy_ref: '*',
                spin_channel: '*',
                band_gap: {
                  m_request: {
                    directive: 'resolved',
                  },
                },
              },
            },
          },
        },
      },
    }
  } else if (layout.type == 'dos_vibrational') {
    layout.request = {
      results: {
        properties: {
          vibrational: {
            dos_phonon: {
              m_request: {
                directive: 'resolved',
              },
            },
          },
        },
      },
    }
  } else if (layout.type == 'heat_capacity') {
    layout.request = {
      results: {
        properties: {
          vibrational: {
            heat_capacity_constant_volume: {
              heat_capacities: {
                m_request: {
                  directive: 'resolved',
                },
              },
              temperatures: {
                m_request: {
                  directive: 'resolved',
                },
              },
            },
          },
        },
      },
    }
  } else if (layout.type === 'helmholtz_free_energy') {
    layout.request = {
      results: {
        properties: {
          vibrational: {
            energy_free_helmholtz: {
              energies: {
                m_request: {
                  directive: 'resolved',
                },
              },
              temperatures: {
                m_request: {
                  directive: 'resolved',
                },
              },
            },
          },
        },
      },
    }
  } else if (layout.type === 'radial_distribution_function') {
    layout.request = {
      results: {
        properties: {
          structural: {
            radial_distribution_function: {
              m_request: {
                directive: 'resolved',
              },
            },
          },
        },
      },
    }
  } else if (layout.type === 'radius_of_gyration') {
    layout.request = {
      results: {
        properties: {
          structural: {
            radius_of_gyration: {
              m_request: {
                directive: 'resolved',
              },
            },
          },
        },
      },
    }
  } else if (layout.type === 'greens_functions_electronic') {
    const resolved = {m_request: {directive: 'resolved'}} as const
    layout.request = {
      results: {
        properties: {
          electronic: {
            greens_functions_electronic: {
              type: '*',
              label: '*',
              tau: resolved,
              matsubara_freq: resolved,
              frequencies: resolved,
              greens_function_tau: resolved,
              greens_function_iw: resolved,
              self_energy_iw: resolved,
              greens_function_freq: resolved,
              self_energy_freq: resolved,
            },
          },
        },
        method: {simulation: {dmft: '*'}},
      },
    }
  } else if (layout.type === 'mean_squared_displacement') {
    layout.request = {
      results: {
        properties: {
          dynamical: {
            mean_squared_displacement: {
              m_request: {directive: 'resolved'},
            },
          },
        },
      },
    }
  } else if (layout.type === 'geometry_optimization') {
    layout.request = {
      results: {
        properties: {
          geometry_optimization: {
            energies: {
              m_request: {
                directive: 'resolved',
              },
            },
          },
        },
      },
    }
  } else if (layout.type === 'trajectories') {
    layout.request = {
      results: {
        properties: {
          thermodynamic: {
            trajectory: {
              temperature: {
                m_request: {
                  directive: 'resolved',
                },
              },
              pressure: {
                m_request: {
                  directive: 'resolved',
                },
              },
              energy_potential: {
                m_request: {
                  directive: 'resolved',
                },
              },
              available_properties: {
                m_request: {
                  directive: 'resolved',
                },
              },
            },
          },
        },
      },
    }
  } else if (layout.type == 'workflow') {
    const referenceRequest: MSectionRequest = {
      m_request: {
        directive: 'plain',
        always_rewrite_references: true,
      },
    }
    const linkRequest: MSectionRequest = {
      name: '*',
      section: referenceRequest,
    }
    layout.request = {
      workflow2: {
        name: '*',
        inputs: linkRequest,
        outputs: linkRequest,
        tasks: createWorkflowTaskRequest(
          referenceRequest,
          linkRequest,
          maxWorkflowNestingDepth,
        ),
      },
    }
  } else if (layout.type === 'energy_volume_curve') {
    layout.request = {
      results: {
        properties: {
          mechanical: {
            energy_volume_curve: {
              m_request: {
                directive: 'resolved',
              },
            },
          },
        },
      },
    }
  }
}

/**
 * Compiles the provided layout by filtering it and processing its children recursively.
 *
 * The function performs the following steps:
 * - It filters the layout based on the given metadata using the filterLayout function.
 * - If the layout is non-existent after filtering, the function returns undefined.
 * - It adds a request to the layout using the addRequest function.
 * - If the layout has a "children" property and it's an array, each child layout is processed
 *   recursively using compileLayout. Children that compile to undefined are excluded from the results.
 * - Sets the editability of items by picking the nearest set editable property from ancestors.
 *
 * @param layout - The layout item to compile (can be undefined); represents the current state of the UI layout.
 * @param index - Optional metadata used to filter or modify the layout during compilation.
 * @param parentEditable - Whether the parent item is editable; used to determine the editability of child items.
 * @returns The updated LayoutItem(s) after processing, or undefined if the layout could not be compiled.
 */
export function compileLayout(
  layout?: LayoutItem,
  index?: EntryMetadataResponse | undefined,
  parentEditable?: boolean,
): LayoutItem | LayoutItem[] | undefined {
  const filtered = filterLayout(layout, index)
  if (!filtered) return undefined

  // Handle the case where filterLayout returns an array of children
  if (Array.isArray(filtered)) {
    return filtered
      .map((child) => compileLayout(child, index, parentEditable))
      .filter((child) => child !== undefined)
      .flat() as LayoutItem[]
  }

  // Add the Graph API request to the layout
  layout = filtered
  addRequest(layout)

  // Determine the effective editable value for this layout
  const effectiveEditable = isNil(layout.editable)
    ? parentEditable
    : layout.editable

  if ('children' in layout && Array.isArray(layout.children)) {
    layout.children = layout.children
      .map((child) => compileLayout(child, index, effectiveEditable))
      .filter((child) => child !== undefined)
      .flat()
  }

  // Set the editable property on this layout item
  if (!isNil(effectiveEditable)) {
    layout.editable = effectiveEditable
  }

  return layout
}

/**
 * Returns an object containing a list of included/excluded properties for the ElasticSearch request.
 * @returns An object with an array of keys under "exclude" to be omitted.
 */
export function getRequired() {
  return {
    exclude: [
      // TODO these cannot be excluded currently as they are not registered.
      // 'section_defs',
      // 'search_quantities',
      'files',
      'text_search_contents',
      // 'sections',
    ],
  }
}

/**
 * Merges an `additionalRequest` object into a `request` object, checking for conflicts in the process.
 *
 * This function ensures that no conflicting values are merged into the `request` object.
 * If a conflict is detected, it throws an error with the specific property path where
 * the conflict occurs.
 *
 * @param request - The current object to be updated.
 * @param additionalRequest - The new object to merge into the current object.
 * @throws {Error} Throws an error if a conflict is detected between `request` and `additionalRequest`.
 */
export function mergeRequests(request: object, additionalRequest: object) {
  const checkConflicts = (
    source: object,
    obj: object,
    path: string[] = [],
  ): void => {
    for (const [key, value] of Object.entries(obj)) {
      const fullPath = [...path, key]
      if (has(source, key)) {
        const existingValue = source[key]
        if (isObject(existingValue) && isObject(value)) {
          checkConflicts(existingValue, value, fullPath)
        } else if (!isEqual(existingValue, value)) {
          throw new Error(
            `Conflicting layout data requests for the same property. Conflict detected at path: ${fullPath.join(
              '.',
            )}`,
          )
        }
      }
    }
  }
  checkConflicts(request, additionalRequest)
  merge(request, additionalRequest)
}

/**
 * Returns the request for the data that the given binding refers to. A plain
 * binding refers to a single value, whereas a binding with an expression is
 * evaluated against a whole section.
 */
function bindingRequest(binding: Binding) {
  if (!binding.$expr) return '*'
  return {
    ...sectionRequest,
    m_request: {
      ...sectionRequest.m_request,
      depth: binding.$depth ?? 2,
    },
  } as MSectionRequest
}

/**
 * Traverses the given layout spec element populates the given request object with
 * required request based on all the quantity and subSection elements in the layout.
 * @param element The layout spec element
 * @param request The (empty) request object to populate
 */
export function calculateRequestFromLayout(
  element: LayoutItem,
  request: MSectionRequest,
) {
  Object.assign(request, sectionRequestContainer)

  function addRequest(
    request: unknown,
    property: string,
    parent: MSectionRequest,
  ) {
    const newRequest: MSectionRequest = {}
    let current = newRequest
    assert(property !== undefined, 'Property layout without "property" key.')
    property.split('/').forEach((item, index, array) => {
      // Skip items that are integer numbers (represented as string)
      if (isInteger(Number(item))) return

      if (index === array.length - 1) {
        current[item] = request
      } else {
        if (current[item] === undefined) {
          const isTopLevelDataSection = index === 0 && item === 'data'
          current[item] = {
            ...(isTopLevelDataSection
              ? topLevelDataSectionRequest
              : sectionRequestContainer),
          } as MSectionRequest
        }
        current = current[item] as MSectionRequest
      }
    })
    mergeRequests(parent, newRequest)
  }

  if (element.children) {
    for (const child of element.children) {
      calculateRequestFromLayout(child, request)
    }
  }

  if (
    element.type === 'quantity' ||
    element.type === 'richText' ||
    element.type === 'imagePreview' ||
    element.type === 'plot' ||
    element.type == 'hdf5'
  ) {
    assert(!!element.property, 'Property layout items must define a property')
    addRequest('*', element.property, request)
    // When a section is requested, we fetch all its properties with depth=2 to get all
    // quantities and lists of quantities correctly.
  } else if (element.type === 'sub_section') {
    const subSectionRequest = {
      ...sectionRequest,
      m_request: {
        ...sectionRequest.m_request,
        depth: 2,
      },
    } as MSectionRequest
    addRequest(subSectionRequest, element.property, request)
  } else if (element.type === 'subSectionNav') {
    // Fetch just enough data to determine if the subsection exists so the
    // navigation can render enabled/disabled state correctly on initial load.
    addRequest({...sectionRequestContainer}, element.property, request)
  } else if (element.type === 'table') {
    const subSectionRequest = {
      ...sectionRequestContainer,
    } as MSectionRequest
    element.columns.forEach((column) => {
      addRequest('*', column.property, subSectionRequest)
    })
    addRequest(subSectionRequest, element.property, request)
  } else if (element.type === 'app') {
    // The app configuration may contain bindings that refer to the archive: fetch
    // the data they depend on.
    collectBindings(element.app).forEach((binding) => {
      addRequest(bindingRequest(binding), binding.$property, request)
    })
    if (element.request !== undefined) {
      mergeRequests(request, element.request)
    }
  } else if (element.request !== undefined) {
    mergeRequests(request, element.request)
  }
}

/**
 * Parses a schema identifier string into its name and version components.
 *
 * The identifier is expected to follow the format `name@version`, where:
 * - `name` is the schema name (required, non-empty)
 * - `version` is the schema version (optional)
 *
 * @param identifier - A schema identifier string in the format `name@version`.
 * @returns A tuple of `[name, version]` where `version` is `undefined` if not present.
 * @throws {Error} If the identifier is empty or the name portion is empty.
 */
export function getSchemaNameAndVersion(identifier: string): {
  name: string
  version?: string
} {
  if (!identifier) {
    throw new Error('Schema identifier must not be empty')
  }

  const atIndex = identifier.indexOf('@')

  if (atIndex === -1) {
    return {name: identifier, version: undefined}
  }

  const name = identifier.slice(0, atIndex)
  const version = identifier.slice(atIndex + 1)

  if (!name) {
    throw new Error(`Schema identifier "${identifier}" has an empty name`)
  }

  return {name, version}
}

/**
 * Returns a human-readable label for the given section definition.
 */
export function getDefinitionChoiceLabel(section: SectionDefinition) {
  const displaySection = section as SectionDefinition & {
    more?: {label?: string}
    label?: string
  }
  return displaySection.more?.label || displaySection.label || section.name
}

/**
 * Returns true if the given section value is effectively empty (only contains metadata).
 */
export function isEffectivelyEmptySection(value: MSectionResponse | undefined) {
  if (!value) {
    return false
  }
  return Object.keys(value).every((key) =>
    ['m_def', 'm_def_id', 'm_request'].includes(key),
  )
}
