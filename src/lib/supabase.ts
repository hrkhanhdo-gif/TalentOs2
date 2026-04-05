import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Factory trả về đúng instance tùy môi trường
export const getSupabaseClient = (): SupabaseClient => {
    if (typeof window === 'undefined') {
        // Server-side: plain client (không dùng cookie)
        return createClient(supabaseUrl, supabaseAnonKey);
    }
    // Client-side: auth-helpers quản lý session cookie tự động
    return createClientComponentClient();
};

// Export lazy – không gọi createClientComponentClient khi module load (sẽ crash SSR)
// Mỗi lần truy cập property sẽ lấy đúng instance cho môi trường hiện tại
export const supabase = new Proxy({} as SupabaseClient, {
    get(_target, prop) {
        return (getSupabaseClient() as any)[prop];
    },
    apply(_target, thisArg, args) {
        return (getSupabaseClient() as any)(...args);
    }
});


export const getSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
};

export const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
};

// Helper to get JWT claims (org_id, email, role) – used for multi‑tenant
export const getOrgId = (): string => {
    const user = supabase.auth.getUser?.()?.data?.user;
    return (user?.app_metadata as any)?.org_id || '';
};

export const getUserEmail = (): string => {
    const user = supabase.auth.getUser?.()?.data?.user;
    return user?.email || '';
};

export const getUserRole = (): string => {
    const user = supabase.auth.getUser?.()?.data?.user;
    return (user?.app_metadata as any)?.role || '';
};

// Alias dành riêng cho server-side nếu cần tường minh
export const supabaseServer = createClient(supabaseUrl, supabaseAnonKey);
