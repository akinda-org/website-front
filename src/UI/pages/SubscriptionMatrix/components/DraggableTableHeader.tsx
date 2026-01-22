import React, { createContext, useContext } from "react";
import type { UniqueIdentifier } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface DragIndexState {
  active: UniqueIdentifier;
  over: UniqueIdentifier | undefined;
  direction?: "left" | "right";
}

const DragIndexContext = createContext<DragIndexState>({ active: -1, over: -1 });

const dragActiveStyle = (dragState: DragIndexState, id: string) => {
  const { active, over } = dragState;
  let style: React.CSSProperties = {};
  if (active && active === id) {
    style = { backgroundColor: "#f0f0f0", opacity: 0.5 };
  } else if (over && id === over && active !== over) {
    style = { borderInlineStart: "2px dashed #7F56D9" };
  }
  return style;
};

interface TableHeaderCellProps extends React.HTMLAttributes<HTMLTableCellElement> {
  id?: string;
  "data-plan-id"?: number;
  children: React.ReactNode;
}

export const DraggableTableHeaderCell: React.FC<TableHeaderCellProps> = ({
  id,
  "data-plan-id": planId,
  children,
  ...props
}) => {
  const dragState = useContext(DragIndexContext);
  const sortableId = planId ? `plan-${planId}` : id || "";
  const { attributes, listeners, setNodeRef, isDragging } = useSortable({ 
    id: sortableId,
    data: {
      type: "column",
    },
    disabled: !planId && id !== "feature" && id !== "add_plan",
  });
  const style: React.CSSProperties = {
    ...props.style,
    cursor: planId ? "move" : "default",
    ...(isDragging ? { position: "relative", zIndex: 9999, userSelect: "none" } : {}),
    ...dragActiveStyle(dragState, sortableId),
  };

  return (
    <th {...props} ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </th>
  );
};

interface TableBodyCellProps extends React.HTMLAttributes<HTMLTableCellElement> {
  id: string;
  children: React.ReactNode;
}

export const DraggableTableBodyCell: React.FC<TableBodyCellProps> = ({
  id,
  children,
  ...props
}) => {
  const dragState = useContext(DragIndexContext);
  return (
    <td {...props} style={{ ...props.style, ...dragActiveStyle(dragState, id) }}>
      {children}
    </td>
  );
};

export { DragIndexContext };

