"use client";

import axios from "axios";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { todoSchema } from "@/lib/validations";

interface Todo {
  id: string;
  title: string;
  content: string;
  createdAt?: string;
}

type FormValues = z.infer<typeof todoSchema>;

const API_URL = "/api/todos";

function TodoClient() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const route = useRouter();
  const {
    register,
    handleSubmit,
    resetField,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(todoSchema) });

  // Fetch all todos
  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError("");
      
      // await axios.get(`api/seed`);
      const response = await axios.get(API_URL);

      if (!response.data) {
        route.push("/login");
      }

      const Todos = response.data;

      setTodos(Todos.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      route.push("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // Reset form
  const resetForm = () => {
    resetField("title");
    resetField("content");
    setEditingId(null);
  };

  // Create or update todo
  const handleTodo = async (formData: FormValues): Promise<void> => {
    if (!formData.title?.trim() || !formData.content?.trim()) {
      setError("Title and content are required");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const isEditing = Boolean(editingId);
      let response;

      if (isEditing) {
        response = await axios.patch(API_URL, {
          id: editingId,
          ...formData,
        });
      } else {
        response = await axios.post(API_URL, {
          ...formData,
        });
      }

      if (response.data?.status) {
        await fetchTodos();
      }

      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // Edit todo
  const handleEdit = (todo: Todo) => {
    setValue("content", todo.content);
    setValue("title", todo.title);
    setEditingId(todo.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete todo
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this todo?",
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}`, {
        body: JSON.stringify({
          id,
        }),
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete todo");
      }

      setTodos((prev) => prev.filter((todo) => todo.id !== id));

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut({
        callbackUrl: "/login",
      });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-10 text-center">
          <div className="mb-3 inline-flex rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-sm text-indigo-300">
            Personal Productivity
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            My <span className="text-indigo-400">Todos</span>
          </h1>

          <p className="mt-3 text-slate-400">
            Organize your thoughts and get things done.
          </p>

          <button onClick={handleLogout} className="px-4 py-2 bg-red-500 my-2">
            Logout
          </button>
          <button onClick={()=> route.push("/test")} className="px-4 py-2 mx-3 bg-red-500 my-2">
            Question
          </button>
        </header>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="ml-4 text-lg"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* Create / Update Form */}
        <section className="mb-10 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                {editingId ? "Edit Todo" : "Create a Todo"}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {editingId
                  ? "Update your existing task."
                  : "Add a new task to your list."}
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit(handleTodo)} className="space-y-5">
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Todo Title
              </label>

              <input
                id="title"
                type="text"
                {...register("title", { required: true })}
                placeholder="What do you need to do?"
                maxLength={150}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="content"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Todo Content
              </label>

              <textarea
                id="content"
                {...register("content", { required: true })}
                placeholder="Add some details about your task..."
                rows={4}
                maxLength={5000}
                required
                className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Todo"
                  : "+ Create Todo"}
            </button>
          </form>
        </section>

        {/* Todo List Header */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Your Tasks</h2>

          <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">
            {todos.length} {todos.length === 1 ? "Todo" : "Todos"}
          </span>
        </div>

        {/* Todo List */}
        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 py-16 text-center text-slate-400">
            Loading your todos...
          </div>
        ) : todos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 py-16 text-center">
            <div className="mb-4 text-4xl">📝</div>
            <h3 className="text-lg font-medium">No todos yet</h3>
            <p className="mt-2 text-sm text-slate-400">
              Create your first todo using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {todos.map((todo) => (
              <article
                key={todo.id}
                className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700 hover:shadow-lg"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h3 className="break-words text-lg font-semibold text-white">
                    {todo.title}
                  </h3>

                  <span className="shrink-0 rounded-md bg-indigo-500/10 px-2 py-1 text-xs text-indigo-300">
                    Todo
                  </span>
                </div>

                <p className="mb-6 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-400">
                  {todo.content}
                </p>

                {todo.createdAt && (
                  <p className="mb-4 text-xs text-slate-500">
                    Created {new Date(todo.createdAt).toLocaleDateString()}
                  </p>
                )}

                <div className="flex gap-3 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => handleEdit(todo)}
                    className="flex-1 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-500 hover:bg-indigo-500/10 hover:text-indigo-300"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(todo.id)}
                    className="flex-1 rounded-lg border border-red-500/20 px-3 py-2 text-sm font-medium text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TodoClient;
