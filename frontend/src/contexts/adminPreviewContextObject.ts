import { createContext, useContext } from 'react'
import type { AdminPreviewFixtures } from '../types/admin'

export const AdminPreviewContext = createContext<AdminPreviewFixtures | null>(null)

export function useAdminPreview(): AdminPreviewFixtures | null {
  return useContext(AdminPreviewContext)
}
