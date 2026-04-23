import { useState, useCallback } from 'react';

// Hook do zarządzania stanami wszystkich modali
export function useModalState() {
    const [schemaModalOpen, setSchemaModalOpen] = useState(false);
    const [jsonModalOpen, setJsonModalOpen] = useState(false);
    const [functionModalOpen, setFunctionModalOpen] = useState(false);
    const [editModal, setEditModal] = useState({ isOpen: false, nodeId: null, type: '', variableType: null, schemaDefinition: null, initialSchemaValues: null });

    // Stany związane z danymi w modalach
    const [toastMsg, setToastMsg] = useState(null);
    const [varsForm, setVarsForm] = useState({ name: '', type: 'integer', isArray: false });
    const [schemaNameInput, setSchemaNameInput] = useState('');
    const [nodeForm, setNodeForm] = useState({});
    const [generatedJson, setGeneratedJson] = useState('');
    const [editingFunctionId, setEditingFunctionId] = useState(null);
    const [functionInitialData, setFunctionInitialData] = useState(null);

    const handleEditModalCancel = useCallback(() => {
        setEditModal({ isOpen: false, nodeId: null, type: '', variableType: null, schemaDefinition: null, initialSchemaValues: null });
        setNodeForm({});
    }, []);

    const handleSchemaCancel = useCallback(() => setSchemaModalOpen(false), []);

    const handleCloseFunctionModal = useCallback(() => {
        setFunctionModalOpen(false);
        setEditingFunctionId(null);
        setFunctionInitialData(null);
    }, []);

    const showToast = useCallback((message) => {
        setToastMsg(message);
    }, []);

    return {
        schemaModalOpen, setSchemaModalOpen,
        jsonModalOpen, setJsonModalOpen,
        functionModalOpen, setFunctionModalOpen,
        editModal, setEditModal,
        toastMsg, showToast, // Zmieniono setToastMsg na showToast dla spójności
        varsForm, setVarsForm,
        schemaNameInput, setSchemaNameInput,
        nodeForm, setNodeForm,
        generatedJson, setGeneratedJson,
        editingFunctionId, setEditingFunctionId,
        functionInitialData, setFunctionInitialData,
        handleEditModalCancel,
        handleSchemaCancel,
        handleCloseFunctionModal,
    };
}
