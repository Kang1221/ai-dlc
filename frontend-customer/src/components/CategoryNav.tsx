"use client";

import { cn } from "@/lib/utils";
import { Category, CategoryLabel } from "@/types/enums";

const categories = Object.values(Category);

interface CategoryNavProps {
  selectedCategory: Category | undefined;
  onSelect: (category: Category | undefined) => void;
}

export function CategoryNav({ selectedCategory, onSelect }: CategoryNavProps) {
  return (
    <nav aria-label="메뉴 카테고리" className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="flex overflow-x-auto gap-1 p-2 scrollbar-hide">
        <button
          data-testid="category-nav-all"
          onClick={() => onSelect(undefined)}
          className={cn(
            "touch-target flex-shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
            selectedCategory === undefined
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          )}
        >
          전체
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            data-testid={`category-nav-${cat.toLowerCase()}`}
            onClick={() => onSelect(cat)}
            className={cn(
              "touch-target flex-shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              selectedCategory === cat
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            )}
          >
            {CategoryLabel[cat]}
          </button>
        ))}
      </div>
    </nav>
  );
}
