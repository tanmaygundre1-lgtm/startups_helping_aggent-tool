import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import InvitationCard from "../components/invitations/InvitationCard";

const invitation = {
  _id: "inv-1",
  status: "Pending",
  role: "Frontend Engineer",
  fromFounder: {
    name: "Riya Shah",
    college: { name: "North College" },
  },
  toCandidate: {
    name: "Ava Patel",
    college: { name: "Central University" },
    location: { city: "Pune" },
  },
  matchContext: {
    score: 88,
    matchedSkills: ["React"],
    missingSkills: ["Design"],
  },
};

describe("InvitationCard viewer identity", () => {
  test("shows the invited candidate, not the founder, in founder view", () => {
    render(
      <InvitationCard
        invitation={invitation}
        viewAs="founder"
        onViewDetails={() => {}}
      />,
    );

    expect(screen.getByText("Invited candidate")).toBeDefined();
    expect(screen.getByText("Ava Patel")).toBeDefined();
    expect(screen.queryByText("Riya Shah")).toBeNull();
    expect(screen.getByText(/Central University.*Pune/)).toBeDefined();
    expect(screen.getByText(/Invited role:/)).toBeDefined();
    expect(screen.getByText("Missing skills:")).toBeDefined();
  });

  test("shows the founder in candidate view", () => {
    render(
      <InvitationCard
        invitation={invitation}
        viewAs="candidate"
        onViewDetails={() => {}}
      />,
    );

    expect(screen.getByText("Founder:")).toBeDefined();
    expect(screen.getByText("Riya Shah")).toBeDefined();
    expect(screen.queryByText("Ava Patel")).toBeNull();
    expect(screen.getByText(/North College/)).toBeDefined();
  });

  test("shows a safe fallback when the invited candidate is unavailable", () => {
    render(
      <InvitationCard
        invitation={{ ...invitation, toCandidate: null }}
        viewAs="founder"
        onViewDetails={() => {}}
      />,
    );

    expect(screen.getByText("Candidate unavailable")).toBeDefined();
    expect(screen.queryByText("Riya Shah")).toBeNull();
  });
});
