"use client";
import React from "react";
import { Gantt, Task, ViewMode } from 'gantt-task-react';
import "gantt-task-react/dist/index.css";

interface GanttComponentProps {
  tasks: Task[];
  onDoubleClick?: (task: Task) => void;
  rowHeight?: number;
  headerHeight?: number;
  viewMode?: ViewMode;
  listCellWidth?: string;
}

export default function GanttChart({ 
  tasks, 
  onDoubleClick = () => {}, 
  rowHeight = 40, 
  headerHeight = 40, 
  viewMode = ViewMode.Day,
  listCellWidth = "150px"
}: GanttComponentProps) {
  return (
    <>
    {tasks.length > 0 ? (
      <div className="w-full h-full" style={{ height: '600px', width: '100%' }}>
    <Gantt
      tasks={tasks}
      rowHeight={rowHeight}
      headerHeight={headerHeight}
      viewMode={viewMode}
      onDoubleClick={onDoubleClick}
      listCellWidth={listCellWidth}
      TooltipContent={({ task }) => (
        <div style={{
          background: "white",
          borderRadius: 6,
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          padding: 10,
          fontSize: 16,
          minWidth: 180
        }}>
          <b style={{ fontWeight: 700 }}>{task.name}</b>
          <br />
          Start: {task.start.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, " ")}
          <br />
          End: {task.end.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, " ")}
        </div>
      )}
    />
    </div>
    ) : (
      <div className="flex items-center justify-center h-full text-gray-500">
        No tasks available
      </div>
    )}
    </>
  );
} 