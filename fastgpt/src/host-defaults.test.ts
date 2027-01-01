import { afterEach, expect, test, vi } from 'vitest';
import plugin from '../index.ts';

afterEach(() => vi.unstubAllGlobals());

test('host invocation sends generate and edit defaults and preserves explicit values', async () => {
  const fetch = vi.fn().mockImplementation(async () => Response.json({ task_id: 'task-1', status: 'pending' }));
  vi.stubGlobal('fetch', fetch);
  const generate = plugin.getToolHandler('generate');
  const edit = plugin.getToolHandler('editImage');
  expect(generate).toBeDefined();
  expect(edit).toBeDefined();
  const context = { secrets: { apiKey: 'fixture-key' } } as Parameters<NonNullable<typeof generate>['handler']>[1];

  // FastGPT invokes the handler without applying schema defaults.
  await generate!.handler({ prompt: 'A ceramic cube' } as never, context);
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
    prompt: 'A ceramic cube', model: 'flux-dev', size: '1024x1024', count: 1, action: 'generate'
  });
  await edit!.handler({ prompt: 'Make it blue', imageUrl: 'https://example.com/image.jpg' } as never, context);
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toMatchObject({
    prompt: 'Make it blue', image_url: 'https://example.com/image.jpg', model: 'flux-kontext-pro', size: '1:1', count: 1, action: 'edit'
  });
  await generate!.handler({ prompt: 'A cube', model: 'flux-schnell', size: '512x512', count: 2 }, context);
  expect(JSON.parse(fetch.mock.calls[2][1].body)).toMatchObject({ model: 'flux-schnell', size: '512x512', count: 2 });
});

test('host invocation rejects an invalid count before making a request', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const generate = plugin.getToolHandler('generate');
  const context = { secrets: { apiKey: 'fixture-key' } } as Parameters<NonNullable<typeof generate>['handler']>[1];
  await expect(generate!.handler({ prompt: 'A cube', count: 0 } as never, context)).rejects.toThrow();
  expect(fetch).not.toHaveBeenCalled();
});
