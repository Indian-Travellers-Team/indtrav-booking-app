import React from 'react';

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

// First, last and the neighbours of the current page; gaps become "…".
export const pageItems = (page: number, totalPages: number) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );
  return pages.flatMap((p, i) =>
    i > 0 && p - pages[i - 1] > 1 ? ['gap' as const, p] : [p],
  );
};

const Pagination: React.FC<Props> = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;
  return (
    <nav className="rv-pages" aria-label="Review pages">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
      </button>
      {pageItems(page, totalPages).map((item, i) =>
        item === 'gap' ? (
          <span key={`gap-${i}`} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={item === page ? 'is-on' : ''}
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </button>
    </nav>
  );
};

export default Pagination;
