export const demoProjects = [
  {
    id: 'atlas',
    code: 'DF-024',
    name: 'Atlas product launch',
    description: 'Bring the new collaboration experience from final design through beta launch. The team is focused on a clear onboarding flow, reliable project boards, and a polished first-run experience.',
    status: 'In progress',
    dueDate: '2026-12-22',
    team: [
      { name: 'Maya Patel', initials: 'MP', color: 'violet' },
      { name: 'Jordan Lee', initials: 'JL', color: 'blue' },
      { name: 'Sam Rivera', initials: 'SR', color: 'green' },
      { name: 'Alex Kim', initials: 'AK', color: 'orange' }
    ],
    milestones: [
      { id: 'foundation', name: 'Product foundation', dueDate: '2026-12-12', taskIds: ['scope', 'tokens', 'layout'] },
      { id: 'workflows', name: 'Core workflows', dueDate: '2026-12-18', taskIds: ['accessibility', 'overview', 'board'] },
      { id: 'beta', name: 'Beta release', dueDate: '2026-12-22', taskIds: ['onboarding', 'release-notes'] }
    ],
    tasks: [
      { id: 'scope', title: 'Confirm launch scope with stakeholders', status: 'Done', priority: 'High', assignee: 'Maya Patel', initials: 'MP', dueDate: '2026-12-08' },
      { id: 'tokens', title: 'Finalize shared UI color tokens', status: 'Done', priority: 'Medium', assignee: 'Jordan Lee', initials: 'JL', dueDate: '2026-12-10' },
      { id: 'layout', title: 'Build responsive project layout', status: 'Done', priority: 'High', assignee: 'Alex Kim', initials: 'AK', dueDate: '2026-12-11' },
      { id: 'accessibility', title: 'Review keyboard and focus states', status: 'Done', priority: 'Medium', assignee: 'Sam Rivera', initials: 'SR', dueDate: '2026-12-12' },
      { id: 'overview', title: 'Create project overview page', status: 'In progress', priority: 'High', assignee: 'Maya Patel', initials: 'MP', dueDate: '2026-12-16' },
      { id: 'board', title: 'Connect task filters to the board', status: 'In progress', priority: 'Medium', assignee: 'Jordan Lee', initials: 'JL', dueDate: '2026-12-09' },
      { id: 'onboarding', title: 'Polish first-run onboarding', status: 'To do', priority: 'Low', assignee: 'Alex Kim', initials: 'AK', dueDate: '2026-12-20' },
      { id: 'release-notes', title: 'Prepare beta release notes', status: 'To do', priority: 'Low', assignee: 'Sam Rivera', initials: 'SR', dueDate: '2026-12-22' }
    ]
  }
];
