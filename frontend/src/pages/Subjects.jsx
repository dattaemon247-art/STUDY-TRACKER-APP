import React, { useEffect, useState } from "react";
import { Plus, BookOpen, Pencil, Trash2 } from "lucide-react";
import {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from "../api/subjects";
import { getErrorMessage } from "../api/axios";
import { useToast } from "../context/ToastContext";
import { PageHeader, Button, Card, Field, Input, Textarea, EmptyState, Spinner } from "../components/ui";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { SUBJECT_SWATCHES, DEFAULT_SUBJECT_COLOR } from "../utils/constants";
import { formatDate } from "../utils/format";

const emptyForm = { name: "", description: "", color: DEFAULT_SUBJECT_COLOR };

export default function Subjects() {
  const toast = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await getSubjects();
      setSubjects(data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't load subjects."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(subject) {
    setEditing(subject);
    setForm({
      name: subject.name,
      description: subject.description || "",
      color: subject.color || DEFAULT_SUBJECT_COLOR,
    });
    setModalOpen(true);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateSubject(editing.id, form);
        toast.success("Subject updated.");
      } else {
        await createSubject(form);
        toast.success("Subject created.");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't save this subject."));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteSubject(deleteTarget.id);
      toast.success("Subject deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete this subject."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Subjects"
        subtitle="The top-level areas you're studying — everything else hangs off one of these."
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> New subject
          </Button>
        }
      />

      {loading ? (
        <Spinner />
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects yet"
          message="Add your first subject — for example Calculus, Biology, or IELTS Prep — then attach goals and tasks to it."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> Add a subject
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <Card key={s.id} accent={s.color || DEFAULT_SUBJECT_COLOR} className="p-5">
              <div className="flex items-start justify-between gap-3 pl-2">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg font-semibold text-ink">
                    {s.name}
                  </h3>
                  <p className="mt-1 text-xs text-ink-faint">
                    Added {formatDate(s.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => openEdit(s)}
                    aria-label={`Edit ${s.name}`}
                    className="rounded-lg p-1.5 text-ink-faint hover:bg-paper hover:text-focus-500"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(s)}
                    aria-label={`Delete ${s.name}`}
                    className="rounded-lg p-1.5 text-ink-faint hover:bg-danger-50 hover:text-danger-500"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              {s.description && (
                <p className="mt-3 pl-2 text-sm text-ink-muted line-clamp-3">
                  {s.description}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit subject" : "New subject"}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Name" required>
            <Input
              autoFocus
              minLength={2}
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Organic Chemistry"
              required
            />
          </Field>

          <Field label="Description" hint="Optional — add context or a syllabus note.">
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="What this subject covers…"
            />
          </Field>

          <Field label="Colour">
            <div className="flex flex-wrap items-center gap-2">
              {SUBJECT_SWATCHES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                  aria-label={`Use colour ${c}`}
                  className={`h-7 w-7 rounded-full ring-offset-2 transition-shadow ${
                    form.color === c ? "ring-2 ring-focus-500" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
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
              {editing ? "Save changes" : "Create subject"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete subject?"
        message={`This permanently deletes "${deleteTarget?.name}" along with its goals, tasks, and sessions.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
