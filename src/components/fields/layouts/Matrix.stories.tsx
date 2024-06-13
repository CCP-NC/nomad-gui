import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import Field from '../Field'
import Value from '../Value'
import Numeral from '../formats/Numeral'
import Text from '../formats/Text'
import Matrix, {Tensor} from './Matrix'

type MatrixControlTemplateProps = {
  data: Tensor
}

/**
 * A Template to demonstrate Matrix virtualization
 */
const MatrixControlTemplate = function MatrixControlTemplate(
  props: MatrixControlTemplateProps,
) {
  const {data} = props
  for (let i: number = 0; i < 10000; i++) {
    data[i] = []
    for (let j: number = 0; j < 10000; j++) {
      ;(data as number[][])[i][j] = i + j
    }
  }
  return (
    <Field value={data}>
      <Matrix
        renderValue={(props) => (
          <Value {...props}>
            <Text />
          </Value>
        )}
      />
    </Field>
  )
}

const meta = {
  title: 'Components/fields/Matrix',
  component: Matrix,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 500,
          maxHeight: 500,
          margin: '2px',
        }}
      >
        <Field
          value={[
            [
              [1, 5, 9],
              [2, 6, 10],
              [3, 7, 11],
              ['123232525123.2100041', 8, 12],
            ],
          ]}
        >
          <Story />
        </Field>
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Matrix>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {
    renderValue: (props) => (
      <Value {...props}>
        <Text />
      </Value>
    ),
  },
}

export const Children: StoryObj = {
  args: {
    children: <Numeral variant='scientific' />,
  },
  render: (props) => (
    <Field
      value={[
        [
          [1, 5, 9],
          [2, 6, 10],
          [3, 7, 11],
          ['123232525123.2100041', 8, 12],
        ],
      ]}
    >
      <Matrix
        {...props}
        renderValue={(props) => (
          <Value {...props}>
            <Text />
          </Value>
        )}
      />
    </Field>
  ),
}

export const Transpose: StoryObj = {
  args: {
    transpose: true,
  },
  render: (props) => (
    <Field
      value={[
        [
          [1, 5, 9],
          [2, 6, 10],
          [3, 7, 11],
          ['123232525123.2100041', 8, 12],
        ],
      ]}
    >
      <Matrix
        {...props}
        renderValue={(props) => (
          <Value {...props}>
            <Text />
          </Value>
        )}
      />
    </Field>
  ),
}

export const Grid: StoryObj = {
  args: {
    grid: true,
  },
  render: (props) => (
    <Field
      value={[
        [
          [1, 5, 9],
          [2, 6, 10],
          [3, 7, 11],
          ['123232525123.2100041', 8, 12],
        ],
      ]}
    >
      <Matrix
        {...props}
        renderValue={(props) => (
          <Value {...props}>
            <Text />
          </Value>
        )}
      />
    </Field>
  ),
}

export const _1D: StoryObj = {
  args: {},
  render: (props) => (
    <Box
      sx={{
        width: 100,
      }}
    >
      <Field value={[1, 2, 3, 4, 5]}>
        <Matrix
          {...props}
          renderValue={(props) => (
            <Value {...props}>
              <Text />
            </Value>
          )}
        />
      </Field>
    </Box>
  ),
}

export const _2D: StoryObj = {
  args: {},
  render: (props) => (
    <Field
      value={[
        [1, 5, 9, 13],
        [2, 6, 10, 14],
        [3, 7, 11, 15],
        [4, 8, 12, 16],
      ]}
    >
      <Matrix
        {...props}
        renderValue={(props) => (
          <Value {...props}>
            <Text />
          </Value>
        )}
      />
    </Field>
  ),
}

export const _3D: StoryObj = {
  args: {},
  render: (props) => (
    <Field
      value={[
        [
          [1, 5, 9],
          [2, 6, 10],
          [3, 7, 11],
          [4, 8, 12],
        ],
        [
          [10, 50, 90],
          [20, 60, 100],
          [30, 70, 110],
          [40, 80, 120],
        ],
        [
          [100, 500, 900],
          [200, 600, 1000],
          [300, 700, 1100],
          [400, 800, 1200],
        ],
      ]}
    >
      <Matrix
        {...props}
        renderValue={(props) => (
          <Value {...props}>
            <Text />
          </Value>
        )}
      />
    </Field>
  ),
}

export const _4D: StoryObj = {
  args: {},
  render: (props) => (
    <Field
      value={[
        [
          [
            [1, 5, 9],
            [2, 6, 10],
            [3, 7, 11],
            [4, 8, 12],
          ],
          [
            [10, 50, 90],
            [20, 60, 100],
            [30, 70, 110],
            [40, 80, 120],
          ],
          [
            [100, 500, 900],
            [200, 600, 1000],
            [300, 700, 1100],
            [400, 800, 1200],
          ],
        ],
        [
          [
            [0.1, 0.5, 0.9],
            [0.2, 0.6, 1.0],
            [0.3, 0.7, 1.1],
            [0.4, 0.8, 1.2],
          ],
          [
            [0.01, 0.05, 0.09],
            [0.02, 0.06, 0.1],
            [0.03, 0.07, 0.11],
            [0.04, 0.08, 0.12],
          ],
          [
            [0.001, 0.005, 0.009],
            [0.002, 0.006, 0.01],
            [0.003, 0.007, 0.011],
            [0.004, 0.008, 0.012],
          ],
        ],
      ]}
    >
      <Matrix
        {...props}
        renderValue={(props) => (
          <Value {...props}>
            <Text />
          </Value>
        )}
      />
    </Field>
  ),
}

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-ignore
MatrixControlTemplate.displayName = 'Matrix'

export const Virtualization: StoryObj = {
  args: {},
  render: (props) => <MatrixControlTemplate {...props} data={[]} />,
}
