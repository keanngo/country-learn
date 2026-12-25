import { Fragment, type ReactNode } from 'react'
import { Button, Menu, Text } from '@mantine/core'
import { ChevronIcon } from './icons'

type ButtonDropdownMenuProps<Value extends string> = {
  label: string
  value: Value
  options: { value: Value; name: string; detail?: string; hasLineBelow?: boolean }[]
  buttonText?: string
  buttonDetail?: ReactNode
  icon?: ReactNode
  optionPadding?: number
  className: string
  onChange: (value: Value) => void
}

export const ButtonDropdownMenu = <Value extends string>({
  label,
  value,
  options,
  buttonText = options.find((option) => option.value === value)!.name,
  buttonDetail,
  icon,
  optionPadding,
  className,
  onChange,
}: ButtonDropdownMenuProps<Value>) => (
  <Menu position="top-start" offset={20} radius="lg" shadow="md" clickOutsideEvents={['pointerdown']}>
    <Menu.Target>
      <Button className={className} aria-label={`${label}: ${buttonText}`} leftSection={icon} rightSection={!icon && <ChevronIcon />}>
        {buttonText}
        {buttonDetail}
      </Button>
    </Menu.Target>
    <Menu.Dropdown className="popup">
      <Menu.RadioGroup value={value} onChange={(next) => onChange(next as Value)}>
        {options.map((option) => (
          <Fragment key={option.value}>
            <Menu.RadioItem
              value={option.value}
              data-option={option.value}
              py={optionPadding}
              closeMenuOnClick
              rightSection={
                <Text size="sm" c="ink.4" ml="md">
                  {option.detail}
                </Text>
              }
            >
              <Text fw={600}>{option.name}</Text>
            </Menu.RadioItem>
            {option.hasLineBelow && <Menu.Divider h={2} bg="ink.4" bd={0} mx="sm" />}
          </Fragment>
        ))}
      </Menu.RadioGroup>
    </Menu.Dropdown>
  </Menu>
)
