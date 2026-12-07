import React, { useEffect, useMemo, useState } from "react";
import {
  Play,
  Square,
  Plus,
  Timer,
  Pencil,
  Trash2,
  StickyNote,
} from "lucide-react";
import {
  getSessions,
  createSession,
  updateSession,
  deleteSession,
} from "../api/sessions";
import { getSubjects } from "../api/subjects";
import { getGoals } from "../api/goals";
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
  formatMinutes,
  minutesBetween,
  toDateTimeLocalValue,
  fromDateTimeLocalValue,
} from "../utils/format";
import { DEFAULT_SUBJECT_COLOR } from "../utils/constants";

function formatElapsed(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function emptyLogForm(defaultSubjectId) {
  return {
    subject_id: defaultSubjectId || "",
    task_id: "",
    start_time: toDateTimeLocalValue(new Date(Date.now() - 30 * 60000)),
    end_time: toDateTimeLocalValue(new Date()),
    note: "",
  };
}

export default function Sessions() {
  const toast = useToast();
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [goals, setGoals] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState("all");

  const [starting, setStarting] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [startSubjectId, setStartSubjectId] = useState("");
  const [startTaskId, setStartTaskId] = useState("");
  const [tick, setTick] = useState(Date.now());

  const [logModalOpen, setLogModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyLogForm());
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const subjectById = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );
  const goalById = useMemo(
    () => Object.fromEntries(goals.map((g) => [g.id, g])),
    [goals]
  );
  const taskById = useMemo(
    () => Object.fromEntries(tasks.map((t) => [t.id, t])),
    [tasks]
  );

  const activeSession = useMemo(
    () => sessions.find((s) => !s.end_time) || null,
    [sessions]
  );

  // Tasks whose goal belongs to the chosen subject — matches the backend's
  // own validation so we never submit a combination it would reject.
  function tasksForSubject(subjectId) {
    if (!subjectId) return [];
    return tasks.filter((t) => {
      const goal = goalById[t.goal_id];
      return goal && String(goal.subject_id) === String(subjectId);
    });
  }

  async function load() {
    setLoading(true);
    try {
      const [sessionsRes, subjectsRes, goalsRes, tasksRes] = await Promise.all([
        getSessions(),
        getSubjects(),
        getGoals(),
        getTasks(),
      ]);
      setSessions(sessionsRes.data);
      setSubjects(subjectsRes.data);
      setGoals(goalsRes.data);
      setTasks(tasksRes.data);
      if (subjectsRes.data.length > 0 && !startSubjectId) {
        setStartSubjectId(String(subjectsRes.data[0].id));
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't load study sessions."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live-updating clock while a session is running.
  useEffect(() => {
    if (!activeSession) return;
    const id = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [activeSession]);

  async function onStart() {
    if (!startSubjectId) {
      toast.info("Choose a subject to start studying.");
      return;
    }
    setStarting(true);
    try {
      await createSession({
        start_time: new Date().toISOString(),
        subject_id: Number(startSubjectId),
        task_id: startTaskId ? Number(startTaskId) : null,
      });
      toast.success("Session started — good luck!");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't start a session."));
    } finally {
      setStarting(false);
    }
  }

  async function onStop() {
    if (!activeSession) return;
    setStopping(true);
    try {
      const end = new Date().toISOString();
      await updateSession(activeSession.id, {
        end_time: end,
        duration_minutes: minutesBetween(activeSession.start_time, end),
      });
      toast.success("Session saved.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't stop this session."));
    } finally {
      setStopping(false);
    }
  }

  function openLogManually() {
    if (subjects.length === 0) {
      toast.info("Create a subject first.");
      return;
    }
    setEditing(null);
    setForm(emptyLogForm(subjects[0].id));
    setLogModalOpen(true);
  }

  function openEdit(session) {
    setEditing(session);
    setForm({
      subject_id: session.subject_id,
      task_id: session.task_id || "",
      start_time: toDateTimeLocalValue(session.start_time),
      end_time: session.end_time ? toDateTimeLocalValue(session.end_time) : "",
      note: session.note || "",
    });
    setLogModalOpen(true);
  }

  async function onSubmitLog(e) {
    e.preventDefault();
    setSaving(true);
    const startIso = fromDateTimeLocalValue(form.start_time);
    const endIso = form.end_time ? fromDateTimeLocalValue(form.end_time) : null;
    const payload = {
      subject_id: Number(form.subject_id),
      task_id: form.task_id ? Number(form.task_id) : null,
      start_time: startIso,
      end_time: endIso,
      duration_minutes: endIso ? minutesBetween(startIso, endIso) : null,
      note: form.note || null,
    };
    try {
      if (editing) {
        await updateSession(editing.id, payload);
        toast.success("Session updated.");
      } else {
        await createSession(payload);
        toast.success("Session logged.");
      }
      setLogModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't save this session."));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteSession(deleteTarget.id);
      toast.success("Session deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete this session."));
    } finally {
      setDeleting(false);
    }
  }

  const history = sessions
    .filter((s) => s.id !== activeSession?.id)
    .filter((s) => subjectFilter === "all" || String(s.subject_id) === subjectFilter)
    .sort((a, b) => new Date(b.start_time) - new Date(a.start_time));

  return (
    <div>
      <PageHeader
        title="Study Sessions"
        subtitle="Start a timer when you sit down to study, or log a session after the fact."
        action={
          <Button variant="secondary" onClick={openLogManually}>
            <Plus size={16} /> Log manually
          </Button>
        }
      />

      <Card className="mb-6 p-6">
        {activeSession ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-medium text-success-600">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-success-500" />
                </span>
                Session in progress
              </p>
              <p className="mt-2 font-display text-4xl font-semibold tabular-nums text-ink">
                {formatElapsed(tick - new Date(activeSession.start_time).getTime())}
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {subjectById[activeSession.subject_id]?.name || "Studying"}
                {activeSession.task_id && taskById[activeSession.task_id]
                  ? ` · ${taskById[activeSession.task_id].title}`
                  : ""}
              </p>
            </div>
            <Button variant="danger" size="lg" onClick={onStop} loading={stopping}>
              <Square size={16} /> Stop session
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[10rem] flex-1">
              <Field label="Subject">
                <Select
                  value={startSubjectId}
                  onChange={(e) => {
                    setStartSubjectId(e.target.value);
                    setStartTaskId("");
                  }}
                >
                  {subjects.length === 0 && <option value="">No subjects yet</option>}
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="min-w-[10rem] flex-1">
              <Field label="Task" hint="Optional">
                <Select
                  value={startTaskId}
                  onChange={(e) => setStartTaskId(e.target.value)}
                >
                  <option value="">No specific task</option>
                  {tasksForSubject(startSubjectId).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Button size="lg" onClick={onStart} loading={starting} disabled={subjects.length === 0}>
              <Play size={16} /> Start session
            </Button>
          </div>
        )}
      </Card>

      {!loading && subjects.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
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
      ) : history.length === 0 ? (
        <EmptyState
          icon={Timer}
          title="No sessions logged yet"
          message="Start the timer above, or log a past session manually."
        />
      ) : (
        <div className="space-y-2.5">
          {history.map((s) => {
            const subject = subjectById[s.subject_id];
            const task = s.task_id ? taskById[s.task_id] : null;
            return (
              <Card key={s.id} accent={subject?.color || DEFAULT_SUBJECT_COLOR} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pl-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {subject && <Badge tone="focus">{subject.name}</Badge>}
                      {task && <Badge tone="neutral">{task.title}</Badge>}
                    </div>
                    <p className="mt-1.5 text-sm text-ink-muted">
                      {formatDateTime(s.start_time)}
                      {s.end_time ? ` – ${formatDateTime(s.end_time)}` : " · in progress"}
                    </p>
                    {s.note && (
                      <p className="mt-1 flex items-start gap-1.5 text-xs text-ink-faint">
                        <StickyNote size={13} className="mt-0.5 shrink-0" />
                        {s.note}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg font-semibold text-ink">
                      {formatMinutes(s.duration_minutes)}
                    </span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(s)}
                        aria-label="Edit session"
                        className="rounded-lg p-1.5 text-ink-faint hover:bg-paper hover:text-focus-500"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(s)}
                        aria-label="Delete session"
                        className="rounded-lg p-1.5 text-ink-faint hover:bg-danger-50 hover:text-danger-500"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        title={editing ? "Edit session" : "Log a session"}
      >
        <form onSubmit={onSubmitLog} className="space-y-4">
          <Field label="Subject" required>
            <Select
              value={form.subject_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, subject_id: e.target.value, task_id: "" }))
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

          <Field label="Task" hint="Optional">
            <Select
              value={form.task_id}
              onChange={(e) => setForm((f) => ({ ...f, task_id: e.target.value }))}
            >
              <option value="">No specific task</option>
              {tasksForSubject(form.subject_id).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start" required>
              <Input
                type="datetime-local"
                value={form.start_time}
                onChange={(e) =>
                  setForm((f) => ({ ...f, start_time: e.target.value }))
                }
                required
              />
            </Field>
            <Field label="End" hint="Leave blank if ongoing">
              <Input
                type="datetime-local"
                value={form.end_time}
                onChange={(e) =>
                  setForm((f) => ({ ...f, end_time: e.target.value }))
                }
              />
            </Field>
          </div>

          <Field label="Note" hint="Optional">
            <Textarea
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              placeholder="What did you cover?"
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLogModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save changes" : "Save session"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete session?"
        message="This permanently removes this study session from your history."
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
