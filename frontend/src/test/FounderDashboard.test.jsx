import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => ({ profile: { name: "Riya Shah" } }),
}));

vi.mock("../services/ideaApi", () => ({
  getMyIdeas: vi.fn(),
}));

vi.mock("../services/matchingApi", () => ({
  listInvitations: vi.fn(),
  listTeams: vi.fn(),
}));

vi.mock("../services/taskApi", () => ({
  getTeamTaskSummary: vi.fn(),
}));

import FounderDashboard from "../pages/dashboard/FounderDashboard";
import { getMyIdeas } from "../services/ideaApi";
import { listInvitations, listTeams } from "../services/matchingApi";

const currentIdea = {
  _id: "idea-1",
  title: "Campus Launchpad",
  status: "matching",
  aiAnalysis: { isApproved: true },
  updatedAt: "2026-10-01T10:00:00.000Z",
};

const renderDashboard = () => render(
  <MemoryRouter>
    <FounderDashboard />
  </MemoryRouter>,
);

describe("FounderDashboard workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getMyIdeas.mockResolvedValue({ ideas: [currentIdea] });
    listInvitations.mockResolvedValue({
      invitations: [{ ideaId: "idea-1", status: "Pending" }],
    });
    listTeams.mockResolvedValue({ teams: [] });
  });

  test("shows one current step and disables work steps while no team exists", async () => {
    renderDashboard();

    await screen.findByText("Campus Launchpad");
    await waitFor(() => {
      expect(screen.getAllByRole("link", { current: "step" })).toHaveLength(1);
    });

    const assignedWork = screen.getByRole("button", { name: /Work assigned/i });
    expect(assignedWork.disabled).toBe(true);
    expect(assignedWork.getAttribute("title")).toMatch(/Form a team/);
  });

  test("links workflow steps to the registered analysis and matching routes", async () => {
    renderDashboard();

    await screen.findByText("Campus Launchpad");

    expect((await screen.findByRole("link", { name: /Analysis approved/i }))
      .getAttribute("href")).toBe("/app/ideas/idea-1/analysis");
    expect(screen.getByRole("link", { name: /Find teammates/i })
      .getAttribute("href")).toBe("/app/ideas/idea-1/matching");
    expect(screen.getByRole("link", { name: /Invitations sent/i })
      .getAttribute("href")).toBe("/app/invitations");
  });
});
