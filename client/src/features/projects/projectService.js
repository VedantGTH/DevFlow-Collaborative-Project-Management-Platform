import { demoProjects } from './demoProjects.js';

export const TASK_STATUSES = [
  { id: 'todo', label: 'To do' },
  { id: 'in-progress', label: 'In progress' },
  { id: 'done', label: 'Done' }
];

const taskStatusLabels = new Set(TASK_STATUSES.map(({ label }) => label));
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

function assertDateOnly(value, label) {
  if (value == null) return;
  if (typeof value !== 'string' || !isoDatePattern.test(value)) {
    throw new TypeError(`${label} must be a YYYY-MM-DD date.`);
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new TypeError(`${label} is not a valid date.`);
  }
}

export function validateProject(project) {
  if (!project || typeof project !== 'object' || Array.isArray(project)) {
    throw new TypeError('Project data must be an object.');
  }
  if (typeof project.id !== 'string' || !project.id.trim() || typeof project.name !== 'string' || !project.name.trim()) {
    throw new TypeError('Project data requires an ID and name.');
  }
  if (!Array.isArray(project.tasks) || !Array.isArray(project.milestones)) {
    throw new TypeError('Project tasks and milestones must be arrays.');
  }
  if (project.team != null && !Array.isArray(project.team)) {
    throw new TypeError('Project team must be an array.');
  }
  assertDateOnly(project.dueDate, `Project "${project.id}" due date`);
  for (const member of project.team ?? []) {
    if (!member || typeof member.name !== 'string' || !member.name.trim()) {
      throw new TypeError(`Project "${project.id}" contains an invalid team member.`);
    }
  }

  const taskIds = new Set();
  for (const task of project.tasks) {
    if (!task || typeof task.id !== 'string' || !task.id.trim() || taskIds.has(task.id)) {
      throw new TypeError(`Project "${project.id}" contains an invalid or duplicate task ID.`);
    }
    if (typeof task.title !== 'string' || !task.title.trim() || !taskStatusLabels.has(task.status)) {
      throw new TypeError(`Task "${task.id}" requires a title and supported status.`);
    }
    assertDateOnly(task.dueDate, `Task "${task.id}" due date`);
    taskIds.add(task.id);
  }

  const milestoneIds = new Set();
  const milestoneTaskIds = new Set();
  for (const milestone of project.milestones) {
    if (!milestone || typeof milestone.id !== 'string' || !milestone.id.trim() || milestoneIds.has(milestone.id)) {
      throw new TypeError(`Project "${project.id}" contains an invalid or duplicate milestone ID.`);
    }
    if (typeof milestone.name !== 'string' || !milestone.name.trim() || !Array.isArray(milestone.taskIds)) {
      throw new TypeError(`Milestone "${milestone.id}" requires a name and task ID list.`);
    }
    assertDateOnly(milestone.dueDate, `Milestone "${milestone.id}" due date`);

    const linkedTaskIds = new Set();
    for (const taskId of milestone.taskIds) {
      if (!taskIds.has(taskId) || linkedTaskIds.has(taskId) || milestoneTaskIds.has(taskId)) {
        throw new TypeError(`Milestone "${milestone.id}" references an unknown or already-linked task.`);
      }
      linkedTaskIds.add(taskId);
      milestoneTaskIds.add(taskId);
    }
    milestoneIds.add(milestone.id);
  }

  return {
    ...project,
    description: typeof project.description === 'string' ? project.description : '',
    team: project.team ?? []
  };
}

export async function getProjectById(projectId, { signal } = {}) {
  if (signal?.aborted) throw new DOMException('The request was aborted.', 'AbortError');
  await Promise.resolve();
  if (signal?.aborted) throw new DOMException('The request was aborted.', 'AbortError');

  const project = demoProjects.find((item) => item.id === projectId);
  return project ? validateProject(project) : null;
}

export function getTaskStats(tasks, now = new Date()) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const statusCounts = Object.fromEntries(TASK_STATUSES.map(({ id }) => [id, 0]));

  let overdue = 0;
  for (const task of safeTasks) {
    const status = TASK_STATUSES.find(({ label }) => label === task.status);
    if (status) statusCounts[status.id] += 1;
    if (isTaskOverdue(task, now)) overdue += 1;
  }

  const completed = statusCounts.done;
  return {
    total: safeTasks.length,
    completed,
    inProgress: statusCounts['in-progress'],
    todo: statusCounts.todo,
    statusCounts,
    overdue,
    progress: safeTasks.length ? Math.round((completed / safeTasks.length) * 100) : 0
  };
}

export function getMilestoneStats(milestone, tasks) {
  const tasksById = new Map((Array.isArray(tasks) ? tasks : []).map((task) => [task.id, task]));
  const milestoneTasks = (Array.isArray(milestone?.taskIds) ? milestone.taskIds : [])
    .map((taskId) => tasksById.get(taskId))
    .filter(Boolean);
  const completed = milestoneTasks.filter((task) => task.status === 'Done').length;
  const started = milestoneTasks.some((task) => task.status !== 'To do');

  return {
    total: milestoneTasks.length,
    completed,
    progress: milestoneTasks.length ? Math.round((completed / milestoneTasks.length) * 100) : 0,
    status: milestoneTasks.length > 0 && completed === milestoneTasks.length
      ? 'Complete'
      : started ? 'In progress' : 'Upcoming'
  };
}

export function getBoardColumns(tasks) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  return TASK_STATUSES.map(({ id, label }) => ({
    id,
    label,
    tasks: safeTasks.filter((task) => task.status === label)
  }));
}

export function isTaskOverdue(task, now = new Date()) {
  if (!task?.dueDate || task.status === 'Done') return false;
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');
  return task.dueDate < today;
}

export function getUpcomingTasks(tasks, limit = 3, now = new Date()) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  return safeTasks
    .filter((task) => task.status !== 'Done')
    .slice()
    .sort((left, right) => {
      const overdueOrder = Number(isTaskOverdue(right, now)) - Number(isTaskOverdue(left, now));
      if (overdueOrder !== 0) return overdueOrder;
      return (left.dueDate || '9999-12-31').localeCompare(right.dueDate || '9999-12-31');
    })
    .slice(0, limit);
}

export function formatProjectDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
    .format(new Date(year, month - 1, day));
}
