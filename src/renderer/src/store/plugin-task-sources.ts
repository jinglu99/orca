import { useEffect, useMemo } from 'react'
import type {
  PluginHostListEntry,
  PluginHostTaskProvider
} from '../../../shared/plugins/plugin-list-entry'
import { pluginTaskSourceKey } from '../../../shared/plugins/plugin-task-provider'
import {
  ensurePluginPanelsLoaded,
  usePluginPanelsStore
} from './plugins/catalog/plugin-contribution-catalog'
import { usePluginTaskSourceSelection } from './plugin-task-source-selection'

/** A task provider contributed by an enabled plugin, flattened for the Tasks page. */
export type ActivePluginTaskSource = PluginHostTaskProvider & {
  key: string
  pluginKey: string
  pluginName: string
}

export function collectActivePluginTaskSources(
  plugins: readonly PluginHostListEntry[]
): ActivePluginTaskSource[] {
  return plugins
    .filter(
      (plugin) =>
        plugin.status === 'running' || plugin.status === 'restarting' || plugin.status === 'idle'
    )
    .flatMap((plugin) =>
      (plugin.taskProviders ?? []).map((provider) => ({
        ...provider,
        key: pluginTaskSourceKey(plugin.pluginKey, provider.id),
        pluginKey: plugin.pluginKey,
        pluginName: plugin.name
      }))
    )
}

export function usePluginTaskSources(): ActivePluginTaskSource[] {
  const plugins = usePluginPanelsStore((s) => s.plugins)
  useEffect(() => {
    ensurePluginPanelsLoaded()
  }, [])
  return useMemo(() => collectActivePluginTaskSources(plugins), [plugins])
}

/** The selected plugin source, or null when none is selected or it is no longer
 *  contributed. `pending` while the plugin list has not loaded yet. */
export function useActivePluginTaskSource(): {
  source: ActivePluginTaskSource | null
  pending: boolean
} {
  const sources = usePluginTaskSources()
  const selectedKey = usePluginTaskSourceSelection((s) => s.selectedKey)
  const fetchStatus = usePluginPanelsStore((s) => s.fetchStatus)
  return useMemo(() => {
    if (!selectedKey) {
      return { source: null, pending: false }
    }
    const source = sources.find((candidate) => candidate.key === selectedKey) ?? null
    const pending = !source && (fetchStatus === 'idle' || fetchStatus === 'loading')
    return { source, pending }
  }, [fetchStatus, selectedKey, sources])
}
