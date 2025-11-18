import { cn } from '../../lib/cn'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variant?: 'default' | 'outline' | 'ghost'
}

export function Button({ children, className, variant = 'default', ...props }: Props) {
  const base = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none'
  const variants: Record<typeof variant, string> = {
    default: 'bg-black text-white hover:bg-neutral-800 px-4 py-2',
    outline: 'border border-neutral-300 bg-white hover:bg-neutral-50 px-4 py-2',
    ghost: 'bg-transparent hover:bg-neutral-100 px-3 py-2'
  }
  return (
    <button className={cn(base, variants[variant], className)} {...props}>
      {children}
    </button>
  )
}