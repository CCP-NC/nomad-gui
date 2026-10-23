import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import {Provider, createStore} from 'jotai'
import {describe, expect, it, vi} from 'vitest'

import {MSectionResponse} from '../../models/graphResponseModels'
import {Property, Section} from '../../utils/metainfo'
import {createMatchMedia} from '../../utils/test.helper'
import {ArchiveProperty, useArchiveProperty} from '../archive/useArchive'
import {pendingSectionCreationFocusAtom} from '../editor/sectionCreationFocus'
import {Item} from '../layout/Layout'
import {SchemaDrawerProvider} from './SchemaDrawerContext'
import SubSectionValue, {SectionProps} from './SubSectionValue'
import {addDefinitions} from './archive.helper'

vi.mock('../archive/useArchive', () => ({
  useArchiveProperty: vi.fn(),
}))

vi.mock('../archive/useSubSectionPath', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../archive/useSubSectionPath')>()),
  default: vi.fn((property: string) => property),
}))

const mockArchiveProperty = (
  dataWithDefs: MSectionResponse,
  source?: MSectionResponse,
) => {
  vi.mocked(useArchiveProperty).mockImplementation((path: string) => {
    const property = path.split('/').pop() as string
    const definition = (dataWithDefs.m_def as Section).all_properties[property]
    const value = dataWithDefs[property]
    return {
      value,
      source: path === 'test_path' ? source : value,
      loading: false,
      change: vi.fn(),
      getDefinition: () => definition,
      resolveRef: vi.fn(),
      path,
    } as unknown as ArchiveProperty<unknown, Property>
  })
}

const renderSubSectionValue = (
  data: MSectionResponse,
  props: Partial<SectionProps> = {},
) => {
  const dataWithDefs = data.m_def ? data : addDefinitions(data)

  mockArchiveProperty(dataWithDefs)

  return render(
    <SubSectionValue
      definition={dataWithDefs.m_def as Section}
      value={dataWithDefs}
      path='test_path'
      editable={true}
      writable={true}
      {...props}
    />,
  )
}

describe('SubSectionValue', () => {
  describe('Display annotation', () => {
    describe('Quantity Level annotation', () => {
      it('renders properties with display.visible = undefined', async () => {
        const data = {
          value1: 'val1',
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          expect(screen.getByText('Quantities')).toBeInTheDocument()
          expect(screen.getByText('Value1')).toBeInTheDocument()
        })
      })

      it('does not render properties with display.visible = False', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.all_properties.value1.m_annotations = {
          display: [{visible: false}],
        }
        render(
          <SubSectionValue
            definition={definition}
            value={dataWithDefs}
            path='test_path'
            editable={true}
            writable={true}
          />,
        )
        await waitFor(() => {
          expect(screen.queryByText('Value1')).not.toBeInTheDocument()
        })
      })

      it('renders properties with display.editable = undefined as editable', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.all_properties.value1.m_annotations = {
          eln: [{component: 'StringEditQuantity'}],
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          expect(
            screen.queryByRole('textbox', {name: 'Value1'}),
          ).toBeInTheDocument()
        })
      })

      it('renders properties with display.editable = False as not editable', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.all_properties.value1.m_annotations = {
          eln: [{component: 'StringEditQuantity'}],
          display: [{editable: false}],
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          expect(
            screen.queryByRole('textbox', {name: 'Value1'}),
          ).not.toBeInTheDocument()
          expect(screen.queryByText('Value1')).toBeInTheDocument()
        })
      })
    })

    describe('Section Level annotation', () => {
      it('default order for undefined display.order', async () => {
        const data = {
          value1: 'val1',
          value2: 'val2',
          value3: 'val3',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          display: [{order: undefined}],
        }

        renderSubSectionValue(data)

        const fields = [
          screen.getByText('Value1'),
          screen.getByText('Value2'),
          screen.getByText('Value3'),
        ]

        await waitFor(() => {
          expect(fields[0]).toBeInTheDocument()
          expect(fields[1]).toBeInTheDocument()
          expect(fields[2]).toBeInTheDocument()
        })
      })

      it('orders items based on display.order', async () => {
        const data = {
          value1: 'val1',
          value2: 'val2',
          value3: 'val3',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          display: [{order: ['value3', 'value1', 'value2']}],
        }

        renderSubSectionValue(data)

        const fields = [
          screen.getByText('Value3'),
          screen.getByText('Value1'),
          screen.getByText('Value2'),
        ]

        await waitFor(() => {
          expect(fields[0]).toBeInTheDocument()
          expect(fields[1]).toBeInTheDocument()
          expect(fields[2]).toBeInTheDocument()
        })
      })

      it('orders items based on an incomplete display.order and the rest by default', async () => {
        const data = {
          value1: 'val1',
          value2: 'val2',
          value3: 'val3',
          value4: 'val4',
          value5: 'val5',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          display: [{order: ['value4', 'value3', 'value2']}],
        }

        renderSubSectionValue(data)

        const fields = [
          screen.getByText('Value4'),
          screen.getByText('Value3'),
          screen.getByText('Value2'),
          screen.getByText('Value1'),
          screen.getByText('Value5'),
        ]

        await waitFor(() => {
          expect(fields[0]).toBeInTheDocument()
          expect(fields[1]).toBeInTheDocument()
          expect(fields[2]).toBeInTheDocument()
          expect(fields[3]).toBeInTheDocument()
          expect(fields[4]).toBeInTheDocument()
        })
      })

      it('gives section level display.visible higher precedence than eln.properties.visible', async () => {
        const data = {
          value1: 'val1',
          value2: 'val2',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          eln: [{properties: {visible: {include: ['value1']}}}], // value2 should be hidden via eln.properties
          display: [{visible: {include: ['value2']}}], // but display.visible (section level) says value2 is visible
        }

        renderSubSectionValue(data)

        await waitFor(() => {
          expect(screen.queryByText('Value1')).not.toBeInTheDocument()
          expect(screen.getByText('Value2')).toBeInTheDocument()
        })
      })

      it('gives display.editable (true) higher precedence than eln.properties.editable (false)', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.all_properties.value1.m_annotations = {
          eln: [{component: 'StringEditQuantity'}],
        }
        definition.m_annotations = {
          eln: [{properties: {editable: {include: []}}}], // not editable via eln
          display: [{editable: {include: ['value1']}}], // but editable via display
        }

        renderSubSectionValue(data)

        await waitFor(() => {
          expect(
            screen.queryByRole('textbox', {name: 'Value1'}),
          ).toBeInTheDocument()
        })
      })

      it('gives display.editable (false) higher precedence than eln.properties.editable (true)', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.all_properties.value1.m_annotations = {
          eln: [{component: 'StringEditQuantity'}],
        }
        definition.m_annotations = {
          eln: [{properties: {editable: {include: ['value1']}}}], // editable via eln
          display: [{editable: {include: []}}], // but not editable via display
        }

        renderSubSectionValue(data)

        await waitFor(() => {
          expect(
            screen.queryByRole('textbox', {name: 'Value1'}),
          ).not.toBeInTheDocument()
          expect(screen.queryByText('Value1')).toBeInTheDocument()
        })
      })

      it('gives display.visible (true) higher precedence than eln.properties.visible (false)', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.all_properties.value1.m_annotations = {
          eln: [{component: 'StringEditQuantity'}],
        }
        definition.m_annotations = {
          eln: [{properties: {visible: {include: []}}}], // not editable via eln
          display: [{visible: {include: ['value1']}}], // but editable via display
        }

        renderSubSectionValue(data)

        await waitFor(() => {
          expect(screen.queryByText('Value1')).toBeInTheDocument()
        })
      })

      it('gives display.visible (false) higher precedence than eln.properties.visible (true)', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          eln: [{properties: {visible: {include: ['value1']}}}], // editable via eln
          display: [{visible: {include: []}}], // but not editable via display
        }

        renderSubSectionValue(data)

        await waitFor(() => {
          expect(screen.queryByText('Value1')).not.toBeInTheDocument()
        })
      })

      it('gives display.order higher precedence than properties.order', async () => {
        const data = {
          value1: 'val1',
          value2: 'val2',
          value3: 'val3',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          eln: [{properties: {order: ['value3', 'value2', 'value1']}}],
          display: [{order: ['value2', 'value1', 'value3']}],
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          const editors = [
            screen.getByText('Value1'),
            screen.getByText('Value2'),
            screen.getByText('Value3'),
          ]
          expect(editors[1]).toBeInTheDocument()
          expect(editors[0]).toBeInTheDocument()
          expect(editors[2]).toBeInTheDocument()
        })
      })

      it('gives empty display.order array higher precedence than properties.order', async () => {
        const data = {
          value1: 'val1',
          value2: 'val2',
          value3: 'val3',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          eln: [{properties: {order: ['value3', 'value2', 'value1']}}],
          display: [{order: []}],
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          const editors = [
            screen.getByText('Value1'),
            screen.getByText('Value2'),
            screen.getByText('Value3'),
          ]
          expect(editors[0]).toBeInTheDocument()
          expect(editors[1]).toBeInTheDocument()
          expect(editors[2]).toBeInTheDocument()
        })
      })
    })

    describe('Quantity annotation and Section annotation', () => {
      it('gives quantity display.visible higher precedence than section display.visible', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          display: [{visible: {include: []}}],
        }
        // display.visible on property level has higher precedence than section
        definition.all_properties.value1.m_annotations = {
          display: [{visible: true}],
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          expect(screen.getByText('Value1')).toBeInTheDocument()
        })
      })

      it('gives quantity display.visible (false) higher precedence than section display.visible', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          display: [{visible: {include: ['Value1']}}],
        }
        // display.visible on property level has higher precedence than section
        definition.all_properties.value1.m_annotations = {
          display: [{visible: false}],
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          expect(screen.queryByText('Value1')).not.toBeInTheDocument()
        })
      })

      it('gives quantity display.editable higher precedence than section display.editable', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          display: [{editable: {include: []}}],
        }
        // display.editable on property level has higher precedence than section
        definition.all_properties.value1.m_annotations = {
          eln: [{component: 'StringEditQuantity'}],
          display: [{editable: true}],
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          expect(
            screen.queryByRole('textbox', {name: 'Value1'}),
          ).toBeInTheDocument()
        })
      })

      it('gives quantity display.editable (false) higher precedence than section display.editable (empty)', async () => {
        const data = {
          value1: 'val1',
        }
        const dataWithDefs = addDefinitions(data)
        const definition = dataWithDefs.m_def as Section
        definition.m_annotations = {
          display: [{editable: {include: ['value1']}}],
        }
        // display.editable on property level has higher precedence than section
        definition.all_properties.value1.m_annotations = {
          eln: [{component: 'StringEditQuantity'}],
          display: [{editable: false}],
        }
        renderSubSectionValue(data)
        await waitFor(() => {
          expect(
            screen.queryByRole('textbox', {name: 'Value1'}),
          ).not.toBeInTheDocument()
          expect(screen.queryByText('Value1')).toBeInTheDocument()
        })
      })
    })
  })

  describe('Section schema button', () => {
    const renderInCard = (data: MSectionResponse) => {
      const dataWithDefs = addDefinitions(data)
      // The drawer's Annotations compartment renders a JSON viewer that needs
      // window.matchMedia (unavailable in jsdom); the empty default annotations
      // are irrelevant to this test, so drop them.
      delete (dataWithDefs.m_def as Section).m_annotations
      mockArchiveProperty(dataWithDefs, data)
      return render(
        <SchemaDrawerProvider>
          <Item
            layout={{type: 'sub_section', title: 'Data'} as never}
            loading={false}
          >
            <SubSectionValue
              definition={dataWithDefs.m_def as Section}
              value={dataWithDefs}
              path='test_path'
              editable={true}
              writable={true}
            />
          </Item>
        </SchemaDrawerProvider>,
      )
    }

    it('injects a schema button into the enclosing card header and opens the drawer', async () => {
      renderInCard({value1: 'val1'})

      const button = await screen.findByRole('button', {
        name: 'View section schema',
      })
      expect(button).toBeInTheDocument()

      fireEvent.click(button)

      // The drawer renders the section's schema details once opened.
      expect(await screen.findByText('Schema')).toBeInTheDocument()
    })

    it('opens section JSON from the right-hand card tools without a back button', async () => {
      vi.stubGlobal('matchMedia', createMatchMedia(1920))
      renderInCard({value1: 'val1'})
      const json = await screen.findByRole('button', {name: 'View JSON'})
      const header = json.closest<HTMLElement>('.MuiCardHeader-root')!
      expect(json.closest('.MuiCardHeader-action')).not.toBeNull()
      expect(within(header).getByText('Data')).toBeInTheDocument()
      expect(
        within(header).getByRole('button', {name: 'View section schema'}),
      ).toBeInTheDocument()
      expect(
        screen.queryByRole('button', {name: 'Go to parent section'}),
      ).not.toBeInTheDocument()
      fireEvent.click(json)
      const dialog = screen.getByRole('dialog', {name: 'JSON Source'})
      expect(within(dialog).getByText(/val1/)).toBeInTheDocument()
      vi.unstubAllGlobals()
    })

    it('does not render a schema button without a SchemaDrawerProvider', async () => {
      const data = {value1: 'val1'}
      renderSubSectionValue(data)

      await waitFor(() => {
        expect(screen.getByText('Value1')).toBeInTheDocument()
      })
      expect(
        screen.queryByRole('button', {name: 'View section schema'}),
      ).not.toBeInTheDocument()
    })
  })

  describe('Auto-focus behavior', () => {
    it('waits for the first editable field in a later quantity batch before focusing a schema action', async () => {
      const dataWithDefs = addDefinitions(
        Object.fromEntries(
          Array.from({length: 9}, (_, index) => [
            `value${index}`,
            `val${index}`,
          ]),
        ),
      )
      const definition = dataWithDefs.m_def as Section
      definition.all_properties.value8.m_annotations = {
        eln: [{component: 'StringEditQuantity'}],
      }
      mockArchiveProperty(dataWithDefs)
      const store = createStore()
      store.set(pendingSectionCreationFocusAtom, 'test_path')

      render(
        <Provider store={store}>
          <SchemaDrawerProvider>
            <SubSectionValue
              definition={definition}
              value={dataWithDefs}
              path='test_path'
              editable
              writable
            />
          </SchemaDrawerProvider>
        </Provider>,
      )

      const field = await screen.findByDisplayValue('val8')
      await waitFor(() => expect(field).toHaveFocus())
      expect(store.get(pendingSectionCreationFocusAtom)).toBeNull()
    })

    it('auto-focuses the first editable field when pendingAutoFocus matches section path', async () => {
      const data = {value1: 'val1'}
      const dataWithDefs = addDefinitions(data)
      const def = dataWithDefs.m_def as Section
      def.all_properties.value1.m_annotations = {
        eln: [{component: 'StringEditQuantity'}],
      }
      mockArchiveProperty(dataWithDefs)

      const store = createStore()
      store.set(pendingSectionCreationFocusAtom, 'test_path')

      render(
        <Provider store={store}>
          <SubSectionValue
            definition={def}
            value={dataWithDefs}
            path='test_path'
            editable={true}
            writable={true}
          />
        </Provider>,
      )

      await waitFor(() => {
        const input = screen.getByDisplayValue('val1')
        expect(document.activeElement).toBe(input)
      })

      expect(store.get(pendingSectionCreationFocusAtom)).toBeNull()
    })

    it('clears the pending auto-focus intent when a section unmounts before becoming writable', () => {
      const dataWithDefs = addDefinitions({value1: 'val1'})
      mockArchiveProperty(dataWithDefs)

      const store = createStore()
      store.set(pendingSectionCreationFocusAtom, 'test_path')
      const view = render(
        <Provider store={store}>
          <SubSectionValue
            definition={dataWithDefs.m_def as Section}
            value={dataWithDefs}
            path='test_path'
            editable={true}
            writable={false}
          />
        </Provider>,
      )

      view.unmount()
      expect(store.get(pendingSectionCreationFocusAtom)).toBeNull()
    })

    it('preserves another section auto-focus intent when this section unmounts', () => {
      const dataWithDefs = addDefinitions({value1: 'val1'})
      mockArchiveProperty(dataWithDefs)

      const store = createStore()
      store.set(pendingSectionCreationFocusAtom, 'test_path')
      const view = render(
        <Provider store={store}>
          <SubSectionValue
            definition={dataWithDefs.m_def as Section}
            value={dataWithDefs}
            path='test_path'
            editable={true}
            writable={false}
          />
        </Provider>,
      )

      act(() => store.set(pendingSectionCreationFocusAtom, 'another_path'))
      view.unmount()
      expect(store.get(pendingSectionCreationFocusAtom)).toBe('another_path')
    })
  })
})
