/**
 * Tiện ích kiểm tra quyền quản trị tối cao (Owner)
 */

export const OWNER_EMAIL = 'hr.khanhdo@gmail.com';
export const OWNER_NAME = 'Founder - Trung Khánh';

/**
 * Kiểm tra xem email có phải là của Owner hay không
 */
export function isOwner(email: string | null | undefined): boolean {
    if (!email) return false;
    return email.toLowerCase() === OWNER_EMAIL.toLowerCase();
}

/**
 * Kiểm tra xem user có quyền truy cập toàn bộ hệ thống hay không
 */
export function hasFullAccess(email: string | null | undefined): boolean {
    return isOwner(email);
}
