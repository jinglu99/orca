import { create } from 'zustand'
import type { PluginTaskItem } from '../../../shared/plugins/plugin-task-provider'

const SELECTED_SOURCE_STORAGE_KEY = 'orca.tasks.pluginTaskSource'

function readStoredSelection(): string | null {
  try {
    return window.localStorage.getItem(SELECTED_SOURCE_STORAGE_KEY)
  } catch {
    return null
  }
}

function writeStoredSelection(key: string | null): void {
  try {
    if (key) {
      window.localStorage.setItem(SELECTED_SOURCE_STORAGE_KEY, key)
    } else {
      window.localStorage.removeItem(SELECTED_SOURCE_STORAGE_KEY)
    }
  } catch {
    // Storage is a convenience; selection still works for this session.
  }
}

type PluginTaskSourceSelectionState = {
  /** Selected plugin source key; null means a built-in provider is active. */
  selectedKey: string | null
  openItem: PluginTaskItem | null
  select: (key: string | null) => void
  setOpenItem: (item: PluginTaskItem | null) => void
}

// Why: kept apart from settings.defaultTaskSource, whose closed provider enum is
// validated by main and RPC; plugin sources come and go with plugin installs.
export const usePluginTaskSourceSelection = create<PluginTaskSourceSelectionState>()((set) => ({
  selectedKey: readStoredSelection(),
  openItem: null,
  select: (key) => {
    writeStoredSelection(key)
    set({ selectedKey: key, openItem: null })
  },
  setOpenItem: (item) => set({ openItem: item })
}))
