import { describe, expect, it, vi } from 'vitest'

vi.mock('./orca-assistant-workspace', () => ({
  ensureOrcaAssistantWorkspace: vi.fn(async () => '/user-data/orca-assistant')
}))

import { structuredCreateHostLaunchDirectory } from './orca-assistant-launch-directory'
import { FLOATING_TERMINAL_WORKTREE_ID } from '../../shared/workspace/identity/floating-workspace-id'
import { ORCA_ASSISTANT_LAUNCH_DIRECTORY } from '../../shared/orca-assistant-session'
import { structuredAgentSessionCreateIntentFingerprint } from '../runtime/rpc/methods/structured-sessions/creation/structured-agent-session-create-intent'

const floatingPath = async (): Promise<string> => '/host/floating-folder'

describe('Orca assistant chat launch directory', () => {
  it('launches an assistant chat in the assistant folder, not the floating one', async () => {
    await expect(
      structuredCreateHostLaunchDirectory(
        {
          worktree: `id:${FLOATING_TERMINAL_WORKTREE_ID}`,
          launchDirectory: ORCA_ASSISTANT_LAUNCH_DIRECTORY
        },
        floatingPath
      )
    ).resolves.toBe('/user-data/orca-assistant')
    await expect(
      structuredCreateHostLaunchDirectory(
        { worktree: `id:${FLOATING_TERMINAL_WORKTREE_ID}` },
        floatingPath
      )
    ).resolves.toBe('/host/floating-folder')
  })

  it('refuses an assistant chat outside the floating workspace', async () => {
    await expect(
      structuredCreateHostLaunchDirectory(
        { worktree: 'id:repo-1::/repos/one', launchDirectory: ORCA_ASSISTANT_LAUNCH_DIRECTORY },
        floatingPath
      )
    ).rejects.toThrow()
  })

  it('digests the assistant folder, so a plain create never replays as an assistant one', () => {
    const base = {
      envelope: {
        sessionId: 'claude_1',
        clientOperationId: 'op-1',
        expectedRuntimeFence: null,
        payloadFingerprint: ''
      },
      worktree: `id:${FLOATING_TERMINAL_WORKTREE_ID}`,
      agent: 'claude'
    }
    expect(
      structuredAgentSessionCreateIntentFingerprint({
        ...base,
        launchDirectory: ORCA_ASSISTANT_LAUNCH_DIRECTORY
      })
    ).not.toBe(structuredAgentSessionCreateIntentFingerprint(base))
  })
})
