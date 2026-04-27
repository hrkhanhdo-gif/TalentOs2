import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Singleton instance for the browser to prevent "AbortError: Lock broken"
let browserClient: SupabaseClient | null = null;

// Factory trả về đúng instance tùy môi trường
export const getSupabaseClient = (): SupabaseClient => {
    if (typeof window === 'undefined') {
        // Server-side: plain client (không dùng cookie)
        return createClient(supabaseUrl, supabaseAnonKey);
    }
    // Client-side: LUÔN TRẢ VỀ CÙNG MỘT ĐỐI TƯỢNG (Singleton)
    if (!browserClient) {
        browserClient = createClientComponentClient();
    }
    return browserClient;
};

// Export lazy – Luôn trỏ tới Singleton client trên trình duyệt
export const supabase = new Proxy({} as SupabaseClient, {
    get(_target, prop) {
        const client = getSupabaseClient();
        return (client as any)[prop];
    }
});

// Global cache for org_id and session promise to prevent concurrent auth calls (AbortError)
let cachedUser: any = null;
let sessionPromise: Promise<any> | null = null;

/**
 * Lấy Session an toàn (Singleton Promise)
 * Ngăn chặn việc gọi auth đồng thời gây ra lỗi "Lock broken"
 */
export const getSession = async () => {
    if (typeof window === 'undefined') {
        const { data: { session } } = await supabase.auth.getSession();
        return session;
    }

    // Nếu đang có một yêu cầu lấy session đang chạy, đợi nó kết thúc
    if (sessionPromise) return sessionPromise;

    // Bắt đầu một yêu cầu lấy session mới duy nhất
    sessionPromise = getSupabaseClient().auth.getSession().then(({ data: { session } }) => {
        if (session?.user) cachedUser = session.user;
        return session;
    }).finally(() => {
        sessionPromise = null; // Luôn giải phóng hàng chờ khi hoàn tất (thành công hoặc lỗi)
    });

    return sessionPromise;
};

// Initialize cache if in browser (Linearized)
if (typeof window !== 'undefined') {
    getSession(); // Tự động kích hoạt lấy session lần đầu an toàn

    // Lắng nghe thay đổi trạng thái đăng nhập
    getSupabaseClient().auth.onAuthStateChange((_event, session) => {
        cachedUser = session?.user || null;
    });
}

// Helper to get JWT claims (org_id, email, role) – used for multi‑tenant
export const getOrgId = (): string | null => {
    return (cachedUser?.user_metadata as any)?.org_id || (cachedUser?.app_metadata as any)?.org_id || null;
};

export const getUserEmail = (): string => {
    return cachedUser?.email || '';
};

export const getUserRole = (): string => {
    return (cachedUser?.app_metadata as any)?.role || (cachedUser?.user_metadata as any)?.role || '';
};

/**
 * Lấy User an toàn
 * Sử dụng hàng chờ getSession để tránh xung đột trên Client-side
 */
export const getUser = async () => {
    // Nếu đang chạy trên client và đã có cache, trả về luôn để nhanh
    if (typeof window !== 'undefined' && cachedUser) return cachedUser;
    
    // Sử dụng getSession (đã có cơ chế Singleton Promise) để lấy user an toàn
    const session = await getSession();
    return session?.user || null;
};

/**
 * Đợi cho đến khi thông tin tổ chức (org_id) sẵn sàng
 */
export const waitForAuth = async (maxRetries = 10): Promise<string | null> => {
    for (let i = 0; i < maxRetries; i++) {
        const orgId = getOrgId();
        if (orgId) return orgId;
        
        await getUser(); // Kích hoạt lấy session/user
        await new Promise(resolve => setTimeout(resolve, 500)); // Đợi 500ms
    }
    return getOrgId();
};

// Alias dành riêng cho server-side nếu cần tường minh
export const getSupabaseAdmin = () => {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || '',
        process.env.SUPABASE_SERVICE_ROLE_KEY || '',
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        }
    );
};
