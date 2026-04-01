interface PresenceUser {
  userId: string;
  name?: string;
}

export const PresenceBar = ({ users }: { users: PresenceUser[] }) => {
  return (
    <div style={{ display: 'flex', gap: 8, padding: 8, borderTop: '1px solid #ddd' }}>
      {users.map((user, index) => (
        <div key={user.userId} title={user.name ?? user.userId} style={{ width: 20, height: 20, borderRadius: '50%', background: `hsl(${(index * 83) % 360} 70% 50%)` }} />
      ))}
    </div>
  );
};
