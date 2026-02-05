import type {Meta, StoryObj} from '@storybook/react-vite'

import {withRouter} from '../../../.storybook/decorators'
import {
  DirectoryIcon,
  FileIcon,
  HomeIcon,
  InfoIcon,
  SettingsIcon,
} from '../misc/icons'
import PageTabs, {PageTab} from './PageTabs'

const meta = {
  title: 'components/page/PageTabs',
  component: PageTabs,
  parameters: {
    layout: 'fullscreen',
    controls: {
      include: ['children', 'variant'],
    },
  },
  tags: ['autodocs'],
  decorators: [withRouter],
  argTypes: {
    children: {control: false},
    variant: {
      control: 'select',
      options: ['standard', 'scrollable', 'fullWidth'],
    },
  },
} satisfies Meta<typeof PageTabs>

export default meta

type Story = StoryObj<typeof meta>

export const Basic: Story = {
  args: {
    children: (
      <>
        <PageTab href='/project' label='Overview' />
        <PageTab href='/project/files' label='Files' />
        <PageTab href='/project/settings' label='Settings' />
      </>
    ),
  },
}

export const WithIcons: Story = {
  args: {
    children: (
      <>
        <PageTab href='/project' label='Overview' icon={<HomeIcon />} />
        <PageTab href='/project/files' label='Files' icon={<DirectoryIcon />} />
        <PageTab
          href='/project/settings'
          label='Settings'
          icon={<SettingsIcon />}
        />
      </>
    ),
  },
}

export const FullWidth: Story = {
  args: {
    variant: 'fullWidth',
    children: (
      <>
        <PageTab href='/tab1' label='First Tab' />
        <PageTab href='/tab2' label='Second Tab' />
        <PageTab href='/tab3' label='Third Tab' />
      </>
    ),
  },
}

export const Scrollable: Story = {
  args: {
    variant: 'scrollable',
    children: (
      <>
        <PageTab href='/tab1' label='Overview' icon={<HomeIcon />} />
        <PageTab href='/tab2' label='Files' icon={<DirectoryIcon />} />
        <PageTab href='/tab3' label='Documents' icon={<FileIcon />} />
        <PageTab href='/tab4' label='Settings' icon={<SettingsIcon />} />
        <PageTab href='/tab5' label='Information' icon={<InfoIcon />} />
        <PageTab href='/tab6' label='Analytics' />
        <PageTab href='/tab7' label='Reports' />
        <PageTab href='/tab8' label='History' />
        <PageTab href='/tab9' label='Exports' />
        <PageTab href='/tab10' label='Integrations' />
      </>
    ),
  },
}

export const ManyTabs: Story = {
  args: {
    children: (
      <>
        <PageTab href='/home' label='Home' />
        <PageTab href='/about' label='About' />
        <PageTab href='/services' label='Services' />
        <PageTab href='/products' label='Products' />
        <PageTab href='/contact' label='Contact' />
        <PageTab href='/support' label='Support' />
        <PageTab href='/blog' label='Blog' />
      </>
    ),
  },
}

export const WithDisabledTab: Story = {
  args: {
    children: (
      <>
        <PageTab href='/active' label='Active Tab' />
        <PageTab href='/disabled' label='Disabled Tab' disabled />
        <PageTab href='/another' label='Another Tab' />
      </>
    ),
  },
}
