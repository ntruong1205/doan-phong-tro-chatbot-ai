export function resolvePortalBasePath(
  pathname: string,
  portal: 'student' | 'landlord' | 'admin',
): string {
  if (import.meta.env.DEV) {
    const previewPrefix = `/dev/ui-preview/${portal}`
    if (pathname.startsWith(previewPrefix)) {
      return previewPrefix
    }
  }
  return `/${portal}`
}
