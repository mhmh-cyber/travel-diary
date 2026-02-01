import React, { useState, useEffect } from 'react';
import { useProject } from '../contexts/ProjectContext';
import { X, Trash2, Image as ImageIcon, Video } from 'lucide-react';

const PlaceDetailModal = ({ place, onClose }) => {
    const { dispatch } = useProject();

    // Edit States
    const [name, setName] = useState(place.name);
    const [category, setCategory] = useState(place.category);
    const [time, setTime] = useState(place.time || ''); // Optional time
    const [cost, setCost] = useState(place.cost || 0);
    const [memo, setMemo] = useState(place.memo || '');
    const [media, setMedia] = useState(place.media || []);

    const timeOptions = [];
    for (let i = 0; i < 24; i++) {
        const h = i.toString().padStart(2, '0');
        timeOptions.push(`${h}:00`);
    }

    const handleSave = () => {
        dispatch({
            type: 'UPDATE_PLACE',
            payload: {
                ...place,
                name,
                category,
                time, // Include time
                cost: parseInt(cost),
                memo,
                media
            }
        });
        onClose();
    };

    const handleDelete = () => {
        if (window.confirm('정말 삭제하시겠습니까?')) {
            dispatch({
                type: 'DELETE_PLACE',
                payload: place.id
            });
            onClose();
        }
    };

    const handleAddMedia = (type) => {
        // Mock media upload
        const newMedia = type === 'image'
            ? 'https://via.placeholder.com/150'
            : 'https://via.placeholder.com/150?text=Video';
        setMedia([...media, newMedia]);
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000
        }}>
            <div style={{
                backgroundColor: 'var(--card-bg)',
                width: '90%',
                maxWidth: '500px',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                maxHeight: '90vh',
                overflowY: 'auto'
            }}>
                <div style={{
                    padding: '1rem',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <h3 style={{ fontWeight: 600 }}>장소 상세 / 수정</h3>
                    <button onClick={onClose}><X size={20} /></button>
                </div>

                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>장소명</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>카테고리</label>
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>시간 (선택)</label>
                        <select
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        >
                            <option value="">시간 미지정</option>
                            {timeOptions.map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>주소 (수정 불가)</label>
                        <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            {place.address}
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>사용 금액</label>
                        <input
                            type="number"
                            value={cost}
                            onChange={(e) => setCost(e.target.value)}
                            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>메모</label>
                        <textarea
                            value={memo}
                            onChange={(e) => setMemo(e.target.value)}
                            rows={3}
                            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>사진 및 비디오</label>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                            {media.map((src, idx) => (
                                <img key={idx} src={src} alt="media" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                onClick={() => handleAddMedia('image')}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.25rem',
                                    padding: '0.5rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem'
                                }}
                            >
                                <ImageIcon size={16} /> 사진 추가
                            </button>
                            <button
                                onClick={() => handleAddMedia('video')}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.25rem',
                                    padding: '0.5rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem'
                                }}
                            >
                                <Video size={16} /> 영상 추가
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button
                            onClick={handleDelete}
                            style={{
                                flex: 1,
                                padding: '0.75rem',
                                backgroundColor: 'white',
                                color: 'var(--danger-color)',
                                border: '1px solid var(--danger-color)',
                                borderRadius: 'var(--radius-md)',
                                fontWeight: 600
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                <Trash2 size={16} /> 삭제
                            </div>
                        </button>
                        <button
                            onClick={handleSave}
                            style={{
                                flex: 2,
                                padding: '0.75rem',
                                backgroundColor: 'var(--primary-color)',
                                color: 'white',
                                borderRadius: 'var(--radius-md)',
                                fontWeight: 600
                            }}
                        >
                            저장
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PlaceDetailModal;
