import React, { useEffect, useMemo, useState } from "react";
import { Plus, Target, Pencil, Trash2, Calendar } from "lucide-react";
import { getGoals, createGoal, updateGoal, deleteGoal } from "../api/goals";
import { getSubjects } from "../api/subjects";
import { getTasks } from "../api/tasks";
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
  ProgressBar,
} from "../components/ui";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { formatDate, toDateInputValue } from "../utils/format";
import { DEFAULT_SUBJECT_COLOR } from "../utils/constants";

function emptyForm(defaultSubjectId) {
  return {
    title: "",
    description: "",
    target_date: "",
    subject_id: defaultSubjectId || "",
  };
}

export default function Goals() {
  const toast = useToast();
  const [goals, setGoals] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const subjectById = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  async function load() {
    setLoading(true);
    try {
      const [goalsRes, subjectsRes, tasksRes] = await Promise.all([
        getGoals(),
        getSubjects(),
        getTasks(),
      ]);
      setGoals(goalsRes.data);
      setSubjects(subjectsRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't load goals."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function progressFor(goalId) {
    const linked = tasks.filter((t) => t.goal_id === goalId);
    if (linked.length === 0) return null;
    const done = linked.filter((t) => t.completion_status).length;
    return { done, total: linked.length, pct: (done / linked.length) * 100 };
  }

  function openCreate() {
    if (subjects.length === 0) {
      toast.info("Create a subject first, then add goals to it.");
      return;
    }
    setEditing(null);
    setForm(emptyForm(subjects[0].id));
    setModalOpen(true);
  }

  function openEdit(goal) {
    setEditing(goal);
    setForm({
      title: goal.title,
      description: goal.description || "",
      target_date: toDateInputValue(goal.target_date),
      subject_id: goal.subject_id,
    });
    setModalOpen(true);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, subject_id: Number(form.subject_id) };
    try {
      if (editing) {
        await updateGoal(editing.id, payload);
        toast.success("Goal updated.");
      } else {
        await createGoal(payload);
        toast.success("Goal created.");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't save this goal."));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteGoal(deleteTarget.id);
      toast.success("Goal deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete this goal."));
    } finally {
      setDeleting(false);
    }
  }

  const visibleGoals =
    subjectFilter === "all"
      ? goals
      : goals.filter((g) => String(g.subject_id) === subjectFilter);

  return (
    <div>
      <PageHeader
        title="Goals"
        subtitle="Milestones you're working toward within a subject."
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> New goal
          </Button>
        }
      />

      {!loading && subjects.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSubjectFilter("all")}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              subjectFilter === "all"
                ? "border-focus-500 bg-focus-50 text-focus-600"
                : "border-border text-ink-muted hover:bg-paper"
            }`}
          >
            All subjects
          </button>
          {subjects.map((s) => (
            <button
              key={s.id}
              onClick={() => setSubjectFilter(String(s.id))}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                subjectFilter === String(s.id)
                  ? "border-focus-500 bg-focus-50 text-focus-600"
                  : "border-border text-ink-muted hover:bg-paper"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : visibleGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals here yet"
          message="Set a target date and attach it to a subject to start tracking progress."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> Add a goal
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGoals.map((g) => {
            const subject = subjectById[g.subject_id];
            const progress = progressFor(g.id);
            const overdue =
              new Date(g.target_date) < new Date().setHours(0, 0, 0, 0) &&
              progress?.pct !== 100;
            return (
              <Card
                key={g.id}
                accent={subject?.color || DEFAULT_SUBJECT_COLOR}
                className="p-5"
              >
                <div className="flex items-start justify-between gap-3 pl-2">
                  <div className="min-w-0">
                    {subject && (
                      <Badge tone="neutral" className="mb-2">
                        {subject.name}
                      </Badge>
                    )}
                    <h3 className="truncate font-display text-lg font-semibold text-ink">
                      {g.title}
                    </h3>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => openEdit(g)}
                      aria-label={`Edit ${g.title}`}
                      className="rounded-lg p-1.5 text-ink-faint hover:bg-paper hover:text-focus-500"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(g)}
                      aria-label={`Delete ${g.title}`}
                      className="rounded-lg p-1.5 text-ink-faint hover:bg-danger-50 hover:text-danger-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {g.description && (
                  <p className="mt-2 pl-2 text-sm text-ink-muted line-clamp-2">
                    {g.description}
                  </p>
                )}

                <div className="mt-4 flex items-center gap-1.5 pl-2 text-xs text-ink-faint">
                  <Calendar size={13} />
                  <span className={overdue ? "font-medium text-danger-500" : ""}>
                    Target {formatDate(g.target_date)}
                    {overdue ? " · overdue" : ""}
                  </span>
                </div>

                {progress && (
                  <div className="mt-3 space-y-1.5 pl-2">
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>Tasks</span>
                      <span>
                        {progress.done}/{progress.total}
                      </span>
                    </div>
                    <ProgressBar
                      value={progress.pct}
                      tone={progress.pct === 100 ? "success" : "focus"}
                    />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit goal" : "New goal"}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Subject" required>
            <Select
              value={form.subject_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, subject_id: e.target.value }))
              }
              required
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Title" required>
            <Input
              autoFocus
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Finish Chapter 4 problem sets"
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
              {editing ? "Save changes" : "Create goal"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete goal?"
        message={`This permanently deletes "${deleteTarget?.title}" along with its tasks.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
