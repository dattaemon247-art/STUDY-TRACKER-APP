import React, { useEffect, useMemo, useState } from "react";
import { Plus, CheckSquare, Pencil, Trash2, Calendar, Check } from "lucide-react";
import {
  getTasks,
  createTask,
  updateTask,
  toggleTaskComplete,
  deleteTask,
} from "../api/tasks";
import { getGoals } from "../api/goals";
import { getSubjects } from "../api/subjects";
import { getErrorMessage } from "../api/axios";
import { useToast } from "../context/ToastContext";
import {
  PageHeader,
  Button,
  Card,
  Field,
  Input,
  Textarea,
  Select,
  Badge,
  EmptyState,
  Spinner,
} from "../components/ui";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { formatDate, toDateInputValue } from "../utils/format";

const FILTERS = [
  { key: "open", label: "Open" },
  { key: "done", label: "Completed" },
  { key: "all", label: "All" },
];

function emptyForm(defaultGoalId) {
  return {
    title: "",
    description: "",
    target_date: "",
    goal_id: defaultGoalId || "",
  };
}

export default function Tasks() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("open");
  const [goalFilter, setGoalFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const goalById = useMemo(
    () => Object.fromEntries(goals.map((g) => [g.id, g])),
    [goals]
  );
  const subjectById = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  async function load() {
    setLoading(true);
    try {
      const [tasksRes, goalsRes, subjectsRes] = await Promise.all([
        getTasks(),
        getGoals(),
        getSubjects(),
      ]);
      setTasks(tasksRes.data);
      setGoals(goalsRes.data);
      setSubjects(subjectsRes.data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't load tasks."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openCreate() {
    if (goals.length === 0) {
      toast.info("Create a goal first, then break it into tasks.");
      return;
    }
    setEditing(null);
    setForm(emptyForm(goals[0].id));
    setModalOpen(true);
  }

  function openEdit(task) {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description || "",
      target_date: toDateInputValue(task.target_date),
      goal_id: task.goal_id,
    });
    setModalOpen(true);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, goal_id: Number(form.goal_id) };
    try {
      if (editing) {
        await updateTask(editing.id, payload);
        toast.success("Task updated.");
      } else {
        await createTask(payload);
        toast.success("Task created.");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't save this task."));
    } finally {
      setSaving(false);
    }
  }

  async function onToggle(task) {
    setTogglingId(task.id);
    const next = !task.completion_status;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, completion_status: next } : t))
    );
    try {
      await toggleTaskComplete(task.id, next);
    } catch (err) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, completion_status: !next } : t
        )
      );
      toast.error(getErrorMessage(err, "Couldn't update this task."));
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteTask(deleteTarget.id);
      toast.success("Task deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete this task."));
    } finally {
      setDeleting(false);
    }
  }

  const visibleTasks = tasks
    .filter((t) => {
      if (statusFilter === "open") return !t.completion_status;
      if (statusFilter === "done") return t.completion_status;
      return true;
    })
    .filter((t) => goalFilter === "all" || String(t.goal_id) === goalFilter)
    .sort((a, b) => new Date(a.target_date) - new Date(b.target_date));

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle="The concrete to-dos that add up to each goal."
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> New task
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-white border border-border p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === f.key
                  ? "bg-focus-500 text-white"
                  : "text-ink-muted hover:bg-paper"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {goals.length > 0 && (
          <Select
            value={goalFilter}
            onChange={(e) => setGoalFilter(e.target.value)}
            className="!w-auto"
          >
            <option value="all">All goals</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </Select>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="Nothing here"
          message="No tasks match this filter yet. Try switching filters or add a new task."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> Add a task
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {visibleTasks.map((t) => {
            const goal = goalById[t.goal_id];
            const subject = goal ? subjectById[goal.subject_id] : null;
            const overdue =
              !t.completion_status &&
              new Date(t.target_date) < new Date().setHours(0, 0, 0, 0);
            return (
              <Card key={t.id} className="flex items-center gap-4 p-4">
                <button
                  onClick={() => onToggle(t)}
                  disabled={togglingId === t.id}
                  aria-label={
                    t.completion_status ? "Mark as not done" : "Mark as done"
                  }
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                    t.completion_status
                      ? "border-success-500 bg-success-500 text-white"
                      : "border-border hover:border-focus-400"
                  }`}
                >
                  {t.completion_status && <Check size={14} strokeWidth={3} />}
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate font-medium ${
                      t.completion_status
                        ? "text-ink-faint line-through"
                        : "text-ink"
                    }`}
                  >
                    {t.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
                    {goal && <Badge tone="neutral">{goal.title}</Badge>}
                    {subject && <Badge tone="focus">{subject.name}</Badge>}
                    <span className={`flex items-center gap-1 ${overdue ? "text-danger-500 font-medium" : ""}`}>
                      <Calendar size={12} /> {formatDate(t.target_date)}
                      {overdue ? " · overdue" : ""}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => openEdit(t)}
                    aria-label={`Edit ${t.title}`}
                    className="rounded-lg p-1.5 text-ink-faint hover:bg-paper hover:text-focus-500"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(t)}
                    aria-label={`Delete ${t.title}`}
                    className="rounded-lg p-1.5 text-ink-faint hover:bg-danger-50 hover:text-danger-500"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit task" : "New task"}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Goal" required>
            <Select
              value={form.goal_id}
              onChange={(e) => setForm((f) => ({ ...f, goal_id: e.target.value }))}
              required
            >
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Title" required>
            <Input
              autoFocus
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Read Chapter 4, pages 80–95"
              required
            />
          </Field>

          <Field label="Description" hint="Optional">
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
            />
          </Field>

          <Field label="Target date" required>
            <Input
              type="date"
              value={form.target_date}
              onChange={(e) =>
                setForm((f) => ({ ...f, target_date: e.target.value }))
              }
              required
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save changes" : "Create task"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete task?"
        message={`This permanently deletes "${deleteTarget?.title}".`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
