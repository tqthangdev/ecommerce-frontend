import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";

export const metadata: Metadata = {
  title: "Shopora | Online shop for everyday products",
  description:
    "Browse Shopora's product catalogue, compare prices and add products to your cart.",
};

export default function Home() {
  return <HomePage />;
}
