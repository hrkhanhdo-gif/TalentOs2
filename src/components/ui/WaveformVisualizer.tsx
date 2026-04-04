'use client';

import React from 'react';

interface WaveformVisualizerProps {
    isSpeaking: boolean;
    color?: string;
}

export default function WaveformVisualizer({ isSpeaking, color = '#3B82F6' }: WaveformVisualizerProps) {
    return (
        <div className="flex items-center gap-1 h-8">
            {[...Array(8)].map((_, i) => (
                <div
                    key={i}
                    className="w-1.5 rounded-full transition-all duration-300"
                    style={{
                        backgroundColor: color,
                        height: isSpeaking 
                            ? `${20 + Math.random() * 80}%` 
                            : '10%',
                        transitionDelay: `${i * 50}ms`,
                        animation: isSpeaking ? `wave 1s ease-in-out infinite` : 'none',
                        animationDelay: `${i * 0.1}s`
                    }}
                />
            ))}
            <style jsx>{`
                @keyframes wave {
                    0%, 100% { transform: scaleY(1); }
                    50% { transform: scaleY(1.5); }
                }
            `}</style>
        </div>
    );
}
