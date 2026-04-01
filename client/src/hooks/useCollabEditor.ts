import { useEffect, useRef } from 'react';
import * as Y from 'yjs';

export const useCollabEditor = (fileId?: string) => {
  const docRef = useRef<Y.Doc | null>(null);

  useEffect(() => {
    if (!fileId) return;

    const doc = new Y.Doc();
    docRef.current = doc;

    return () => {
      doc.destroy();
      docRef.current = null;
    };
  }, [fileId]);

  return docRef;
};
