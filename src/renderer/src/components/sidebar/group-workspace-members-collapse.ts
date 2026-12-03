import { useAppStore } from '@/store/index'
import { getWorktreeLineageGroupKey } from '../../../../shared/sidebar-list/sections/group-keys'
import { folderWorkspaceToWorktree } from '../../../../shared/folder-workspaces/folder-workspace-worktree'
import { ownsFolderWorkspaceDirectory } from '../../../../shared/folder-workspace-layout'
import { startGroupWorkspaceMemberWorktrees } from './group-workspace-member-fanout'

/** Starts a new group workspace's members folded so a large group doesn't flood the flat list. */
export function startFoldedGroupWorkspaceMemberWorktrees(
  ...args: Parameters<typeof startGroupWorkspaceMemberWorktrees>
): void {
  const [workspace, , { memberRepos, createWorktree }] = args
  if (createWorktree && memberRepos?.length && ownsFolderWorkspaceDirectory(workspace)) {
    const { collapsedGroups, setCollapsedGroups } = useAppStore.getState()
    setCollapsedGroups(
      new Set(collapsedGroups).add(getWorktreeLineageGroupKey(folderWorkspaceToWorktree(workspace)))
    )
  }
  startGroupWorkspaceMemberWorktrees(...args)
}
