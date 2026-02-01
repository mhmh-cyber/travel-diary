import React, { useState } from 'react';
import { useProject } from '../contexts/ProjectContext';
import { X, MapPin } from 'lucide-react';

const PlaceFormModal = ({ onClose }) => {
    const { state, dispatch, currentProject } = useProject();
    const project = currentProject;

    const [link, setLink] = useState('');
    const [loading, setLoading] = useState(false);

    // Form States
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [address, setAddress] = useState('');
    const [lat, setLat] = useState(null);
    const [lng, setLng] = useState(null);

    const [day, setDay] = useState(1);
    const [time, setTime] = useState('10:00');

    // Handle Paste event to auto-fetch
    const handlePaste = (e) => {
        const pastedText = e.clipboardData.getData('text');
        // Simple check if it looks like a URL
        if (pastedText && (pastedText.startsWith('http') || pastedText.startsWith('www'))) {
            // We need to set state and trigger fetch. 
            // Since fetching relies on 'link' state which updates async, we pass the text directly.
            setLink(pastedText);
            handleFetchInfo(pastedText);
        }
    };
    const [cost, setCost] = useState('');
    const [memo, setMemo] = useState('');

    const handleFetchInfo = (urlOverride) => {
        const targetLink = typeof urlOverride === 'string' ? urlOverride : link;
        if (!targetLink) return;
        setLoading(true);

        // Mock API call to fetch Naver Map info
        setTimeout(() => {
            // Fake data based on "parsing"
            setName('예시 장소 (네이버 지도)');
            setCategory('음식점 > 한식');
            setAddress('서울특별시 강남구 테헤란로 123');
            setLat(37.4979); // Gangnam Station
            setLng(127.0276);
            setLoading(false);
        }, 1000);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch({
            type: 'ADD_PLACE',
            payload: {
                day,
                time,
                name,
                category,
                address,
                lat: lat || 37.5665,
                lng: lng || 126.9780,
                cost: cost ? parseInt(cost) : 0,
                memo,
                originalLink: link
            }
        });
        onClose();
    };

    const timeOptions = [];
    for (let i = 0; i < 24; i++) {
        const h = i.toString().padStart(2, '0');
        timeOptions.push(`${h}:00`);
    }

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
                    <h3 style={{ fontWeight: 600 }}>장소 추가</h3>
                    <button onClick={onClose}><X size={20} /></button>
                </div>

                <div style={{ padding: '1.5rem' }}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
                            네이버 지도 링크
                        </label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="text"
                                value={link}
                                onChange={(e) => setLink(e.target.value)}
                                placeholder="https://map.naver.com/..."
                                onPaste={handlePaste}
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-color)'
                                }}
                            />
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {name && (
                            <div style={{
                                padding: '1rem',
                                backgroundColor: 'var(--bg-color)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: '0.5rem'
                            }}>
                                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <MapPin size={16} /> {name}
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                    {category} | {address}
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
                                    일자
                                </label>
                                <select
                                    value={day}
                                    onChange={(e) => setDay(parseInt(e.target.value))}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-color)'
                                    }}
                                >
                                    {Array.from({ length: project.days }, (_, i) => i + 1).map(d => (
                                        <option key={d} value={d}>{d}일차</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
                                    시간
                                </label>
                                <select
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-color)'
                                    }}
                                >
                                    <option value="">시간 미지정</option>
                                    {timeOptions.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
                                사용 금액 (선택)
                            </label>
                            <input
                                type="number"
                                value={cost}
                                onChange={(e) => setCost(e.target.value)}
                                placeholder="0"
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-color)'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
                                메모
                            </label>
                            <textarea
                                value={memo}
                                onChange={(e) => setMemo(e.target.value)}
                                rows={3}
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-color)'
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={!name}
                            style={{
                                padding: '1rem',
                                backgroundColor: 'var(--primary-color)',
                                color: 'white',
                                borderRadius: 'var(--radius-md)',
                                fontWeight: 600,
                                marginTop: '1rem',
                                opacity: !name ? 0.5 : 1
                            }}
                        >
                            장소 등록
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PlaceFormModal;
