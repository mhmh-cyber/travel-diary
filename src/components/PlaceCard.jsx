import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

const PlaceCard = ({ place, onClick }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: place.id, data: { ...place } });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        backgroundColor: 'white',
        padding: '0.75rem',
        marginBottom: '0.5rem',
        borderRadius: 'var(--radius-sm)',
        boxShadow: isDragging ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
        border: '1px solid var(--border-color)',
        display: 'flex',
        gap: '0.5rem',
        alignItems: 'start',
        touchAction: 'none' // Important for mobile DnD
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes}>
            <div
                {...listeners}
                style={{ cursor: 'grab', color: 'var(--text-secondary)', marginTop: '0.1rem' }}
            >
                <GripVertical size={16} />
            </div>
            <div style={{ flex: 1, display: 'flex', gap: '0.75rem' }} onClick={onClick}>
                {/* Timetable Column - Only show if time exists */}
                {place.time && (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        paddingRight: '0.75rem',
                        borderRight: '1px solid var(--border-color)',
                        minWidth: '50px'
                    }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                            {place.time}
                        </span>
                    </div>
                )}

                {/* Content Column */}
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{place.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {place.category}
                    </div>
                    {place.cost > 0 && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--primary-color)', fontWeight: 500, marginTop: '0.25rem' }}>
                            ₩{place.cost.toLocaleString()}
                        </div>
                    )}
                    {place.memo && (
                        <div style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)',
                            marginTop: '0.5rem',
                            whiteSpace: 'pre-wrap',
                            backgroundColor: 'var(--bg-color)',
                            padding: '0.5rem',
                            borderRadius: 'var(--radius-sm)'
                        }}>
                            {place.memo}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PlaceCard;
