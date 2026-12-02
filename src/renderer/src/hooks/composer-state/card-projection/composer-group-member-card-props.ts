import {
  isStaleGroupMemberSelection,
  resolveSelectedGroupMemberRepos
} from '@/lib/group-member-repo-selection'
import type { ComposerModel } from '../composer-model'
import type { ComposerCardActionProps, ComposerCardSourceProps } from './composer-card-contract'

type GroupMemberCardProps = Pick<
  ComposerCardActionProps,
  | 'groupMemberRepoCount'
  | 'groupMemberRepos'
  | 'selectedGroupMemberRepoIds'
  | 'onSelectedGroupMemberRepoIdsChange'
  | 'onSkipGroupMemberBaseFetchChange'
> &
  Pick<ComposerCardSourceProps, 'skipGroupMemberBaseFetch'>

export function buildComposerGroupMemberCardProps(
  state: Pick<
    ComposerModel,
    | 'folderSourceRepos'
    | 'selectedGroupMemberRepoIds'
    | 'setSelectedGroupMemberRepoIds'
    | 'skipGroupMemberBaseFetch'
    | 'setSkipGroupMemberBaseFetch'
  >,
  isProjectGroupTarget: boolean
): GroupMemberCardProps {
  const { folderSourceRepos, selectedGroupMemberRepoIds } = state
  // Why corrected here rather than reset by an effect: a selection left over from another
  // group would otherwise render as an empty picker until some effect caught up.
  const effectiveSelectedIds = isStaleGroupMemberSelection(
    folderSourceRepos,
    selectedGroupMemberRepoIds
  )
    ? null
    : selectedGroupMemberRepoIds
  const selectedRepos = resolveSelectedGroupMemberRepos(folderSourceRepos, effectiveSelectedIds)
  return {
    // Why gated on the group target: a single-repo create pays one fetch, which is not worth a
    // control; the trade only becomes real once one submit fans out across a group's repos.
    groupMemberRepoCount: isProjectGroupTarget ? selectedRepos.length : 0,
    groupMemberRepos: isProjectGroupTarget ? folderSourceRepos : [],
    selectedGroupMemberRepoIds: effectiveSelectedIds,
    onSelectedGroupMemberRepoIdsChange: state.setSelectedGroupMemberRepoIds,
    skipGroupMemberBaseFetch: state.skipGroupMemberBaseFetch,
    onSkipGroupMemberBaseFetchChange: state.setSkipGroupMemberBaseFetch
  }
}
