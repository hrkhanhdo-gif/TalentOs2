'use client';

import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, Users, Loader2, Save, FileText, AlertCircle } from 'lucide-react';
import { internalEventApi, roomApi, recruiterApi, interviewApi } from '@/lib/database';
import { Room, Recruiter, InternalEvent } from '@/lib/types';
import toast from 'react-hot-toast';

interface SmartAddEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function SmartAddEventModal({ isOpen, onClose, onSuccess }: SmartAddEventModalProps) {
    const [type, setType] = useState<'Internal' | 'Interview'>('Internal');
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [roomId, setRoomId] = useState('');
    const [selectedAttendees, setSelectedAttendees] = useState<string[]>([]);
    
    const [rooms, setRooms] = useState<Room[]>([]);
    const [recruiters, setRecruiters] = useState<Recruiter[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [roomConflict, setRoomConflict] = useState(false);
    
    useEffect(() => {
        if (isOpen) {
            loadFormOptions();
            // Reset state
            setType('Internal');
            setTitle('');
            setDate('');
            setStartTime('');
            setEndTime('');
            setRoomId('');
            setSelectedAttendees([]);
            setRoomConflict(false);
        }
    }, [isOpen]);

    const loadFormOptions = async () => {
        try {
            const [roomData, recData] = await Promise.all([
                roomApi.getAll(),
                recruiterApi.getAll()
            ]);
            setRooms(roomData);
            setRecruiters(recData);
        } catch (error) {
            console.error(error);
        }
    };

    // Auto-check for conflicts when time or room changes
    useEffect(() => {
        if (date && startTime && endTime && roomId) {
            checkConflict();
        } else {
            setRoomConflict(false);
        }
    }, [date, startTime, endTime, roomId]);

    const checkConflict = async () => {
        try {
            const desiredStart = new Date(`${date}T${startTime}`).getTime();
            const desiredEnd = new Date(`${date}T${endTime}`).getTime();
            
            // Fetch all events temporarily to check conflicts
            const [ivs, ints] = await Promise.all([
                interviewApi.getAll(),
                internalEventApi.getAll()
            ]);
            
            const hasConflict = [...ivs, ...ints]
                .filter(e => e.room_id === roomId)
                .some(e => {
                    const eStart = new Date(e.start_time || '').getTime();
                    const eEnd = new Date(e.end_time || '').getTime();
                    // Overlap logic: A overlaps B if A.startTime < B.endTime && A.endTime > B.startTime
                    return desiredStart < eEnd && desiredEnd > eStart;
                });
                
            setRoomConflict(hasConflict);
            
        } catch (error) {
            console.error(error);
        }
    };

    const handleSave = async () => {
        if (!title || !date || !startTime || !endTime) {
            return toast.error("Vui lòng điền đầy đủ tiêu đề và khung giờ.");
        }
        if (roomConflict) {
            return toast.error("Phòng này đã bị đặt (trùng khung giờ)! Vui lòng chọn phòng khác.");
        }
        
        setIsSaving(true);
        try {
            const finalStart = new Date(`${date}T${startTime}`).toISOString();
            const finalEnd = new Date(`${date}T${endTime}`).toISOString();
            
            if (type === 'Internal') {
                await internalEventApi.create({
                    title,
                    description: '',
                    start_time: finalStart,
                    end_time: finalEnd,
                    type: 'Meeting',
                    room_id: roomId || null,
                    attendee_ids: selectedAttendees
                });
            } else {
                await interviewApi.create({
                    candidate_id: 'unknown', // Mock, normally from candidate picker
                    title: title,
                    description: '',
                    start_time: finalStart,
                    end_time: finalEnd,
                    type: roomId ? 'Onsite' : 'Online',
                    status: 'Scheduled',
                    room_id: roomId || null,
                    attendee_ids: selectedAttendees
                });
            }
            
            toast.success("Lên lịch thành công!");
            onSuccess();
            onClose();
        } catch (error) {
            toast.error("Lỗi khi lưu sự kiện.");
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 flex justify-between items-center text-white">
                    <div className="flex items-center gap-3">
                        <Calendar className="w-6 h-6" />
                        <h2 className="text-xl font-black tracking-tight">Lên Lịch Mới</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Types */}
                    <div className="flex gap-2 p-1.5 bg-slate-100 rounded-xl">
                        <button 
                            onClick={() => setType('Internal')}
                            className={`flex-1 py-2 text-xs font-black rounded-lg transition-all ${type === 'Internal' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            Sự kiện Nội bộ
                        </button>
                        <button 
                            onClick={() => setType('Interview')}
                            className={`flex-1 py-2 text-xs font-black rounded-lg transition-all ${type === 'Interview' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            Lịch Phỏng vấn
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><FileText className="w-3 h-3"/> Tiêu đề *</label>
                            <input 
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="VD: Họp định kỳ HR Team..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase">Ngày *</label>
                                <input 
                                    type="date"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase">Từ giờ *</label>
                                    <input 
                                        type="time"
                                        value={startTime}
                                        onChange={e => setStartTime(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase">Đến giờ *</label>
                                    <input 
                                        type="time"
                                        value={endTime}
                                        onChange={e => setEndTime(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><MapPin className="w-3 h-3"/> Đặt phòng họp</label>
                            <select
                                value={roomId}
                                onChange={e => setRoomId(e.target.value)}
                                className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm font-bold focus:outline-none outline-none appearance-none cursor-pointer ${roomConflict ? 'border-rose-500 text-rose-600 bg-rose-50' : 'border-slate-200 text-slate-700 focus:border-blue-500'}`}
                            >
                                <option value="">Không dùng phòng (Online/Khác)</option>
                                {rooms.map(r => (
                                    <option key={r.id} value={r.id}>{r.name} (Tối đa: {r.capacity} người)</option>
                                ))}
                            </select>
                            {roomConflict && (
                                <p className="text-xs font-bold text-rose-500 flex items-center gap-1 mt-1">
                                    <AlertCircle className="w-3 h-3"/> Phòng đã bị trùng vào khung giờ này! Please choose another.
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><Users className="w-3 h-3"/> Thành viên tham gia</label>
                            <div className="flex flex-wrap gap-2">
                                {recruiters.map(rec => {
                                    const isSelected = selectedAttendees.includes(rec.id);
                                    return (
                                        <button
                                            key={rec.id}
                                            onClick={() => isSelected ? setSelectedAttendees(prev => prev.filter(id => id !== rec.id)) : setSelectedAttendees(prev => [...prev, rec.id])}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${isSelected ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}
                                        >
                                            {rec.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition-colors">
                        Hủy
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={isSaving || roomConflict || !title || !date || !startTime || !endTime}
                        className="px-8 py-2.5 bg-blue-600 text-white text-sm font-black rounded-xl hover:bg-blue-700 transition-all shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4" />}
                        Tạo Lịch
                    </button>
                </div>
            </div>
        </div>
    );
}
