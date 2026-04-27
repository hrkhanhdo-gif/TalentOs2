// src/lib/auth.ts

import { supabase } from './supabase';
import { getOrgId } from './supabase';

export type OrgRole = 'owner' | 'admin' | 'member' | 'viewer';

/**
 * Hardcoded System Owner Email
 */
export const SYSTEM_OWNER_EMAIL = 'hr.khanhdo@gmail.com';

/**
 * Check if the current user is the root system owner.
 */
export async function isSystemOwner(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  return user?.email === SYSTEM_OWNER_EMAIL;
}

/**
 * Fetch the role of the current user within the current organization.
 */
export async function getUserRole(): Promise<OrgRole | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (user?.email === SYSTEM_OWNER_EMAIL) return 'owner';

  const orgId = getOrgId();
  if (!user || !orgId) return null;

  const { data, error } = await supabase
    .from('profiles') // Role is stored in profiles in v8
    .select('role')
    .eq('id', user.id)
    .single();

  if (error) {
    console.error('Failed to fetch user role:', error);
    return null;
  }
  
  // Normalize roles from Profiles ('Admin', 'Recruiter', 'Manager', 'Viewer') to OrgRole
  const roleMap: Record<string, OrgRole> = {
    'Admin': 'admin',
    'Manager': 'admin',
    'Recruiter': 'member',
    'Viewer': 'viewer'
  };

  return (roleMap[data?.role] || 'viewer') as OrgRole;
}

/**
 * Guard function to ensure the current user has at least one of the required roles.
 * Returns true if authorized, false otherwise.
 */
export async function authorize(requiredRoles: OrgRole[]): Promise<boolean> {
  if (await isSystemOwner()) return true;
  
  const role = await getUserRole();
  if (!role) return false;
  return requiredRoles.includes(role);
}
