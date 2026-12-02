import { computeAgentSessionPayloadFingerprint } from '../../../../../../shared/agent-session/lifecycle/operations/agent-session-mutation-envelope'
import type { AgentSessionMutationEnvelope } from '../../../../../../shared/agent-session/agent-session-wire'
import type {
  StructuredAgentSessionResumeSource,
  StructuredAgentSessionFirstMessage
} from '../../../../../../shared/agent-session/lifecycle/operations/structured-agent-session-create'
import { seededPermissionMode } from '../../../../../../shared/native-chat/input/session-options/native-chat-session-option-defaults'
import { AGENT_CHAT_PERMISSION_MODE_OPTION_ID } from '../../../../../../shared/agent-launch/permissions/agent-chat-permission-mode-option-id'
import type { OrcaAssistantLaunchDirectory } from '../../../../../../shared/orca-assistant-session'

/** New creates keep the immutable client intent in the ledger; legacy creates keep attach identity. */
export function structuredAgentSessionCreateIntentFingerprint(params: {
  envelope: AgentSessionMutationEnvelope
  worktree: string
  agent: string
  forkFrom?: { sessionId: string; throughItemId: string }
  resumeFrom?: StructuredAgentSessionResumeSource
  tabId?: string
  firstMessage?: StructuredAgentSessionFirstMessage
  optionsMode?: 'replace-model-selection'
  options?: Readonly<Record<string, string>>
  userConversationName?: string
  launchDirectory?: OrcaAssistantLaunchDirectory
}): string {
  return computeAgentSessionPayloadFingerprint({
    method: 'agentSession.create',
    sessionId: params.envelope.sessionId,
    fields: {
      worktree: params.worktree,
      agent: params.agent,
      resumeFrom: params.resumeFrom,
      forkFrom: params.forkFrom,
      tabId: params.tabId,
      firstMessage: params.firstMessage,
      optionsMode: params.optionsMode,
      options: params.options,
      userConversationName: params.userConversationName,
      launchDirectory: params.launchDirectory
    }
  })
}

/** Fingerprint explicit picks, never replay-varying defaults; explicit options replace saved seeds, while permission default stays chat-owned. */
export function pickedStructuredCreateOptions(
  resolvedOptions: Readonly<Record<string, string>> | undefined,
  args: { optionsMode?: 'replace-model-selection'; options?: Readonly<Record<string, string>> },
  atRest: boolean
): Readonly<Record<string, string>> | undefined {
  const overlays = atRest
    ? args.optionsMode !== 'replace-model-selection'
    : Object.keys(args.options ?? {}).every((id) => id === AGENT_CHAT_PERMISSION_MODE_OPTION_ID)
  return args.options
    ? overlays
      ? { ...resolvedOptions, ...args.options }
      : { ...seededPermissionMode(resolvedOptions), ...args.options }
    : resolvedOptions
}
