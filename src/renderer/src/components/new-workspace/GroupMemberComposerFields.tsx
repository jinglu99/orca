import React from 'react'
import { GroupMemberBaseFetchToggle } from './GroupMemberBaseFetchToggle'
import { GroupMemberRepoField } from './GroupMemberRepoField'
import type { NewWorkspaceComposerCardProps } from './composer/new-workspace-composer-card-props'

export type GroupMemberComposerFieldsProps = Pick<
  NewWorkspaceComposerCardProps,
  | 'groupMemberRepoCount'
  | 'groupMemberRepos'
  | 'selectedGroupMemberRepoIds'
  | 'onSelectedGroupMemberRepoIdsChange'
  | 'skipGroupMemberBaseFetch'
  | 'onSkipGroupMemberBaseFetchChange'
>

export function GroupMemberComposerFields({
  advancedOpen,
  groupMemberRepoCount = 0,
  groupMemberRepos,
  selectedGroupMemberRepoIds = null,
  onSelectedGroupMemberRepoIdsChange,
  skipGroupMemberBaseFetch = false,
  onSkipGroupMemberBaseFetchChange
}: GroupMemberComposerFieldsProps & { advancedOpen: boolean }): React.JSX.Element {
  return (
    <>
      {groupMemberRepos && groupMemberRepos.length > 0 && onSelectedGroupMemberRepoIdsChange ? (
        <GroupMemberRepoField
          repos={groupMemberRepos}
          selectedRepoIds={selectedGroupMemberRepoIds}
          onSelectedRepoIdsChange={onSelectedGroupMemberRepoIdsChange}
        />
      ) : null}
      {groupMemberRepoCount > 0 && onSkipGroupMemberBaseFetchChange ? (
        <GroupMemberBaseFetchToggle
          repoCount={groupMemberRepoCount}
          skipBaseFetch={skipGroupMemberBaseFetch}
          onSkipBaseFetchChange={onSkipGroupMemberBaseFetchChange}
          disabled={!advancedOpen}
        />
      ) : null}
    </>
  )
}
