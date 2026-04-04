'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { interviewApi } from '@/lib/database';
import { Calendar as CalendarIcon, Clock, MapPin, User, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

// Import CalendarComponent dynamic để tránh lỗi SSR
const CalendarComponent = dynamic(() => import('@/components/calendar/CalendarComponent'), { 
    ssr: false,
    loading: () => (
        <div className="h-[600px] flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
    )
});

export default function CalendarPage() {
    const { t } = useAppContext();
    const [events, setEvents] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadInterviews();
    }, []);

    async function loadInterviews() {
        try {
            const data = await interviewApi.getAll();
            const formattedEvents = data.map(item => ({
                id: item.id,
                title: item.title,
                start: item.start_time,
                end: item.end_time,
                extendedProps: {
                    candidateName: item.candidate?.name || t('unknown'),
                    location: item.location,
                    meetLink: item.meet_link,
                    type: item.type,
                    status: item.status
                },
                backgroundColor: item.status === 'Completed' ? 'hsl(var(--primary))' : item.status === 'Cancelled' ? '#f43f5e' : 'hsl(var(--primary) / 0.8)',
                borderColor: 'transparent',
                display: 'block'
            }));
            setEvents(formattedEvents);
        } catch (error) {
            console.error("Error loading interviews:", error);
        } finally {
            setIsLoading(false);
        }
    }

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900  tracking-tight flex items-center gap-3">
                        <CalendarIcon className="text-primary w-8 h-8" />
                        {t('recruitment_calendar')}
                    </h1>
                    <p className="text-slate-500  font-medium mt-1">{t('calendar_desc')}</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex items-center gap-2 bg-white  px-4 py-2 rounded-xl border border-slate-200  text-xs font-bold text-slate-600 ">
                        <span className="w-3 h-3 bg-primary/70 rounded-full"></span> {t('upcoming')}
                    </div>
                    <div className="flex items-center gap-2 bg-white  px-4 py-2 rounded-xl border border-slate-200  text-xs font-bold text-slate-600 ">
                        <span className="w-3 h-3 bg-primary rounded-full"></span> {t('completed')}
                    </div>
                </div>
            </div>

            <div className="bg-white  p-8 rounded-[2rem] border border-slate-200  shadow-2xl shadow-slate-200/40  relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/80 to-primary"></div>
                
                <style jsx global>{`
                    .fc {
                        --fc-border-color: #f1f5f9;
                        --fc-button-bg-color: hsl(var(--primary));
                        --fc-button-border-color: hsl(var(--primary));
                        --fc-button-hover-bg-color: hsl(var(--primary) / 0.9);
                        --fc-button-active-bg-color: hsl(var(--primary));
                        --fc-today-bg-color: #f0fdf4;
                        font-family: inherit;
                    }
                    .dark .fc {
                        --fc-border-color: #1e293b;
                        --fc-today-bg-color: #064e3b30;
                    }
                    .fc .fc-toolbar-title {
                        font-size: 1.5rem;
                        font-weight: 800;
                        color: #0f172a;
                        letter-spacing: -0.02em;
                    }
                    .dark .fc .fc-toolbar-title {
                        color: #f1f5f9;
                    }
                    .fc .fc-button {
                        padding: 10px 18px;
                        font-weight: 700;
                        font-size: 0.875rem;
                        border-radius: 12px;
                        text-transform: capitalize;
                        box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
                        transition: all 0.2s;
                    }
                    .fc .fc-button:hover {
                        transform: translateY(-1px);
                        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                    }
                    .fc .fc-col-header-cell-cushion {
                        color: #475569;
                        font-weight: 700;
                        text-transform: uppercase;
                        font-size: 0.7rem;
                        letter-spacing: 0.1em;
                        padding: 16px 0;
                    }
                    .dark .fc .fc-col-header-cell-cushion {
                        color: #94a3b8;
                    }
                    .fc .fc-daygrid-day-number {
                        color: #64748b;
                        font-weight: 700;
                        padding: 12px;
                        font-size: 0.9rem;
                    }
                    .dark .fc .fc-daygrid-day-number {
                        color: #94a3b8;
                    }
                    .fc-event {
                        cursor: pointer;
                        padding: 6px 10px;
                        border-radius: 10px !important;
                        font-size: 0.75rem;
                        font-weight: 700;
                        box-shadow: 0 4px 12px -2px rgb(0 0 0 / 0.12);
                        border: none !important;
                        margin: 2px 4px;
                        transition: transform 0.2s;
                    }
                    .fc-event:hover {
                        transform: scale(1.02);
                        z-index: 50;
                    }
                    .fc .fc-day-today {
                        background-color: var(--fc-today-bg-color) !important;
                    }
                    .fc .fc-day-today .fc-daygrid-day-number {
                        color: hsl(var(--primary));
                        background: hsla(var(--primary) / 0.1);
                        border-radius: 8px;
                        margin: 8px;
                    }
                `}</style>
                
                <CalendarComponent events={events} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="bg-white  p-6 rounded-3xl border border-slate-100  shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                        <User size={24} />
                    </div>
                    <div>
                        <div className="text-2xl font-black text-slate-900 ">{events.filter(e => e.extendedProps.status === 'Scheduled').length}</div>
                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wider">{t('upcoming_interviews')}</div>
                    </div>
                </div>
                <div className="bg-white  p-6 rounded-3xl border border-slate-100  shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/20 text-primary rounded-2xl flex items-center justify-center">
                        <SparklesIcon size={24} />
                    </div>
                    <div>
                        <div className="text-2xl font-black text-slate-900 ">{events.filter(e => e.extendedProps.status === 'Completed').length}</div>
                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wider">{t('completed')}</div>
                    </div>
                </div>
                <div className="bg-white  p-6 rounded-3xl border border-slate-100  shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-rose-50  text-rose-500 rounded-2xl flex items-center justify-center">
                        <Clock size={24} />
                    </div>
                    <div>
                        <div className="text-2xl font-black text-slate-900 ">{events.length}</div>
                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wider">{t('total_appointments')}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SparklesIcon({ size }: { size: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
            <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
        </svg>
    );
}
