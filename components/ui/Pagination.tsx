"use client";

type Props = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

type PageItem = number | "ellipsis";

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  const visiblePages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);
  const pages = [...visiblePages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  return pages.reduce<PageItem[]>((items, page, index) => {
    if (index > 0 && page - pages[index - 1] > 1) {
      items.push("ellipsis");
    }
    items.push(page);
    return items;
  }, []);
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  disabled = false,
}: Props) {
  if (totalPages <= 1) return null;

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;
  const pageItems = getPageItems(currentPage, totalPages);

  function changePage(page: number) {
    if (disabled || page < 1 || page > totalPages || page === currentPage) {
      return;
    }
    onPageChange(page);
  }

  const navigationClass =
    "rounded border border-black px-2.5 py-2 text-sm transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:px-3";

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
    >
      <button
        type="button"
        onClick={() => changePage(1)}
        disabled={disabled || isFirstPage}
        aria-label="First page"
        title="First page"
        className={navigationClass}
      >
        «
      </button>
      <button
        type="button"
        onClick={() => changePage(currentPage - 1)}
        disabled={disabled || isFirstPage}
        aria-label="Previous page"
        title="Previous page"
        className={navigationClass}
      >
        ‹
      </button>

      {pageItems.map((item, index) =>
        item === "ellipsis"
          ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="px-1 py-2 text-sm text-slate-500"
            >
              …
            </span>
          )
          : (
            <button
              key={item}
              type="button"
              onClick={() => changePage(item)}
              disabled={disabled}
              aria-current={currentPage === item ? "page" : undefined}
              aria-label={`Page ${item}`}
              className={`min-w-9 rounded border border-black px-3 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 ${
                currentPage === item
                  ? "bg-black text-white"
                  : "text-black hover:bg-black hover:text-white"
              }`}
            >
              {item}
            </button>
          )
      )}

      <button
        type="button"
        onClick={() => changePage(currentPage + 1)}
        disabled={disabled || isLastPage}
        aria-label="Next page"
        title="Next page"
        className={navigationClass}
      >
        ›
      </button>
      <button
        type="button"
        onClick={() => changePage(totalPages)}
        disabled={disabled || isLastPage}
        aria-label="Last page"
        title="Last page"
        className={navigationClass}
      >
        »
      </button>
    </nav>
  );
}
