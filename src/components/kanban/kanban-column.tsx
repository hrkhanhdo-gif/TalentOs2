'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CandidateCard } from './candidate-card';
import { MoreHorizontal, Plus } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { Candidate } from '@/lib/types';

interface KanbanColumnProps {
    id: string;
    title: string;
    candidates: Candidate[];
    onSelect: (candidate: Candidate) => void;
}

export function KanbanColumn({ id, title, candidates, onSelect }: KanbanColumnProps) {
    const { t } = useAppContext();
    const { setNodeRef } = useDroppable({ id });

    return (
        <div className="flex flex-col w-80 shrink-0 bg-slate-50/50 rounded-2xl border border-slate-200/60 overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-white">
                <div className="flex items-center gap-3">
                    <h3 className="font-black text-slate-800 text-[13px] uppercase tracking-tight whitespace-nowrap">{title}</h3>
                    <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center">
                        <span className="text-slate-500 text-[10px] font-black">
                            {candidates.length}
                        </span>
                    </div>
                </div>
                <div className="flex gap-1">
                    <button className="text-slate-300 hover:text-primary p-1 rounded-md transition-colors">
                        <Plus className="w-4 h-4" />
                    </button>
                    <button className="text-slate-300 hover:text-slate-500 p-1 rounded-md transition-colors">
                        <MoreHorizontal className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div
                ref={setNodeRef}
                className="flex-1 p-3 overflow-y-auto space-y-4 min-h-[500px] custom-scrollbar"
            >
                <SortableContext
                    id={id}
                    items={candidates.map((c) => c.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {candidates.map((candidate) => (
                        <CandidateCard
                            key={candidate.id}
                            id={candidate.id}
                            name={candidate.name}
                            position={candidate.position ?? t('not_updated')}
                            source={candidate.source ?? t('other_source')}
                            appliedDate={new Date(candidate.created_at).toLocaleDateString()}
                            email={candidate.email}
                            phone={candidate.phone}
                            onClick={() => onSelect(candidate)}
                        />
                    ))}
                </SortableContext>

                {candidates.length === 0 && (
                    <div className="h-24 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-xs text-slate-400 italic">
                        {t('drag_drop_here')}
                    </div>
                )}
            </div>
        </div>
    );
}
