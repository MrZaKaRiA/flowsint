import { Moon, Sun } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useTheme } from '@/components/theme-provider'

export function ModeToggle() {
  const { setTheme } = useTheme()
  // Read the applied class, not `theme`: it may still be 'system'.
  const toggle = () =>
    setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark')

  return (
    <Button variant="ghost" size="icon" className="size-7.5 text-foreground/60" onClick={toggle}>
      <Sun className="size-4.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute size-4.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
