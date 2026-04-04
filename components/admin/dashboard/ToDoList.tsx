"use client";

import { useEffect, useState } from "react";
import { Card } from "../../ui/card";
import { Checkbox } from "../../ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import { ScrollArea } from "../../ui/scroll-area";
import { Button } from "../../ui/button";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "../../ui/calendar";
import { Input } from "../../ui/input";
import { srLatn } from "date-fns/locale";

type Todo = {
  _id: string;
  text: string;
  completed: boolean;
};

const TodoList = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [open, setOpen] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");

  const formattedDate = date ? format(date, "dd-mm-yyyy") : "";

  // 🔥 FETCH TODOS
  useEffect(() => {
    if (!formattedDate) return;

    const fetchTodos = async () => {
      const res = await fetch(`/api/todos?date=${formattedDate}`);
      const data = await res.json();
      setTodos(data);
    };

    fetchTodos();
  }, [formattedDate]);

  // ➕ ADD TODO
  const addTodo = async () => {
    if (!newTodo.trim()) return;

    const res = await fetch("/api/todos", {
      method: "POST",
      body: JSON.stringify({
        text: newTodo,
        date: formattedDate,
      }),
    });

    const data = await res.json();
    setTodos((prev) => [data, ...prev]);
    setNewTodo("");
  };

  // ✅ TOGGLE
  const toggleTodo = async (id: string, completed: boolean) => {
    await fetch("/api/todos", {
      method: "PATCH",
      body: JSON.stringify({ id, completed }),
    });

    setTodos((prev) =>
      prev.map((t) =>
        t._id === id ? { ...t, completed } : t
      )
    );
  };

  return (
    <div>
      <h1 className="text-lg font-medium mb-4">Lista obaveza</h1>

      {/* 📅 DATE PICKER */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button className="w-full text-black dark:text-white">
            <CalendarIcon />
           {date ? format(date, "PPP", { locale: srLatn }) : "Izaberite datum"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-auto">
          <Calendar
          className="text-black dark:text-white"
            mode="single"
            selected={date}
            locale={srLatn}
            onSelect={(d) => {
              setDate(d);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>

      {/* ➕ ADD */}
      <div className="flex gap-2 mt-3">
        <Input
          placeholder="Dodaj zadatak..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
        />
        <Button onClick={addTodo} className="text-black dark:text-white">+</Button>
      </div>

      {/* 📋 LIST */}
      <ScrollArea className="max-h-70 mt-3">
        <div className="flex flex-col gap-2">
          {todos.length === 0 && (
            <p className="text-sm text-muted-foreground text-center">
              Nema zadataka za ovaj dan
            </p>
          )}

          {todos.map((todo) => (
            <Card key={todo._id} className="p-2">
              <div className="flex items-center gap-4">
                <Checkbox
                  checked={todo.completed}
                  onCheckedChange={(val) =>
                    toggleTodo(todo._id, !!val)
                  }
                />
                <span
                  className={`text-sm ${
                    todo.completed
                      ? "line-through text-muted-foreground"
                      : ""
                  }`}
                >
                  {todo.text}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default TodoList;