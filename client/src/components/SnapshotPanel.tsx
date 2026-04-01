interface Snapshot {
  id: string;
  merkleHash: string;
  createdAt: string;
}

export const SnapshotPanel = ({ snapshots, canRestore, onRestore }: { snapshots: Snapshot[]; canRestore: boolean; onRestore: (id: string) => void }) => {
  return (
    <section>
      <h4>Snapshots</h4>
      {snapshots.map((snapshot) => (
        <div key={snapshot.id} style={{ borderBottom: '1px solid #ddd', padding: 6 }}>
          <small>{new Date(snapshot.createdAt).toLocaleString()}</small>
          <div>{snapshot.merkleHash.slice(0, 12)}</div>
          {canRestore && <button onClick={() => window.confirm('Restore this snapshot?') && onRestore(snapshot.id)}>Restore</button>}
        </div>
      ))}
    </section>
  );
};
