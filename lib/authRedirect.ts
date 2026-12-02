const linkPathPattern =
  /^\/home\/link\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const qrPathPattern =
  /^\/home\/link\?id=[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getSafeAuthReturnPath(value: string | null) {
  if (value && (linkPathPattern.test(value) || qrPathPattern.test(value))) {
    return value;
  }

  return null;
}
