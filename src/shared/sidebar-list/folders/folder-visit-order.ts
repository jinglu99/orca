import type { Worktree } from '../../worktree/types'
import { getWorktreeHostIdentity } from '../../worktree/host-qualified-identity'
import { effectiveRecentActivity } from '../sorting/smart-sort'

export type FolderVisitOrder = {
  visitedAt: (worktree: Worktree) => number
  now: number
}

type Recency = readonly [visitedAt: number, activityAt: number]

function compareRecency(a: Recency, b: Recency): number {
  return b[0] - a[0] || b[1] - a[1]
}

/** Recently used: places each folder row among the already-sorted rows by its latest use, which
 * includes the rows nested under it (working in a group member is using the group workspace). */
export function mergeFolderRowsByVisit(
  args: {
    items: readonly Worktree[]
    folderRows: readonly Worktree[]
    lineageChildren: ReadonlyMap<string, readonly Worktree[]>
  } & FolderVisitOrder
): Worktree[] {
  const { items, folderRows, lineageChildren, visitedAt, now } = args
  const recencyOf = (row: Worktree): Recency => [visitedAt(row), effectiveRecentActivity(row, now)]
  const nested = new Set<string>()
  const folders = folderRows.map((folder, index) => {
    let recency = recencyOf(folder)
    const seen = new Set<string>()
    const queue = [...(lineageChildren.get(getWorktreeHostIdentity(folder)) ?? [])]
    for (let next = queue.pop(); next; next = queue.pop()) {
      const identity = getWorktreeHostIdentity(next)
      if (seen.has(identity)) {
        continue
      }
      seen.add(identity)
      nested.add(identity)
      const own = recencyOf(next)
      recency = [Math.max(recency[0], own[0]), Math.max(recency[1], own[1])]
      queue.push(...(lineageChildren.get(identity) ?? []))
    }
    return { folder, recency, index }
  })
  folders.sort((a, b) => compareRecency(a.recency, b.recency) || a.index - b.index)
  const result: Worktree[] = []
  let folderIndex = 0
  for (const item of items) {
    // Rows nested under a folder follow it wherever it lands, so they never place it.
    if (!nested.has(getWorktreeHostIdentity(item))) {
      const recency = recencyOf(item)
      while (
        folderIndex < folders.length &&
        compareRecency(folders[folderIndex].recency, recency) < 0
      ) {
        result.push(folders[folderIndex].folder)
        folderIndex += 1
      }
    }
    result.push(item)
  }
  for (; folderIndex < folders.length; folderIndex += 1) {
    result.push(folders[folderIndex].folder)
  }
  return result
}
