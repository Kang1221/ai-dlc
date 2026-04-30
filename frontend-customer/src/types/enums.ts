/** 주문 상태 */
export const OrderStatus = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  PREPARING: "PREPARING",
  COMPLETED: "COMPLETED",
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

/** 메뉴 카테고리 */
export const Category = {
  BREAD: "BREAD",
  CAKE: "CAKE",
  SANDWICH: "SANDWICH",
  BEVERAGE: "BEVERAGE",
  DESSERT: "DESSERT",
} as const;

export type Category = (typeof Category)[keyof typeof Category];

/** 카테고리 한글 라벨 */
export const CategoryLabel: Record<Category, string> = {
  BREAD: "빵",
  CAKE: "케이크",
  SANDWICH: "샌드위치",
  BEVERAGE: "음료",
  DESSERT: "디저트",
};

/** 주문 상태 한글 라벨 */
export const OrderStatusLabel: Record<OrderStatus, string> = {
  PENDING: "대기중",
  ACCEPTED: "접수",
  PREPARING: "준비중",
  COMPLETED: "완료",
};
