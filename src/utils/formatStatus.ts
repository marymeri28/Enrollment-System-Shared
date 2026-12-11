export function formatStatus(status?: string | null): string {
  if (!status) return ''
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}
