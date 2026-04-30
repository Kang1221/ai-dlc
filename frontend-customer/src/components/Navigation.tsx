"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UtensilsCrossed, ShoppingCart, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/contexts/CartContext";

const navItems = [
  { href: "/", label: "메뉴", icon: UtensilsCrossed },
  { href: "/cart", label: "장바구니", icon: ShoppingCart },
  { href: "/orders", label: "주문내역", icon: ClipboardList },
];

export function Navigation() {
  const pathname = usePathname();
  const { itemCount } = useCart();

  // 설정 페이지나 주문 성공 페이지에서는 네비게이션 숨김
  if (pathname === "/setup" || pathname === "/order-success") {
    return null;
  }

  return (
    <nav
      aria-label="메인 네비게이션"
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div className="flex justify-around">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              data-testid={`nav-${label}`}
              className={cn(
                "flex flex-col items-center gap-1 py-2 px-4 touch-target transition-colors relative",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {href === "/cart" && itemCount > 0 && (
                  <span
                    className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-bold rounded-full h-4 min-w-[16px] flex items-center justify-center px-1"
                    data-testid="nav-cart-badge"
                  >
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
