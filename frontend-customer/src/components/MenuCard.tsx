"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import type { Menu } from "@/types/models";

interface MenuCardProps {
  menu: Menu;
  onAddToCart: (menu: Menu) => void;
}

export function MenuCard({ menu, onAddToCart }: MenuCardProps) {
  return (
    <Card className="overflow-hidden" data-testid={`menu-card-${menu.id}`}>
      <div className="relative aspect-[4/3] bg-muted">
        {menu.image_url ? (
          <Image
            src={menu.image_url}
            alt={menu.name}
            fill
            sizes="(max-width: 768px) 50vw, 33vw"
            className="object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <span className="text-4xl">🍞</span>
          </div>
        )}
      </div>
      <CardContent className="p-3">
        <h3 className="font-semibold text-sm truncate" title={menu.name}>
          {menu.name}
        </h3>
        {menu.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{menu.description}</p>
        )}
        <div className="flex items-center justify-between mt-2">
          <span className="font-bold text-primary">{formatPrice(menu.price)}</span>
          <Button
            size="icon"
            variant="default"
            onClick={() => onAddToCart(menu)}
            aria-label={`${menu.name} 장바구니에 추가`}
            data-testid={`menu-card-add-${menu.id}`}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
