# Flux MCP

Flux image generation by Black Forest Labs — dev, pro, ultra, and kontext editing.

## Setup

1. Install [Flux MCP](https://marketplace.visualstudio.com/items?itemName=acedatacloud.mcp-flux) from publisher **acedatacloud** in VS Code 1.101 or later.
2. Open [Applications](https://platform.acedata.cloud/console/applications?utm_source=vscode&utm_medium=referral&utm_campaign=evergreen) and sign in. On **General application**, choose **Create API Key** if you have no key, then use **① Copy**. For a separate key, select **② Manage Keys → Create**.

   ![Copy the masked application key or open Manage Keys](https://raw.githubusercontent.com/AceDataCloud/NanoBananaDify/2522b2f57210597af2db866445319334a1677a23/_assets/tutorial/get-api-key-en.png)

3. In the Command Palette, run **Flux MCP: Set Ace Data Cloud API Key** and paste the raw api key. VS Code stores it in SecretStorage.
4. In **Chat → Agent**, choose a tool-capable model. Open **Configure Tools**, enable **Flux MCP**, and ask: “Call `flux_list_models`.” List all available Flux models and their capabilities.

Check pricing before generating. If a request returns a task ID, keep it and query that same task for the result.

[Documentation](https://platform.acedata.cloud/documents/flux-mcp?utm_source=vscode&utm_medium=referral&utm_campaign=evergreen)

## Tools

| Tool | Purpose |
|---|---|
| `flux_edit_image` | Edit an existing image using Flux with a text prompt. |
| `flux_generate_image` | Generate AI images from a text prompt using Flux. |
| `flux_generate_video` | Generate text/image/video-to-video or enhance an owned temporary draft. Poll flux_get_task. |
| `flux_get_task` | Query the status and result of a Flux image or video generation task. |
| `flux_get_tasks_batch` | Query multiple Flux image or video generation tasks at once. |
| `flux_list_actions` | List all available Flux tools and their use cases. |
| `flux_list_models` | List all available Flux models and their capabilities. |

### Alternative: manual `mcp.json`

Use **MCP: Open User Configuration** or a workspace's `.vscode/mcp.json` instead of enabling the same server twice.

```json
{
  "servers": {
    "flux": {
      "type": "http",
      "url": "https://flux.mcp.acedata.cloud/mcp",
      "headers": {
        "Authorization": "Bearer ${input:acedatacloud_api_token}"
      }
    }
  },
  "inputs": [
    {
      "type": "promptString",
      "id": "acedatacloud_api_token",
      "description": "Ace Data Cloud API Key",
      "password": true
    }
  ]
}
```
