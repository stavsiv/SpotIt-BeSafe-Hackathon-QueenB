// Agent tools: a closed list, arguments validated against a schema, and identity taken only from ctx.
// ctx is built on the server from authenticate. The model never chooses which user to act on.

class ToolError extends Error {
  constructor(code) { super(code); this.code = code; }
}

// Simple schema check: an object with string or integer fields, enum or pattern, required, no extra fields.
function validate(schema, args) {
  if (args === null || typeof args !== 'object' || Array.isArray(args)) return 'args_not_object';
  const props = schema.properties ?? {};
  for (const key of Object.keys(args)) if (!Object.hasOwn(props, key)) return `unknown_arg:${key}`;
  for (const key of schema.required ?? []) if (!Object.hasOwn(args, key)) return `missing_arg:${key}`;
  for (const [key, rule] of Object.entries(props)) {
    if (!Object.hasOwn(args, key)) continue;
    const value = args[key];
    if (rule.type === 'string' && typeof value !== 'string') return `bad_type:${key}`;
    if (rule.type === 'integer' && !Number.isInteger(value)) return `bad_type:${key}`;
    if (rule.enum && !rule.enum.includes(value)) return `not_allowed:${key}`;
    if (rule.pattern && !new RegExp(rule.pattern).test(value)) return `bad_format:${key}`;
  }
  return null;
}

function defineTool({ name, description, parameters = { type: 'object', properties: {}, required: [] }, handler }) {
  if (!/^[a-z_]{1,40}$/.test(name)) throw new Error('Invalid tool name');
  const schema = { additionalProperties: false, ...parameters, required: parameters.required ?? [] };
  return Object.freeze({
    name, description, schema,
    // The shape sent to OpenAI (Responses API, function calling).
    spec: { type: 'function', name, description, parameters: schema, strict: true },
    async run(ctx, args) {
      const problem = validate(schema, args ?? {});
      if (problem) return { ok: false, error: problem };
      try {
        return { ok: true, result: await handler(ctx, args ?? {}) };
      } catch (error) {
        if (error instanceof ToolError) return { ok: false, error: error.code };
        throw error;
      }
    }
  });
}

module.exports = { defineTool, validate, ToolError };
