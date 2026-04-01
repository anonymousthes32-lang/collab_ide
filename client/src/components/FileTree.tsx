import { buildTree, FileNode, TreeNode } from '../utils/tree';

const flattenTree = (nodes: TreeNode[], depth = 0): Array<{ node: TreeNode; depth: number }> => {
  return nodes.flatMap((node) => [{ node, depth }, ...flattenTree(node.children, depth + 1)]);
};

export const FileTree = ({ files, activeFileId, onSelect }: { files: FileNode[]; activeFileId?: string; onSelect: (file: FileNode) => void }) => {
  const rows = flattenTree(buildTree(files));
  const rowHeight = 28;
  const viewport = 360;

  return (
    <div style={{ height: viewport, overflow: 'auto', border: '1px solid #ddd' }}>
      <div style={{ height: rows.length * rowHeight, position: 'relative' }}>
        {rows.map(({ node, depth }, idx) => {
          const top = idx * rowHeight;
          return (
            <div key={node.path} style={{ position: 'absolute', top, left: 0, right: 0, height: rowHeight, paddingLeft: 8 + depth * 14 }}>
              {node.file ? (
                <button
                  style={{ fontWeight: node.file.id === activeFileId ? 700 : 400 }}
                  onClick={() => onSelect(node.file!)}
                >
                  {node.name}
                </button>
              ) : (
                <span>{node.name}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
