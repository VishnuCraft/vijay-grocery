import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import ImpersonationBar from "@/components/ImpersonationBar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vijay Grocery | Fresh & Organic",
  description: "Shop the freshest groceries online at Vijay Grocery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <ImpersonationBar />
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
