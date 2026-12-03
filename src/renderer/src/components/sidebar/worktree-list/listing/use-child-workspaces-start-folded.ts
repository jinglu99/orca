import { useEffect } from 'react'
import { useAppStore } from '@/store/index'
import type { Row } from '../../../../../../shared/sidebar-list/row-types'

// Kept beside the fold key so a parent the user unfolds stays unfolded; must not start with 'lineage:'.
const DEFAULT_FOLDED_MARKER_PREFIX = 'lineage-default-folded:'

/** Folds each workspace's child workspaces the first time the parent shows them. */
export function useChildWorkspacesStartFolded(rows: readonly Row[]): void {
  const ready = useAppStore((s) => s.persistedUIReady)
  useEffect(() => {
    if (!ready) {
      return
    }
    const { collapsedGroups, setCollapsedGroups, activeWorktreeId } = useAppStore.getState()
    let next: Set<string> | null = null
    for (const row of rows) {
      if (
        (row.type !== 'item' && row.type !== 'folder-workspace') ||
        !row.lineageGroupKey ||
        !row.lineageChildCount
      ) {
        continue
      }
      const marker = `${DEFAULT_FOLDED_MARKER_PREFIX}${row.lineageGroupKey}`
      if (!collapsedGroups.has(marker)) {
        if (next === null) {
          next = new Set(collapsedGroups)
        }
        next.add(marker)
        // A just-created child is revealed by unfolding its parent; don't fold it straight back.
        if (!activeWorktreeId || !row.lineageChildWorktreeIds?.includes(activeWorktreeId)) {
          next.add(row.lineageGroupKey)
        }
      }
    }
    if (next) {
      setCollapsedGroups(next)
    }
  }, [ready, rows])
}
