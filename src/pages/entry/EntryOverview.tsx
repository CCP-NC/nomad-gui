import {Alert} from '@mui/material'
import {cloneDeep} from 'lodash'
import {useEffect, useMemo, useRef, useState} from 'react'

import ErrorMessage from '../../components/app/ErrorMessage'
import useArchive from '../../components/archive/useArchive'
import {
  calculateRequestFromLayout,
  compileLayout,
} from '../../components/editor/utils'
import {LayoutItem} from '../../components/layout/Layout'
import {editableLayout} from '../../components/layout/useLayoutProps'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import useSelect from '../../components/navigation/useSelect'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import useApi from '../../hooks/useApi'
import usePermissions from '../../hooks/usePermissions'
import {MSectionRequest} from '../../models/graphRequestModels'
import {EntryResponse, MSectionResponse} from '../../models/graphResponseModels'
import useEntry from './EntryContext'
import EntryDataEditor from './EntryDataEditor'
import EntryPageTitle from './EntryPageTitle'
import EntrySection from './EntrySection'
import entryRoute from './entryRoute'

const defaultLayout: LayoutItem = {
  type: 'container',
  children: [
    {
      type: 'condition',
      query: {
        'quantities:any': ['results.properties.catalytic'],
      },
      children: [
        {
          type: 'container',
          sm: 5,
          sx: {height: '650px'},
          title: 'Catalytic reaction',
          children: [
            {
              type: 'quantity',
              property: 'data/name',
              editable: false,
              sm: 12,
            },
            {
              type: 'quantity',
              property: 'data/reaction_name',
              editable: false,
              sm: 12,
            },
            {
              type: 'quantity',
              property: 'data/reaction_type',
              editable: false,
              sm: 12,
            },
          ],
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'quantities:any': ['results.material.topology'],
      },
      children: [
        {
          type: 'material',
          title: 'Material',
          md: 7,
          sx: {height: '650px'},
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'sections:any': ['pynxtools.nomad.schema.Root'],
      },
      children: [
        {
          type: 'container',
          title: 'Material',
          md: 6,
          children: [
            {
              type: 'quantity',
              property: 'results/material/chemical_formula_iupac',
              editable: false,
              md: 6,
            },
            {
              type: 'quantity',
              property: 'results/material/chemical_formula_reduced',
              editable: false,
              md: 6,
            },
            {
              type: 'quantity',
              property: 'results/material/chemical_formula_hill',
              editable: false,
              md: 6,
            },
            {
              type: 'quantity',
              property: 'results/material/chemical_formula_descriptive',
              editable: false,
              md: 6,
            },
            {
              type: 'quantity',
              property: 'results/material/elements',
              editable: false,
              direction: 'horizontal',
              md: 6,
            },
            {
              type: 'quantity',
              property: 'results/material/n_elements',
              editable: false,
              md: 6,
            },
          ],
        },
        {
          type: 'container',
          title: 'NeXus Entry',
          md: 6,
          children: [
            {
              type: 'quantity',
              property: 'data/ENTRY/0/definition__field',
              editable: false,
              md: 6,
            },
            {
              type: 'quantity',
              property: 'data/ENTRY/0/definition___version',
              editable: false,
              md: 6,
            },
            {
              type: 'quantity',
              property: 'data/ENTRY/0/title__field',
              editable: false,
              md: 12,
            },
            {
              type: 'quantity',
              property: 'data/ENTRY/0/start_time__field',
              editable: false,
              md: 6,
            },
            {
              type: 'quantity',
              property: 'data/ENTRY/0/end_time__field',
              editable: false,
              md: 6,
            },
          ],
        },
        {
          type: 'hdf5',
          property: 'metadata/mainfile',
          title: 'NeXus HDF5',
          md: 12,
          sx: {height: '700px'},
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'sections:any': ['nomad.datamodel.results.SolarCell'],
      },
      children: [
        {
          type: 'plot',
          title: 'Device structure',
          property: 'data/figures',
          md: 5,
          sx: {height: '650px'},
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'quantities:any': ['results.method.simulation'],
      },
      children: [
        {
          type: 'container',
          title: 'Method',
          md: 5,
          sx: {height: '650px'},
          children: [
            {
              type: 'quantity',
              property: 'results/method/simulation/program_name',
              editable: false,
            },
            {
              type: 'quantity',
              property: 'results/method/simulation/program_version',
              editable: false,
            },
            {
              type: 'quantity',
              property: 'results/method/simulation/dft/basis_set_type',
              editable: false,
            },
            {
              type: 'quantity',
              property: 'results/method/simulation/dft/core_electron_treatment',
              editable: false,
            },
            {
              type: 'quantity',
              property: 'results/method/simulation/dft/jacobs_ladder',
              editable: false,
            },
            {
              type: 'quantity',
              property: 'results/method/simulation/dft/xc_functional_names',
              editable: false,
              direction: 'horizontal',
            },
          ],
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'sections:any': ['nomad.datamodel.results.SolarCell'],
      },
      children: [
        {
          type: 'container',
          title: 'Solar cell properties',
          sx: {height: '330px'},
          children: [
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/efficiency',
              editable: false,
              sm: 3,
            },
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/fill_factor',
              editable: false,
              sm: 3,
            },
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/open_circuit_voltage',
              editable: false,
              sm: 3,
            },
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/short_circuit_current_density',
              editable: false,
              sm: 3,
            },
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/illumination_intensity',
              editable: false,
              sm: 3,
            },
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/device_area',
              editable: false,
              sm: 3,
            },
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/device_architecture',
              editable: false,
              sm: 6,
            },
            {
              type: 'quantity',
              property: 'results/properties/optoelectronic/solar_cell/absorber',
              editable: false,
              sm: 6,
            },
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/absorber_fabrication',
              editable: false,
              sm: 6,
            },
            {
              type: 'quantity',
              property:
                'results/properties/optoelectronic/solar_cell/device_stack',
              editable: false,
              sm: 12,
            },
          ],
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'quantities:any': [
          'results.properties.electronic.band_structure_electronic.segment',
          'results.properties.electronic.dos_electronic',
          'results.properties.electronic.dos_electronic_new',
          'results.properties.electronic.band_gap',
        ],
      },
      children: [
        {
          type: 'container',
          title: 'Electronic properties',
          children: [
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.electronic.band_structure_electronic.segment',
                ],
              },
              children: [
                {
                  type: 'band_structure_electronic',
                  title: 'Band structure',
                  md: 12,
                  lg: 6,
                  xl: 6,
                  sx: {height: '450px'},
                },
              ],
            },
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.electronic.band_structure_electronic.segment',
                ],
              },
              children: [
                {
                  type: 'brillouin_zone_electronic',
                  title: 'Brillouin zone',
                  md: 12,
                  lg: 6,
                  xl: 3,
                  sx: {height: '450px'},
                },
              ],
            },
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.electronic.dos_electronic',
                  'results.properties.electronic.dos_electronic_new',
                ],
              },
              children: [
                {
                  type: 'dos_electronic',
                  title: 'Density of states',
                  md: 12,
                  lg: 6,
                  xl: 3,
                  sx: {height: '450px'},
                },
              ],
            },
            {
              type: 'condition',
              query: {
                'quantities:any': ['results.properties.electronic.band_gap'],
              },
              children: [
                {
                  type: 'table',
                  title: 'Band gap',
                  property: 'results/properties/electronic/band_gap',
                  editable: false,
                  columns: [
                    {
                      label: 'Channel',
                      type: 'quantity',
                      property: 'index',
                    },
                    {
                      type: 'quantity',
                      property: 'type',
                    },
                    {
                      type: 'quantity',
                      property: 'value',
                      displayUnit: 'eV',
                    },
                    {
                      label: 'Label',
                      type: 'quantity',
                      property: 'provenance/label',
                    },
                  ],
                  md: 'grow',
                  sx: {height: '348px'},
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'quantities:any': [
          'results.properties.vibrational.band_structure_phonon',
          'results.properties.vibrational.dos_phonon',
          'results.properties.vibrational.heat_capacity_constant_volume',
          'results.properties.vibrational.energy_free_helmholtz',
        ],
      },
      children: [
        {
          type: 'container',
          title: 'Vibrational properties',
          md: 12,
          children: [
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.vibrational.band_structure_phonon',
                ],
              },
              children: [
                {
                  type: 'band_structure_vibrational',
                  title: 'Phonon Band structure',
                  md: 12,
                  lg: 6,
                  xl: 6,
                  sx: {height: '450px'},
                },
              ],
            },
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.vibrational.band_structure_phonon.reciprocal_cell',
                ],
              },
              children: [
                {
                  type: 'brillouin_zone_vibrational',
                  title: 'Brillouin zone',
                  md: 12,
                  lg: 6,
                  xl: 3,
                  sx: {height: '450px'},
                },
              ],
            },
            {
              type: 'condition',
              query: {
                'quantities:any': ['results.properties.vibrational.dos_phonon'],
              },
              children: [
                {
                  type: 'dos_vibrational',
                  title: 'Phonon Density of States',
                  md: 12,
                  lg: 6,
                  xl: 3,
                  sx: {height: '450px'},
                },
              ],
            },
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.vibrational.heat_capacity_constant_volume',
                ],
              },
              children: [
                {
                  type: 'heat_capacity',
                  title: 'Heat Capacity at Constant Volume',
                  md: 12,
                  lg: 6,
                  xl: 6,
                  sx: {height: '450px'},
                },
              ],
            },
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.vibrational.energy_free_helmholtz',
                ],
              },
              children: [
                {
                  type: 'helmholtz_free_energy',
                  title: 'Helmholtz Free Energy',
                  md: 12,
                  lg: 6,
                  xl: 6,
                  sx: {height: '450px'},
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'quantities:any': ['results.properties.geometry_optimization.energies'],
      },
      children: [
        {
          type: 'container',
          title: 'Geometry Optimization',
          children: [
            {
              type: 'geometry_optimization',
              title: 'Energy convergence',
              sx: {height: '500px'},
            },
            {
              type: 'container',
              title: 'Convergence results',
              children: [
                {
                  type: 'quantity',
                  property:
                    'results/properties/geometry_optimization/final_energy_difference',
                  sm: 4,
                  displayUnit: 'eV',
                  editable: false,
                },
                {
                  type: 'quantity',
                  property:
                    'results/properties/geometry_optimization/final_displacement_maximum',
                  sm: 4,
                  displayUnit: 'angstrom',
                  editable: false,
                },
                {
                  type: 'quantity',
                  property:
                    'results/properties/geometry_optimization/final_force_maximum',
                  sm: 4,
                  displayUnit: 'a_u_force',
                  editable: false,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'quantities:any': ['results.properties.thermodynamic.trajectory'],
      },
      children: [
        {
          type: 'container',
          title: 'Thermodynamic properties',
          children: [
            {
              type: 'trajectories',
              title: 'Trajectory',
              sx: {height: '600px'},
            },
            {
              type: 'container',
              title: 'Molecular dynamics',
              children: [
                {
                  type: 'quantity',
                  property:
                    'results/properties/thermodynamic/trajectory/0/provenance/molecular_dynamics/time_step',
                  sm: 4,
                  displayUnit: 'fs',
                  editable: false,
                },
                {
                  type: 'quantity',
                  property:
                    'results/properties/thermodynamic/trajectory/0/provenance/molecular_dynamics/ensemble_type',
                  sm: 4,
                  editable: false,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'quantities:any': [
          'results.properties.mechanical.energy_volume_curve',
          'results.properties.mechanical.bulk_modulus',
          'results.properties.mechanical.shear_modulus',
        ],
      },
      children: [
        {
          type: 'container',
          title: 'Mechanical properties',
          children: [
            {
              type: 'energy_volume_curve',
              title: 'Energy volume curve',
              lg: 12,
              sx: {height: '610px'},
            },
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.mechanical.bulk_modulus',
                ],
              },
              children: [
                {
                  type: 'table',
                  title: 'Bulk modulus',
                  property: 'results/properties/mechanical/bulk_modulus',
                  editable: false,
                  columns: [
                    {
                      type: 'quantity',
                      property: 'type',
                    },
                    {
                      type: 'quantity',
                      property: 'value',
                      displayUnit: 'GPa',
                    },
                  ],
                  md: 12,
                  lg: 'grow',
                  sx: {height: '610px'},
                },
              ],
            },
            {
              type: 'condition',
              query: {
                'quantities:any': [
                  'results.properties.mechanical.shear_modulus',
                ],
              },
              children: [
                {
                  type: 'table',
                  title: 'Shear modulus',
                  property: 'results/properties/mechanical/shear_modulus',
                  editable: false,
                  columns: [
                    {
                      type: 'quantity',
                      property: 'type',
                    },
                    {
                      type: 'quantity',
                      property: 'value',
                      displayUnit: 'GPa',
                    },
                  ],
                  md: 12,
                  lg: 'grow',
                  sx: {height: '610px'},
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'condition',
      query: {
        'quantities:any': ['workflow2'],
      },
      children: [
        {
          type: 'container',
          title: 'Workflow',
          children: [
            {
              type: 'workflow',
              md: 12,
              sx: {height: '600px'},
            },
          ],
        },
      ],
    },
  ],
}

function EntryOverviewEditor({
  layout,
  editable,
}: {
  layout: LayoutItem
  editable?: boolean
}) {
  const api = useApi()
  const {fullMatch} = useRoute()
  const archive = useArchive()
  const [error, setError] = useState<Error | undefined>()
  const setLoading = useState<boolean>(true)[1]
  const entryId = fullMatch[fullMatch.length - 2].params.entryId as string

  // Formulate the graph request based on the layout.
  const request = useMemo(() => {
    const request = {entries: {[entryId]: {archive: {}}}}
    if (layout)
      calculateRequestFromLayout(layout, request.entries[entryId].archive)
    return request
  }, [layout, entryId])

  // Determine whether the data is available
  const loadingRef = useRef<boolean>(true)
  loadingRef.current = !archive.hasRequestBeenMade(
    request.entries[entryId]['archive'] as MSectionRequest,
  )

  // Update the archive data
  useEffect(() => {
    async function fetchData() {
      if (!api) return
      try {
        const archiveRequest = request.entries[entryId]['archive']
        setLoading(true)
        const response = await api.graph(request)
        const archiveResponse = (response.entries?.[entryId] as EntryResponse)
          .archive
        archive.startUpdate(archiveRequest as MSectionRequest)
        archive.commitUpdate(archiveResponse as MSectionResponse, response)
      } catch (e) {
        setError(e as Error)
        archive.abortUpdate()
      } finally {
        setLoading(false)
        loadingRef.current = false
      }
    }
    if (loadingRef.current) {
      fetchData()
    }
  }, [archive, request, entryId, api, setLoading])

  return (
    <ErrorBoundary>
      {error ? (
        <ErrorMessage error={error} />
      ) : (
        <EntryDataEditor
          layout={editableLayout(layout, editable)}
          loading={loadingRef.current}
        />
      )}
    </ErrorBoundary>
  )
}

export default function EntryOverview() {
  const {canWrite} = usePermissions()
  const {preview} = useSearch(entryRoute)
  const {isPage, isSelect} = useSelect()
  const editable = canWrite && isPage && !preview
  const {index} = useEntry()

  // The layout is compiled here. Note that we do a deep copy as the layout is
  // modified in place.
  const layout = useMemo(
    () => compileLayout(cloneDeep(defaultLayout), index),
    [index],
  ) as LayoutItem

  // This memo is an optimization to avoid re-rendering the entire
  // EntryOverviewEditor after usePage causes a scroll event triggered
  // rerender that only effects the page title.
  const pageContent = useMemo(() => {
    return (
      <>
        {layout?.children?.length === 0 ? (
          <Alert severity='info'>
            An overview for this entry could not be automatically created.
          </Alert>
        ) : (
          <EntryOverviewEditor layout={layout} editable={editable} />
        )}
        {isSelect && <EntrySection />}
      </>
    )
  }, [editable, isSelect, layout])

  return (
    <>
      {isPage && <EntryPageTitle />}
      {pageContent}
    </>
  )
}
