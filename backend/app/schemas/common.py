"""Common schemas and enums."""

from enum import Enum

from pydantic import BaseModel


class CategoryEnum(str, Enum):
    """Menu category enum."""

    BREAD = "BREAD"
    CAKE = "CAKE"
    SANDWICH = "SANDWICH"
    BEVERAGE = "BEVERAGE"
    DESSERT = "DESSERT"


class OrderStatusEnum(str, Enum):
    """Order status enum."""

    PENDING = "PENDING"
    ACCEPTED = "ACCEPTED"
    PREPARING = "PREPARING"
    COMPLETED = "COMPLETED"


# Valid status transitions (current -> allowed next statuses)
VALID_STATUS_TRANSITIONS: dict[OrderStatusEnum, list[OrderStatusEnum]] = {
    OrderStatusEnum.PENDING: [OrderStatusEnum.ACCEPTED],
    OrderStatusEnum.ACCEPTED: [
        OrderStatusEnum.PREPARING,
        OrderStatusEnum.PENDING,
    ],
    OrderStatusEnum.PREPARING: [
        OrderStatusEnum.COMPLETED,
        OrderStatusEnum.ACCEPTED,
    ],
    OrderStatusEnum.COMPLETED: [OrderStatusEnum.PREPARING],
}


class MessageResponse(BaseModel):
    """Generic message response."""

    detail: str
