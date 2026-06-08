import { Button } from "@/components/ui/button";

interface LoadMoreProps {
  show: boolean;
  loading: boolean;
  onClick: () => void;
}

/** Centered "Load more" button for cursor-paginated lists. Renders nothing
 *  when there's no next page. */
export function LoadMore({ show, loading, onClick }: LoadMoreProps) {
  if (!show) return null;
  return (
    <div className="flex justify-center">
      <Button variant="outline" onClick={onClick} disabled={loading}>
        {loading ? "Loading…" : "Load more"}
      </Button>
    </div>
  );
}
