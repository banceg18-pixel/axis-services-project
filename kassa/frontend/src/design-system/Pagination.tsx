import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

export interface PaginationProps {
  /** Page courante, à partir de 1. */
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Nombre total d'éléments, si le serveur le fournit. */
  total?: number
}

export function Pagination({ page, pageCount, onPageChange, total }: PaginationProps) {
  const safeCount = Math.max(1, pageCount)
  return (
    <nav className="ks-pagination" aria-label="Pagination">
      <span>
        Page {page} sur {safeCount}
        {total !== undefined ? ` · ${total} élément${total > 1 ? 's' : ''}` : null}
      </span>
      <span className="ks-row">
        <Button
          variant="secondary"
          size="sm"
          icon={<ChevronLeft size={14} aria-hidden="true" />}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Précédent
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= safeCount}
          onClick={() => onPageChange(page + 1)}
        >
          Suivant
          <ChevronRight size={14} aria-hidden="true" />
        </Button>
      </span>
    </nav>
  )
}
