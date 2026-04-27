'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { interviewApi, internalEventApi, recruiterApi, roomApi } from '@/lib/database';
import { Calendar as CalendarIcon, Clock, MapPin, User, Loader2, Filter, Users, BoxSelect, Settings } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { Recruiter, Room } from '@/lib/types';
import RoomManagerModal from '@/components/calendar/RoomManagerModal';
import SmartAddEventModal from '@/components/calendar/SmartAddEventModal';

// Import CalendarComponent dynamic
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
    
    // Filters
    const [showInterviews, setShowInterviews] = useState(true);
    const [showInternal, setShowInternal] = useState(true);
    const [recruiters, setRecruiters] = useState<Recruiter[]>([]);
    const [selectedRecruiters, setSelectedRecruiters] = useState<string[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [selectedRoomId, setSelectedRoomId] = useState<string>('');
    
    // Modals
    const [isRoomManagerOpen, setIsRoomManagerOpen] = useState(false);
    const [isAddEventOpen, setIsAddEventOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, [showInterviews, showInternal, selectedRecruiters, selectedRoomId]);

    const loadData = async () => {
        setIsLoading(true);
        try {
            // Load filters data on first load
            if (recruiters.length === 0) {
                const [recData, roomData] = await Promise.all([
                    recruiterApi.getAll(),
                    roomApi.getAll()
                ]);
                setRecruiters(recData);
                setRooms(roomData);
            }

            // Load events based on toggles
            let allEvents: any[] = [];
            
            if (showInterviews) {
                const ivs = await interviewApi.getAll();
                const formattedIvs = ivs.map(item => ({
                    id: `iv-${item.id}`,
                    title: `[PV] ${item.title}`,
                    start: item.start_time,
                    end: item.end_time,
                    extendedProps: {
                        candidateName: item.candidate?.name || t('unknown'),
                        location: item.location,
                        type: 'Interview',
                        status: item.status,
                        room_id: item.room_id,
                        attendee_ids: item.attendee_ids || []
                    },
                    backgroundColor: getValidationColor('iv', item.status, item.attendee_ids, item.room_id),
                    borderColor: 'transparent',
                    display: 'block'
                }));
                allEvents = [...allEvents, ...formattedIvs];
            }

            if (showInternal) {
                const ints = await internalEventApi.getAll();
                const formattedInts = ints.map(item => ({
                    id: `int-${item.id}`,
                    title: `[Nội bộ] ${item.title}`,
                    start: item.start_time,
                    end: item.end_time,
                    extendedProps: {
                        location: rooms.find(r => r.id === item.room_id)?.name || 'N/A',
                        type: 'Internal',
                        status: item.status,
                        room_id: item.room_id,
                        attendee_ids: item.attendee_ids || []
                    },
                    backgroundColor: getValidationColor('int', item.status, item.attendee_ids, item.room_id),
                    borderColor: 'transparent',
                    display: 'block'
                }));
                allEvents = [...allEvents, ...formattedInts];
            }

            // Apply Filters (Room & Recruiters Busy slots)
            let finalEvents = allEvents;
            
            if (selectedRoomId) {
                finalEvents = finalEvents.filter(e => e.extendedProps.room_id === selectedRoomId);
            }

            // Overlays red for selected recruiters
            if (selectedRecruiters.length > 0) {
                finalEvents = finalEvents.map(e => {
                    // Check if any selected recruiter is in this event
                    const hasSelectedRecruiter = e.extendedProps.attendee_ids?.some((id: string) => selectedRecruiters.includes(id));
                    if (hasSelectedRecruiter) {
                        return { ...e, backgroundColor: '#ef4444', title: `[🔴 BẬN] ${e.title}` }; // Red for busy
                    }
                    return e;
                });
            }

            setEvents(finalEvents);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    // Helper for colors
    const getValidationColor = (type: string, status: string, attendees: any, roomId: any) => {
        if (status === 'Cancelled') return '#f43f5e';
        if (type === 'iv') {
            return status === 'Completed' ? '#3b82f6' : '#60a5fa'; // Blue for interviews
        } else {
            return '#8b5cf6'; // Purple for internal
        }
    };

    const toggleRecruiter = (id: string) => {
        setSelectedRecruiters(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto h-[calc(100vh-2rem)] flex flex-col">
            <div className="flex justify-between items-center shrink-0">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                        <CalendarIcon className="text-primary w-8 h-8" />
                        Lịch trình & Đặt phòng
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Quản lý Phỏng vấn, Sự kiện nội bộ và Tài nguyên văn phòng</p>
                </div>
                <div className="flex gap-3 items-center">
                    <button 
                        onClick={() => setIsRoomManagerOpen(true)}
                        className="p-3 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 transition-colors tooltip"
                        title="Quản lý Phòng họp"
                    >
                        <Settings className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => setIsAddEventOpen(true)}
                        className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
                    >
                        + Lên lịch Trình
                    </button>
                </div>
            </div>

            <div className="flex gap-6 flex-1 min-h-0">
                {/* Lọc & Sidebar */}
                <div className="w-64 shrink-0 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                    
                    {/* Types of Events */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                            <Filter className="w-3 h-3" /> Nguồn Lịch
                        </h3>
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <input type="checkbox" checked={showInterviews} onChange={e => setShowInterviews(e.target.checked)} className="w-4 h-4 rounded text-blue-500 focus:ring-blue-500/20" />
                            <span className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span> Phỏng vấn ứng viên
                            </span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <input type="checkbox" checked={showInternal} onChange={e => setShowInternal(e.target.checked)} className="w-4 h-4 rounded text-purple-500 focus:ring-purple-500/20" />
                            <span className="text-sm font-bold text-slate-700 group-hover:text-purple-600 transition-colors flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Sự kiện Nội bộ
                            </span>
                        </label>
                    </div>

                    {/* Room Booking View */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                            <BoxSelect className="w-3 h-3" /> Lọc Phòng Họp
                        </h3>
                        <select 
                            value={selectedRoomId} 
                            onChange={e => setSelectedRoomId(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-600 outline-none focus:border-primary transition-all"
                        >
                            <option value="">Tất cả các phòng</option>
                            {rooms.map(r => (
                                <option key={r.id} value={r.id}>{r.name} (Max: {r.capacity})</option>
                            ))}
                        </select>
                    </div>

                    {/* Check Availability */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                            <Users className="w-3 h-3" /> Kiểm tra Bận / Rảnh
                        </h3>
                        <p className="text-[10px] text-slate-400 font-medium mb-2">Chọn nhân sự để khoanh vùng các khung giờ đỏ (Đang Bận).</p>
                        
                        <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                            {recruiters.map(rec => (
                                <label key={rec.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-black shrink-0">
                                            {rec.name.charAt(0)}
                                        </div>
                                        <span className="text-xs font-bold text-slate-600 truncate">{rec.name}</span>
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        checked={selectedRecruiters.includes(rec.id)}
                                        onChange={() => toggleRecruiter(rec.id)}
                                        className="w-3.5 h-3.5 rounded border-slate-300 text-rose-500 focus:ring-rose-500/20" 
                                    />
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Main Calendar View */}
                <div className="flex-1 bg-white p-6 rounded-[2rem] border border-slate-200 shadow-2xl shadow-slate-200/40 relative overflow-hidden flex flex-col min-h-0">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-rose-500"></div>
                    
                    <style jsx global>{`
                        .fc {
                            --fc-border-color: #f1f5f9;
                            --fc-button-bg-color: #0f172a;
                            --fc-button-border-color: #0f172a;
                            --fc-button-hover-bg-color: #1e293b;
                            --fc-button-active-bg-color: #0f172a;
                            --fc-today-bg-color: #f8fafc;
                            font-family: inherit;
                            height: 100%;
                        }
                        .fc .fc-toolbar-title {
                            font-size: 1.25rem;
                            font-weight: 800;
                            color: #0f172a;
                        }
                        .fc .fc-button {
                            padding: 8px 16px;
                            font-weight: 700;
                            font-size: 0.8rem;
                            border-radius: 10px;
                            text-transform: capitalize;
                            box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
                            transition: all 0.2s;
                        }
                        .fc .fc-col-header-cell-cushion {
                            color: #64748b;
                            font-weight: 800;
                            text-transform: uppercase;
                            font-size: 0.75rem;
                            padding: 12px 0;
                        }
                        .fc-event {
                            cursor: pointer;
                            padding: 4px 8px;
                            border-radius: 8px !important;
                            font-size: 0.75rem;
                            font-weight: 700;
                            box-shadow: 0 2px 4px rgb(0 0 0 / 0.1);
                            border: none !important;
                            margin: 1px 2px;
                            transition: transform 0.2s;
                        }
                    `}</style>
                    
                    {isLoading ? (
                        <div className="h-full flex items-center justify-center">
                            <Loader2 className="w-10 h-10 text-primary animate-spin" />
                        </div>
                    ) : (
                        <CalendarComponent events={events} />
                    )}
                </div>
            </div>

            <RoomManagerModal 
                isOpen={isRoomManagerOpen} 
                onClose={() => setIsRoomManagerOpen(false)} 
            />
            <SmartAddEventModal 
                isOpen={isAddEventOpen}
                onClose={() => setIsAddEventOpen(false)}
                onSuccess={loadData}
            />
        </div>
    );
}
