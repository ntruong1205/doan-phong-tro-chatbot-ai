import { UserRole } from '../types/api'

export function getHomePathForRole(role: UserRole): string {
  switch (role) {
    case UserRole.Student:
      return '/student'
    case UserRole.Landlord:
      return '/landlord'
    case UserRole.Admin:
      return '/admin'
    default:
      return '/'
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case UserRole.Student:
      return 'Sinh viên'
    case UserRole.Landlord:
      return 'Chủ trọ'
    case UserRole.Admin:
      return 'Quản trị viên'
    default:
      return 'Thành viên'
  }
}
