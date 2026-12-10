
export type TaskColor = "blue" | "purple" | "orange" | "green";

export type ColumnId = "todo" | "progress" | "done";

export interface Task {
    id: number;
    title: string;
    description: string;
    date: string;
    datetime: string;
    avatar: string;
    color: TaskColor;
    completed: boolean;
}

export interface Column {
    id: ColumnId;
    title: string;
    tasks: Task[];
}
