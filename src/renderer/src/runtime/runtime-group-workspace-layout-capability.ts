import type { FolderWorkspace } from '../../../shared/folder-workspaces/folder-workspace-types'
import {
  GROUP_WORKSPACE_LAYOUT_RUNTIME_CAPABILITY,
  GROUP_WORKSPACE_LAYOUT_UPDATE_REQUIRED_MESSAGE
} from '../../../shared/folder-workspace-runtime-capabilities'
import { assertRuntimeEnvironmentCapability } from './rpc/compatibility/runtime-capability-proof'
import type { RuntimeClientTarget } from '../../../shared/remote-runtime/host-catalog/runtime-client-target'

export async function assertGroupWorkspaceLayoutCapability(
  target: RuntimeClientTarget,
  args: { layout?: FolderWorkspace['layout'] }
): Promise<void> {
  // Why negotiated rather than sent hopefully: an older host drops `layout` and returns a
  // shared-parent workspace, and the member creates that follow would then scatter across
  // per-repo directories with nothing to tell the user the grouping did not happen.
  if (target.kind === 'environment' && args.layout === 'isolated-container') {
    await assertRuntimeEnvironmentCapability(
      target.environmentId,
      GROUP_WORKSPACE_LAYOUT_RUNTIME_CAPABILITY,
      GROUP_WORKSPACE_LAYOUT_UPDATE_REQUIRED_MESSAGE
    )
  }
}
