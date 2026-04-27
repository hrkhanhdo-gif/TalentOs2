'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Edit, Save, Loader2, MapPin, Users } from 'lucide-react';
import { roomApi } from '@/lib/database';
import { Room } from '@/lib/types';
import toast from 'react-hot-toast';

interface RoomManagerModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function RoomManagerModal({ isOpen, onClose }: RoomManagerModalProps) {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [newRoom, setNewRoom] = useState({ name: '', capacity: 4, facilities: '', color_code: '#3b82f6' });
    const [isAdding, setIsAdding] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadRooms();
        }
    }, [isOpen]);

    const loadRooms = async () => {
        setIsLoading(true);
        try {
            const data = await roomApi.getAll();
            setRooms(data);
        } catch (error) {
            toast.error('Lỗi khi tải danh sách phòng.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateRoom = async () => {
        if (!newRoom.name.trim()) return toast.error('Vui lòng nhập tên phòng');
        
        setIsSaving(true);
        try {
            const facilitiesList = newRoom.facilities.split(',').map(f => f.trim()).filter(f => f);
            
            await roomApi.create({
                name: newRoom.name,
                capacity: newRoom.capacity,
                facilities: facilitiesList,
                color_code: newRoom.color_code,
                is_active: true
            });
            
            toast.success('Đã thêm phòng họp mới!');
            setNewRoom({ name: '', capacity: 4, facilities: '', color_code: '#3b82f6' });
            setIsAdding(false);
            loadRooms();
        } catch (error) {
            toast.error('Lỗi khi tạo phòng.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteRoom = async (id: string, name: string) => {
        if (!window.confirm(`Bạn có chắc muốn xóa phòng "${name}"?`)) return;
        try {
            await roomApi.delete(id);
            toast.success('Đã xóa phòng.');
            loadRooms();
        } catch (error) {
            toast.error('Lỗi khi xóa.');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                <div className="bg-slate-900 p-6 flex justify-between items-center text-white shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                            <MapPin className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black tracking-tight">Quản lý Phòng họp & Tiện ích</h2>
                            <p className="text-xs text-slate-400 font-medium">Danh sách các phòng dùng để phỏng vấn / họp định kỳ</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-4">
                    {/* Header Action */}
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Danh sách ({rooms.length})</h3>
                        {!isAdding && (
                            <button 
                                onClick={() => setIsAdding(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-emerald-500/20 uppercase"
                            >
                                <Plus className="w-4 h-4" /> Thêm Phòng
                            </button>
                        )}
                    </div>

                    {isAdding && (
                        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm space-y-4 animate-in slide-in-from-top-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase">Tên phòng *</label>
                                    <input 
                                        type="text" 
                                        value={newRoom.name}
                                        onChange={e => setNewRoom({...newRoom, name: e.target.value})}
                                        placeholder="VD: VIP Room 1"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 focus:outline-none focus:border-emerald-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase">Sức chứa</label>
                                    <input 
                                        type="number" 
                                        value={newRoom.capacity}
                                        onChange={e => setNewRoom({...newRoom, capacity: parseInt(e.target.value) || 0})}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 focus:outline-none focus:border-emerald-500"
                                    />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase">Tiện ích (cách nhau bởi dấu phẩy)</label>
                                    <input 
                                        type="text" 
                                        value={newRoom.facilities}
                                        onChange={e => setNewRoom({...newRoom, facilities: e.target.value})}
                                        placeholder="Tivi, Máy chiếu, Bảng trắng..."
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 focus:outline-none focus:border-emerald-500"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end pt-2">
                                <button 
                                    onClick={() => setIsAdding(false)}
                                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    Hủy
                                </button>
                                <button 
                                    onClick={handleCreateRoom}
                                    disabled={isSaving}
                                    className="px-6 py-2 bg-emerald-500 text-white text-xs font-black rounded-lg hover:bg-emerald-600 transition-all shadow-md disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isSaving ? <Loader2 className="w-3 h-3 animate-spin"/> : <Save className="w-3 h-3" />}
                                    Lưu phòng
                                </button>
                            </div>
                        </div>
                    )}

                    {isLoading ? (
                        <div className="h-40 flex items-center justify-center">
                            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                        </div>
                    ) : rooms.length === 0 ? (
                        <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200">
                            <p className="text-sm text-slate-500 font-bold mb-2">Chưa có phòng họp nào.</p>
                            <span className="text-xs text-slate-400">Hãy ấn Thêm phòng để bắt đầu sử dụng tính năng Booking.</span>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {rooms.map(room => (
                                <div key={room.id} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-200 shadow-sm flex items-center justify-between group transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: room.color_code || '#3b82f6', color: 'white' }}>
                                            <MapPin className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-black text-slate-800">{room.name}</h4>
                                            <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-500 uppercase">
                                                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> Tối đa {room.capacity} NGƯỜI</span>
                                                {room.facilities.length > 0 && (
                                                    <>
                                                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                        <span className="truncate max-w-[200px]">{room.facilities.join(' • ')}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleDeleteRoom(room.id, room.name)}
                                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                        title="Xóa phòng"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
