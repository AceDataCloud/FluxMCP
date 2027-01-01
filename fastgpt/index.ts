import {
  createToolHandler,
  defineToolSet,
  type InputSchemaMetaType,
  type OutputSchemaMetaType,
  type SecretSchemaMetaType
} from '@fastgpt-plugin/sdk-factory';
import z from 'zod';

import { submitEdit, submitGeneration, retrieveTask, retrieveTasks } from './src/client.ts';
import type { TaskResult } from './src/client.ts';

const secretSchema = z.object({
  apiKey: z.string().min(1).meta({
    title: 'Ace Data Cloud API key',
    description: 'Create an application API key at platform.acedata.cloud. Do not include Bearer.',
    isSecret: true
  } satisfies SecretSchemaMetaType)
});

const outputSchema = z.object({
  taskId: z.string().meta({ title: 'Task ID' } satisfies OutputSchemaMetaType),
  traceId: z.string().meta({ title: 'Trace ID' } satisfies OutputSchemaMetaType),
  status: z.enum(['pending', 'succeeded', 'failed']).meta({ title: 'Task status' } satisfies OutputSchemaMetaType),
  success: z.boolean().meta({ title: 'Succeeded' } satisfies OutputSchemaMetaType),
  mediaUrls: z.array(z.string()).meta({ title: 'Media URLs' } satisfies OutputSchemaMetaType),
  costCredits: z.number().nullable().meta({ title: 'Reported Credits' } satisfies OutputSchemaMetaType)
});

const generateInput = z.object({
  prompt: z.string().trim().min(1).max(10000).meta({ title: 'Prompt', isToolParam: true } satisfies InputSchemaMetaType),
  model: z.string().trim().min(1).max(256).default('flux-dev').meta({ title: 'Model' } satisfies InputSchemaMetaType),
  size: z.string().trim().min(1).max(256).default('1024x1024').meta({ title: 'Size' } satisfies InputSchemaMetaType),
  count: z.number().int().min(1).max(60).default(1).meta({ title: 'Count' } satisfies InputSchemaMetaType),
});

const generateHandler = createToolHandler({
  inputSchema: generateInput,
  outputSchema,
  secretSchema,
  handler: async (input, ctx) => submitGeneration(generateInput.parse(input), ctx.secrets?.apiKey ?? '')
});

const editInput = z.object({
  prompt: z.string().trim().min(1).max(10000).meta({ title: 'Edit prompt', isToolParam: true } satisfies InputSchemaMetaType),
  imageUrl: z.string().url().startsWith('https://').meta({ format: 'uri' }).meta({ title: 'Reference image URL' } satisfies InputSchemaMetaType),
  model: z.string().trim().min(1).max(256).default('flux-kontext-pro').meta({ title: 'Model' } satisfies InputSchemaMetaType),
  size: z.string().trim().min(1).max(256).default('1:1').meta({ title: 'Size' } satisfies InputSchemaMetaType),
  count: z.number().int().min(1).max(60).default(1).meta({ title: 'Count' } satisfies InputSchemaMetaType),
});

const editHandler = createToolHandler({
  inputSchema: editInput,
  outputSchema,
  secretSchema,
  handler: async (input, ctx) => submitEdit(editInput.parse(input), ctx.secrets?.apiKey ?? '')
});

const retrieveHandler = createToolHandler({
  inputSchema: z.object({
    taskId: z.string().trim().min(1).meta({
      title: 'Task ID',
      description: 'Bind to Generate → Task ID. Querying this ID does not generate again.',
      isToolParam: true
    } satisfies InputSchemaMetaType)
  }),
  outputSchema,
  secretSchema,
  handler: async (input, ctx) => retrieveTask(input.taskId, ctx.secrets?.apiKey ?? '')
});

const batchOutputSchema = z.object({
  status: z.enum(['pending', 'succeeded', 'failed']).meta({ title: 'Batch status' } satisfies OutputSchemaMetaType),
  success: z.boolean().meta({ title: 'All succeeded' } satisfies OutputSchemaMetaType),
  taskIds: z.array(z.string()).meta({ title: 'Requested task IDs' } satisfies OutputSchemaMetaType),
  mediaUrls: z.array(z.string()).meta({ title: 'Completed media URLs' } satisfies OutputSchemaMetaType),
  items: z.array(z.object({
    taskId: z.string(),
    traceId: z.string(),
    status: z.enum(['pending', 'succeeded', 'failed']),
    success: z.boolean(),
    mediaUrls: z.array(z.string()),
    costCredits: z.number().nullable(),
  })).meta({ title: 'Tasks' } satisfies OutputSchemaMetaType)
});

const batchHandler = createToolHandler({
  inputSchema: z.object({
    taskIds: z.array(z.string().trim().min(1)).min(1).max(20).meta({
      title: 'Task IDs',
      description: 'Existing task IDs only. Batch retrieval never submits a new generation.'
    } satisfies InputSchemaMetaType)
  }),
  outputSchema: batchOutputSchema,
  secretSchema,
  handler: async (input, ctx) => retrieveTasks(input.taskIds, ctx.secrets?.apiKey ?? '')
});

export default defineToolSet({
  manifest: {
    pluginId: 'acedataFlux',
    version: '0.2.7',
    name: { en: 'Ace Data Cloud Flux', 'zh-CN': 'Ace Data Cloud Flux 图像' },
    description: {
      en: 'Generate image with Flux through Ace Data Cloud and retrieve the same task.',
      'zh-CN': '通过 Ace Data Cloud Flux 图像生成并查询同一任务。'
    },
    versionDescription: { en: 'Illustrated installation, API key setup and first workflow in English and Chinese', 'zh-CN': '中英文图文指南：安装、配置应用密钥及运行第一个工作流' },
    author: 'Ace Data Cloud',
    repoUrl: 'https://github.com/AceDataCloud/MCPs/tree/main/flux/fastgpt',
    tutorialUrl: 'https://github.com/AceDataCloud/MCPs/tree/main/flux/fastgpt#quick-start',
    tags: ['multimodal'],
    permission: []
  },
  secretSchema,
  children: [
    {
      id: 'generate',
      name: { en: 'Generate image', 'zh-CN': '生成Flux 图像' },
      description: { en: 'Submit one Flux generation and return its task ID.', 'zh-CN': '提交一次Flux 图像生成并返回任务 ID。' },
      toolDescription: 'Submit once. Do not call again to check a pending task.',
      handler: generateHandler
    },
    {
      id: 'editImage',
      name: { en: 'Edit image', 'zh-CN': '编辑图像' },
      description: { en: 'Edit one authorized image and return its task ID.', 'zh-CN': '编辑一张经授权的图片并返回任务 ID。' },
      toolDescription: 'Submit one edit. Use Retrieve task to check its ID without editing again.',
      handler: editHandler
    },
    {
      id: 'retrieveTasks',
      name: { en: 'Retrieve tasks', 'zh-CN': '批量查询任务' },
      description: { en: 'Read existing task IDs without submitting a generation.', 'zh-CN': '只读查询已有任务 ID，不重新生成。' },
      toolDescription: 'Use only existing task IDs. Each item retains its own pending, failed, or succeeded state.',
      handler: batchHandler
    },
    {
      id: 'retrieveTask',
      name: { en: 'Retrieve task', 'zh-CN': '查询任务' },
      description: { en: 'Read the status and result of an existing Flux task.', 'zh-CN': '读取已有Flux 图像任务的状态和结果。' },
      toolDescription: 'Read an existing task by ID without submitting a new generation.',
      handler: retrieveHandler
    }
  ]
});
