"""Task query tools for Flux API."""

import asyncio
import json
from typing import Annotated

from pydantic import Field

from core.client import client
from core.server import mcp
from core.tool_annotations import READ
from core.utils import format_task_result


@mcp.tool(annotations=READ.model_copy(update={"title": "Get a Flux task result"}))
async def flux_get_task(
    task_id: Annotated[
        str,
        Field(
            description="The task ID returned from a generation or edit request. This is the "
            "'task_id' field from any flux_generate_image, flux_edit_image or a FLUX video tool response."
        ),
    ],
) -> str:
    """Query the status and result of a Flux image or video generation task.

    Use this to check if a generation is complete and retrieve the resulting
    image/video URLs and metadata.

    Use this when:
    - You want to check if an image generation has completed
    - You need to retrieve image URLs from a previous generation
    - You used async callback and want to check results later
    - The initial generation returned a task_id without immediate results

    Returns:
        Task status and generation result including image URLs.
    """
    result = await client.query_task(
        id=task_id,
        action="retrieve",
    )
    # Throttle polling: sleep 5s for incomplete tasks so LLM clients
    # don't burn through poll attempts in seconds.
    response = result.get("response", {})
    is_complete = response.get("success") is True
    is_failed = response.get("success") is False or str(result.get("state", "")).lower() in {
        "failed",
        "error",
        "cancelled",
        "canceled",
    }
    if not is_complete and not is_failed:
        await asyncio.sleep(5)
    return format_task_result(result)


@mcp.tool(annotations=READ.model_copy(update={"title": "Get multiple Flux task results"}))
async def flux_get_tasks_batch(
    task_ids: Annotated[
        list[str],
        Field(description="List of task IDs to query. Maximum recommended batch size is 50 tasks."),
    ],
) -> str:
    """Query multiple Flux image or video generation tasks at once.

    Efficiently check the status of multiple tasks in a single request.
    More efficient than calling flux_get_task multiple times.

    Use this when:
    - You have multiple pending generations to check
    - You want to get status of several images at once
    - You're tracking a batch of generations

    Returns:
        Status and result information for all queried tasks.
    """
    result = await client.query_task(
        ids=task_ids,
        action="retrieve_batch",
    )

    return json.dumps(result, ensure_ascii=False, indent=2)
