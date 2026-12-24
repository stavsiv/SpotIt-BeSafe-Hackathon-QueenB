// Agent loop: the model requests tools, the server runs them and returns results, until the model finishes or maxSteps.
// Same pattern as chat_engine/openai.js: store:false, short timeout, no retries, no logging of provider errors.

async function runAgent({ client, model, system, tools, input, ctx, maxSteps = 6, timeoutMs = 6000, maxOutputTokens = 400 }) {
  if (!client || !model) throw new Error('agent_not_configured');
  const byName = new Map(tools.map(t => [t.name, t]));
  const calls = [];
  let items = [{ role: 'user', content: JSON.stringify(input) }];

  for (let step = 0; step < maxSteps; step++) {
    const response = await client.responses.create({
      model, store: false, instructions: system, input: items,
      tools: tools.map(t => t.spec), parallel_tool_calls: false, max_output_tokens: maxOutputTokens
    }, { timeout: timeoutMs, maxRetries: 0 });
    if (response.status !== 'completed') throw new Error('agent_incomplete');

    const requested = (response.output ?? []).filter(o => o.type === 'function_call');
    if (!requested.length) return { text: typeof response.output_text === 'string' ? response.output_text.trim() : '', calls };

    // Send the model its own calls and their results. Reasoning items are not kept because store:false.
    items = items.concat(response.output.filter(o => o.type === 'function_call' || o.type === 'message'));
    for (const call of requested) {
      const tool = byName.get(call.name);
      let args;
      try { args = JSON.parse(call.arguments || '{}'); } catch { args = null; }
      const outcome = tool ? await tool.run(ctx, args) : { ok: false, error: 'unknown_tool' };
      calls.push({ name: call.name, ok: outcome.ok, error: outcome.error });
      items.push({ type: 'function_call_output', call_id: call.call_id, output: JSON.stringify(outcome) });
    }
  }
  throw new Error('agent_max_steps');
}

module.exports = { runAgent };
