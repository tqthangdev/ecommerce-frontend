import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="text-8xl font-bold tracking-tight text-foreground">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-semibold text-foreground">
          Không tìm thấy trang
        </h2>

        <p className="mt-3 text-muted-foreground">
          Trang bạn đang tìm kiếm không tồn tại, đã bị di chuyển hoặc đường dẫn
          không chính xác.
        </p>

        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-control bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Về trang chủ
          </Link>

          <Link
            href="/products"
            className="rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            Xem sản phẩm
          </Link>
        </div>
      </div>
    </main>
  );
}
