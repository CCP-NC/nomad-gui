import {Box, CircularProgress, SvgIconProps} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {ReactNode, Suspense, forwardRef} from 'react'

import {getArchiveOptions, getEntryOptions} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {DrawerWidth} from '../../../constants'
import {
  EntryContextProps,
  entryContext,
} from '../../../pages/entry/EntryContext'
import SectionProvider from '../../archive/SectionProvider'
import SubSectionEditor from '../../editor/SubSectionEditor'
import ErrorBoundary from '../../misc/ErrorBoundary'
import {ShareIcon} from '../../misc/icons'
import PageDrawer from '../../page/PageDrawer'
import OpenFullPageLink from '../../routing/OpenFullPageLink'

export type ReferenceEntity = 'section' | 'quantity' | 'file'

/**
 * The icon that marks a value as a reference to the given entity. Used both to
 * decorate reference fields and as the title icon of the preview drawer, so
 * that all reference kinds share the same visual identity.
 */
// forwardRef so it can be used as a MUI `Tooltip` child (the tooltip anchors
// itself via a ref on the child element).
export const ReferenceEntityIcon = forwardRef<
  SVGSVGElement,
  {entity: ReferenceEntity} & SvgIconProps
>(function ReferenceEntityIcon({entity: _entity, ...props}, ref) {
  // All reference kinds share the same icon for a consistent visual identity.
  return <ShareIcon ref={ref} {...props} />
})

const entityLabels: Record<ReferenceEntity, string> = {
  section: 'Referenced section',
  quantity: 'Referenced quantity',
  file: 'Referenced file',
}

/**
 * Renders the referenced section with the regular archive editor in read-only
 * mode. The referenced section usually lives in another entry, therefore this
 * provides its own entry context for the referenced entry.
 */
function SectionPreview({entryId, path}: {entryId: string; path: string}) {
  const api = useApi()
  // The archive path used by the archive state has no leading slash, while
  // resolved reference urls do (e.g. `/data/samples/0`).
  const archivePath = path.replace(/^\/+/, '')
  const {data: index} = useSuspenseQuery(getEntryOptions(api!, entryId))
  useSuspenseQuery(getArchiveOptions(api!, entryId, archivePath))

  const entryContextValue = {
    index,
    matchingLayouts: [],
    setLayout: () => {},
    // The preview flag keeps the archive editor read-only.
    preview: true,
  } as unknown as EntryContextProps

  return (
    <entryContext.Provider value={entryContextValue}>
      <SectionProvider path=''>
        <SubSectionEditor
          layout={{
            type: 'sub_section',
            property: archivePath,
            editable: false,
          }}
          writable={false}
        />
      </SectionProvider>
    </entryContext.Provider>
  )
}

export type ReferencePreviewDrawerProps = {
  open: boolean
  onClose: () => void

  /**
   * The kind of entity that is referenced. Determines the title icon and the
   * default title.
   */
  entity: ReferenceEntity

  /**
   * The title of the drawer. Defaults to a label based on the entity.
   */
  title?: ReactNode

  /**
   * The full page url of the referenced value. Rendered as an
   * "Open full page" link in the drawer header.
   */
  fullPageUrl?: string

  /**
   * The entry that contains the referenced section. Only used when no
   * `children` are given.
   */
  entryId?: string

  /**
   * The archive path of the referenced section within `entryId`. Only used
   * when no `children` are given.
   */
  path?: string

  /**
   * Optional content that replaces the default section preview. Used for
   * reference kinds that have their own preview, e.g. files or quantities.
   */
  children?: ReactNode

  /**
   * The width of the drawer. Reference kinds with a wide preview, e.g. HDF5
   * datasets, can ask for more room.
   */
  width?: DrawerWidth
}

/**
 * A drawer that previews the value a reference is pointing to. All reference
 * kinds (sections, quantities, files) use this drawer, so that following a
 * reference never navigates the user away from the entry they are working on.
 * The original value stays reachable via the "Open full page" link.
 */
export default function ReferencePreviewDrawer({
  open,
  onClose,
  entity,
  title,
  fullPageUrl,
  entryId,
  path,
  children,
  width,
}: ReferencePreviewDrawerProps) {
  return (
    <PageDrawer
      open={open}
      onClose={onClose}
      width={width}
      title={title || entityLabels[entity]}
      titleIcon={<ReferenceEntityIcon entity={entity} color='primary' />}
      headerActions={fullPageUrl && <OpenFullPageLink to={fullPageUrl} />}
    >
      <ErrorBoundary message='Could not load the referenced value'>
        <Suspense
          fallback={
            <Box sx={{display: 'flex', justifyContent: 'center', p: 4}}>
              <CircularProgress />
            </Box>
          }
        >
          {children ||
            (open && entryId !== undefined && path !== undefined && (
              <SectionPreview entryId={entryId} path={path} />
            ))}
        </Suspense>
      </ErrorBoundary>
    </PageDrawer>
  )
}
