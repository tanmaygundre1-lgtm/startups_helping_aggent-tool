import { describe, expect, test } from "vitest";
import { buildJourneySteps } from "../utils/journeySteps";

const idea = (overrides = {}) => ({
  _id: "idea-1",
  status: "draft",
  ...overrides,
});
const findStep = (steps, id) => steps.find((step) => step.id === id);
const noInvitations = [];

describe("buildJourneySteps", () => {
  test("marks a new idea captured and recommends enhancement", () => {
    const steps = buildJourneySteps({
      idea: idea(),
      invitations: noInvitations,
      team: null,
      taskSummary: null,
    });

    expect(findStep(steps, "idea").state).toBe("done");
    expect(findStep(steps, "enhanced").state).toBe("current");
    expect(steps.filter((step) => step.state === "current")).toHaveLength(1);
  });

  test("makes approval the next step when an analysis exists but is not approved", () => {
    const steps = buildJourneySteps({
      idea: idea({ status: "analyzed", aiAnalysis: { isApproved: false } }),
      invitations: noInvitations,
      team: null,
      taskSummary: null,
    });

    expect(findStep(steps, "analysed").state).toBe("done");
    expect(findStep(steps, "approved").state).toBe("current");
  });

  test("recommends finding teammates after analysis is approved", () => {
    const steps = buildJourneySteps({
      idea: idea({ status: "analyzed", aiAnalysis: { isApproved: true } }),
      invitations: noInvitations,
      team: null,
      taskSummary: null,
    });

    expect(findStep(steps, "approved").state).toBe("done");
    expect(findStep(steps, "teammates").state).toBe("current");
  });

  test("counts sent invitations independently from accepted invitations", () => {
    const steps = buildJourneySteps({
      idea: idea({ status: "matching", aiAnalysis: { isApproved: true } }),
      invitations: [{ ideaId: "idea-1", status: "Pending" }],
      team: null,
      taskSummary: null,
    });

    expect(findStep(steps, "invitations")).toMatchObject({
      state: "done",
      caption: "1 sent, 0 accepted.",
    });
    expect(findStep(steps, "team").state).toBe("current");
  });

  test("recommends assigning work when a team exists but has no tasks", () => {
    const steps = buildJourneySteps({
      idea: idea({ status: "team-forming", aiAnalysis: { isApproved: true } }),
      invitations: [{ ideaId: "idea-1", status: "Accepted" }],
      team: [{ _id: "team-1", ideaId: "idea-1", name: "Launch Crew" }],
      taskSummary: { overall: { total: 0, completed: 0 }, employees: [] },
    });

    expect(findStep(steps, "team").state).toBe("done");
    expect(findStep(steps, "tasks")).toMatchObject({
      state: "current",
      path: "/app/teams/team-1/tasks",
    });
  });

  test("marks assigned work complete and makes launch current", () => {
    const steps = buildJourneySteps({
      idea: idea({ status: "team-forming", aiAnalysis: { isApproved: true } }),
      invitations: [{ ideaId: "idea-1", status: "Accepted" }],
      team: { _id: "team-1", ideaId: "idea-1" },
      taskSummary: { overall: { total: 2, completed: 1 }, employees: [{ skipped: 0 }] },
    });

    expect(findStep(steps, "tasks").state).toBe("done");
    expect(findStep(steps, "launch").state).toBe("current");
  });

  test("completes launch only when every task is completed or skipped and one is completed", () => {
    const steps = buildJourneySteps({
      idea: idea({ status: "complete", aiAnalysis: { isApproved: true } }),
      invitations: [{ ideaId: "idea-1", status: "Accepted" }],
      team: { _id: "team-1", ideaId: "idea-1" },
      taskSummary: {
        overall: { total: 3, completed: 2 },
        employees: [{ skipped: 1 }],
      },
    });

    expect(findStep(steps, "launch").state).toBe("done");
    expect(steps.filter((step) => step.state === "current")).toHaveLength(0);
  });

  test("exposes failed API data as unknown without throwing", () => {
    const steps = buildJourneySteps({
      idea: idea({ status: "matching", aiAnalysis: { isApproved: true } }),
      invitations: undefined,
      team: undefined,
      taskSummary: undefined,
    });

    expect(findStep(steps, "invitations")).toMatchObject({
      state: "current",
      availability: "unknown",
      caption: "Invitation status unavailable.",
    });
    expect(findStep(steps, "team").availability).toBe("unknown");
    expect(steps.filter((step) => step.state === "current")).toHaveLength(1);
  });
});
