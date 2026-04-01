import Docker from 'dockerode';
import { env } from '../config/env.js';

const docker = new Docker({ socketPath: env.dockerSocketPath });

const labelForProject = (projectId: string) => `collab-ide-${projectId}`;

export const ensureProjectContainer = async (projectId: string): Promise<string> => {
  const name = labelForProject(projectId);
  const found = await docker.listContainers({ all: true, filters: { name: [name] } as unknown as undefined });

  if (found.length > 0) {
    const existing = docker.getContainer(found[0].Id);
    await existing.start().catch(() => undefined);
    return found[0].Id;
  }

  const container = await docker.createContainer({
    name,
    Image: 'node:22-alpine',
    Cmd: ['sh'],
    Tty: true,
    OpenStdin: true,
    HostConfig: {
      Memory: 256 * 1024 * 1024,
      NanoCpus: 500_000_000,
      ReadonlyRootfs: true,
      NetworkMode: 'none',
      AutoRemove: true,
      Binds: [],
      Tmpfs: { '/workspace': 'rw,size=128m' }
    },
    WorkingDir: '/workspace'
  });

  await container.start();
  return container.id;
};
