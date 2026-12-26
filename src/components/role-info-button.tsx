'use client'

import { useState } from 'react'
import { createPortal } from 'react-dom'
import { CARD_CATALOG } from '@/lib/cards'
import { RoleInfoModal } from '@/components/role-info-modal'

/** ⓘ that explains a role: native tooltip on hover (desktop), modal on tap (phone). */
export function RoleInfoButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  const card = CARD_CATALOG.find((c) => c.id === id)
  if (!card) return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={card.description}
        aria-label={`Sobre ${card.name}`}
        className="shrink-0 w-8 h-8 text-neutral-500 hover:text-neutral-300 text-base transition-colors cursor-pointer"
      >
        ⓘ
      </button>
      {/* Portal: parents may be faded (done step, dead player), which would fade the modal too. */}
      {open && createPortal(<RoleInfoModal open onClose={() => setOpen(false)} card={card} />, document.body)}
    </>
  )
}
