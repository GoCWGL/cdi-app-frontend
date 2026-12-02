// Converts API payloads between the backend's snake_case and the app's camelCase.

const toCamel = (key: string) => key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const toSnake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Object.prototype.toString.call(value) === "[object Object]";
}

function mapKeys(value: unknown, transform: (key: string) => string): unknown {
  if (Array.isArray(value)) return value.map((item) => mapKeys(item, transform));
  if (!isPlainObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, v]) => [transform(key), mapKeys(v, transform)]),
  );
}

export function snakeToCamel<T = unknown>(value: unknown): T {
  return mapKeys(value, toCamel) as T;
}

export function camelToSnake<T = unknown>(value: unknown): T {
  return mapKeys(value, toSnake) as T;
}
