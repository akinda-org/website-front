import React from "react";

export const DragHandle: React.FC = () => {
  return (
    <div
      style={{
        cursor: "move",
        padding: "8px",
        textAlign: "center",
        userSelect: "none",
        fontSize: "18px",
        lineHeight: "1",
        color: "#8c8c8c",
      }}
    >
      ⋮⋮
    </div>
  );
};

