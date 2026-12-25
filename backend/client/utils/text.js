// trimmed text that fits in a normal database column, or null when empty
export const text = (value, max = 255) => String(value ?? "").trim().slice(0, max) || null;
