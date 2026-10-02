import {Config} from './models/configModels'

// We use a minial mock here to allow storybook render the components even
// without a full config
const mockConfig = {
  documentation: {url: 'https://docs.nomad-lab.eu'},
  keycloak: {},
  services: {},
  ui: {
    unit_systems: {
      items: [
        {
          label: 'Custom',
          units: {},
          id: 'Custom',
        },
        {
          label: 'International System of Units (SI)',
          units: {},
          id: 'SI',
        },
      ],
      selected: 'Custom',
    },
  },
}

const config =
  (window as unknown as {nomadConfig: Required<Config>}).nomadConfig ||
  mockConfig
export default config
