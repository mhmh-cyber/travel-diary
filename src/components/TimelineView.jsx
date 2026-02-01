import React, { useMemo } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { useProject } from '../contexts/ProjectContext';
import PlaceCard from './PlaceCard';
import { createPortal } from 'react-dom';

const TimelineView = ({ onCardClick }) => {
    const { state, dispatch, currentProject } = useProject();
    const project = currentProject;
    const places = project.places;
    const dayColors = project.dayColors || {};

    // Handler for color change
    const handleColorChange = (day, color) => {
        dispatch({
            type: 'UPDATE_DAY_COLOR',
            payload: { day, color }
        });
    };

    const days = Array.from({ length: project.days }, (_, i) => i + 1);

    // Group places by day
    const placesByDay = useMemo(() => {
        const grouped = {};
        days.forEach(day => grouped[day] = []);
        places.forEach(place => {
            if (grouped[place.day]) {
                grouped[place.day].push(place);
            }
        });
        // Sort by list order or time is handled by the order in array in real app
        // Here we just use the order they appear in the state array, 
        // but robust implementation would store an 'order' index. 
        // We will trust the array order for now.
        return grouped;
    }, [places, days]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // Prevent accidental drags
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const [activeId, setActiveId] = React.useState(null);

    const findContainer = (id) => {
        if (id in placesByDay) return id;
        const place = places.find(p => p.id === id);
        return place ? place.day : null;
    };

    const handleDragStart = (event) => {
        setActiveId(event.active.id);
    };

    const handleDragOver = (event) => {
        const { active, over } = event;
        const overId = over?.id;

        if (!overId || active.id === overId) return;

        const activeContainer = findContainer(active.id);
        const overContainer = findContainer(overId); // Could be a Place ID or Day ID (if we make columns droppable)

        // If "over" is a Day column ID (we need to make columns droppable containers or handle this logic)
        // Since we are using SortableContext, "over" is usually another item. 
        // We need to allow dropping on empty columns.

        // Strategy: We will treat the lists as connected.
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        const activeContainer = findContainer(active.id);
        const overContainer = over ? (days.includes(over.id) ? over.id : findContainer(over.id)) : null;

        if (
            !activeContainer ||
            !overContainer ||
            (activeContainer === overContainer && active.id === over.id)
        ) {
            setActiveId(null);
            return;
        }

        // Logic Update
        // 1. If moving within same day
        // 2. If moving to different day

        let newPlaces = [...places];

        if (activeContainer === overContainer) {
            // Reorder within same list
            // We need to extract just this day's items, reorder, then merge back?
            // Or simpler: Reorder the global list? No, global list is mixed.
            // We should find the indices in the global list. 
            // Actually, arrayMove works on indexes. We need indexes relative to the container?
            // dnd-kit works best when the data model matches the visual structure (nested).
            // Our data model is flat (list of places with day property).

            // To properly handle this, we need to map the visual order back to the data state.
            // Simplified approach for this task:
            // Just update the 'day' property if changed. Order preservation is complex with flat list + filter.
            // We will just update the 'day' of the active item to 'overContainer'.

            // If we want real reordering, we need to splice the array.

            const oldIndex = newPlaces.findIndex(p => p.id === active.id);
            const newIndex = newPlaces.findIndex(p => p.id === over.id);

            if (oldIndex !== -1 && newIndex !== -1) {
                newPlaces = arrayMove(newPlaces, oldIndex, newIndex);
            }
        } else {
            // Moving to different day
            const activePlaceIndex = newPlaces.findIndex(p => p.id === active.id);
            if (activePlaceIndex !== -1) {
                newPlaces[activePlaceIndex] = {
                    ...newPlaces[activePlaceIndex],
                    day: parseInt(overContainer)
                };
                // Moves to end of that day effectively unless we insert at specific index
            }
        }

        dispatch({ type: 'REORDER_PLACES', payload: newPlaces });
        setActiveId(null);
    };

    // We need to make the Columns Droppable to handle dropping into empty lists
    // We will use a wrapper that acts as droppable? 
    // Actually SortableContext handles items. Handling dropping into empty container requires `useDroppable` on the column.

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div style={{
                flex: 1,
                overflowX: 'auto',
                padding: '1rem',
                backgroundColor: 'var(--bg-color)',
                display: 'flex',
                gap: '1rem'
            }}>
                {days.map(day => (
                    <DayColumn
                        key={day}
                        day={day}
                        places={placesByDay[day]}
                        onClickCard={onCardClick}
                        color={dayColors[day] || '#3b82f6'} // pass current color or default
                        onColorChange={(color) => handleColorChange(day, color)}
                    />
                ))}
            </div>
            <DragOverlay dropAnimation={{
                sideEffects: defaultDropAnimationSideEffects({
                    styles: {
                        active: {
                            opacity: '0.5',
                        },
                    },
                }),
            }}>
                {activeId ? (
                    <div style={{ padding: '1rem', backgroundColor: 'white', border: '1px solid black' }}>Dragging...</div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
};

// Distance calculation helper
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    var R = 6371; // Radius of the earth in km
    var dLat = deg2rad(lat2 - lat1);  // deg2rad below
    var dLon = deg2rad(lon2 - lon1);
    var a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
        ;
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c; // Distance in km
    return d;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180)
}

// Sub-component for Column
import { useDroppable } from '@dnd-kit/core';

const DayColumn = ({ day, places, onClickCard, color, onColorChange }) => {
    const { setNodeRef } = useDroppable({
        id: day
    });

    const stats = useMemo(() => {
        let totalCost = 0;
        let totalDistance = 0;

        // Sort by time or order should be guaranteed by the caller (places array)
        // For distance, we need them in order. 
        // Assuming 'places' is already the list to be rendered.

        places.forEach((place, index) => {
            totalCost += (place.cost || 0);

            if (index > 0) {
                const prev = places[index - 1];
                totalDistance += getDistanceFromLatLonInKm(prev.lat, prev.lng, place.lat, place.lng);
            }
        });

        return {
            count: places.length,
            cost: totalCost,
            distance: totalDistance
        };
    }, [places]);

    return (
        <div ref={setNodeRef} style={{
            minWidth: '280px',
            display: 'flex',
            flexDirection: 'column'
        }}>
            <div style={{
                padding: '0.5rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
                position: 'sticky',
                top: 0,
                backgroundColor: 'var(--bg-color)',
                zIndex: 1,
                borderBottom: '1px solid var(--border-color)',
                marginBottom: '0.5rem'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 'bold' }}>Day {day}</span>
                        <div style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: color,
                            overflow: 'hidden',
                            position: 'relative',
                            cursor: 'pointer',
                            boxShadow: 'var(--shadow-sm)',
                            flexShrink: 0
                        }}>
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => onColorChange(e.target.value)}
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%',
                                    opacity: 0,
                                    cursor: 'pointer',
                                    padding: 0,
                                    border: 'none'
                                }}
                                title="일정 색상 변경"
                            />
                        </div>
                    </div>
                    <span style={{ fontSize: '0.75rem' }}>{stats.count}개 일정</span>
                </div>
                {/* Visual Indicator of Color */}
                <div style={{ height: '4px', backgroundColor: color, borderRadius: '2px', marginBottom: '0.5rem', opacity: 0.7 }}></div>

                {stats.count > 0 && (
                    <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', display: 'flex', gap: '0.5rem' }}>
                        <span>💰 {stats.cost.toLocaleString()}원</span>
                        <span>🚗 {stats.distance.toFixed(1)}km</span>
                    </div>
                )}
            </div>
            <div style={{
                flex: 1,
                backgroundColor: 'rgba(255,255,255, 0.5)',
                borderRadius: 'var(--radius-md)',
                padding: '0.5rem',
                minHeight: '200px'
            }}>
                <SortableContext
                    items={places.map(p => p.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {places.map(place => (
                        <PlaceCard
                            key={place.id}
                            place={place}
                            onClick={() => onClickCard && onClickCard(place)}
                        />
                    ))}
                </SortableContext>
                {places.length === 0 && (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.8rem' }}>
                        일정 없음
                    </div>
                )}
            </div>
        </div>
    );
};

export default TimelineView;
