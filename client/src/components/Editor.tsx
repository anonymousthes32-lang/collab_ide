import Editor from '@monaco-editor/react';

export const MonacoPane = ({ value, onChange }: { value: string; onChange: (next: string) => void }) => {
  return <Editor theme="vs-dark" language="typescript" value={value} onChange={(next) => onChange(next ?? '')} />;
};
