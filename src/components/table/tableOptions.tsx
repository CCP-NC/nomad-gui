import {
  type MRT_RowData,
  MRT_ShowHideColumnsButton,
  type MRT_TableOptions,
  MRT_ToggleFullScreenButton,
} from 'material-react-table'

export const getDefaultMRTOptions = <TData extends MRT_RowData>(): Partial<
  MRT_TableOptions<TData>
> => {
  return {
    layoutMode: 'grid', // default: 'semantic' or 'grid' (feature-dependent)
    positionActionsColumn: 'last', // default: 'first
    paginationDisplayMode: 'pages',
    enableFullScreenToggle: false,
    enableDensityToggle: false,
    enableColumnDragging: false,
    enableColumnActions: false,
    enableColumnOrdering: true,
    enableGlobalFilter: true,
    positionGlobalFilter: 'left',
    enableRowNumbers: false,
    defaultColumn: {
      minSize: 50,
      maxSize: 400,
    },
    renderToolbarInternalActions: ({table}) => (
      <>
        <MRT_ShowHideColumnsButton table={table} />
        <MRT_ToggleFullScreenButton table={table} />
      </>
    ),
    // cf. https://www.material-react-table.com/docs/guides/customize-components#mrt-theme-values
    mrtTheme: (theme) => ({
      baseBackgroundColor: theme.palette.background.paper, // default: theme.palette.background.default, see link above
    }),
    displayColumnDefOptions: {
      'mrt-row-expand': {
        grow: 0,
        enableHiding: true,
      },
      'mrt-row-numbers': {
        grow: 0,
        enableHiding: true,
      },
    },
  }
}
