import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  "data-row-key": string;
  children: React.ReactNode;
}

export const DraggableTableRow: React.FC<Readonly<RowProps>> = ({
  "data-row-key": rowKey,
  children,
  ...props
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `feature-${rowKey}`,
    data: {
      type: "row",
    },
  });

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,
    cursor: "move",
    ...(isDragging ? { position: "relative", zIndex: 9999 } : {}),
  };

  // Prevent drag when clicking on interactive elements
  const handlePointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    // Check if click is on a button or interactive element
    if (
      target.tagName === "BUTTON" ||
      target.closest("button") ||
      target.closest(".ant-btn") ||
      target.closest(".ant-popconfirm") ||
      target.closest(".ant-tooltip") ||
      target.closest("input") ||
      target.closest("textarea")
    ) {
      e.stopPropagation();
      return;
    }
    // Apply drag listeners
    if (listeners?.onPointerDown) {
      listeners.onPointerDown(e as any);
    }
  };

  return (
    <tr
      {...props}
      ref={setNodeRef}
      style={style}
      {...attributes}
      onPointerDown={handlePointerDown}
    >
      {children}
    </tr>
  );
};

