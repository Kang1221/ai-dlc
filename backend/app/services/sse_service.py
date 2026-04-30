"""SSE (Server-Sent Events) service for real-time order notifications."""

import asyncio
import json
import logging
from typing import AsyncGenerator

logger = logging.getLogger(__name__)


class SSEEvent:
    """Represents an SSE event."""

    def __init__(self, event_type: str, data: dict) -> None:
        self.event_type = event_type
        self.data = data

    def to_sse_string(self) -> str:
        """Format as SSE string."""
        return f"event: {self.event_type}\ndata: {json.dumps(self.data, ensure_ascii=False)}\n\n"


class SSEService:
    """Manages SSE subscriptions and event publishing per store."""

    def __init__(self) -> None:
        self._subscribers: dict[int, list[asyncio.Queue]] = {}

    async def subscribe(self, store_id: int) -> AsyncGenerator[str, None]:
        """Subscribe to SSE events for a store."""
        queue: asyncio.Queue = asyncio.Queue(maxsize=100)
        self._subscribers.setdefault(store_id, []).append(queue)
        logger.info("SSE subscriber added: store_id=%d", store_id)
        try:
            while True:
                event: SSEEvent = await queue.get()
                yield event.to_sse_string()
        except asyncio.CancelledError:
            pass
        finally:
            self._subscribers.get(store_id, []).remove(queue)
            logger.info("SSE subscriber removed: store_id=%d", store_id)

    async def publish_order_event(
        self, store_id: int, event_type: str, data: dict
    ) -> None:
        """Publish an order event to all subscribers of a store."""
        event = SSEEvent(event_type, data)
        subscribers = self._subscribers.get(store_id, [])
        for queue in subscribers:
            try:
                queue.put_nowait(event)
            except asyncio.QueueFull:
                logger.warning(
                    "SSE queue full for store_id=%d, dropping event",
                    store_id,
                )

    def cleanup(self) -> None:
        """Clean up all subscribers."""
        self._subscribers.clear()


sse_service = SSEService()
