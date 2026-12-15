import Link from "next/link";
import FooterAccount from "./FooterAccount";

export default function Footer() {
  return (
    <footer className="closing bg-surface-dark text-foreground-on-dark">
      <div className="mx-auto w-[calc(100%-48px)] max-w-[1312px]">
        <section
          aria-labelledby="footer-close-title"
          className="grid gap-6 py-12 sm:py-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12 lg:py-16"
        >
          <div className="max-w-2xl">
            <h2
              id="footer-close-title"
              className="text-3xl font-medium leading-[1.12] tracking-[-0.04em] sm:text-4xl"
            >
              Browse the catalogue.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-foreground-on-dark-muted">
              Explore products, add your selections to the cart, and keep track
              of your orders.
            </p>
          </div>

          <Link
            href="/products"
            className="group inline-flex min-h-11 w-fit items-center justify-center gap-6 bg-primary px-6 text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-accent-on-dark"
          >
            View products
            <span
              aria-hidden="true"
              className="transition-transform duration-150 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </section>

        <section
          aria-label="Shopora directory"
          className="grid gap-10 border-t border-foreground-on-dark/15 py-10 sm:grid-cols-2 sm:py-12 lg:grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,160px))] lg:gap-8 lg:py-12"
        >
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-4xl font-medium tracking-[-0.05em] text-foreground-on-dark"
            >
              <span
                className="shopora-mark shopora-mark--footer"
                aria-hidden="true"
              />
              Shopora
            </Link>
          </div>

          <div>
            <h3 className="mb-4 text-base font-medium text-foreground-on-dark">
              Shop
            </h3>
            <ul className="space-y-3 text-base text-foreground-on-dark-muted">
              <li>
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center transition-colors hover:text-foreground-on-dark focus-visible:outline-accent-on-dark"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="inline-flex min-h-11 items-center transition-colors hover:text-foreground-on-dark focus-visible:outline-accent-on-dark"
                >
                  Products
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="inline-flex min-h-11 items-center transition-colors hover:text-foreground-on-dark focus-visible:outline-accent-on-dark"
                >
                  Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-base font-medium text-foreground-on-dark">
              Orders
            </h3>
            <ul className="space-y-3 text-base text-foreground-on-dark-muted">
              <li>
                <Link
                  href="/orders"
                  className="inline-flex min-h-11 items-center transition-colors hover:text-foreground-on-dark focus-visible:outline-accent-on-dark"
                >
                  My orders
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="inline-flex min-h-11 items-center transition-colors hover:text-foreground-on-dark focus-visible:outline-accent-on-dark"
                >
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          <FooterAccount />
        </section>

        <div className="pb-6 text-sm text-foreground-on-dark-subtle">
          <p>© {new Date().getFullYear()} Shopora. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
