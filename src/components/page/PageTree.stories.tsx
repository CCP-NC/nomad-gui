import type {Meta, StoryObj} from '@storybook/react-vite'

import {withRouter} from '../../../.storybook/decorators'
import {
  DirectoryIcon,
  FileIcon,
  HomeIcon,
  InfoIcon,
  SettingsIcon,
} from '../misc/icons'
import PageTree, {PageTreeItem} from './PageTree'

const meta = {
  title: 'components/page/PageTree',
  component: PageTree,
  parameters: {
    layout: 'fullscreen',
    controls: {
      include: ['children', 'width', 'defaultExpandedItems', 'showExpandIcons'],
    },
  },
  argTypes: {
    children: {control: false},
    width: {control: 'text', defaultValue: '100%'},
  },
  tags: ['autodocs'],
  decorators: [withRouter],
} satisfies Meta<typeof PageTree>

export default meta

type Story = StoryObj<typeof meta>

export const Basic: Story = {
  args: {
    children: (
      <>
        <PageTreeItem itemId='overview' href='/project' label='Overview' />
        <PageTreeItem itemId='files' href='/project/files' label='Files' />
        <PageTreeItem
          itemId='settings'
          href='/project/settings'
          label='Settings'
        />
      </>
    ),
  },
}

export const WithIcons: Story = {
  args: {
    children: (
      <>
        <PageTreeItem
          itemId='overview'
          href='/project'
          label='Overview'
          icon={<HomeIcon />}
        />
        <PageTreeItem
          itemId='files'
          href='/project/files'
          label='Files'
          icon={<DirectoryIcon />}
        />
        <PageTreeItem
          itemId='settings'
          href='/project/settings'
          label='Settings'
          icon={<SettingsIcon />}
        />
      </>
    ),
  },
}

export const Nested: Story = {
  args: {
    children: (
      <>
        <PageTreeItem
          itemId='overview'
          href='/project'
          label='Overview'
          icon={<HomeIcon />}
        />
        <PageTreeItem itemId='files' label='Files' icon={<DirectoryIcon />}>
          <PageTreeItem
            itemId='uploads'
            href='/project/files/uploads'
            label='Uploads'
            icon={<FileIcon />}
          />
          <PageTreeItem
            itemId='downloads'
            href='/project/files/downloads'
            label='Downloads'
            icon={<FileIcon />}
          />
        </PageTreeItem>
        <PageTreeItem
          itemId='settings'
          label='Settings'
          icon={<SettingsIcon />}
        >
          <PageTreeItem
            itemId='general'
            href='/project/settings/general'
            label='General'
          />
          <PageTreeItem
            itemId='advanced'
            href='/project/settings/advanced'
            label='Advanced'
          />
          <PageTreeItem itemId='info' label='Info' icon={<InfoIcon />}>
            <PageTreeItem
              itemId='about'
              href='/project/settings/info/about'
              label='About'
            />
            <PageTreeItem
              itemId='license'
              href='/project/settings/info/license'
              label='License'
            />
          </PageTreeItem>
        </PageTreeItem>
      </>
    ),
  },
}

export const DeeplyNested: Story = {
  args: {
    defaultExpandedItems: ['level1', 'level2', 'level3'],
    children: (
      <PageTreeItem itemId='level1' label='Level 1' icon={<DirectoryIcon />}>
        <PageTreeItem itemId='level2' label='Level 2' icon={<DirectoryIcon />}>
          <PageTreeItem
            itemId='level3'
            label='Level 3'
            icon={<DirectoryIcon />}
          >
            <PageTreeItem
              itemId='leaf'
              href='/deep/path/to/item'
              label='Leaf Item'
              icon={<FileIcon />}
            />
          </PageTreeItem>
        </PageTreeItem>
      </PageTreeItem>
    ),
  },
}

export const WithEndIcons: Story = {
  args: {
    children: (
      <>
        <PageTreeItem
          itemId='overview'
          href='/project'
          label='Overview'
          icon={<HomeIcon />}
          endIcon={<InfoIcon />}
        />
        <PageTreeItem
          itemId='files'
          href='/project/files'
          label='Files'
          icon={<DirectoryIcon />}
        />
      </>
    ),
  },
}

export const WithDisabledItems: Story = {
  args: {
    children: (
      <>
        <PageTreeItem
          itemId='overview'
          href='/project'
          label='Overview'
          icon={<HomeIcon />}
        />
        <PageTreeItem
          itemId='files'
          href='/project/files'
          label='Files (disabled)'
          icon={<DirectoryIcon />}
          disabled
        />
        <PageTreeItem
          itemId='settings'
          href='/project/settings'
          label='Settings'
          icon={<SettingsIcon />}
        />
      </>
    ),
  },
}

export const WithoutExpandIcons: Story = {
  args: {
    showExpandIcons: false,
    children: (
      <>
        <PageTreeItem
          itemId='overview'
          href='/project'
          label='Overview'
          icon={<HomeIcon />}
        />
        <PageTreeItem itemId='files' label='Files' icon={<DirectoryIcon />}>
          <PageTreeItem
            itemId='uploads'
            href='/project/files/uploads'
            label='Uploads'
          />
          <PageTreeItem
            itemId='downloads'
            href='/project/files/downloads'
            label='Downloads'
          />
        </PageTreeItem>
      </>
    ),
  },
}
