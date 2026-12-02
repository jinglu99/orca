import type { ProjectGroup } from '../../shared/project/groups/project-group-types'
import type { Repo } from '../../shared/repository/repo-types'
import { normalizeFolderWorkspaceName } from '../../shared/folder-workspaces/folder-workspaces'
import { refuseWslHostWindowsDrivePath } from '../runtime/terminal/launch/wsl-host-windows-drive-guard'
import { FolderWorkspaceCreateRefusedError } from './folder-workspace-create-refusal'
import { claimGroupWorkspaceContainerDirectory } from './group-workspace-container-directory'
import { computeGroupWorkspaceContainerPath } from './group-workspace-container-path'
import { shareGroupWorkspaceContextPaths } from './group-workspace-context-links'

/**
 * Claims the directory a new `isolated-container` folder workspace owns and returns the create
 * request pinned to it. Claimed (created) rather than validated: the directory is the workspace's
 * own, and nothing else may already hold it.
 */
export async function prepareIsolatedFolderWorkspaceCreate<
  T extends { name?: string; folderPath?: string | null; connectionId?: string | null }
>(
  input: T,
  args: {
    group: ProjectGroup
    projectGroups: readonly ProjectGroup[]
    repos: readonly Repo[]
    workspaceDir: string
  }
): Promise<T & { name: string; folderPath: string }> {
  const explicitFolderPath = input.folderPath?.trim() ? input.folderPath : undefined
  if (explicitFolderPath) {
    await refuseWslHostWindowsDrivePath(explicitFolderPath)
  }
  const name = normalizeFolderWorkspaceName(input.name, `${args.group.name} workspace`)
  const connectionId = input.connectionId ?? args.group.connectionId ?? null
  const folderPath =
    explicitFolderPath ??
    computeGroupWorkspaceContainerPath({
      group: args.group,
      workspaceName: name,
      workspaceDir: args.workspaceDir,
      connectionId
    })
  try {
    await claimGroupWorkspaceContainerDirectory({ containerPath: folderPath, connectionId })
  } catch (error) {
    // Nothing was stored yet, so this is a refusal, not a partial create.
    throw new FolderWorkspaceCreateRefusedError(
      error instanceof Error ? error.message : String(error)
    )
  }
  // Why before the members land: an agent can launch at the container as soon as the record exists.
  await shareGroupWorkspaceContextPaths({
    group: args.group,
    projectGroups: args.projectGroups,
    repos: args.repos,
    containerPath: folderPath,
    connectionId
  })
  return { ...input, name, folderPath }
}
