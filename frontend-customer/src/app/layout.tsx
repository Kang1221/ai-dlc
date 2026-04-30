import type { Metadata } from "next";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { Navigation } from "@/components/Navigation";
import { OnlineStatusBanner } from "@/components/OnlineStatusBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: "빵집 테이블오더",
  description: "빵집 매장 내 테이블 주문 서비스",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-background antialiased">
        <AuthProvider>
          <CartProvider>
            <OnlineStatusBanner />
            <main className="pb-16">{children}</main>
            <Navigation />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
