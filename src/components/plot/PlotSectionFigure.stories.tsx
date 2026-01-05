import type {Meta, StoryObj} from '@storybook/react-vite'
import {RecoilRoot} from 'recoil'

import {Section} from '../../utils/metainfo'
import UnitProvider from '../units/UnitProvider'
import PlotSectionFigure from './PlotSectionFigure'

const meta = {
  title: 'Components/plot/PlotSectionFigure',
  component: PlotSectionFigure,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <RecoilRoot>
        <UnitProvider>
          <Story />
        </UnitProvider>
      </RecoilRoot>
    ),
  ],
} satisfies Meta<typeof PlotSectionFigure>

export default meta
type Story = StoryObj<typeof meta>

const simplePlot = {
  figure: {
    data: [
      {
        x: [1, 2, 3, 4, 5],
        y: [1, 4, 2, 5, 3],
        type: 'scatter',
        mode: 'lines+markers',
        marker: {color: 'blue'},
      },
    ],
    layout: {
      width: 600,
      height: 400,
    },
    config: {
      responsive: true,
    },
  },
}

export const Default: Story = {
  args: {
    value: simplePlot,
    definition: {} as Section,
    title: 'Sample Data Visualization',
  },
}

const scatterPlot = {
  figure: {
    data: [
      {
        x: [1, 2, 3, 4, 5, 6, 7, 8],
        y: [2, 5, 3, 8, 6, 7, 4, 9],
        type: 'scatter',
        mode: 'markers',
        marker: {
          size: 12,
          color: 'red',
        },
      },
    ],
    layout: {
      width: 600,
      height: 400,
    },
  },
}

export const ScatterPlot: Story = {
  args: {
    value: scatterPlot,
    definition: {} as Section,
    title: 'Scatter Plot',
  },
}

const multiTracePlot = {
  figure: {
    data: [
      {
        x: [1, 2, 3, 4, 5],
        y: [1, 4, 2, 5, 3],
        type: 'scatter',
        mode: 'lines',
        name: 'Series A',
        line: {color: 'blue'},
      },
      {
        x: [1, 2, 3, 4, 5],
        y: [2, 3, 1, 4, 6],
        type: 'scatter',
        mode: 'lines',
        name: 'Series B',
        line: {color: 'red'},
      },
    ],
    layout: {
      width: 600,
      height: 400,
      showlegend: true,
    },
  },
}

export const MultipleTraces: Story = {
  args: {
    value: multiTracePlot,
    definition: {} as Section,
    title: 'Two Data Series',
  },
}
