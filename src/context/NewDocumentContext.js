import { createContext, useContext, useState, useCallback, useMemo } from 'react';

const NewDocumentContext = createContext(null);

export function NewDocumentProvider({ children }) {
  const [newDocumentConfirmOpen, setNewDocumentConfirmOpen] = useState(false);

  const requestNewDocument = useCallback(() => {
    setNewDocumentConfirmOpen(true);
  }, []);

  const dismissNewDocumentConfirm = useCallback(() => {
    setNewDocumentConfirmOpen(false);
  }, []);

  const confirmNewDocument = useCallback(() => {
    setNewDocumentConfirmOpen(false);
    if (typeof window !== 'undefined') {
      window.location.assign('/DocumentGenerate');
    }
  }, []);

  const value = useMemo(
    () => ({
      newDocumentConfirmOpen,
      requestNewDocument,
      dismissNewDocumentConfirm,
      confirmNewDocument,
    }),
    [
      newDocumentConfirmOpen,
      requestNewDocument,
      dismissNewDocumentConfirm,
      confirmNewDocument,
    ]
  );

  return <NewDocumentContext.Provider value={value}>{children}</NewDocumentContext.Provider>;
}

export function useNewDocument() {
  return useContext(NewDocumentContext);
}
