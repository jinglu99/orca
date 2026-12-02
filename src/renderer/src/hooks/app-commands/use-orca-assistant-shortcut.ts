import { useEffect } from 'react'
import { useAppStore } from '@/store/index'
import { openOrcaAssistant } from '@/lib/orca-assistant'
import { addAppKeyListener, removeAppKeyListener } from '@/lib/keyboard/app-keyboard-router'
import { keybindingMatchesAction } from '../../../../shared/keybindings/matching'
import { shortcutPlatform } from '../../app-shell/chrome/app-window-chrome'
import { getKeybindingContext } from '../../lib/app-commands/app-command-handlers'

/** Opens the Orca assistant from anywhere, floating-panel focus included. */
export function useOrcaAssistantShortcut(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        (event.target instanceof Element &&
          event.target.closest('[data-shortcut-recorder-active]') !== null)
      ) {
        return
      }
      const { keybindings, settings } = useAppStore.getState()
      if (
        keybindingMatchesAction('orcaAssistant.open', event, shortcutPlatform, keybindings, {
          context: getKeybindingContext(event.target),
          terminalShortcutPolicy: settings?.terminalShortcutPolicy
        })
      ) {
        event.preventDefault()
        void openOrcaAssistant()
      }
    }
    addAppKeyListener('keydown', onKeyDown, { first: true })
    return () => removeAppKeyListener('keydown', onKeyDown)
  }, [])
}
