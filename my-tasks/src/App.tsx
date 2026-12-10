
import { useState } from "react";
import type { DragEvent } from "react";

import type { Task, Column, ColumnId } from "./types/task";

const initialColumns: Column[] = [
  {
    id: "todo",
    title: "Сделать",
    tasks: [
      {
        id: 1,
        title: "Сверстать главную страницу",
        description: "Реализовать адаптивную верстку по макету.",
        date: "15 октября",
        datetime: "2026-10-15",
        avatar: "АН",
        color: "blue",
        completed: false,
      },
      {
        id: 2,
        title: "Настроить сборку проекта",
        description: "Добавить ESLint, Prettier и скрипты для сборки.",
        date: "17 октября",
        datetime: "2026-10-17",
        avatar: "ДК",
        color: "purple",
        completed: false,
      },
      {
        id: 3,
        title: "Написать тесты",
        description: "Покрыть основные компоненты юнит-тестами.",
        date: "19 октября",
        datetime: "2026-10-19",
        avatar: "МС",
        color: "orange",
        completed: false,
      },
    ],
  },
  {
    id: "progress",
    title: "В работе",
    tasks: [
      {
        id: 4,
        title: "Разработать карточки",
        description: "Создать переиспользуемый компонент задачи.",
        date: "13 октября",
        datetime: "2026-10-13",
        avatar: "ДК",
        color: "blue",
        completed: false,
      },
      {
        id: 5,
        title: "Реализовать drag & drop",
        description: "Добавить перемещение задач между колонками.",
        date: "16 октября",
        datetime: "2026-10-16",
        avatar: "МС",
        color: "purple",
        completed: false,
      },
    ],
  },
  {
    id: "done",
    title: "Сделано",
    tasks: [
      {
        id: 6,
        title: "Создать структуру проекта",
        description: "Инициализировать проект и настроить папки.",
        date: "10 октября",
        datetime: "2026-10-10",
        avatar: "АН",
        color: "green",
        completed: true,
      },
      {
        id: 7,
        title: "Подключить стили",
        description: "Настроить глобальные стили и шрифты.",
        date: "11 октября",
        datetime: "2026-10-11",
        avatar: "ДК",
        color: "green",
        completed: true,
      },
    ],
  },
];

// Компонент карточки задачи
interface TaskCardProps {
  task: Task;
  onDragStart: (event: DragEvent<HTMLElement>, taskId: number) => void;
}

function TaskCard({ task, onDragStart }: TaskCardProps) {
  return (
      <article
          className={`task task-${task.color} ${
              task.completed ? "task-completed" : ""
          }`}
          draggable
          onDragStart={(event) => onDragStart(event, task.id)}
      >
        <h3>{task.title}</h3>
        <p>{task.description}</p>

        <div className="task-footer">
          <time dateTime={task.datetime || undefined}>
            {task.date}
          </time>
          <span className="avatar">{task.avatar}</span>
        </div>
      </article>
  );
}

// Компонент колонки
interface ColumnProps {
  column: Column;
  onDragStart: (event: DragEvent<HTMLElement>, taskId: number) => void;
  onDrop: (event: DragEvent<HTMLElement>, columnId: ColumnId) => void;
}

function TaskColumn({ column, onDragStart, onDrop }: ColumnProps) {
  return (
      <section
          className={`column column-${column.id}`}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => onDrop(event, column.id)}
      >
        <div className="column-header">
          <span className="count">{column.tasks.length}</span>
          <h2>{column.title}</h2>
        </div>

        {column.tasks.map((task) => (
            <TaskCard
                key={task.id}
                task={task}
                onDragStart={onDragStart}
            />
        ))}
      </section>
  );
}

// Главное приложение
function App() {
  const [columns, setColumns] = useState<Column[]>(initialColumns);

  // Начало перетаскивания
  const handleDragStart = (
      event: DragEvent<HTMLElement>,
      taskId: number
  ) => {
    event.dataTransfer.setData("taskId", String(taskId));
    event.dataTransfer.effectAllowed = "move";
  };

  // Перемещение задачи
  const handleDrop = (
      event: DragEvent<HTMLElement>,
      targetColumnId: ColumnId
  ) => {
    event.preventDefault();

    const taskId = Number(event.dataTransfer.getData("taskId"));

    if (!Number.isInteger(taskId) || taskId <= 0) return;

    setColumns((prevColumns) => {
      const sourceColumn = prevColumns.find((column) =>
          column.tasks.some((task) => task.id === taskId)
      );

      if (!sourceColumn || sourceColumn.id === targetColumnId) {
        return prevColumns;
      }

      const task = sourceColumn.tasks.find(
          (item) => item.id === taskId
      );

      if (!task) return prevColumns;

      return prevColumns.map((column) => {
        if (column.id === sourceColumn.id) {
          return {
            ...column,
            tasks: column.tasks.filter((item) => item.id !== taskId),
          };
        }

        if (column.id === targetColumnId) {
          const isDone = targetColumnId === "done";

          const movedTask: Task = {
            ...task,
            completed: isDone,
            color: isDone ? "green" : task.color,
          };

          return {
            ...column,
            tasks: [...column.tasks, movedTask],
          };
        }

        return column;
      });
    });
  };

  // Добавление задачи
  const addTask = () => {
    const title = prompt("Введите название задачи:");

    if (!title?.trim()) return;

    const description = prompt("Введите описание задачи:") || "";
    const date = prompt("Введите дату (например, 20 декабря):") || "";

    const newTask: Task = {
      id: Date.now(),
      title: title.trim(),
      description,
      date,
      datetime: "",
      avatar: "Я",
      color: "blue",
      completed: false,
    };

    setColumns((prevColumns) =>
        prevColumns.map((column) =>
            column.id === "todo"
                ? {
                  ...column,
                  tasks: [...column.tasks, newTask],
                }
                : column
        )
    );
  };

  return (
      <main className="container">
        <header className="header">
          <div className="header-info">
            <div className="logo">✓</div>

            <div>
              <h1>Мои задачи</h1>
              <p>Планируй и Делай</p>
            </div>
          </div>

          <button className="button" onClick={addTask}>
            ＋ Добавить задачу
          </button>
        </header>

        <section className="board">
          {columns.map((column) => (
              <TaskColumn
                  key={column.id}
                  column={column}
                  onDragStart={handleDragStart}
                  onDrop={handleDrop}
              />
          ))}
        </section>
      </main>
  );
}

export default App;
