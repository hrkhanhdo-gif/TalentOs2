'use client';

import { useState } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { KanbanColumn } from './kanban-column';
import { CandidateCard } from './candidate-card';
import { useEffect } from 'react';
import { candidateApi } from '@/lib/database';
import { Candidate } from '@/lib/types';
import CandidateDetailModal from '../candidates/CandidateDetailModal';
import { useAppContext } from '@/context/AppContext';

const getKanbanStages = (t: (key: string) => string) => [
    { id: 'New', title: t('applied') },
    { id: 'Screening', title: t('screening') },
    { id: 'Interview', title: t('interview') },
    { id: 'Offer', title: t('offer') },
    { id: 'Hired', title: t('hired') },
];

export default function KanbanBoard() {
    const { t } = useAppContext();
    const KANBAN_STAGES = getKanbanStages(t);
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [columns, setColumns] = useState(KANBAN_STAGES.map(s => ({ ...s, candidateIds: [] as string[] })));
    const [activeId, setActiveId] = useState<string | null>(null);
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await candidateApi.getAll();
                setCandidates(data);
                
                // Phân bổ ứng viên vào các cột
                const newColumns = KANBAN_STAGES.map(stage => ({
                    ...stage,
                    candidateIds: data
                        .filter(c => c.status === stage.id)
                        .map(c => c.id)
                }));
                setColumns(newColumns);
            } catch (error) {
                console.error('Failed to load candidates:', error);
            }
        };
        loadData();
    }, []);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const findColumn = (id: string) => {
        return columns.find(col => col.id === id || col.candidateIds.includes(id));
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        const activeColumn = findColumn(activeId);
        const overColumn = findColumn(overId);

        if (!activeColumn || !overColumn || activeColumn === overColumn) return;

        setColumns(prev => {
            const activeItems = [...activeColumn.candidateIds];
            const overItems = [...overColumn.candidateIds];

            const activeIndex = activeItems.indexOf(activeId);
            const overIndex = overId in prev.map(c => c.id) ? overItems.length : overItems.indexOf(overId);

            return prev.map(col => {
                if (col.id === activeColumn.id) {
                    return { ...col, candidateIds: activeItems.filter(id => id !== activeId) };
                }
                if (col.id === overColumn.id) {
                    const newColumnItems = [...overItems];
                    newColumnItems.splice(overIndex, 0, activeId);
                    return { ...col, candidateIds: newColumnItems };
                }
                return col;
            });
        });
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) {
            setActiveId(null);
            return;
        }

        const activeId = active.id as string;
        const overId = over.id as string;

        const activeColumn = findColumn(activeId);
        const overColumn = findColumn(overId);

        if (activeColumn && overColumn && activeColumn.id !== overColumn.id) {
            // Lưu vào database
            try {
                await candidateApi.updateStatus(activeId, overColumn.id);
                
                // Gợi ý gửi Email khi chuyển sang giai đoạn quan trọng (V8)
                const candidate = candidates.find(c => c.id === activeId);
                const importantStages = ['Interview', 'Offer', 'Hired'];
                if (candidate && importantStages.includes(overColumn.id)) {
                    setTimeout(() => {
                        const confirmEmail = window.confirm(t('confirm_email_suggest').replace('{name}', candidate.name).replace('{stage}', overColumn.title));
                        if (confirmEmail) {
                            // Chuyển hướng sang trang chi tiết để gửi mail
                            window.location.href = `/candidates/${activeId}?tab=history`;
                        }
                    }, 500);
                }
            } catch (error) {
                console.error('Failed to update status:', error);
            }
        } else if (activeColumn && overColumn && activeId !== overId) {
            setColumns(prev => {
                return prev.map(col => {
                    if (col.id === activeColumn.id) {
                        const oldIndex = col.candidateIds.indexOf(activeId);
                        const newIndex = col.candidateIds.indexOf(overId);
                        return {
                            ...col,
                            candidateIds: arrayMove(col.candidateIds, oldIndex, newIndex),
                        };
                    }
                    return col;
                });
            });
        }

        setActiveId(null);
    };

    const activeCandidate = activeId ? candidates.find(c => c.id === activeId) : null;

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className="flex gap-6 overflow-x-auto pb-8 p-1 -m-1 custom-scrollbar min-h-[600px]">
                {columns.map((column) => (
                    <KanbanColumn
                        key={column.id}
                        id={column.id}
                        title={column.title}
                        candidates={column.candidateIds.map(id => candidates.find(c => c.id === id)).filter((c): c is Candidate => !!c)}
                        onSelect={setSelectedCandidate}
                    />
                ))}
            </div>

            {selectedCandidate && (
                <CandidateDetailModal 
                    candidate={selectedCandidate} 
                    onClose={() => setSelectedCandidate(null)} 
                />
            )}

            <DragOverlay>
                {activeId && activeCandidate ? (
                    <CandidateCard
                        id={activeCandidate.id}
                        name={activeCandidate.name}
                        position={activeCandidate.position || 'Chưa xác định'}
                        source={activeCandidate.source || 'Nguồn khác'}
                        appliedDate={new Date(activeCandidate.created_at).toLocaleDateString()}
                        email={activeCandidate.email}
                        phone={activeCandidate.phone}
                    />
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
