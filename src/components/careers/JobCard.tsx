'use client';

import React from 'react';
import { Ticket } from '@/lib/types';
import { 
    Briefcase, 
    MapPin, 
    Clock, 
    ChevronRight, 
    Users, 
    DollarSign 
} from 'lucide-react';
import Link from 'next/link';

interface JobCardProps {
    job: Ticket;
}

export default function JobCard({ job }: JobCardProps) {
    const isNew = new Date(job.created_at).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000;

    return (
        <Link href={`/careers/${job.id}`}>
            <div className="group bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-emerald-500/10 hover:border-emerald-100 transition-all duration-500 relative overflow-hidden h-full flex flex-col">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity -mr-16 -mt-16"></div>
                
                <div className="relative space-y-6 flex-1">
                    <div className="flex justify-between items-start">
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <span className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-slate-100">
                                    {job.department}
                                </span>
                                {isNew && (
                                    <span className="bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg shadow-emerald-500/20 animate-pulse">
                                        Mới
                                    </span>
                                )}
                            </div>
                            <h3 className="text-xl font-black text-slate-900 leading-tight group-hover:text-emerald-500 transition-colors">
                                {job.position}
                            </h3>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="flex items-center gap-3 text-slate-500">
                            <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <MapPin size={14} />
                            </div>
                            <span className="text-xs font-bold">Hà Nội / Remote</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-500">
                            <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <DollarSign size={14} />
                            </div>
                            <span className="text-xs font-bold">{job.salary_range || 'Thỏa thuận'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-500">
                            <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <Users size={14} />
                            </div>
                            <span className="text-xs font-bold">SL: {job.quantity || 1}</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-500">
                            <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <Clock size={14} />
                            </div>
                            <span className="text-xs font-bold">
                                {job.deadline ? new Date(job.deadline).toLocaleDateString('vi-VN') : 'Không thời hạn'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Xem chi tiết & Ứng tuyển</span>
                    <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-emerald-500/20 transition-all transform group-hover:translate-x-1">
                        <ChevronRight size={18} />
                    </div>
                </div>
            </div>
        </Link>
    );
}
