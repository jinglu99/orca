import { mkdir, rm } from 'node:fs/promises'
import { resolveRuntimePath } from '../../shared/file-access/cross-platform-path'

// Why SSH is refused: this process serves no SSH filesystem; a remote group's create runs on its own host.
function refuseRemoteContainer(connectionId: string | null | undefined): void {
  if (connectionId) {
    throw new Error(`folder_workspace_host_unavailable:${connectionId}`)
  }
}

/**
 * Creates the directory an isolated group workspace owns, refusing to adopt an existing one.
 *
 * Why no-clobber rather than stat-then-create: two creates racing on the same workspace name both
 * see the path free, and the loser would silently share the winner's container.
 */
export async function claimGroupWorkspaceContainerDirectory(args: {
  containerPath: string
  connectionId?: string | null
}): Promise<void> {
  refuseRemoteContainer(args.connectionId)
  await mkdir(resolveRuntimePath(args.containerPath, '..'), { recursive: true })
  try {
    await mkdir(args.containerPath)
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'EEXIST') {
      throw new Error(`folder_workspace_container_exists:${args.containerPath}`)
    }
    throw error
  }
}

/** Only for `isolated-container`: a `shared-parent` folderPath is the user's real source folder. */
export async function removeGroupWorkspaceContainerDirectory(args: {
  containerPath: string
  connectionId?: string | null
}): Promise<void> {
  refuseRemoteContainer(args.connectionId)
  await rm(args.containerPath, { recursive: true, force: true })
}
