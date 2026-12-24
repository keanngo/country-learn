import { ActionIcon, Tooltip } from '@mantine/core'
import { useClipboard } from '@mantine/hooks'
import { useTranslation } from 'react-i18next'
import { ShareIcon } from '../main-page/icons'
import { COPIED_MESSAGE_MS } from '../settings'

type ShareButtonProps = {
  message: string
  link: string
  disabled?: boolean
}

export const ShareButton = ({ message, link, disabled }: ShareButtonProps) => {
  const { t } = useTranslation()
  const clipboard = useClipboard({ timeout: COPIED_MESSAGE_MS })

  const share = () => {
    const isTouchScreen = window.matchMedia('(pointer: coarse)').matches
    if (isTouchScreen) navigator.share({ text: message, url: link }).catch(() => {})
    else clipboard.copy(`${message} ${link}`)
  }

  return (
    <Tooltip label={t('copied')} opened={clipboard.copied} withArrow>
      <ActionIcon className="soft-button" aria-label={t('share')} title={t('share')} disabled={disabled} onClick={share}>
        <ShareIcon />
      </ActionIcon>
    </Tooltip>
  )
}
