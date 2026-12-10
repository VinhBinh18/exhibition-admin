"use client";

import React from "react";
import { Task, ViewMode } from 'gantt-task-react';
import TriggerGanttChart from "./index";
import { Calendar, BarChart3 } from 'lucide-react';

// Example tasks data
const exampleTasks: Task[] = [
  {
    id: "1",
    name: "Task 1",
    start: new Date(2024, 0, 1),
    end: new Date(2024, 0, 5),
    type: "task",
    progress: 50,
    styles: { backgroundColor: "#4CAF50" }
  },
  {
    id: "2", 
    name: "Task 2",
    start: new Date(2024, 0, 3),
    end: new Date(2024, 0, 8),
    type: "task",
    progress: 30,
    styles: { backgroundColor: "#2196F3" }
  },
  {
    id: "3",
    name: "Milestone 1",
    start: new Date(2024, 0, 10),
    end: new Date(2024, 0, 10),
    type: "milestone",
    progress: 0,
    styles: { backgroundColor: "#FF9800" }
  }
];

export default function TriggerGanttChartExample() {
  const handleDoubleClick = (task: Task) => {
    console.log("Double clicked task:", task);
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold">TriggerGanttChart Examples</h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">Default Trigger (BarChart3 icon)</h3>
          <TriggerGanttChart
            tasks={exampleTasks}
            onDoubleClick={handleDoubleClick}
            title="Project Timeline"
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-2">Custom Icon (Calendar)</h3>
          <TriggerGanttChart
            tasks={exampleTasks}
            onDoubleClick={handleDoubleClick}
            title="Schedule View"
            triggerIcon={<Calendar className="w-5 h-5 text-[#08356c]" />}
            triggerClassName="p-2 hover:bg-blue-100 rounded-md cursor-pointer"
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-2">Custom Styling</h3>
          <TriggerGanttChart
            tasks={exampleTasks}
            onDoubleClick={handleDoubleClick}
            title="Custom Gantt"
            triggerIcon={<BarChart3 className="w-6 h-6 text-green-600" />}
            triggerClassName="p-3 bg-green-50 hover:bg-green-100 rounded-lg cursor-pointer border border-green-200"
            rowHeight={50}
            headerHeight={50}
            viewMode={ViewMode.Week}
          />
        </div>
      </div>
    </div>
  );
} 