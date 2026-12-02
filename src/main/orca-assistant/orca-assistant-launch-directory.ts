import { agentSessionRefusalError } from '../../shared/agent-session/failures/agent-session-wire-refusals'
import { isFloatingWorkspaceSelector } from '../../shared/workspace/identity/floating-workspace-worktree'
import type { OrcaAssistantLaunchDirectory } from '../../shared/orca-assistant-session'
import { ensureOrcaAssistantWorkspace } from './orca-assistant-workspace'

/** The folder a structured chat create launches in, resolved before its account home so a Codex
 *  assistant trusts the folder it actually launches in. */
export async function structuredCreateHostLaunchDirectory(
  input: { worktree: string; launchDirectory?: OrcaAssistantLaunchDirectory },
  resolveFloatingPath: () => Promise<string>
): Promise<string | undefined> {
  const floating = isFloatingWorkspaceSelector(input.worktree)
  // Why floating only: it is the one workspace whose sessions pin their own launch folder.
  if (input.launchDirectory && !floating) {
    throw agentSessionRefusalError('structured_agent_session_unsupported', {
      reason: 'hostUnsupported'
    })
  }
  if (input.launchDirectory) {
    return ensureOrcaAssistantWorkspace()
  }
  return floating ? resolveFloatingPath() : undefined
}
