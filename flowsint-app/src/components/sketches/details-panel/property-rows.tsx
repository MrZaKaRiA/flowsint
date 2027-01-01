import type React from 'react'
import { useState } from 'react'
import { ChevronDown, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/copy'
import { cn } from '@/lib/utils'

export function PropertyRow({
  label,
  copyValue,
  children,
  onRename,
  onRemove
}: {
  label: string
  copyValue?: string
  children: React.ReactNode
  onRename?: (name: string) => boolean
  onRemove?: () => void
}) {
  return (
    <div className="grid min-h-10 grid-cols-[110px_1fr] items-center gap-2 px-3 py-1 group hover:bg-muted/50 transition-colors">
      {onRename ? (
        <input
          aria-label={`Rename ${label}`}
          defaultValue={label}
          onBlur={(e) => {
            if (!onRename(e.target.value.trim())) e.target.value = label
          }}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className="min-w-0 bg-transparent text-[13px] text-muted-foreground outline-none rounded focus:bg-muted/20"
        />
      ) : (
        <span className="text-[13px] text-muted-foreground truncate">
          {label.replace(/_/g, ' ')}
        </span>
      )}
      <div className="min-w-0 text-[13px] font-medium flex items-center gap-1.5">
        <div className="min-w-0 flex-1">{children}</div>
        {copyValue && (
          <CopyButton
            content={copyValue}
            className="size-3 shrink-0 opacity-0 group-hover:opacity-60 transition-opacity"
          />
        )}
        {onRemove && (
          <button
            type="button"
            aria-label={`Remove ${label}`}
            onClick={onRemove}
            className="shrink-0 opacity-0 group-hover:opacity-60 focus-visible:opacity-100"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
    </div>
  )
}

export function PropertyInput({
  value,
  placeholder,
  onBlur
}: {
  value: string
  placeholder?: string
  onBlur: (val: string) => void
}) {
  const [draft, setDraft] = useState(value)

  // Adjusted during render rather than in an effect.
  const [prevValue, setPrevValue] = useState(value)
  if (value !== prevValue) {
    setPrevValue(value)
    setDraft(value)
  }

  return (
    <input
      type="text"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => onBlur(draft)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onBlur(draft)
      }}
      className="w-full bg-transparent outline-none placeholder:text-muted-foreground/30 focus:bg-muted/20 px-1 rounded transition-colors"
      placeholder={placeholder ?? 'Empty'}
    />
  )
}

export function AddProperty({ onAdd }: { onAdd: (name: string, value: string) => boolean }) {
  const inputClass =
    'min-w-0 bg-transparent text-[13px] outline-none rounded px-1 focus:bg-muted/20 placeholder:text-muted-foreground/40'
  return (
    <form
      className="grid min-h-10 grid-cols-[110px_1fr_auto] items-center gap-2 px-3 py-1"
      onSubmit={(e) => {
        e.preventDefault()
        const form = e.currentTarget
        const data = new FormData(form)
        if (onAdd(String(data.get('name')).trim(), String(data.get('value')).trim())) form.reset()
      }}
    >
      <input name="name" aria-label="Property name" placeholder="Name" className={inputClass} />
      <input name="value" aria-label="Property value" placeholder="Value" className={inputClass} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="size-5"
        aria-label="Add property"
      >
        <Plus className="size-3" />
      </Button>
    </form>
  )
}

export function CollapsibleSection({
  label,
  count,
  defaultOpen = false,
  children
}: {
  label: string
  count?: number
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="mx-2 mb-2 shrink-0 overflow-hidden rounded-[12px] border border-foreground/[0.07] bg-foreground/[0.035]">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-9.5 w-full items-center gap-2 px-3.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronDown
          className={cn('size-3.5 opacity-60 transition-transform', !open && '-rotate-90')}
        />
        {label}
        {count !== undefined && <span className="ml-auto opacity-70">{count}</span>}
      </button>
      {open && <div className="border-t border-foreground/[0.07] py-1">{children}</div>}
    </div>
  )
}
