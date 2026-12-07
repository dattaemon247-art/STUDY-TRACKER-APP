import React, { useEffect, useMemo, useState } from "react";
import { Plus, BellRing, Pencil, Trash2, BellOff } from "lucide-react";
import {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder,
} from "../api/reminders";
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
} from "../components/ui";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  formatDateTime,
  describeRelativeToNow,
  toDateTimeLocalValue,
  fromDateTimeLocalValue,
} from "../utils/format";

function emptyForm(defaultTaskId) {
  return {
    task_id: defaultTaskId || "",
    reminder_time: toDateTimeLocalValue(new Date(Date.now() + 60 * 60000)),
    message: "",
  };
}

export default function Reminders() {
  const toast = useToast();
  const [reminders, setReminders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const taskById = useMemo(
    () => Object.fromEntries(tasks.map((t) => [t.id, t])),
    [tasks]
  );

  async function load() {
    setLoading(true);
    try {
      const [remindersRes, tasksRes] = await Promise.all([
        getReminders(),
        getTasks(),
      ]);
      setReminders(remindersRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't load reminders."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openCreate() {
    if (tasks.length === 0) {
      toast.info("Create a task first, then set a reminder for it.");
      return;
    }
    setEditing(null);
    setForm(emptyForm(tasks[0].id));
    setModalOpen(true);
  }

  function openEdit(reminder) {
    setEditing(reminder);
    setForm({
      task_id: reminder.task_id,
      reminder_time: toDateTimeLocalValue(reminder.reminder_time),
      message: reminder.message || "",
    });
    setModalOpen(true);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      task_id: Number(form.task_id),
      reminder_time: fromDateTimeLocalValue(form.reminder_time),
      message: form.message || null,
    };
    try {
      if (editing) {
        await updateReminder(editing.id, payload);
        toast.success("Reminder updated.");
      } else {
        await createReminder(payload);
        toast.success("Reminder set.");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't save this reminder."));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteReminder(deleteTarget.id);
      toast.success("Reminder deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete this reminder."));
    } finally {
      setDeleting(false);
    }
  }

  const sorted = [...reminders].sort(
    (a, b) => new Date(a.reminder_time) - new Date(b.reminder_time)
  );

  return (
    <div>
      <PageHeader
        title="Reminders"
        subtitle="Nudges tied to a specific task, so you never lose track of a deadline."
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> New reminder
          </Button>
        }
      />

      {loading ? (
        <Spinner />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="No reminders set"
          message="Attach a reminder to a task so it surfaces here before the deadline."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> Add a reminder
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {sorted.map((r) => {
            const task = taskById[r.task_id];
            const isPast = new Date(r.reminder_time) < new Date();
            return (
              <Card key={r.id} className="flex items-center gap-4 p-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    isPast && !r.is_sent
                      ? "bg-danger-50 text-danger-500"
                      : "bg-focus-50 text-focus-500"
                  }`}
                >
                  {isPast && !r.is_sent ? <BellOff size={18} /> : <BellRing size={18} />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {task && <Badge tone="neutral">{task.title}</Badge>}
                    {r.is_sent && <Badge tone="success">Sent</Badge>}
                    {isPast && !r.is_sent && <Badge tone="danger">Overdue</Badge>}
                  </div>
                  {r.message && (
                    <p className="mt-1 truncate text-sm text-ink">{r.message}</p>
                  )}
                  <p className="mt-1 text-xs text-ink-faint">
                    {formatDateTime(r.reminder_time)} ·{" "}
                    {describeRelativeToNow(r.reminder_time)}
                  </p>
                </div>

                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => openEdit(r)}
                    aria-label="Edit reminder"
                    className="rounded-lg p-1.5 text-ink-faint hover:bg-paper hover:text-focus-500"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(r)}
                    aria-label="Delete reminder"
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
        title={editing ? "Edit reminder" : "New reminder"}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Task" required>
            <Select
              value={form.task_id}
              onChange={(e) => setForm((f) => ({ ...f, task_id: e.target.value }))}
              required
            >
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Remind me at" required>
            <Input
              type="datetime-local"
              value={form.reminder_time}
              onChange={(e) =>
                setForm((f) => ({ ...f, reminder_time: e.target.value }))
              }
              required
            />
          </Field>

          <Field label="Message" hint="Optional">
            <Textarea
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="e.g. Review flashcards before the quiz"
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
              {editing ? "Save changes" : "Set reminder"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete reminder?"
        message="This permanently removes this reminder."
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
