const fs = require('fs');
const path = require('path');

const m3Colors = [
    "on-tertiary-fixed", "primary-fixed", "primary-fixed-dim", "surface-tint", "on-error-container",
    "on-secondary", "background", "tertiary-fixed", "surface-container-lowest", "on-surface",
    "on-secondary-container", "surface-container-highest", "secondary-fixed-dim", "secondary",
    "surface-container", "on-tertiary-container", "inverse-primary", "primary-container",
    "surface-container-high", "outline-variant", "on-error", "on-secondary-fixed-variant",
    "on-secondary-fixed", "error-container", "on-primary-fixed-variant", "on-tertiary-fixed-variant",
    "surface-variant", "secondary-container", "surface-container-low", "error", "on-primary-container",
    "surface-bright", "tertiary-container", "on-primary-fixed", "on-primary", "on-surface-variant",
    "inverse-on-surface", "tertiary-fixed-dim", "surface", "secondary-fixed", "primary", "tertiary",
    "outline"
];

function processFile(inputFile, outputFile) {
    if (!fs.existsSync(inputFile)) {
        console.error(`File not found: ${inputFile}`);
        return;
    }
    let htmlStr = fs.readFileSync(inputFile, 'utf-8');
    let jsx = htmlStr;
    
    // Extract everything inside body using indexOf
    const bodyStart = jsx.indexOf('<body');
    if (bodyStart !== -1) {
        const bodyContentStart = jsx.indexOf('>', bodyStart) + 1;
        const bodyEnd = jsx.lastIndexOf('</body>');
        jsx = jsx.slice(bodyContentStart, bodyEnd).trim();
    }

    // Replace <a> tags with <Link> so Next.js routing works
    jsx = jsx.replace(/<a /g, '<Link ');
    jsx = jsx.replace(/<\/a>/g, '</Link>');

    // class -> className
    jsx = jsx.replace(/class="/g, 'className="');
    
    // Self-close tags
    jsx = jsx.replace(/<(img|input|hr|br)([^>]*?)(?<!\/)>/g, '<$1$2 />');
    
    // Fix attributes
    jsx = jsx.replace(/viewbox=/g, 'viewBox=');
    jsx = jsx.replace(/stroke-width=/g, 'strokeWidth=');
    jsx = jsx.replace(/stroke-linecap=/g, 'strokeLinecap=');
    jsx = jsx.replace(/stroke-linejoin=/g, 'strokeLinejoin=');
    jsx = jsx.replace(/fill-rule=/g, 'fillRule=');
    jsx = jsx.replace(/clip-rule=/g, 'clipRule=');
    
    // Fix inline style strings to objects: style="..." -> style={{...}}
    jsx = jsx.replace(/style="([^"]*)"/g, (match, styles) => {
        const parts = styles.split(';').map(s => s.trim()).filter(s => s);
        let objStr = parts.map(p => {
            let [k, ...vParts] = p.split(':');
            let v = vParts.join(':').trim();
            // camelCase key
            k = k.trim().replace(/-([a-z])/g, g => g[1].toUpperCase());
            // quote value
            return `${k}: "${v.replace(/"/g, "'")}"`;
        }).join(', ');
        return `style={{ ${objStr} }}`;
    });

    // Replace color utility classes inside className strings
    const sortedColors = [...m3Colors].sort((a, b) => b.length - a.length);
    sortedColors.forEach(color => {
        const prefixes = ['bg-', 'text-', 'border-', 'from-', 'to-', 'via-', 'ring-', 'shadow-', 'divide-'];
        prefixes.forEach(prefix => {
            const regex = new RegExp(`\\b${prefix}${color}\\b`, 'g');
            jsx = jsx.replace(regex, `${prefix}landing-${color}`);
        });
    });

    // Replace href="#" to href="/"
    jsx = jsx.replace(/href="#"/g, 'href="/"');

    // Remove comments
    jsx = jsx.replace(/<!--[\s\S]*?-->/g, '');

    const finalContent = `import Link from 'next/link';
import Image from 'next/image';

export default function Page() {
  return (
    <>
      ${jsx}
    </>
  );
}
`;
    // ensure dir exists
    const dir = path.dirname(outputFile);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(outputFile, finalContent);
    console.log(`Saved to ${outputFile}`);
}

const map = {
    'TalentOS Web Fontend/Trang chủ/code.html': 'src/app/page.tsx',
    'TalentOS Web Fontend/Trang ứng viên/code.html': 'src/app/candidate/page.tsx',
    'TalentOS Web Fontend/Trang Công cụ/code.html': 'src/app/tools/page.tsx',
    'TalentOS Web Fontend/Trang công cụ - Rút gọn link/code.html': 'src/app/tools/shorten/page.tsx',
    'TalentOS Web Fontend/Trang Công cụ - Tạo CV/code.html': 'src/app/tools/cv/page.tsx',
    'TalentOS Web Fontend/Trang Công cụ - tạo QR/code.html': 'src/app/tools/qr/page.tsx',
    'TalentOS Web Fontend/Trang công cụ - Viết Email/code.html': 'src/app/tools/email/page.tsx'
};

for (const [inPath, outPath] of Object.entries(map)) {
    processFile(inPath, outPath);
}
