import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Clock,
  CheckSquare,
  Timer,
  TrendingUp,
  Calendar,
  BellRing,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getAnalyticsSummary, getStudyTimeBySubject } from "../api/analytics";
import { getSubjects } from "../api/subjects";
import { getTasks } from "../api/tasks";
import { getReminders } from "../api/reminders";
import { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Card, Badge, Spinner, EmptyState } from "../components/ui";
import {
  formatMinutes,
  formatDate,
  describeRelativeToNow,
} from "../utils/format";
import { DEFAULT_SUBJECT_COLOR } from "../utils/constants";

function StatTile({ icon: Icon, label, value, sub, accent }) {
  return (
    <Card className="p-5" accent={accent}>
      <div className="flex items-start justify-between pl-2">
        <div>
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">
            {value}
          </p>
          {sub && <p className="mt-1 text-xs text-ink-faint">{sub}</p>}
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-paper text-ink-muted">
          <Icon size={17} />
        </div>
      </div>
    </Card>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-pop">
      <p className="font-medium text-ink">{p.payload.name}</p>
      <p className="text-ink-muted">{formatMinutes(p.value)} studied</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [summary, setSummary] = useState(null);
  const [bySubject, setBySubject] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [summaryRes, bySubjectRes, subjectsRes, tasksRes, remindersRes] =
          await Promise.all([
            getAnalyticsSummary(),
            getStudyTimeBySubject(),
            getSubjects(),
            getTasks(),
            getReminders(),
          ]);
        setSummary(summaryRes.data);
        setBySubject(bySubjectRes.data);
        setSubjects(subjectsRes.data);
        setTasks(tasksRes.data);
        setReminders(remindersRes.data);
      } catch (err) {
        toast.error(getErrorMessage(err, "Couldn't load your dashboard."));
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subjectById = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const chartData = useMemo(
    () =>
      bySubject
        .map((row) => {
          const subject = subjectById[row.Subject_id];
          return {
            name: subject?.name || `Subject #${row.Subject_id}`,
            minutes: row.Total_minutes,
            color: subject?.color || DEFAULT_SUBJECT_COLOR,
          };
        })
        .sort((a, b) => b.minutes - a.minutes),
    [bySubject, subjectById]
  );

  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((t) => !t.completion_status)
        .sort((a, b) => new Date(a.target_date) - new Date(b.target_date))
        .slice(0, 5),
    [tasks]
  );

  const upcomingReminders = useMemo(
    () =>
      reminders
        .filter((r) => new Date(r.reminder_time) >= new Date())
        .sort((a, b) => new Date(a.reminder_time) - new Date(b.reminder_time))
        .slice(0, 5),
    [reminders]
  );

  if (loading) {
    return <Spinner label="Loading your dashboard…" />;
  }

  const firstName = (user?.name || "").split(" ")[0];

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink">
          {firstName ? `Welcome back, ${firstName}.` : "Welcome back."}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Here's how your studying is going.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          icon={Clock}
          label="Total study time"
          value={formatMinutes(summary?.total_study_minutes)}
          accent="#3454D1"
        />
        <StatTile
          icon={CheckSquare}
          label="Task completion"
          value={`${summary?.task_completion_rate ?? 0}%`}
          sub={`${summary?.completed_tasks ?? 0} of ${summary?.total_tasks ?? 0} tasks`}
          accent="#2F9E6E"
        />
        <StatTile
          icon={Timer}
          label="Study sessions"
          value={summary?.study_sessions_count ?? 0}
          accent="#DE9420"
        />
        <StatTile
          icon={TrendingUp}
          label="Avg. session length"
          value={formatMinutes(summary?.average_session_duration)}
          accent="#8B5CF6"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <h2 className="font-display text-lg font-semibold text-ink">
            Study time by subject
          </h2>
          {chartData.length === 0 ? (
            <p className="mt-10 pb-10 text-center text-sm text-ink-muted">
              Log a study session to see your time breakdown here.
            </p>
          ) : (
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ left: -16, right: 8 }}>
                  <CartesianGrid vertical={false} stroke="#DCE1EA" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "#5B6178" }}
                    axisLine={{ stroke: "#DCE1EA" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#5B6178" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${Math.round(v / 60)}h`}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: "rgba(52,84,209,0.06)" }}
                  />
                  <Bar dataKey="minutes" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-6 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              Upcoming tasks
            </h2>
            <Link
              to="/tasks"
              className="flex items-center gap-1 text-xs font-medium text-focus-500 hover:underline"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <EmptyState
              icon={CheckSquare}
              title="All caught up"
              message="No open tasks on the horizon."
            />
          ) : (
            <ul className="space-y-3">
              {upcomingTasks.map((t) => {
                const overdue =
                  new Date(t.target_date) < new Date().setHours(0, 0, 0, 0);
                return (
                  <li key={t.id} className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate text-sm text-ink">
                      {t.title}
                    </span>
                    <span
                      className={`flex shrink-0 items-center gap-1 text-xs ${
                        overdue ? "font-medium text-danger-500" : "text-ink-faint"
                      }`}
                    >
                      <Calendar size={12} />
                      {formatDate(t.target_date)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-5 p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">
            Upcoming reminders
          </h2>
          <Link
            to="/reminders"
            className="flex items-center gap-1 text-xs font-medium text-focus-500 hover:underline"
          >
            View all <ArrowRight size={12} />
          </Link>
        </div>
        {upcomingReminders.length === 0 ? (
          <EmptyState
            icon={BellRing}
            title="Nothing scheduled"
            message="Set a reminder on a task to see it here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingReminders.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-border bg-paper/50 px-4 py-3"
              >
                <Badge tone="focus">{describeRelativeToNow(r.reminder_time)}</Badge>
                <p className="mt-2 truncate text-sm font-medium text-ink">
                  {r.message || "Reminder"}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
