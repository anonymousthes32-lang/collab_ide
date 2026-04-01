export const ApiErrorBanner = ({ message }: { message: string | null }) => {
  if (!message) return null;
  return <div style={{ background: '#fee2e2', color: '#991b1b', padding: 8, marginBottom: 12 }}>{message}</div>;
};
