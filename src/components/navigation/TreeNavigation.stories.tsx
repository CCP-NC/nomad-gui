import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react'
import {Router} from '../../hooks/useRoute'
import React from 'react'
import {NomadTreeNavigation, TreeData} from './TreeNavigation'
import RenderTreeItems from './RenderTreeItems'

const meta = {
  title: 'Components/Navigation/TreeNavigation',
  component: NomadTreeNavigation,
  decorators: [
    (Story) => (
      <Box sx={{maxWidth: 200}}>
        <Router route={{path: '/*', component: () => <Story />}} />
      </Box>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof NomadTreeNavigation>

export default meta

const filesRouteData = {
  files: {
    folder_a_1: {
      subfolder_b_1: {
        path: 'folder_a_1/subfolder_b_1',
        size: 50,
        subfolder_c_1: {
          path: 'folder_a_1/subfolder_b_1/subfolder_c_1',
          size: 40,
        },
      },
      subfolder_b_2: {
        path: 'folder_a_2/subfolder_b_1',
        size: 10,
      },
      subfolder_b_3: {
        path: 'folder_a_2/subfolder_b_3',
        size: 20,
      },
    },
    folder_a_2: {
      subfolder_b_1: {
        path: 'folder_a_2/subfolder_b_1',
        size: 30,
      },
    },
    folder_a_3: {
      subfolder_b_1: {
        path: 'folder_a_3/subfolder_b_1',
        size: 50,
      },
    },
  },
}

const archiveRouteData = {
  archive: {
    processing_logs: [
      {
        event: 'Executing celery task',
        proc: 'Entry',
        process: 'process_entry',
        process_worker_id: 'random_id',
        parser: 'parsers/archive',
        logger: 'nomad.processing',
        timestamp: '2023-09-26 13:32.36',
        level: 'DEBUG',
      },
      {
        exec_time: '0.011833667755126953',
        event: 'entry metadata indexed',
        proc: 'Entry',
        process: 'process_entry',
        process_worker_id: 'random_id',
        parser: 'parsers/archive',
        logger: 'nomad.processing',
        timestamp: '2023-09-26 13:32.36',
        level: 'INFO',
      },
    ],
    metadata: {
      upload_id: '21mIEnhZTE6snVjuh4AMjQ',
      upload_create_time: '2023-09-26T08:01:08.125000+00:00',
      entry_id: 'random_id',
      entry_name: 'random_name',
      entry_type: 'Schema',
      entry_hash: 'random_hash',
      entry_create_time: '2023-09-26T11:32:36.269000+00:00',
      parser_name: 'parsers/archive',
      mainfile: 'random_file.archive.yaml',
      files: ['random_file.archive.yaml', 'random.xlsx'],
      published: false,
      with_embargo: false,
      embargo_length: 0,
      license: 'CC BY 4.0',
      processed: true,
      last_processing_time: '2023-09-26T11:32:36.481158+00:00',
      processing_errors: [],
      nomad_version: '1.2.1.dev217+g4eb75376d.d20230920',
      nomad_commit: '',
      references: [],
      main_author: '54cb1f64-f84e-4815-9ade-440ce0b5430f',
      coauthors: [],
      entry_coauthors: [],
      reviewers: [],
      datasets: [],
      n_quantities: 53,
      quantities: [
        '',
        'definitions',
        'definitions.more',
        'definitions.name',
        'definitions.section_definitions',
        'definitions.section_definitions.base_sections',
        'definitions.section_definitions.more',
        'metadata.section_defs.used_directly',
        'metadata.sections',
        'metadata.upload_create_time',
        'metadata.upload_id',
        'metadata.with_embargo',
        'results',
        'results.properties',
      ],
      sections: [
        'nomad.datamodel.datamodel.EntryArchive',
        'nomad.datamodel.datamodel.EntryMetadata',
        'nomad.datamodel.datamodel.RFC3161Timestamp',
        'nomad.datamodel.results.Properties',
        'nomad.datamodel.results.Results',
        'nomad.metainfo.metainfo.Package',
        'nomad.metainfo.metainfo.Quantity',
        'nomad.metainfo.metainfo.Section',
      ],
      entry_timestamp: {
        token_seed: 'token_seed',
        token: 'token',
        tsa_server: 'tsa_server',
        timestamp: 'timestamp',
      },
      section_defs: [
        {
          definition_qualified_name:
            'metadata/section_defs/0/definition_qualified_name',
          definition_id: 'metadata/section_defs/0/definition_id',
          used_directly: 'metadata/section_defs/0/used_directly',
        },
        {
          definition_qualified_name:
            'metadata/section_defs/10/definition_qualified_name',
          definition_id: 'metadata/section_defs/10/definition_id',
          used_directly: 'metadata/section_defs/10/used_directly',
        },
      ],
    },
    definitions: {
      name: 'random_name',
      section_definitions: [
        {
          name: 'definitions/section_definitions/0/name',
          more: 'definitions/section_definitions/0/more',
          base_sections: 'definitions/section_definitions/0/base_sections',
          quantities: 'definitions/section_definitions/0/quantities',
        },
      ],
    },
    m_errors: [
      {
        error_type: 'GENERAL',
        message: 'Definition m_annotations is not found.',
      },
      {
        error_type: 'GENERAL',
        message: 'Definition m_parent_sub_section is not found.',
      },
      {
        error_type: 'GENERAL',
        message: 'Definition m_parent_index is not found.',
      },
    ],
  },
}

type Story = StoryObj<typeof meta>

export const FilesTree: Story = {
  args: {
    children: <RenderTreeItems item={filesRouteData} />,
    title: 'Files',
  },
}

export const ArchiveTree: Story = {
  args: {
    children: (
      <RenderTreeItems
        item={archiveRouteData as unknown as TreeData<string | number>}
      />
    ),
    title: 'Archive',
  },
}
