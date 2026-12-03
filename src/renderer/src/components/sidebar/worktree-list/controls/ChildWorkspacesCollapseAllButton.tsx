import React, { useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import type { Row } from '../../../../../../shared/sidebar-list/row-types'
import { SectionCollapseAllButton } from './SectionCollapseAllButton'

const TOGGLE_ATTRIBUTES = { 'data-child-workspaces-collapse-toggle': '' } as const

function folderLineageKeys(rows: readonly Row[]): string[] {
  return rows.flatMap((row) =>
    row.type === 'folder-workspace' && row.lineageGroupKey && (row.lineageChildCount ?? 0) > 0
      ? [row.lineageGroupKey]
      : []
  )
}

/** Header toggle for the flat Workspaces list, which has no project sections to fold. */
export function ChildWorkspacesCollapseAllButton({
  target,
  rowModel
}: {
  target: HTMLElement | null | undefined
  rowModel: { rows: readonly Row[]; effectiveCollapsedGroups: ReadonlySet<string> }
}): React.JSX.Element | null {
  const t = useTranslate()
  const flat = useAppStore((s) => s.groupBy === 'none')
  const { rows, effectiveCollapsedGroups: collapsedGroups } = rowModel
  const keys = useMemo(() => folderLineageKeys(rows), [rows])
  const allCollapsed = keys.length > 0 && keys.every((key) => collapsedGroups.has(key))
  const handleToggle = useCallback(() => {
    const next = new Set(useAppStore.getState().collapsedGroups)
    for (const key of keys) {
      if (allCollapsed) {
        next.delete(key)
      } else {
        next.add(key)
      }
    }
    useAppStore.getState().setCollapsedGroups(next)
  }, [allCollapsed, keys])
  if (!target || !flat || keys.length === 0) {
    return null
  }
  return createPortal(
    <SectionCollapseAllButton
      allCollapsed={allCollapsed}
      onToggle={handleToggle}
      collapseLabel={t(
        'auto.components.sidebar.SidebarHeader.collapseAllChildWorkspaces',
        'Collapse all child workspaces'
      )}
      expandLabel={t(
        'auto.components.sidebar.SidebarHeader.expandAllChildWorkspaces',
        'Expand all child workspaces'
      )}
      toggleAttributes={TOGGLE_ATTRIBUTES}
    />,
    target
  )
}
