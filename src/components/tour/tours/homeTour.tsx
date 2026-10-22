import {Box, Theme, Typography} from '@mui/material'

import {TipsAndUpdatesIcon} from '../../misc/icons'
import type {TourDefinition, TourStep} from '../types'
import {Changelog} from './Changelog'
import {ChangelogList} from './ChangelogList'
import {ChangelogTitle} from './ChangelogTitle'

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
          Welcome to the new NOMAD GUI
        </Typography>
        <Typography>
          We have reorganized things since you were here last. Let us walk you
          through what&apos;s new and where to find your data.
        </Typography>
      </Box>
    ),
  },
  {
    id: 'projects',
    targetId: 'menu-projects',
    title: 'Projects',
    body: (
      <>
        <Typography>
          NOMAD covers the full research datacycle from data gathering and
          storage to advanced analysis and collaborative research.
          &quot;Uploads&quot; are now called Projects to capture this shift.
        </Typography>
        <br />
        <Changelog
          description='One unified concept called Projects, covering uploads, datasets, and collaborative work'
          items={[
            'Assign DOIs directly to projects (no separate dataset step)',
            'Dedicated settings tab for collaborators, visibility, publishing',
            'Built-in search across project entries with on-the-fly widgets',
            'Subprojects (coming soon) to group data beyond individual project limits',
            'Easier browsing of your data with a file-tree and file previews',
          ]}
        />
      </>
    ),
    onEnter: () => ensureMobileMenuOpen('menu-projects'),
  },
  {
    id: 'apps',
    targetId: 'menu-apps',
    title: 'Apps',
    body: (
      <>
        <Typography>
          Apps are customized search interfaces for NOMAD entries. Every app now
          exposes every backend search quantity by default.
        </Typography>
        <br />
        <Changelog
          description='Each app is pinnable, searchable, and grouped by category on the apps page'
          items={[
            'Dynamically search and build widgets for any search quantity',
            'No pre-registration of search quantities when building an app',
            'Some legacy menu items are deprecated, review your apps',
          ]}
        />
      </>
    ),
  },
  {
    id: 'north',
    targetId: 'menu-north',
    title: 'NOMAD Remote Tools Hub (NORTH)',
    enabled: ({config}) => !!config?.north?.enabled,
    body: (
      <>
        <Typography>
          NORTH runs pre-configured remote tools directly on the server, no
          setup required. Access, analyze, and create data using your favorite
          tools.
        </Typography>
        <br />
        <Changelog
          items={[
            'NORTH has its own top-level page for browsing and launching tools',
            'Tools are easier to launch from within a project',
          ]}
        />
      </>
    ),
  },
  {
    id: 'actions',
    targetId: 'menu-actions',
    title: 'Actions',
    body: (
      <>
        <Typography>
          Actions are pre-defined tasks that run on NOMAD data, ML exports,
          training jobs, human-in-the-loop workflows, and more.
        </Typography>
        <br />
        <Changelog
          items={[
            'Browse all of your existing actions on the Actions page',
            'Open an action in a quick drawer or its full page (logs, results)',
            'Run an action by selecting it and filling the required input',
            'Project-tied actions appear on the project overview for fast launch',
          ]}
        />
      </>
    ),
  },
  {
    id: 'dashboards',
    targetId: 'menu-dashboards',
    title: 'Dashboards',
    enabled: ({config}) => !!config?.dashboards?.enabled,
    body: (
      <Typography>
        Dashboards are custom web interfaces that can be integrated into NOMAD.
        They can provide rich, customized, data-driven workflows without leaving
        the platform.
      </Typography>
    ),
  },
  {
    id: 'apis',
    targetId: 'menu-apis',
    title: 'APIs',
    body: (
      <Typography>
        Access and interact with NOMAD data programmatically. The APIs page
        lists every API exposed by this NOMAD instance.
      </Typography>
    ),
  },
  {
    id: 'schemas',
    targetId: 'menu-schemas',
    title: 'Schemas',
    body: (
      <>
        <Typography>
          Browse the schemas available in this NOMAD installation. With it you can
          navigate through packages and sections in a tree, quickly find any definition
          with keyword search and see which sections can be used to create new entries.
        </Typography>
      </>
    ),
  },
  {
    id: 'groups',
    targetId: 'menu-groups',
    onEnter: () => ensureMobileMenuOpen('menu-groups'),
    title: 'Groups',
    body: (
      <>
        <Typography>
          Groups now have a dedicated page where you can view available groups,
          create new ones, and edit details and members.
        </Typography>
        <br />
        <Changelog
          items={['One Groups page for browsing, creating, and editing groups']}
        />
      </>
    ),
  },
  {
    id: 'theme',
    targetId: 'theme',
    // Signed-in users have no standalone theme button, so fall back to the
    // centered card quickly instead of waiting for the global timeout.
    targetTimeoutMs: 0,
    title: 'Responsive design & dark mode',
    body: (
      <Typography>
        The new GUI is built for tablets and phones too, useful when replacing a
        paper notebook with a NOMAD ELN inside a clean room. Toggle between light
        and dark using the theme control in the app bar when signed out, or in
        your profile menu when signed in.
      </Typography>
    ),
    onEnter: () => closeMobileMenuIfOpen(),
  },
  {
    id: 'profile',
    targetId: 'profile',
    // The button lives in the app bar, which the mobile menu drawer covers.
    onEnter: () => closeMobileMenuIfOpen(),
    title: 'Profile',
    body: (
      <>
        <Typography>
          Here you can view your profile, create personal access tokens, and
          edit preferences. We&apos;ll keep expanding what lives here.
        </Typography>
        <br />
        <Changelog
          items={[
            "NOMAD remembers recent items you've visited",
            'Personal access tokens managed from one place',
          ]}
        />
      </>
    ),
  },
  {
    id: 'notifications',
    targetId: 'notifications',
    enabled: ({auth}) => !!auth?.isAuthenticated,
    title: 'Notifications',
    body: (
      <Typography>
        Stay informed with user and system notifications. User notifications
        include activity updates, while system notifications contain important
        platform messages.
      </Typography>
    ),
  },
  {
    id: 'quick-actions',
    targetId: 'quick-actions',
    enabled: ({auth}) => !!auth?.isAuthenticated,
    title: 'Quick actions',
    body: (
      <Typography>
        Jump straight into common tasks: create a project, drag & drop files to
        start one, add an example project, run an action, or open a NORTH tool.
        Use Customise to choose which quick actions are shown and in which
        order.
      </Typography>
    ),
  },
  {
    id: 'pinned-and-recent-items',
    targetId: 'pinned-and-recent-items',
    enabled: ({auth}) => !!auth?.isAuthenticated,
    title: ' Pinned & recent items',
    body: (
      <Typography>
        Your pinned projects and apps stay at the top for quick access. Pin or
        unpin items from the respective subpages, you can also reorder the
        pinned items to fit your workflow. Recent projects and apps show your
        latest activity.
      </Typography>
    ),
  },
  {
    id: 'when-logged-in',
    enabled: ({auth}) => !auth?.isAuthenticated,
    title: 'When you are logged in',
    body: (
      <>
        <Typography>
          Your homepage personalizes around what you use most.
        </Typography>
        <br />
        <Changelog
          title='Quick actions'
          description='Shortcuts for common tasks such as creating a project, uploading files, running an action, or opening a NORTH tool. Customise which quick actions are shown and in which order.'
        />
        <br />
        <Changelog
          title='Pinned & recent items'
          description='Your pinned projects and apps will be shown at the top for quick access. Pin or
          unpin items from the respective subpages, you can also reorder the
          pinned items to fit your workflow. Recent projects and apps show your
          latest activity.'
        />
      </>
    ),
  },
  {
    id: 'deployment-statistics',
    targetId: 'deployment-statistics',
    title: 'Deployment statistics',
    body: (
      <Typography>
        View near real-time statistics about your NOMAD deployment including
        projects, entries, and plugin packages.
      </Typography>
    ),
  },
  {
    id: 'distribution-details',
    targetId: 'distribution-details',
    title: 'Distribution details',
    body: (
      <Typography>
        See everything installed in your NOMAD deployment, version, plugin
        packages, and all entry points (Apps, APIs, Actions, NORTH tools,
        parsers, schemas, and more). Tabs group entry points by category. Search
        filters across all plugins. Click any chip to view its full JSON
        details.
      </Typography>
    ),
  },
  {
    id: 'misc',
    title: "That's the tour",
    body: (
      <>
        <Typography>
          Here&apos;s a quick look at the other changes worth knowing about:
        </Typography>
        <br />
        <ChangelogTitle title='Electronic lab notebooks' />
        <ChangelogList
          items={[
            'Edits stored locally first for fast undo/redo',
            'Saves send only a diff to the server, less network traffic, better control over what needs changing.',
            'Only the visible part of the data is fetched upon modifications',
          ]}
        />
        <br />
        <ChangelogTitle title='Entries' />
        <ChangelogList
          items={[
            'Redesigned overview with custom views depending on the data and screen size',
            "Archive browser feels like a folder/file structure and only loads what's visible",
            'New Connectivity tab linking entries to other entries and resources',
          ]}
        />
      </>
    ),
  },
]

export const homeTour: TourDefinition = {
  id: 'home',
  version: 1,
  steps,
  onEnd: () => closeMobileMenuIfOpen(),
}

const NAV_BUTTON_SELECTOR = '[data-testid="navigation-button"]'

export async function ensureMobileMenuOpen(targetId: string): Promise<void> {
  if (document.querySelector(`[data-tour-id="${targetId}"]`)) return

  const navBtn = document.querySelector<HTMLElement>(NAV_BUTTON_SELECTOR)
  if (!navBtn) return

  navBtn.click()

  const deadline = performance.now() + 800
  while (performance.now() < deadline) {
    if (document.querySelector(`[data-tour-id="${targetId}"]`)) return
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  }
}

export function closeMobileMenuIfOpen(): void {
  const navBtn = document.querySelector<HTMLElement>(NAV_BUTTON_SELECTOR)
  if (!navBtn) return
  if (!document.querySelector('[data-tour-id^="menu-"]')) return
  // Click the drawer's backdrop to trigger its `onClose`. Dispatching
  // a synthetic Escape on `document` doesn't work: MUI Modal attaches
  // its key handler to its own root element, so a keydown on document
  // only bubbles up to window — it never reaches the drawer.
  document
    .querySelector<HTMLElement>('.MuiDrawer-root .MuiBackdrop-root')
    ?.click()
}
