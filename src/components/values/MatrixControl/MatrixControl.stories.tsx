import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import React from 'react'

import NumberValue from '../NumberValue/NumberValue'
import MatrixControl, {Tensor} from './MatrixControl'

interface MatrixControlTemplateProps {
  data: Tensor
}

/**
 * A Template to demonstrate MatrixControl virtualization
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
  return <MatrixControl data={data} />
}

const meta = {
  title: 'Components/Values/MatrixControl',
  component: MatrixControl,
  decorators: [
    (Story) => (
      <Box
        sx={{
          maxWidth: 500,
          maxHeight: 500,
          margin: '2px',
        }}
      >
        <Story />
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  args: {
    data: [
      [
        [1, 5, 9],
        [2, 6, 10],
        [3, 7, 11],
        ['123232525123.2100041', 8, 12],
      ],
    ],
  },
} satisfies Meta<typeof MatrixControl>

export default meta

type Story = StoryObj<typeof meta>
export const Plain: Story = {
  args: {},
}

export const Children: StoryObj = {
  args: {
    children: <NumberValue variant='scientific' />,
  },
}

export const Transpose: StoryObj = {
  args: {
    transpose: true,
  },
}

export const Grid: StoryObj = {
  args: {
    grid: true,
  },
}

export const _1D: StoryObj = {
  args: {},
  render: (args) => (
    <Box
      sx={{
        width: 100,
      }}
    >
      <MatrixControl {...args} data={[1, 2, 3, 4, 5]} />
    </Box>
  ),
}

export const _2D: StoryObj = {
  args: {
    data: [
      [1, 5, 9, 13],
      [2, 6, 10, 14],
      [3, 7, 11, 15],
      [4, 8, 12, 16],
    ],
  },
}

export const _3D: StoryObj = {
  args: {
    data: [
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
  },
}

export const _4D: StoryObj = {
  args: {
    data: [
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
    ],
  },
}

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-ignore
MatrixControlTemplate.displayName = 'MatrixControl'

export const Virtualization: StoryObj = {
  args: {},
  render: (args) => <MatrixControlTemplate {...args} data={[]} />,
}
