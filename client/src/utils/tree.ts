export interface FileNode {
  id: string;
  path: string;
  content: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TreeNode {
  name: string;
  path: string;
  children: TreeNode[];
  file?: FileNode;
}

export const buildTree = (files: FileNode[]): TreeNode[] => {
  const root: TreeNode = { name: '', path: '', children: [] };

  files.forEach((file) => {
    const parts = file.path.split('/').filter(Boolean);
    let current = root;

    parts.forEach((part, idx) => {
      const fullPath = parts.slice(0, idx + 1).join('/');
      let next = current.children.find((child) => child.name === part);
      if (!next) {
        next = { name: part, path: fullPath, children: [] };
        current.children.push(next);
      }
      current = next;
    });

    current.file = file;
  });

  return root.children;
};
