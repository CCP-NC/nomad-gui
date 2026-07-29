import {Box, Theme, Typography} from '@mui/material'

import {TipsAndUpdatesIcon} from '../../misc/icons'
import type {TourDefinition, TourStep} from '../types'

/**
 * Bump `version` when steps change meaningfully so users who have
 * already seen the previous version get re-prompted.
 */
const steps: TourStep[] = [
  {
    id: 'welcome',
    body: (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <Box
          sx={(theme: Theme) => ({
            borderRadius: '25px',
            height: '50px',
            width: '50px',
            backgroundColor: theme.palette.info.backgroundText,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: 1,
          })}
        >
          <TipsAndUpdatesIcon color='primary' />
        </Box>
        <Typography variant='h2' sx={{mb: 1}}>
          Welcome to search apps
        </Typography>
        <Typography>
          Apps are customized search interfaces for exploring NOMAD data. Let us
          quickly show you the main parts: the filters, the search bar, widgets,
          and the search results.
        </Typography>
      </Box>
    ),
  },
  {
    id: 'filters',
    targetId: 'search-menu',
    title: 'Filters',
    body: (
      <Typography>
        Narrow down the results with the filter menu. Filters are grouped into
        sections and any number of them can be combined; the results update
        immediately as you make changes. On smaller screens the menu collapses
        into a filter button that opens it on demand.
      </Typography>
    ),
  },
  {
    id: 'search-bar',
    targetId: 'search-bar',
    title: 'Search bar',
    body: (
      <Typography>
        Use the search bar for targeted queries against specific fields. Also
        free-text queries are supported by some apps. Advanced search syntaxes
        let you express ranges and filter based on the existence of certain
        fields.
      </Typography>
    ),
  },
  {
    id: 'widgets',
    targetId: 'search-widgets',
    title: 'Widgets',
    body: (
      <Typography>
        Widgets visualize the current results, and most of them double as
        interactive filters. Click one of the buttons to add a widget: a dialog
        opens where you choose the search quantity and the options, and the
        widget appears on the dashboard once you accept. Let us go through the
        types.
      </Typography>
    ),
  },
  {
    id: 'widget-terms',
    targetId: 'widget-terms',
    placement: 'bottom-start',
    title: 'Terms widget',
    body: (
      <Typography>
        Ranks the most common values of a categorical quantity and shows a count
        bar for each. Tick values to filter the results by them. Best for
        text-like quantities such as authors, methods, or symmetry, when you
        want to see what is in the data and drill down.
      </Typography>
    ),
  },
  {
    id: 'widget-histogram',
    targetId: 'widget-histogram',
    placement: 'bottom-start',
    title: 'Histogram widget',
    body: (
      <Typography>
        Bins a numeric or date quantity and shows how many entries fall into
        each bin. Drag across the plot to select a range and filter by it; the
        axis scale can be switched to logarithmic to bring out rare values. Best
        for quantities like band gap, temperature, or upload time.
      </Typography>
    ),
  },
  {
    id: 'widget-scatter-plot',
    targetId: 'widget-scatter-plot',
    placement: 'bottom-start',
    title: 'Scatter plot widget',
    body: (
      <Typography>
        Plots two numeric quantities against each other, one point per entry,
        with an optional third quantity mapped to the marker color. Drag to
        select a region and turn it into a filter, or hover a point to identify
        the entry. Best for spotting correlations and outliers. Note that it
        loads a limited number of entries (1000 by default), so it samples the
        results rather than showing all of them.
      </Typography>
    ),
  },
  {
    id: 'widget-box-plot',
    targetId: 'widget-box-plot',
    placement: 'bottom-start',
    title: 'Box plot widget',
    body: (
      <Typography>
        Shows the distribution of a numerical quantity, optionally grouped and
        subgrouped by a categorical one. Each box gives the median and
        quartiles, so distributions can be compared across groups at a glance.
        Note that it loads a limited number of entries (1000 by default), so it
        samples the results rather than showing all of them.
      </Typography>
    ),
  },
  {
    id: 'widget-periodic-table',
    targetId: 'widget-periodic-table',
    placement: 'bottom-start',
    title: 'Periodic table widget',
    body: (
      <Typography>
        Shows how many results contain each chemical element, shaded by count.
        Click elements to filter down to entries containing them. It defaults to
        the elements of the material, making it the quickest way to narrow a
        search to a chemical system.
      </Typography>
    ),
  },
  {
    id: 'results',
    targetId: 'search-results',
    title: 'Search results',
    body: (
      <Typography>
        The results update live as you search and filter. Customize the columns,
        sort, and page through the entries &mdash; click a row to navigate to
        the entry.
      </Typography>
    ),
  },
]

export const appsTour: TourDefinition = {
  id: 'apps',
  version: 2,
  steps,
}
