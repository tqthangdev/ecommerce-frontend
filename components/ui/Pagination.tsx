"use client";

type Props = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  disabled = false,
}: Props) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-8 flex justify-center gap-2">
      {Array.from({ length: totalPages }, (_, index) => index + 1).map(
        (page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            disabled={disabled}
            aria-current={currentPage === page ? "page" : undefined}
            className={`rounded border px-4 py-2 transition border-black disabled:cursor-not-allowed disabled:opacity-50 ${
              currentPage === page
                ? "bg-black text-white"
                : "text-black hover:border-black hover:bg-black hover:text-white"
            }`}
          >
            {page}
          </button>
        ),
      )}
    </div>
  );
}
