import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import RouteTransition from "@/components/layout/RouteTransition";
import ScrollToTopButton from "@/components/common/ScrollToTopButton";

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <main id="top">
        <RouteTransition>{children}</RouteTransition>
      </main>
      <Footer />
      <ScrollToTopButton />
    </>
  );
}
