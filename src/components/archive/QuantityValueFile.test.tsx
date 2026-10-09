import {screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import {renderWithRouter} from '../../utils/test.helper'
import QuantityValue from './QuantityValue'

const testProjectId = 'test-project'
const navigateMock = vi.fn()
vi.mock('@tanstack/react-router', async () => ({
  ...(await vi.importActual('@tanstack/react-router')),
  useNavigate: () => navigateMock,
  Link: ({
    to,
    children,
    onClick,
  }: {
    to: string
    children: React.ReactNode
    onClick?: (e: React.MouseEvent) => void
  }) => (
    <a
      href={to}
      onClick={(e) => {
        e.preventDefault()
        onClick?.(e)
        navigateMock({to})
      }}
    >
      {children}
    </a>
  ),
  useParams: () => ({projectId: testProjectId}),
}))

vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showSnackbar: vi.fn(),
  }),
}))

const mockUploadFiles = vi.hoisted(() => vi.fn().mockResolvedValue({}))
vi.mock('../../api/mutations', () => ({
  useFileUpload: () => ({
    mutateAsync: mockUploadFiles,
  }),
}))
vi.mock('../project/SelectFileFromProjectDialog', () => {
  return {
    default: () => <div>SelectFileFromProjectDialog</div>,
  }
})

const defaultQuantity: Omit<Quantity, 'type'> = {
  m_def: quantityMDef,
  name: 'test_quantity',
  shape: [],
}
const defaultPlaceholder = 'no value'
const defaultFileValue = 'file.txt'

function pythonType(typeData: PythonType['type_data']): PythonType {
  return {type_kind: 'python', type_data: typeData}
}

const createFileQuantity = (overrides: Partial<Quantity> = {}) => ({
  ...defaultQuantity,
  type: pythonType('str'),
  m_annotations: {
    eln: [
      {
        component: 'FileEditQuantity',
        ...overrides.m_annotations?.eln?.[0],
      },
    ],
  },
  ...overrides,
})
async function setup(
  props: Partial<React.ComponentProps<typeof QuantityValue>> = {},
  overrides: Partial<Quantity> = {},
) {
  const user = userEvent.setup()
  const onChange = vi.fn()

  const {rerender: compRerender, baseElement} = await renderWithRouter(
    <QuantityValue
      definition={createFileQuantity(overrides)}
      value={defaultFileValue}
      editable={true}
      onChange={onChange}
      {...props}
    />,
  )
  const rerender = async (
    newProps: Partial<React.ComponentProps<typeof QuantityValue>>,
  ) => {
    compRerender(
      <QuantityValue
        definition={createFileQuantity(overrides)}
        value={defaultFileValue}
        editable={true}
        onChange={onChange}
        {...props}
        {...newProps}
      />,
    )
    await waitFor(() => baseElement.childNodes[0]!.hasChildNodes())
  }

  const inputs = screen.queryAllByRole('textbox')
  return {user, inputs, onChange, rerender}
}

describe('QuantityValue with FileEditQuantity', () => {
  describe('Read-only string display', () => {
    it('displays regular file value in read-only mode', async () => {
      await setup({editable: false})
      expect(screen.getByText('file.txt')).toBeInTheDocument()
    })

    it('File type component displays regular file value in read-only mode when editable is false', async () => {
      await setup(
        {editable: false},
        {
          type: {
            type_kind: 'custom',
            type_data: 'nomad.metainfo.data_type.File',
          },
          m_annotations: {},
        },
      )
      expect(screen.getByText('file.txt')).toBeInTheDocument()
    })

    it.each([
      {value: '', label: 'empty string'},
      {value: null, label: 'null'},
      {value: undefined, label: 'undefined'},
    ])('shows "no value" placeholder when value is $label', async ({value}) => {
      await setup({value, editable: false})

      expect(screen.getByText(defaultPlaceholder)).toBeInTheDocument()
    })
  })

  describe('Editable file field', () => {
    it('renders as input field when editable is true', async () => {
      await setup()
      expect(screen.getByRole('textbox')).toBeInTheDocument()
      expect(screen.getByDisplayValue('file.txt')).toBeInTheDocument()
    })

    it('File type component renders as input field and be editable by default', async () => {
      await setup(
        {},
        {
          type: {
            type_kind: 'custom',
            type_data: 'nomad.metainfo.data_type.File',
          },
          m_annotations: {},
        },
      )
      expect(screen.getByRole('textbox')).toBeInTheDocument()
      expect(screen.getByDisplayValue('file.txt')).toBeInTheDocument()
    })

    it('calls onChange when value is changed', async () => {
      const {user, inputs, onChange} = await setup({value: 'old_file.txt'})

      await user.clear(inputs[0])
      await user.type(inputs[0], 'new_file.txt{enter}')

      expect(onChange).toHaveBeenCalledWith('new_file.txt')
    })

    it('File type component calls onChange when value is changed', async () => {
      const {user, inputs, onChange} = await setup(
        {value: 'old_file.txt'},
        {
          type: {
            type_kind: 'custom',
            type_data: 'nomad.metainfo.data_type.File',
          },
          m_annotations: {},
        },
      )

      await user.clear(inputs[0])
      await user.type(inputs[0], 'new_file.txt{enter}')

      expect(onChange).toHaveBeenCalledWith('new_file.txt')
    })

    it('calls onChange when input loses focus', async () => {
      const {user, inputs, onChange} = await setup({value: 'old_file.txt'})
      await user.clear(inputs[0])
      await user.type(inputs[0], 'Changed')
      await user.tab()

      expect(onChange).toHaveBeenCalledWith('Changed')
    })

    it('handles empty string', async () => {
      const {user, onChange, inputs} = await setup({value: 'file.txt'})
      await user.clear(inputs[0])
      await user.tab()

      expect(onChange).toHaveBeenCalledWith(undefined)
    })

    it('updates displayed value when value prop changes', async () => {
      const {rerender} = await setup({editable: false})

      expect(screen.getByText('file.txt')).toBeInTheDocument()

      await rerender({
        value: 'Updated value',
      })

      expect(screen.getByText('Updated value')).toBeInTheDocument()
      expect(screen.queryByText('file.txt')).not.toBeInTheDocument()
    })

    it('updates displayed editable value when value prop changes', async () => {
      const {rerender} = await setup({value: 'Initial value', editable: true})

      expect(screen.getByDisplayValue('Initial value')).toBeInTheDocument()
      await rerender({
        value: 'Updated value',
      })
      expect(screen.getByDisplayValue('Updated value')).toBeInTheDocument()
      expect(
        screen.queryByDisplayValue('Initial value'),
      ).not.toBeInTheDocument()
    })

    it('File type component updates displayed editable value when value prop changes', async () => {
      const {rerender} = await setup(
        {value: 'Initial value'},
        {
          type: {
            type_kind: 'custom',
            type_data: 'nomad.metainfo.data_type.File',
          },
          m_annotations: {},
        },
      )

      expect(screen.getByDisplayValue('Initial value')).toBeInTheDocument()
      await rerender({
        value: 'Updated value',
      })
      expect(screen.getByDisplayValue('Updated value')).toBeInTheDocument()
      expect(
        screen.queryByDisplayValue('Initial value'),
      ).not.toBeInTheDocument()
    })
  })

  describe('Placeholder', () => {
    it('uses default placeholder when value is empty and no custom placeholder', async () => {
      await setup({value: undefined, editable: true})
      expect(
        screen.getByPlaceholderText(defaultPlaceholder),
      ).toBeInTheDocument()
    })

    it('uses custom placeholder when provided', async () => {
      const expectedPlaceholder = 'Enter file name'
      await setup({
        value: undefined,
        placeholder: expectedPlaceholder,
        editable: true,
      })
      expect(
        screen.getByPlaceholderText(expectedPlaceholder),
      ).toBeInTheDocument()
      expect(
        screen.queryByPlaceholderText(defaultPlaceholder),
      ).not.toBeInTheDocument()
    })

    it('shows placeholder in read-only mode when value is empty', async () => {
      await setup({
        value: undefined,
        editable: false,
        placeholder: 'No data available',
      })
      expect(screen.getByText('No data available')).toBeInTheDocument()
    })
  })

  describe('Label handling', () => {
    it('uses quantity name as default label', async () => {
      await setup({
        editable: false,
        value: 'test_file.py',
        definition: createFileQuantity({name: 'test_field'}),
      })
      expect(screen.getByText('Test field')).toBeInTheDocument()
    })

    it('uses custom label if available', async () => {
      await setup({
        definition: createFileQuantity({
          name: 'quantity_name',
        }),
        value: 'test',
        editable: false,
        label: 'Custom Label',
      })

      expect(screen.getByText('Custom Label')).toBeInTheDocument()
      expect(screen.queryByText('Quantity name')).not.toBeInTheDocument()
    })
  })

  describe('Long string handling', () => {
    it('handles very long strings in read-only mode', async () => {
      const longText = 'A'.repeat(1000)
      await setup({editable: false, value: longText})

      const el = screen.getByText(/^AAA/i)
      expect(el).toHaveStyle({
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
      })
    })
  })

  describe('List values', () => {
    it('handles string array values', async () => {
      await setup({
        definition: createFileQuantity({shape: [3]}),
        value: ['item1', 'item2', 'item3'],
        editable: false,
      })
      expect(screen.getByText('item1')).toBeInTheDocument()
      expect(screen.getByText('item2')).toBeInTheDocument()
      expect(screen.getByText('item3')).toBeInTheDocument()
    })

    it('renders in vertical layout by default', async () => {
      await setup({
        definition: createFileQuantity({shape: [2]}),
        value: ['text1', 'text2'],
      })

      const list = screen.getByTestId('list-container')
      expect(getComputedStyle(list).flexDirection).toBe('column')
    })

    it('applies horizontal layout when direction is horizontal', async () => {
      await setup({
        definition: createFileQuantity({shape: [2]}),
        value: ['text1', 'text2'],
        direction: 'horizontal',
      })

      const list = screen.getByTestId('list-container')
      expect(getComputedStyle(list).flexDirection).toBe('row')
    })

    it('handles empty array', async () => {
      await setup({
        definition: createFileQuantity({shape: [0]}),
        value: [],
        editable: false,
      })

      expect(screen.queryByText(defaultPlaceholder)).toBeInTheDocument()
    })

    it('handles null in array values', async () => {
      await setup({
        definition: createFileQuantity({shape: [3]}),
        value: ['valid', null, ''],
        editable: false,
      })
      expect(screen.getByText('valid')).toBeInTheDocument()
      expect(screen.queryAllByText(defaultPlaceholder)).toHaveLength(2)
    })

    it('calls onChange with updated array when editing a list item', async () => {
      const {onChange, user, inputs} = await setup({
        definition: createFileQuantity({shape: [3]}),
        value: ['item1', 'item2', 'item3'],
      })
      expect(inputs).toHaveLength(3)

      await user.clear(inputs[1])
      await user.type(inputs[1], 'updated item{enter}')

      expect(onChange).toHaveBeenCalledWith(['item1', 'updated item', 'item3'])
    })

    it('calls onChange when list item loses focus', async () => {
      const {inputs, user, onChange} = await setup({
        definition: createFileQuantity({shape: [2]}),
        value: ['first', 'second'],
      })

      await user.clear(inputs[0])
      await user.type(inputs[0], 'updated first')
      await user.tab()

      expect(onChange).toHaveBeenCalledWith(['updated first', 'second'])
    })

    it('handles empty string in list items', async () => {
      const {inputs, user, onChange} = await setup({
        definition: createFileQuantity({shape: [2]}),
        value: ['item1', 'item2'],
      })

      await user.clear(inputs[0])
      await user.tab()

      expect(onChange).toHaveBeenCalledWith([undefined, 'item2'])
    })

    it('does not call onChange when value in the list is unchanged', async () => {
      const {inputs, user, onChange} = await setup({
        definition: createFileQuantity({shape: [2]}),
        value: ['first', 'second'],
      })

      await user.clear(inputs[0])
      await user.type(inputs[0], 'first{enter}')
      expect(onChange).not.toHaveBeenCalled()
    })
    it('uses default placeholder when value is empty and no custom placeholder', async () => {
      await setup({
        definition: createFileQuantity({shape: [3]}),
        value: ['', null, ''],
      })
      expect(screen.getAllByPlaceholderText(defaultPlaceholder)).toHaveLength(3)
    })
  })
  describe('Multiple file upload in list field', () => {
    // Feeds onChange back into value, like the archive editor does.
    function StatefulQuantityValue({
      initialValue,
      onChange,
    }: {
      initialValue: string[]
      onChange: (value: unknown) => void
    }) {
      const [value, setValue] = useState<string[]>(initialValue)
      return (
        <QuantityValue
          definition={createFileQuantity({shape: ['*']})}
          value={value}
          editable
          onChange={(newValue) => {
            onChange(newValue)
            setValue(newValue as string[])
          }}
        />
      )
    }

    it('uploads all selected files and populates one field per file', async () => {
      mockUploadFiles.mockClear()
      const user = userEvent.setup()
      const onChange = vi.fn()
      const {container} = await renderWithRouter(
        <StatefulQuantityValue initialValue={['']} onChange={onChange} />,
      )

      const files = [
        new File(['a'], 'first.txt', {type: 'text/plain'}),
        new File(['b'], 'second.txt', {type: 'text/plain'}),
        new File(['c'], 'third.txt', {type: 'text/plain'}),
      ]

      await user.click(
        screen.getByRole('button', {name: 'Upload file (click or drop file)'}),
      )
      const fileInput =
        container.querySelector<HTMLInputElement>('input[type="file"]')
      expect(fileInput).not.toBeNull()
      await user.upload(fileInput!, files)

      await waitFor(() => {
        const uploadedFiles = mockUploadFiles.mock.calls.flatMap(
          ([args]) => (args as {files: File[]}).files,
        )
        expect(uploadedFiles).toEqual(files)
      })

      await waitFor(() => {
        expect(onChange).toHaveBeenLastCalledWith([
          'first.txt',
          'second.txt',
          'third.txt',
        ])
      })
      const inputs = screen.getAllByRole('textbox')
      expect(inputs).toHaveLength(3)
      expect(inputs.map((input) => (input as HTMLInputElement).value)).toEqual([
        'first.txt',
        'second.txt',
        'third.txt',
      ])
    })
  })

  describe('Hook calls', () => {
    it('Navigate to the correct path when click on open', async () => {
      const {user} = await setup()
      const openButton = screen.getByRole('button', {name: 'Open'})
      await user.click(openButton)

      const fullPageLink = await screen.findByRole('link', {
        name: 'Open full page',
      })
      await user.click(fullPageLink)

      expect(navigateMock).toHaveBeenCalledWith({
        to: `/projects/${testProjectId}/files/${defaultFileValue}`,
      })
    })
    it('Navigate disabled when undefined value', async () => {
      await setup({value: undefined})
      const openButton = screen.queryByRole('button', {name: 'Open'})
      expect(openButton).toBeDisabled()
    })
    it('Navigate disabled when empty string', async () => {
      await setup({value: ''})
      const openButton = screen.queryByRole('button', {name: 'Open'})
      expect(openButton).toBeDisabled()
    })
    it('Ensure proper encoding of file paths', async () => {
      const specialFileName = 'file with spaces & special chars.txt'
      await setup({value: specialFileName})
      const openButton = screen.getByRole('button', {name: 'Open'})
      await userEvent.click(openButton)

      const fullPageLink = await screen.findByRole('link', {
        name: 'Open full page',
      })
      await userEvent.click(fullPageLink)

      expect(navigateMock).toHaveBeenCalledWith({
        to: `/projects/${testProjectId}/files/${encodeURIComponent(
          specialFileName,
        )}`,
      })
    })
    it('Ensure link when read only mode', async () => {
      await setup({editable: false})
      const link = screen.getByRole('link')
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute(
        'href',
        `/projects/${testProjectId}/files/${defaultFileValue}`,
      )
    })
  })
})
