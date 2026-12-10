"use client";
import { ChartGantt } from 'lucide-react';
import TriggerCustomDialog from "../trigger-custom-dialog";
import CustomGanttChart from "../gantt-chart";
import { Task, ViewMode } from 'gantt-task-react';

interface TriggerGanttChartProps {
  tasks: Task[];
  onDoubleClick?: (task: Task) => void;
  rowHeight?: number;
  headerHeight?: number;
  viewMode?: ViewMode;
  listCellWidth?: string;
  title?: string;
  triggerIcon?: React.ReactNode;
  triggerClassName?: string;
  clickTrigger?: () => void;
}

export default function TriggerGanttChart({
  tasks,
  onDoubleClick = () => {},
  rowHeight = 40,
  headerHeight = 40,
  viewMode = ViewMode.Day,
  listCellWidth = "150px",
  title = "Gantt Chart",
  triggerIcon,
  triggerClassName = "p-2 hover:bg-gray-100 rounded-md cursor-pointer",
  clickTrigger = () => {}
}: TriggerGanttChartProps) {
  const defaultIcon = <ChartGantt className="w-5 h-5 text-gray-600" onClick={clickTrigger}/>;
  
  return (
    <TriggerCustomDialog
      triggerPart={
        <div className={triggerClassName}>
          {triggerIcon || defaultIcon}
        </div>
      }
      title={title}
    >
      <div style={{ height: '600px', width: '100%' }}>
        <CustomGanttChart
          tasks={tasks}
          onDoubleClick={onDoubleClick}
          rowHeight={rowHeight}
          headerHeight={headerHeight}
          viewMode={viewMode}
          listCellWidth={listCellWidth}
        />
      </div>
    </TriggerCustomDialog>
  );
}