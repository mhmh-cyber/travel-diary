import React from 'react';
import { useProject } from '../contexts/ProjectContext';
import { Calendar, Trash2, Plus, ArrowRight } from 'lucide-react';

const ProjectList = ({ onCreateNew }) => {
    const { state, dispatch } = useProject();
    const { projects } = state;

    const handleDelete = (e, id) => {
        e.stopPropagation();
        if (window.confirm('프로젝트를 삭제하시겠습니까?')) {
            dispatch({ type: 'DELETE_PROJECT', payload: id });
        }
    };

    const handleSelect = (id) => {
        dispatch({ type: 'SELECT_PROJECT', payload: id });
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>내 여행 목록</h1>
                <button
                    onClick={onCreateNew}
                    style={{
                        padding: '0.75rem 1rem',
                        backgroundColor: 'var(--primary-color)',
                        color: 'white',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <Plus size={20} /> 새 여행
                </button>
            </div>

            {projects.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    padding: '4rem 0',
                    backgroundColor: 'white',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px dashed var(--border-color)'
                }}>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>등록된 여행이 없습니다.</p>
                    <button
                        onClick={onCreateNew}
                        style={{ color: 'var(--primary-color)', fontWeight: 600 }}
                    >
                        첫 여행을 계획해보세요!
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                    {projects.map(project => (
                        <div
                            key={project.id}
                            onClick={() => handleSelect(project.id)}
                            style={{
                                backgroundColor: 'white',
                                borderRadius: 'var(--radius-lg)',
                                padding: '1.25rem',
                                boxShadow: 'var(--shadow-sm)',
                                border: '1px solid var(--border-color)',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}>{project.title}</h3>
                                <button
                                    onClick={(e) => handleDelete(e, project.id)}
                                    style={{
                                        color: 'var(--text-secondary)',
                                        padding: '0.5rem',
                                        marginLeft: '0.5rem',
                                        borderRadius: 'var(--radius-sm)'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-color)'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                {project.startDate ? `${project.startDate} · ` : ''}{project.nights}박 {project.days}일
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProjectList;
