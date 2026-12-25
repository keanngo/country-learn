import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider } from '@mantine/core'
import '@mantine/core/styles.css'
import '@fontsource-variable/outfit'
import 'flag-icons/css/flag-icons.min.css'
import './index.css'
import './i18n'
import { App } from './app'
import { TutorialProvider } from './tutorial/tutorial-provider'
import { theme } from './theme'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme}>
      <TutorialProvider>
        <App />
      </TutorialProvider>
    </MantineProvider>
  </StrictMode>,
)
