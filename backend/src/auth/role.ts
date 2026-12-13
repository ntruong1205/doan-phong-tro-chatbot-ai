export const Role = {
  Student: 'student',
  Landlord: 'landlord',
  Admin: 'admin',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export interface AuthenticatedUser {
  id: string;
  role: Role;
}
