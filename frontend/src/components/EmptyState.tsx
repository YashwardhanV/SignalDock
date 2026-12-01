export function EmptyState({ message }: { message: string }) {
  return (
    <div className="empty-state">
      <span>{message}</span>
    </div>
  );
}
