import assert from 'node:assert/strict';
import test from 'node:test';
import { demoProjects } from './demoProjects.js';
import {
  getBoardColumns,
  getMilestoneStats,
  getProjectById,
  getTaskStats,
  getUpcomingTasks,
  isTaskOverdue,
  validateProject
} from './projectService.js';

const demoProject = demoProjects[0];
const today = new Date(2026, 11, 10, 12);

test('project lookup returns the matching demo project and unknown IDs stay not found', async () => {
  assert.equal((await getProjectById('atlas')).id, 'atlas');
  assert.equal(await getProjectById('unknown-project'), null);
});

test('project validation rejects milestone references that do not belong to the project', () => {
  const malformedProject = structuredClone(demoProject);
  malformedProject.milestones[0].taskIds.push('missing-task');

  assert.throws(() => validateProject(malformedProject), /unknown or already-linked task/);
});

test('project validation prevents one task from being counted in multiple milestones', () => {
  const malformedProject = structuredClone(demoProject);
  malformedProject.milestones[1].taskIds.push(malformedProject.milestones[0].taskIds[0]);

  assert.throws(() => validateProject(malformedProject), /unknown or already-linked task/);
});

test('a project with explicit empty collections is valid and stays distinct from a missing project', () => {
  const project = validateProject({ id: 'empty', name: 'Empty project', tasks: [], milestones: [] });

  assert.deepEqual(project.tasks, []);
  assert.deepEqual(project.milestones, []);
  assert.equal(getTaskStats(project.tasks, today).progress, 0);
  assert.deepEqual(getBoardColumns(project.tasks).map(({ tasks }) => tasks.length), [0, 0, 0]);
  assert.deepEqual(getMilestoneStats({ taskIds: [] }, project.tasks), {
    total: 0,
    completed: 0,
    progress: 0,
    status: 'Upcoming'
  });
});

test('task statistics derive counts and progress from statuses and include open overdue tasks', () => {
  const stats = getTaskStats(demoProject.tasks, today);

  assert.deepEqual(
    { total: stats.total, completed: stats.completed, inProgress: stats.inProgress, todo: stats.todo, progress: stats.progress, overdue: stats.overdue },
    { total: 8, completed: 4, inProgress: 2, todo: 2, progress: 50, overdue: 1 }
  );
});

test('empty task lists have zero progress and zero overdue tasks', () => {
  const stats = getTaskStats([], today);

  assert.equal(stats.total, 0);
  assert.equal(stats.progress, 0);
  assert.equal(stats.overdue, 0);
});

test('milestone progress and board columns use the shared project tasks', () => {
  const milestone = demoProject.milestones[1];
  const stats = getMilestoneStats(milestone, demoProject.tasks);
  const columns = getBoardColumns(demoProject.tasks);

  assert.deepEqual({ completed: stats.completed, total: stats.total, progress: stats.progress, status: stats.status }, {
    completed: 1,
    total: 3,
    progress: 33,
    status: 'In progress'
  });
  assert.deepEqual(columns.map(({ label, tasks }) => [label, tasks.length]), [
    ['To do', 2],
    ['In progress', 2],
    ['Done', 4]
  ]);
});

test('overdue detection excludes completed tasks and tasks due today', () => {
  assert.equal(isTaskOverdue({ status: 'Done', dueDate: '2026-12-01' }, today), false);
  assert.equal(isTaskOverdue({ status: 'To do', dueDate: '2026-12-10' }, today), false);
  assert.equal(isTaskOverdue({ status: 'To do', dueDate: '2026-12-09' }, today), true);
});

test('upcoming tasks put overdue work first without mutating the source array', () => {
  const originalOrder = demoProject.tasks.map(({ id }) => id);
  const upcoming = getUpcomingTasks(demoProject.tasks, 3, today);

  assert.equal(upcoming[0].id, 'board');
  assert.deepEqual(demoProject.tasks.map(({ id }) => id), originalOrder);
});

test('project lookup respects an aborted request', async () => {
  const controller = new AbortController();
  controller.abort();

  await assert.rejects(getProjectById('atlas', { signal: controller.signal }), { name: 'AbortError' });
});
