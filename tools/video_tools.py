"""Video generation via the public FLUX API."""

import json

from core.client import client
from core.server import mcp
from core.tool_annotations import EXTERNAL_WRITE
from core.video_types import FluxVideoRequest


@mcp.tool(annotations=EXTERNAL_WRITE.model_copy(update={"title": "Generate a video"}))
async def flux_generate_video(request: FluxVideoRequest) -> str:
    """Generate text/image/video-to-video or enhance an owned temporary draft. Poll flux_get_task."""
    result = await client.request(
        "/flux/videos", request.model_dump(mode="json", by_alias=True, exclude_none=True)
    )
    return json.dumps(result, ensure_ascii=False, indent=2)
