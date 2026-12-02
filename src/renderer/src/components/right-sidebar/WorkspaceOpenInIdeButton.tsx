import React, { useMemo } from 'react'
import { FolderTree, SquareArrowOutUpRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  WorktreeOpenInMenuItems,
  WorktreeOpenInSubMenu,
  type WorktreeOpenInMenuItemsProps
} from '@/components/sidebar/workspace-actions/open/WorktreeOpenInMenu'
import { useAppStore } from '@/store/index'
import { useAppStoreWithHostStatuses } from '@/store/slices/runtime-status/views/use-runtime-status-view'
import { selectSidebarChildrenByParentIdentity } from '@/store/slices/worktrees/metadata/cross-store-lineage-parents'
import { selectFolderWorkspaces } from '@/store/workspaces/catalog/workspace-record-fields'
import { translate } from '@/i18n/i18n'
import { getAttachedWorktreesForFolderWorkspace } from './folder-workspaces/folder-workspace-attached-worktrees'
import { buildWorkspaceOpenInTargets } from './workspace-open-in-targets'

/**
 * Opens this workspace in an external IDE, and for a group workspace lets the user pick which
 * member repository to open instead of the container.
 *
 * Why a target picker rather than only the root: a group workspace's container holds one checkout
 * per repo, and an IDE opened on the container indexes all of them. Most JetBrains work is one
 * repo at a time, and the member checkouts are otherwise only reachable by hunting down their own
 * sidebar rows and using the context menu there.
 */
function formatOpenInAppLabel(appName: string): string {
  return translate(
    'auto.components.right.sidebar.FileExplorerToolbar.openInApp',
    'Open in {{app}}',
    {
      app: appName
    }
  )
}

export function WorkspaceOpenInIdeButton({
  worktreePath,
  ...owner
}: Omit<WorktreeOpenInMenuItemsProps, 'disabled' | 'formatLabel'>): React.JSX.Element {
  const activeWorktreeId = useAppStore((s) => s.activeWorktreeId)
  const activeWorkspaceKey = useAppStore((s) => s.activeWorkspaceKey)
  const executionHostId = useAppStore((s) => s.activeWorkspaceExecutionHostId)
  const folderWorkspaces = useAppStore(selectFolderWorkspaces)
  const childrenByParentIdentity = useAppStoreWithHostStatuses(
    selectSidebarChildrenByParentIdentity
  )
  const repos = useAppStore((s) => s.repos)

  const { folderWorkspace, childWorktrees } = useMemo(
    () =>
      getAttachedWorktreesForFolderWorkspace({
        activeWorkspaceKey,
        activeWorktreeId,
        executionHostId,
        folderWorkspaces,
        childrenByParentIdentity
      }),
    [
      activeWorkspaceKey,
      activeWorktreeId,
      executionHostId,
      folderWorkspaces,
      childrenByParentIdentity
    ]
  )
  const label = translate(
    'auto.components.right.sidebar.FileExplorerToolbar.openInIde',
    'Open in external app'
  )
  const targets = buildWorkspaceOpenInTargets({
    worktreePath,
    rootLabel: translate(
      'auto.components.right.sidebar.FileExplorerToolbar.openInIdeRoot',
      'Workspace root'
    ),
    memberWorktrees: folderWorkspace ? childWorktrees : [],
    repos
  })
  const hasMembers = targets.length > 1

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="text-muted-foreground hover:text-foreground"
              aria-label={label}
            >
              <SquareArrowOutUpRight className="size-3.5" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={6}>
          {label}
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-56">
        {hasMembers ? (
          <>
            {targets
              .filter((target) => target.isRoot)
              .map((target) => (
                <WorktreeOpenInSubMenu
                  key={target.id}
                  {...owner}
                  worktreePath={target.path}
                  label={target.label}
                  icon={<FolderTree className="size-3.5" />}
                />
              ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>
              {translate(
                'auto.components.right.sidebar.FileExplorerToolbar.openInIdeRepositories',
                'Repositories'
              )}
            </DropdownMenuLabel>
            {targets
              .filter((target) => !target.isRoot)
              .map((target) => (
                <WorktreeOpenInSubMenu
                  key={target.id}
                  {...owner}
                  worktreePath={target.path}
                  label={target.label}
                />
              ))}
          </>
        ) : (
          <WorktreeOpenInMenuItems
            {...owner}
            worktreePath={worktreePath}
            formatLabel={formatOpenInAppLabel}
          />
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
