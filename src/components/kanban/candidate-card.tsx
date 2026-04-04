'use client';

import { useSortable } from '@dnd-kit/sortable';
import { twMerge } from 'tailwind-merge';
import { useAppContext } from '@/context/AppContext';
import { CSS } from '@dnd-kit/utilities';
import { Mail, Phone, Briefcase, AtSign, Link2, MessageCircle } from 'lucide-react';

interface CandidateCardProps {
    id: string;
    name: string;
    position: string;
    source: string;
    appliedDate: string;
    email?: string | null;
    phone?: string | null;
    isDragging?: boolean;
    onClick?: () => void;
}

export function CandidateCard({ id, name, position, source, appliedDate, email, phone, isDragging: isDraggingProp, onClick }: CandidateCardProps) {
    const { t } = useAppContext();
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging: isSortableDragging
    } = useSortable({ id });

    const isDragging = isDraggingProp || isSortableDragging;

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const initials = name.split(' ').map(n => n[0]).filter((_, i, arr) => i === 0 || i === arr.length - 1).join('').toUpperCase();
    const displayId = `C177${id.replace(/-/g, '').slice(0, 12)}`;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={onClick}
            className={twMerge(
                `bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/50 transition-all cursor-grab active:cursor-grabbing group`,
                isDragging && 'z-50'
            )}
        >
            <div className="flex gap-4 items-start mb-4">
                <div className={`w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-black text-lg shrink-0 shadow-lg shadow-primary/20`}>
                    {initials}
                </div>
                
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <h4 className="font-extrabold text-slate-800 group-hover:text-primary transition-colors line-clamp-1 text-[14px]">
                            {name}
                        </h4>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 mt-0.5">{t('ID:')} {displayId}</p>
                    
                    <div className="mt-2">
                        <span className="bg-primary text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-tighter">
                            {t('Contacted')}
                        </span>
                    </div>
                </div>
            </div>

            <div className="space-y-2.5 mb-4">
                <div className="flex items-center gap-2">
                    <Briefcase size={14} className="shrink-0 text-slate-300" />
                    <span className="text-[11px] font-bold text-slate-600 line-clamp-1">{position}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Mail size={14} className="shrink-0 text-slate-300" />
                    <span className="text-[11px] font-bold text-slate-600 line-clamp-1">{email || t('not_updated')}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Phone size={14} className="shrink-0 text-slate-300" />
                    <span className="text-[11px] font-bold text-slate-600">{phone || t('not_updated')}</span>
                </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-primary/5 rounded-full border border-primary/10">
                    <span className="w-1 h-1 bg-primary rounded-full"></span>
                    <span className="text-[10px] font-black text-primary uppercase tracking-tight">{source}</span>
                </div>
                
                <div className="flex items-center gap-2">
                    <button className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-300 hover:text-primary transition-colors">
                        <AtSign size={14} />
                    </button>
                    <button className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-300 hover:text-primary transition-colors">
                        <Link2 size={14} />
                    </button>
                    <button className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-300 hover:text-orange-500 transition-colors">
                        <MessageCircle size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
}
