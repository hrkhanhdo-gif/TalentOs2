import React from 'react';

interface LogoProps {
    className?: string;
    showText?: boolean;
    light?: boolean;
}

export function Logo({ className = "", showText = true, light = false }: LogoProps) {
    // Primary color is now fixed to blue (#3B82F6) via CSS variable --primary
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <div className={`w-8 h-8 ${light ? 'bg-white' : 'bg-primary'} rounded-lg flex items-center justify-center shrink-0`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path 
                        d="M7 7H12V12H7V7Z" 
                        stroke={light ? "var(--primary)" : "white"} 
                        strokeWidth="2.5" 
                        strokeLinejoin="round"
                    />
                    <path 
                        d="M12 12H17V17H12V12Z" 
                        stroke={light ? "var(--primary)" : "white"} 
                        strokeWidth="2.5" 
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
            {showText && (
                <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
                    Talent<span className={light ? 'text-white/80' : 'text-primary'}>OS</span>
                </span>
            )}
        </div>
    );
}
