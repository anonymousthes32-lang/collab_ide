import Editor from '@monaco-editor/react';

export const EditorPane = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  return <Editor theme="vs-dark" language="typescript" value={value} onChange={(next) => onChange(next ?? '')} />;
};
