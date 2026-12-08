---
name: flux
description: Generate or edit Flux images and create video from supported prompts or reference images. Use when the user asks for a Flux workflow.
---

# Flux

Use model and action information to match image generation, editing or video to the requested result. Preserve the reference image and requested aspect ratio when the selected action supports them.

Start with `flux_list_actions` for service options. Use the actual schema of the selected tool for its inputs. Media processing uses the user's Ace account when requested. For asynchronous operations, return the original task ID, query that task for completion and use the final result link. Retain upstream failures and pending states.

## Available tools

- `flux_list_models`
- `flux_list_actions`
- `flux_generate_image`
- `flux_edit_image`
- `flux_generate_video`
- `flux_get_task`
