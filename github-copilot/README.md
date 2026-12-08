# Flux

![Flux](assets/icon.png)

Generate or edit Flux images and create video from supported prompts or reference images. [简体中文](README.zh-CN.md)

## Install

```sh
copilot plugin marketplace add AceDataCloud/MCPs
copilot plugin install flux@acedatacloud
```

Install Python 3.10+ and [uv](https://docs.astral.sh/uv/). Set your application key as `ACEDATACLOUD_FLUX_API_TOKEN` in the shell that starts Copilot. The plugin runs the published `mcp-flux-pro==2026.12.6.3` MCP with a service-specific tool list. The metadata tool `flux_list_actions` displays options. Requested processing sends the selected input to Ace Data Cloud and may spend credits. [Application keys](https://platform.acedata.cloud/console/applications) · [Pricing](https://platform.acedata.cloud/models) · [Privacy](https://platform.acedata.cloud/privacy)

## Use in Copilot

Use model and action information to match image generation, editing or video to the requested result. Preserve the reference image and requested aspect ratio when the selected action supports them. [Skill and tools](skills/flux/SKILL.md)

Maintained by Ace Data Cloud. [Releases](https://github.com/AceDataCloud/FluxMCP/releases) · [Support](mailto:support@acedata.cloud)
