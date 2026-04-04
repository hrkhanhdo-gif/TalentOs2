'use client';

import React from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Clock, MapPin, Video, ExternalLink } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

interface CalendarComponentProps {
    events: any[];
}

export default function CalendarComponent({ events }: CalendarComponentProps) {
    const { t, language } = useAppContext();

    return (
        <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            events={events}
            height="auto"
            locale={language}
            dayMaxEvents={3}
            eventContent={(eventInfo) => (
                <div className="flex flex-col gap-1 py-0.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-1.5 h-1.5 bg-white rounded-full shrink-0 shadow-sm shadow-white/50"></span>
                        <span className="truncate">{eventInfo.event.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] opacity-90 font-medium">
                        <Clock size={10} className="shrink-0" />
                        <span>{new Date(eventInfo.event.start!).toLocaleTimeString(language === 'en' ? 'en-GB' : 'vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
                        {eventInfo.event.extendedProps.type === 'Online' ? (
                            <div className="flex items-center gap-1 text-white/80">
                                <span className="opacity-40">|</span>
                                <Video size={10} className="shrink-0" />
                                <span className="truncate">{t('online')}</span>
                            </div>
                        ) : eventInfo.event.extendedProps.location && (
                            <div className="flex items-center gap-1">
                                <span className="opacity-40">|</span>
                                <MapPin size={10} className="shrink-0" />
                                <span className="truncate">{eventInfo.event.extendedProps.location}</span>
                            </div>
                        )}
                    </div>
                    {eventInfo.event.extendedProps.meetLink && (
                        <a 
                            href={eventInfo.event.extendedProps.meetLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="mt-1 flex items-center justify-center gap-1 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-[9px] font-black transition-all"
                        >
                            <ExternalLink size={8} /> {t('join_meeting')}
                        </a>
                    )}
                </div>
            )}
        />
    );
}
