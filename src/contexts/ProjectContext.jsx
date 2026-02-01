import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { v4 as uuidv4 } from 'uuid';

const ProjectContext = createContext();

const initialState = {
    projects: [],
    currentProjectId: null,
};

const projectReducer = (state, action) => {
    switch (action.type) {
        case 'LOAD_PROJECTS':
            return {
                ...state,
                projects: action.payload || []
            };

        case 'CREATE_PROJECT':
            const newProject = {
                id: uuidv4(),
                title: action.payload.title,
                startDate: action.payload.startDate,
                nights: action.payload.nights,
                days: parseInt(action.payload.nights) + 1,
                days: parseInt(action.payload.nights) + 1,
                places: [],
                dayColors: {} // { 1: '#FF5733', 2: '#33FF57' }
            };
            return {
                ...state,
                projects: [...state.projects, newProject],
                currentProjectId: newProject.id
            };

        case 'DELETE_PROJECT':
            return {
                ...state,
                projects: state.projects.filter(p => p.id !== action.payload),
                currentProjectId: state.currentProjectId === action.payload ? null : state.currentProjectId
            };

        case 'SELECT_PROJECT':
            return {
                ...state,
                currentProjectId: action.payload
            };

        case 'EXIT_PROJECT':
            return {
                ...state,
                currentProjectId: null
            };

        // Place actions need to update a specific project inside the array
        case 'ADD_PLACE':
            return {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id !== state.currentProjectId) return p;
                    return {
                        ...p,
                        places: [...p.places, { ...action.payload, id: uuidv4() }]
                    };
                })
            };

        case 'UPDATE_PLACE':
            return {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id !== state.currentProjectId) return p;
                    return {
                        ...p,
                        places: p.places.map(place => place.id === action.payload.id ? action.payload : place)
                    };
                })
            };

        case 'DELETE_PLACE':
            return {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id !== state.currentProjectId) return p;
                    return {
                        ...p,
                        places: p.places.filter(place => place.id !== action.payload)
                    };
                })
            };

        case 'REORDER_PLACES':
            return {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id !== state.currentProjectId) return p;
                    return {
                        ...p,
                        places: action.payload
                    };
                    return {
                        ...p,
                        places: action.payload
                    };
                })
            };

        case 'UPDATE_DAY_COLOR':
            return {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id !== state.currentProjectId) return p;
                    return {
                        ...p,
                        dayColors: {
                            ...p.dayColors,
                            [action.payload.day]: action.payload.color
                        }
                    };
                })
            };

        default:
            return state;
    }
};

export function ProjectProvider({ children }) {
    const [state, dispatch] = useReducer(projectReducer, initialState);

    // Load from local storage on init
    useEffect(() => {
        // Try to load new format first
        const savedProjects = localStorage.getItem('travel-diary-projects');
        if (savedProjects) {
            try {
                const parsed = JSON.parse(savedProjects);
                dispatch({ type: 'LOAD_PROJECTS', payload: parsed });
            } catch (e) {
                console.error("Failed to load projects", e);
            }
        } else {
            // Fallback: migrate old single project format if exists
            const oldProject = localStorage.getItem('travel-diary-project');
            if (oldProject) {
                try {
                    const parsed = JSON.parse(oldProject);
                    dispatch({ type: 'LOAD_PROJECTS', payload: [parsed] });
                } catch (e) { console.error(e) }
            }
        }
    }, []);

    // Save to local storage on change
    useEffect(() => {
        if (state.projects.length > 0) {
            localStorage.setItem('travel-diary-projects', JSON.stringify(state.projects));
        } else {
            // Clear if empty to avoid keeping stale data? Or just save empty array
            localStorage.setItem('travel-diary-projects', JSON.stringify([]));
        }
    }, [state.projects]);

    // Helper to get current project object
    const getCurrentProject = () => {
        return state.projects.find(p => p.id === state.currentProjectId);
    };

    return (
        <ProjectContext.Provider value={{ state, dispatch, currentProject: getCurrentProject() }}>
            {children}
        </ProjectContext.Provider>
    );
}

export function useProject() {
    const context = useContext(ProjectContext);
    if (!context) {
        throw new Error('useProject must be used within a ProjectProvider');
    }
    return context;
}
