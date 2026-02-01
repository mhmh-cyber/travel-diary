import React, { useState } from 'react';
import { useProject } from '../contexts/ProjectContext';
import MapView from './MapView';
import TimelineView from './TimelineView';
import { Plus, ChevronLeft } from 'lucide-react';
import PlaceFormModal from './PlaceFormModal';
import PlaceDetailModal from './PlaceDetailModal';

const ProjectView = () => {
    const { state, dispatch, currentProject } = useProject();
    const project = currentProject; // Use derived value logic
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState(null);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', position: 'relative' }}>
            <header style={{
                height: 'var(--header-height)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 1rem',
                backgroundColor: 'var(--card-bg)',
                borderBottom: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-sm)',
                zIndex: 10,
                gap: '0.5rem'
            }}>
                <button onClick={() => dispatch({ type: 'EXIT_PROJECT' })}>
                    <ChevronLeft />
                </button>
                <h1 style={{ fontSize: '1.125rem', fontWeight: 700 }}>{project.title}</h1>
                <span style={{ marginLeft: 'auto', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    {project.startDate ? `${project.startDate} · ` : ''}{project.nights}박 {project.days}일
                </span>
            </header>

            <MapView />

            <TimelineView onCardClick={(place) => setSelectedPlace(place)} />

            <button
                onClick={() => setIsModalOpen(true)}
                style={{
                    position: 'absolute',
                    bottom: '2rem',
                    right: '2rem',
                    width: '3.5rem',
                    height: '3.5rem',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary-color)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 20
                }}
            >
                <Plus size={24} />
            </button>

            {isModalOpen && (
                <PlaceFormModal onClose={() => setIsModalOpen(false)} />
            )}

            {selectedPlace && (
                <PlaceDetailModal
                    place={selectedPlace}
                    onClose={() => setSelectedPlace(null)}
                />
            )}
        </div>
    );
};

export default ProjectView;
