const MATCHING_STATUSES = new Set(["matching", "team-forming", "complete"]);
const ENHANCED_STATUSES = new Set([
  "enhanced",
  "analyzing",
  "analyzed",
  ...MATCHING_STATUSES,
]);

const getId = (value) => {
  if (!value) return "";
  return String(typeof value === "object" ? value._id || "" : value);
};

const getTaskCounts = (summary) => {
  const overall = summary?.overall || {};
  const employees = Array.isArray(summary?.employees) ? summary.employees : [];
  const completed = Number.isFinite(Number(overall.completed))
    ? Number(overall.completed)
    : employees.reduce((total, employee) => total + (Number(employee.completed) || 0), 0);
  const skipped = employees.reduce(
    (total, employee) => total + (Number(employee.skipped) || 0),
    0,
  );
  const total = Number.isFinite(Number(overall.total))
    ? Number(overall.total)
    : employees.reduce((sum, employee) => sum + (Number(employee.total) || 0), 0);
  return { total, completed, skipped };
};

export const buildJourneySteps = ({
  idea,
  invitations,
  team,
  taskSummary,
} = {}) => {
  const ideaId = getId(idea?._id);
  const ideaExists = Boolean(ideaId);
  const status = String(idea?.status || "").toLowerCase();
  const ideaInvitations = Array.isArray(invitations)
    ? invitations.filter((invitation) => getId(invitation?.ideaId) === ideaId)
    : [];
  const acceptedCount = ideaInvitations.filter(
    (invitation) => String(invitation?.status || "").toLowerCase() === "accepted",
  ).length;
  const matchingTeam = team === undefined
    ? undefined
    : Array.isArray(team)
      ? team.find((entry) => getId(entry?.ideaId) === ideaId) || null
      : getId(team?.ideaId) === ideaId
        ? team
        : null;
  const teamId = getId(matchingTeam?._id);
  const taskCounts = matchingTeam && taskSummary ? getTaskCounts(taskSummary) : null;
  const taskSummaryUnknown = Boolean(matchingTeam) && taskSummary === undefined;
  const hasTeam = Boolean(teamId);
  const hasTasks = taskCounts ? taskCounts.total > 0 : false;
  const launchComplete = Boolean(
    taskCounts
      && taskCounts.total > 0
      && taskCounts.completed > 0
      && taskCounts.completed + taskCounts.skipped === taskCounts.total,
  );
  const invitationUnknown = ideaExists && invitations === undefined;
  const teamUnknown = ideaExists && team === undefined;

  const steps = [
    {
      id: "idea",
      label: "Idea captured",
      done: ideaExists,
      path: ideaExists ? `/app/ideas/${ideaId}` : "/app/ideas/create",
      caption: ideaExists ? "Your startup idea is saved." : "Capture your startup idea.",
      detail: ideaExists ? "Review the idea you have captured." : "Start with a raw concept. We will help shape it from there.",
    },
    {
      id: "enhanced",
      label: "Enhanced",
      done: ideaExists && ENHANCED_STATUSES.has(status),
      path: ideaExists ? `/app/ideas/${ideaId}/enhance` : null,
      caption: ideaExists && ENHANCED_STATUSES.has(status) ? "Your refined concept is saved." : "Refine your concept.",
      detail: "Shape your raw idea into a clear concept.",
    },
    {
      id: "analysed",
      label: "Analysed",
      done: Boolean(ideaExists && idea?.aiAnalysis),
      path: ideaExists ? `/app/ideas/${ideaId}/analysis` : null,
      caption: Number.isFinite(Number(idea?.aiAnalysis?.scoring?.overallScore))
        ? `Score ${Math.round(Number(idea.aiAnalysis.scoring.overallScore))}, AI analysis ready.`
        : "Review the AI analysis.",
      detail: "See the strengths and opportunities identified in your idea.",
    },
    {
      id: "approved",
      label: "Analysis approved",
      done: Boolean(idea?.aiAnalysis?.isApproved),
      path: ideaExists ? `/app/ideas/${ideaId}/analysis` : null,
      caption: idea?.aiAnalysis?.isApproved ? "Your analysis is approved." : "Approve the analysis to unlock matching.",
      detail: "Review and approve your analysis.",
    },
    {
      id: "teammates",
      label: "Find teammates",
      done: ideaExists && MATCHING_STATUSES.has(status),
      path: ideaExists ? `/app/ideas/${ideaId}/matching` : null,
      caption: ideaExists && MATCHING_STATUSES.has(status) ? "Candidate matching has been generated." : "Find candidates who fit your idea.",
      detail: "Find candidates whose skills fit your startup.",
    },
    {
      id: "invitations",
      label: "Invitations sent",
      done: ideaInvitations.length > 0,
      unknown: invitationUnknown,
      path: "/app/invitations",
      caption: invitationUnknown
        ? "Invitation status unavailable."
        : `${ideaInvitations.length} sent, ${acceptedCount} accepted.`,
      detail: invitationUnknown
        ? "Invitation status could not be loaded."
        : `${ideaInvitations.length} invitations sent, ${acceptedCount} accepted.`,
    },
    {
      id: "team",
      label: "Team formed",
      done: hasTeam,
      unknown: teamUnknown,
      path: "/app/founder-team",
      caption: teamUnknown
        ? "Team status unavailable."
        : matchingTeam?.name || "Your startup team is active.",
      detail: teamUnknown
        ? "Team status could not be loaded."
        : "Review your founder team and its members.",
    },
    {
      id: "tasks",
      label: "Work assigned",
      done: hasTasks,
      unknown: taskSummaryUnknown,
      locked: ideaExists && team === null,
      path: teamId ? `/app/teams/${teamId}/tasks` : null,
      caption: taskSummaryUnknown
        ? "Task status unavailable."
        : taskCounts
          ? `${taskCounts.total} ${taskCounts.total === 1 ? "task" : "tasks"} assigned.`
          : "Assign the first team task.",
      detail: taskSummaryUnknown
        ? "Task status could not be loaded."
        : "Give your team clear work to move the startup forward.",
      lockReason: "Form a team before assigning work.",
    },
    {
      id: "launch",
      label: "Launch",
      done: launchComplete,
      unknown: taskSummaryUnknown || (ideaExists && team === undefined),
      locked: ideaExists && !hasTasks && !taskSummaryUnknown,
      path: teamId ? `/app/teams/${teamId}/tasks` : null,
      caption: taskSummaryUnknown
        ? "Launch status unavailable."
        : taskCounts
          ? `${taskCounts.completed} completed, ${taskCounts.skipped} skipped.`
          : "Complete or skip your team's work.",
      detail: "Complete every task or skip it, with at least one completed, to launch.",
      lockReason: "Assign work before you can launch.",
    },
  ];

  if (!ideaExists) {
    return steps.map((step) => ({
      ...step,
      state: "upcoming",
      availability: "known",
    }));
  }

  const currentIndex = steps.findIndex((step) => !step.done && !step.locked);
  return steps.map((step, index) => ({
    ...step,
    state: step.done
      ? "done"
      : step.locked
        ? "locked"
        : index === currentIndex
          ? "current"
          : "upcoming",
    availability: step.unknown ? "unknown" : "known",
  }));
};
