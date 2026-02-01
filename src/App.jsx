import React, { useState, useEffect } from 'react';
import { useProject } from './contexts/ProjectContext';
import CreateProjectForm from './components/CreateProjectForm';
import ProjectView from './components/ProjectView';
import ProjectList from './components/ProjectList';

function App() {
    const { currentProject } = useProject();
    const [isCreating, setIsCreating] = useState(false);

    // Sync state: if a project is selected (e.g., after creation), exit creating mode
    useEffect(() => {
        if (currentProject) {
            setIsCreating(false);
        }
    }, [currentProject]);

    // If a project is selected, show detail view
    // Safety check: if we are in creating mode BUT currentProject is set (after creation), we should show View.
    // However, it's cleaner to reset isCreating.
    if (currentProject) {
        return <ProjectView />;
    }

    // If creating new project
    if (isCreating) {
        return <CreateProjectForm onCancel={() => setIsCreating(false)} />;
    }

    // Default: List view
    return <ProjectList onCreateNew={() => setIsCreating(true)} />;
}

export default App;
