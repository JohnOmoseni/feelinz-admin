import SelectDropdown from "../ui/components/SelectDropdown";
import { Table } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  table: Table<any>;
  hidePageCountDropdown?: boolean;
};

const pageSizeOptions = [
  { label: "10", value: "10" },
  { label: "20", value: "20" },
  { label: "30", value: "30" },
  { label: "40", value: "40" },
  { label: "50", value: "50" },
];

function getPageNumbers(currentPage: number, totalPages: number): (number | "...")[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  if (end < totalPages - 1) pages.push("...");
  pages.push(totalPages);

  return pages;
}

type PaginationBarProps = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  hidePageCountDropdown?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

function PaginationBar({
  currentPage,
  totalPages,
  pageSize,
  hidePageCountDropdown,
  onPageChange,
  onPageSizeChange,
}: PaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);
  const pages = getPageNumbers(safeCurrentPage, safeTotalPages);
  const canPrev = safeCurrentPage > 1;
  const canNext = safeCurrentPage < safeTotalPages;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-sm">
      {!hidePageCountDropdown ? (
        <div className="flex items-center gap-2 text-foreground-100">
          <span>Show</span>
          <SelectDropdown
            options={pageSizeOptions}
            value={String(pageSize)}
            triggerStyles="!w-20 !min-w-[0px] border !bg-background !border-border !h-8"
            placeholder="10"
            onChangeHandler={(value) => {
              onPageSizeChange(Number(value));
            }}
          />
          <span className="text-xs text-grey">per page</span>
        </div>
      ) : (
        <div />
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-2 text-xs font-medium text-grey">
          Page {safeCurrentPage} of {safeTotalPages}
        </span>

        <button
          type="button"
          title="First page"
          aria-label="First page"
          disabled={!canPrev}
          onClick={() => onPageChange(1)}
          className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground transition hover:bg-background-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronsLeft className="size-4" />
        </button>

        <button
          type="button"
          title="Previous page"
          aria-label="Previous page"
          disabled={!canPrev}
          onClick={() => onPageChange(safeCurrentPage - 1)}
          className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground transition hover:bg-background-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="size-4" />
        </button>

        {pages.map((page, index) =>
          page === "..." ? (
            <span key={`ellipsis-${index}`} className="px-1.5 text-xs text-grey select-none">
              ...
            </span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={page === safeCurrentPage ? "page" : undefined}
              className={cn(
                "inline-flex min-w-8 h-8 px-2 items-center justify-center rounded-md border text-xs font-semibold transition cursor-pointer",
                page === safeCurrentPage
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-background-100"
              )}
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          title="Next page"
          aria-label="Next page"
          disabled={!canNext}
          onClick={() => onPageChange(safeCurrentPage + 1)}
          className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground transition hover:bg-background-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronRight className="size-4" />
        </button>

        <button
          type="button"
          title="Last page"
          aria-label="Last page"
          disabled={!canNext}
          onClick={() => onPageChange(safeTotalPages)}
          className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground transition hover:bg-background-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronsRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function TablePaginate({ table, hidePageCountDropdown }: Props) {
  const { pageIndex, pageSize } = table.getState().pagination;

  return (
    <PaginationBar
      currentPage={pageIndex + 1}
      totalPages={table.getPageCount() || 1}
      pageSize={pageSize}
      hidePageCountDropdown={hidePageCountDropdown}
      onPageChange={(page) => table.setPageIndex(page - 1)}
      onPageSizeChange={(size) => {
        table.setPageSize(size);
        table.setPageIndex(0);
      }}
    />
  );
}

interface ServerSideTableProps {
  table: Table<any>;
  last_page: number;
  current_page: number;
  pageSize?: number;
  total: number;
  onPageChange: (value: number) => void;
  onPageSizeChange?: (value: number) => void;
}

export function ServerSideTablePagination({
  table,
  current_page,
  pageSize = 10,
  total,
  last_page = 1,
  onPageChange,
  onPageSizeChange,
}: ServerSideTableProps) {
  return (
    <PaginationBar
      currentPage={current_page}
      totalPages={total === 0 ? 1 : last_page}
      pageSize={pageSize}
      onPageChange={(page) => {
        table.setPageIndex(page - 1);
        onPageChange(page);
      }}
      onPageSizeChange={(size) => {
        table.setPageSize(size);
        table.setPageIndex(0);
        onPageSizeChange?.(size);
      }}
    />
  );
}
