// src/lib/auth.ts

import { supabase } from './supabase';
import { getOrgId } from './supabase';

export type OrgRole = 'owner' | 'admin' | 'member' | 'viewer';

/**
 * Fetch the role of the current user within the current organization.
 */
export async function getUserRole(): Promise<OrgRole | null> {
  const { data: { user } } = await supabase.auth.getUser();
  const orgId = getOrgId();
  if (!user || !orgId) return null;

  const { data, error } = await supabase
    .from('org_members')
    .select('role')
    .eq('user_id', user.id)
    .eq('org_id', orgId)
    .single();

  if (error) {
    console.error('Failed to fetch user role:', error);
    return null;
  }
  return data?.role as OrgRole;
}

/**
 * Guard function to ensure the current user has at least one of the required roles.
 * Returns true if authorized, false otherwise.
 */
export async function authorize(requiredRoles: OrgRole[]): Promise<boolean> {
  const role = await getUserRole();
  if (!role) return false;
  return requiredRoles.includes(role);
}
