import { translate } from '@/i18n/i18n'
import { translateSearchKeyword } from '../../search/settings-search-keywords'
import { createLocalizedCatalog } from '@/i18n/localized-catalog'

export const getTerminalEnvironmentSearchEntries = createLocalizedCatalog(() => [
  {
    title: translate('settings.terminalEnvironment.title', 'Environment Variables'),
    description: translate(
      'settings.terminalEnvironment.description',
      'Variables added to every new terminal on this computer, in all workspaces.'
    ),
    keywords: [
      ...translateSearchKeyword('settings.terminalEnvironment.keywordEnv', 'env'),
      ...translateSearchKeyword('settings.terminalEnvironment.keywordEnvironment', 'environment'),
      ...translateSearchKeyword('settings.terminalEnvironment.keywordVariables', 'variables')
    ]
  }
])
