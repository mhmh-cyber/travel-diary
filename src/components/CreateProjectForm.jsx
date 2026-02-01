import React, { useState, useEffect } from 'react';
import { useProject } from '../contexts/ProjectContext';
import { differenceInCalendarDays, addDays, format } from 'date-fns';

const CreateProjectForm = ({ onCancel }) => {
    const { dispatch } = useProject();

    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(addDays(new Date(), 1), 'yyyy-MM-dd'));

    // Input Mode: 'period' (박수 선택) or 'range' (날짜 범위 선택)
    const [inputMode, setInputMode] = useState('period');
    const [nights, setNights] = useState(1);

    // Sync nights and endDate when mode changes or values change
    useEffect(() => {
        if (inputMode === 'range' && startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            const diff = differenceInCalendarDays(end, start);
            if (diff >= 0) {
                setNights(diff);
            }
        }
    }, [startDate, endDate, inputMode]);

    // Don't auto-calculate endDate in period mode if startDate is missing.
    useEffect(() => {
        if (inputMode === 'period' && startDate) {
            const start = new Date(startDate);
            const end = addDays(start, nights);
            setEndDate(format(end, 'yyyy-MM-dd'));
        }
    }, [startDate, nights, inputMode]);


    const handleSubmit = (e) => {
        e.preventDefault();
        // Validation: Title always required.
        // StartDate required ONLY if inputMode is 'range'.
        if (!title) return;
        if (inputMode === 'range' && !startDate) return;

        let finalStartDate = startDate;
        let finalNights = nights;

        if (inputMode === 'range') {
            const start = new Date(startDate);
            const end = new Date(endDate);
            finalNights = differenceInCalendarDays(end, start);
            if (finalNights < 0) {
                alert('종료일은 시작일보다 빠를 수 없습니다.');
                return;
            }
        } else {
            // Period mode: startDate is optional and hidden.
            // If user previously set a date in range mode and switched back, it might be there.
            // But if we want "No start date" for period mode, we should force it to empty.
            // OR if we want to default to today if hidden?
            // User request: "When setting nights, start date is NOT needed".
            // So we explicitly set it to empty string.
            finalStartDate = '';
        }

        dispatch({
            type: 'CREATE_PROJECT',
            payload: { title, startDate: finalStartDate, nights: parseInt(finalNights) }
        });
        if (onCancel) onCancel();
    };

    return (
        <div style={{
            maxWidth: '400px',
            margin: '2rem auto',
            padding: '2rem',
            backgroundColor: 'var(--card-bg)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-md)'
        }}>
            <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>새 여행 만들기</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>여행 이름</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        placeholder="예: 제주도 3박 4일"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--border-color)',
                            fontSize: '1rem'
                        }}
                    />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.25rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)' }}>
                    <button
                        type="button"
                        onClick={() => setInputMode('period')}
                        style={{
                            flex: 1,
                            padding: '0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: inputMode === 'period' ? 'white' : 'transparent',
                            boxShadow: inputMode === 'period' ? 'var(--shadow-sm)' : 'none',
                            fontWeight: inputMode === 'period' ? 600 : 400,
                            fontSize: '0.875rem'
                        }}
                    >
                        박수(Night)로 설정
                    </button>
                    <button
                        type="button"
                        onClick={() => setInputMode('range')}
                        style={{
                            flex: 1,
                            padding: '0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: inputMode === 'range' ? 'white' : 'transparent',
                            boxShadow: inputMode === 'range' ? 'var(--shadow-sm)' : 'none',
                            fontWeight: inputMode === 'range' ? 600 : 400,
                            fontSize: '0.875rem'
                        }}
                    >
                        날짜 범위로 설정
                    </button>
                </div>

                {/* Show Start Date only if mode is range */}
                {inputMode === 'range' && (
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>시작일</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border-color)',
                                fontSize: '1rem'
                            }}
                        />
                    </div>
                )}

                {inputMode === 'period' ? (
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>기간 ({nights}박 {nights + 1}일)</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <input
                                type="range"
                                min="0"
                                max="30"
                                value={nights}
                                onChange={(e) => setNights(parseInt(e.target.value))}
                                style={{ flex: 1 }}
                            />
                            <span style={{ minWidth: '3rem', textAlign: 'right' }}>{nights}박</span>
                        </div>
                    </div>
                ) : (
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>종료일 ({nights}박 {nights + 1}일)</label>
                        <input
                            type="date"
                            value={endDate}
                            min={startDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border-color)',
                                fontSize: '1rem'
                            }}
                        />
                    </div>
                )}

                <button
                    type="submit"
                    style={{
                        marginTop: '1rem',
                        padding: '0.75rem',
                        backgroundColor: 'var(--primary-color)',
                        color: 'white',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 600,
                        fontSize: '1rem'
                    }}
                >
                    여행 시작하기
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    style={{
                        padding: '0.75rem',
                        backgroundColor: 'white',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 600,
                        fontSize: '1rem'
                    }}
                >
                    취소
                </button>
            </form>
        </div>
    );
};

export default CreateProjectForm;
