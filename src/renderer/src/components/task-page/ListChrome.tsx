import type { TaskPageComposerActionsModel } from './use-task-page-composer-actions'
import { cn } from '@/lib/class-names'
import { TaskPageGitHubListChrome } from './github/listing/Filters'
import { TaskPageProviderFilters } from './ProviderFilters'
import { TaskPageListBands } from './ListBands'
import { useActivePluginTaskSource } from '@/store/plugin-task-sources'

type Props = { model: TaskPageComposerActionsModel }

export function TaskPageListChrome({ model }: Props): React.JSX.Element {
  const activePluginSource = useActivePluginTaskSource()
  const pluginSourceActive = activePluginSource.source !== null || activePluginSource.pending
  return (
    <div className={cn('flex shrink-0 flex-col', model.taskPageListChromeHidden && 'hidden')}>
      {pluginSourceActive ? (
        <TaskPageListBands model={model} />
      ) : model.taskSource === 'github' ? (
        <TaskPageGitHubListChrome model={model} />
      ) : (
        <TaskPageProviderFilters model={model} />
      )}
    </div>
  )
}
