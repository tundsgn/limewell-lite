import type { ReactNode } from 'react';

// Lite: widgets render in a fixed order.
// Drag & drop, add / remove widgets and a saved layout come with the full Limewell template.

export interface SortableItem {
  id: string;
  title: string;
  className?: string;
  node: ReactNode;
}

export function resetLayout(_zones: string[]) {}

export function SortableGrid({
  zone,
  items,
  className = '',
}: {
  zone: string;
  items: SortableItem[];
  editing: boolean;
  className?: string;
  onAnnounce?: (msg: string) => void;
  onRemove?: (id: string) => void;
  version?: number;
}) {
  return (
    <div className={className}>
      {items.map((it) => (
        <div key={it.id} className={`sortable-item ${it.className ?? ''}`} data-sort-zone={zone} data-sort-id={it.id}>
          {it.node}
        </div>
      ))}
    </div>
  );
}
