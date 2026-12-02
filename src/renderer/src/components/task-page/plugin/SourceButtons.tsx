import { usePluginTaskSources } from '@/store/plugin-task-sources'
import { usePluginTaskSourceSelection } from '@/store/plugin-task-source-selection'
import { resolvePluginPanelIcon } from '@/components/right-sidebar/plugin-panels/plugin-panel-activity-items'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/class-names'

/** Source-bar buttons for task providers contributed by enabled plugins. */
export function TaskPagePluginSourceButtons({
  activeKey
}: {
  activeKey: string | null
}): React.JSX.Element | null {
  const sources = usePluginTaskSources()
  const select = usePluginTaskSourceSelection((s) => s.select)
  if (sources.length === 0) {
    return null
  }
  return (
    <>
      {sources.map((source) => {
        const Icon = resolvePluginPanelIcon(source.icon)
        const active = activeKey === source.key
        return (
          <Tooltip key={source.key}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => select(source.key)}
                data-task-source={source.key}
                aria-label={source.title}
                aria-pressed={active}
                className={cn(
                  'flex size-6 items-center justify-center rounded-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                <Icon className="size-3.5" />
              </button>
            </TooltipTrigger>
            {/* Why: plugin-provided titles render untranslated by design. */}
            <TooltipContent side="bottom" sideOffset={6}>
              {source.title}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </>
  )
}
