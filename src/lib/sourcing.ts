export interface SourcingParams {
    job_title?: string;
    skills?: string | string[];
    location?: string;
    company?: string;
    industry?: string | string[];
    experience?: string;
    exclude?: string;
}

export function generateLinkedInBooleanQuery(params: SourcingParams): string {
    const parts: string[] = ["site:linkedin.com/in"];

    // Helper to format groups
    const wrapGroup = (items: string[] | string | undefined, isQuoted = true) => {
        if (!items) return null;
        const list = Array.isArray(items) ? items : items.split(',').map(i => i.trim());
        const cleaned = list.map(i => i.replace(/\bOR\b/gi, '').trim()).filter(Boolean);
        if (cleaned.length === 0) return null;
        if (cleaned.length === 1) return isQuoted ? `"${cleaned[0]}"` : cleaned[0];
        return `(${cleaned.map(i => isQuoted ? `"${i}"` : i).join(' OR ')})`;
    };

    const titleGroup = wrapGroup(params.job_title);
    if (titleGroup) parts.push(titleGroup);

    const skillGroup = wrapGroup(params.skills, false); // Skills often don't need quotes if single words
    if (skillGroup) parts.push(skillGroup);

    const industryGroup = wrapGroup(params.industry);
    if (industryGroup) parts.push(industryGroup);

    // Advanced Location expansion
    if (params.location) {
        const locText = params.location.toLowerCase();
        let locs = [params.location];
        
        if (locText.includes('hồ chí minh') || locText === 'hcm' || locText === 'hcmc') {
            locs = ["Ho Chi Minh", "HCM", "HCMC", "Sài Gòn"];
        } else if (locText.includes('hà nội') || locText === 'hanoi' || locText === 'hn') {
            locs = ["Ha Noi", "Hanoi", "HN"];
        } else if (locText === 'vn' || locText === 'vietnam' || locText === 'việt nam') {
            locs = ["Vietnam", "VN", "Viet Nam"];
        } else if (locText === 'đà nẵng' || locText === 'da nang' || locText === 'dn') {
            locs = ["Da Nang", "Đà Nẵng", "DN"];
        }

        parts.push(`(${locs.map(l => `"${l}"`).join(' OR ')})`);
    }

    if (params.company) {
        const companyGroup = wrapGroup(params.company);
        if (companyGroup) parts.push(companyGroup);
    }

    if (params.experience) {
        parts.push(`"${params.experience.trim()}"`);
    }

    if (params.exclude) {
        const excluded = params.exclude.split(',').map(i => `-"${i.trim()}"`).join(' ');
        if (excluded) parts.push(excluded);
    }
    
    return parts.join(' ');
}

export function generateLinkedInBooleanLink(params: SourcingParams): string {
    const query = generateLinkedInBooleanQuery(params);
    // Encode toàn bộ URL. encodeURIComponent không encode ( ) nên ta phải thay thế thủ công 
    // để tránh làm vỡ cấu trúc Markdown [Label](URL)
    const encodedQuery = encodeURIComponent(query)
        .replace(/\(/g, '%28')
        .replace(/\)/g, '%29');

    return `https://www.google.com/search?q=${encodedQuery}`;
}
