import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, FileText, Lightbulb, Users } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingState from "../../components/common/LoadingState";
import { useAuth } from "../../hooks/useAuth";
import { getMyIdeas } from "../../services/ideaApi";
import { listInvitations, listTeams } from "../../services/matchingApi";
import { getTeamTaskSummary } from "../../services/taskApi";
import { buildJourneySteps } from "../../utils/journeySteps";

const normalizeList = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const getId = (value) => {
  if (!value) return "";
  return String(typeof value === "object" ? value._id || "" : value);
};

const getIdeaTimestamp = (idea) => {
  const timestamp = new Date(idea?.updatedAt || idea?.createdAt || 0).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const FounderDashboard = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [ideas, setIdeas] = useState([]);
  const [selectedIdeaId, setSelectedIdeaId] = useState("");
  const [workflowData, setWorkflowData] = useState({
    ideaId: "",
    invitations: undefined,
    team: undefined,
    taskSummary: undefined,
  });
  const [loading, setLoading] = useState(true);
  const [ideasUnavailable, setIdeasUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    const loadIdeas = async () => {
      const [result] = await Promise.allSettled([getMyIdeas()]);
      if (!active) return;
      if (result.status === "rejected") {
        console.error("Failed to fetch ideas", result.reason);
        setIdeasUnavailable(true);
        setLoading(false);
        return;
      }
      const nextIdeas = normalizeList(result.value, "ideas");
      setIdeas(nextIdeas);
      const currentIdea = [...nextIdeas].sort(
        (a, b) => getIdeaTimestamp(b) - getIdeaTimestamp(a),
      )[0];
      setSelectedIdeaId(getId(currentIdea?._id));
      setLoading(false);
    };
    void loadIdeas();
    return () => {
      active = false;
    };
  }, []);

  const selectedIdea = useMemo(
    () => ideas.find((idea) => getId(idea?._id) === selectedIdeaId)
      || [...ideas].sort((a, b) => getIdeaTimestamp(b) - getIdeaTimestamp(a))[0]
      || null,
    [ideas, selectedIdeaId],
  );

  useEffect(() => {
    if (!selectedIdea) {
      return undefined;
    }

    let active = true;
    const loadWorkflowData = async () => {
      const [invitationsResult, teamsResult] = await Promise.allSettled([
        listInvitations("sent"),
        listTeams(),
      ]);
      if (!active) return;

      const invitations = invitationsResult.status === "fulfilled"
        ? normalizeList(invitationsResult.value, "invitations")
        : undefined;
      const teams = teamsResult.status === "fulfilled"
        ? normalizeList(teamsResult.value, "teams")
        : undefined;
      const team = teams?.find(
        (entry) => getId(entry?.ideaId) === getId(selectedIdea?._id),
      ) || (teams ? null : undefined);

      if (!team) {
        setWorkflowData({
          ideaId: getId(selectedIdea?._id),
          invitations,
          team,
          taskSummary: null,
        });
        return;
      }

      setWorkflowData({
        ideaId: getId(selectedIdea?._id),
        invitations,
        team,
        taskSummary: undefined,
      });
      const summaryResult = await Promise.allSettled([
        getTeamTaskSummary(getId(team._id)),
      ]);
      if (!active) return;
      setWorkflowData({
        ideaId: getId(selectedIdea?._id),
        invitations,
        team,
        taskSummary: summaryResult[0].status === "fulfilled"
          ? summaryResult[0].value?.summary || summaryResult[0].value
          : undefined,
      });
    };

    void loadWorkflowData();
    return () => {
      active = false;
    };
  }, [selectedIdea]);

  const steps = useMemo(
    () => buildJourneySteps({
      idea: selectedIdea,
      ...(workflowData.ideaId === getId(selectedIdea?._id)
        ? workflowData
        : { invitations: undefined, team: undefined, taskSummary: undefined }),
    }),
    [selectedIdea, workflowData],
  );
  const completedSteps = steps.filter((step) => step.state === "done").length;
  const currentStep = steps.find((step) => step.state === "current");
  const nextStep = currentStep || (selectedIdea
    ? {
      label: "Your workflow is complete",
      path: "/app/founder-team",
      detail: "Your startup journey is complete. Review your team and its progress.",
    }
    : ideasUnavailable
      ? {
        label: "Ideas unavailable",
        path: "/app/ideas",
        detail: "We could not load your ideas. Visit your ideas list and try again.",
      }
    : {
      label: "Create your first idea",
      path: "/app/ideas/create",
      detail: "Start with a raw concept. We will help shape it from there.",
    });
  const analyzedIdeas = ideas.filter((idea) => ["analyzed", "matching", "team-forming", "complete"].includes(idea.status));
  const readyIdeas = ideas.filter((idea) => idea.aiAnalysis?.isApproved || ["matching", "team-forming", "complete"].includes(idea.status));

  if (loading) return <LoadingState label="Loading your workspace..." />;

  return (
    <div className="page-shell dashboard-shell">
      <header className="page-header dashboard-header">
        <div><span className="eyebrow">Founder workspace</span><h1>Good to see you, {profile?.name?.split(" ")[0] || "founder"}.</h1><p>One clear next step at a time, from idea to team.</p></div>
        <Button onClick={() => navigate("/app/ideas/create")}><Lightbulb size={16} /> New idea</Button>
      </header>
      <Card className="next-step-card"><div className="next-step-icon"><ArrowRight size={20} /></div><div className="next-step-copy"><span className="eyebrow">Recommended next step</span><h2>{nextStep.label}</h2><p>{nextStep.detail}</p></div><Button onClick={() => navigate(nextStep.path)}>Continue <ArrowRight size={16} /></Button></Card>
      <section className="dashboard-section">
        <div className="section-heading">
          <div><span className="eyebrow">Your progress</span><h2>Build your startup</h2></div>
          {ideas.length > 1 && (
            <label className="journey-idea-selector">
              <span className="sr-only">Select an idea for your startup workflow</span>
              <select
                aria-label="Select an idea for your startup workflow"
                value={getId(selectedIdea?._id)}
                onChange={(event) => setSelectedIdeaId(event.target.value)}
              >
                {[...ideas]
                  .sort((a, b) => getIdeaTimestamp(b) - getIdeaTimestamp(a))
                  .map((idea) => (
                    <option key={getId(idea._id)} value={getId(idea._id)}>
                      {idea.enhanced?.title || idea.title || "Untitled idea"}
                    </option>
                  ))}
              </select>
            </label>
          )}
        </div>
        <Card className="journey-card">
          <div className="journey-progress">
            <span>{completedSteps} of {steps.length} steps complete</span>
            <div
              className="journey-progress-track"
              role="progressbar"
              aria-label="Startup journey progress"
              aria-valuemin={0}
              aria-valuemax={steps.length}
              aria-valuenow={completedSteps}
            >
              <span style={{ width: `${steps.length ? (completedSteps / steps.length) * 100 : 0}%` }} />
            </div>
          </div>
          <div className="journey-stepper" aria-label="Startup journey steps">
            {steps.map((step, index) => {
              const disabled = step.state === "locked"
                || (!selectedIdea && (!step.path || ideasUnavailable));
              const className = [
                "journey-step",
                `journey-step-${step.state}`,
                step.availability === "unknown" ? "journey-step-unknown" : "",
              ].filter(Boolean).join(" ");
              const contents = (
                <>
                  <span className="journey-step-marker">
                    {step.state === "done" ? <CheckCircle2 size={16} /> : index + 1}
                  </span>
                  {index < steps.length - 1 && <i className="journey-step-connector" aria-hidden="true" />}
                  <span className="journey-step-copy">
                    <strong>{step.label}</strong>
                    <small>{step.availability === "unknown" ? "Status unknown" : step.caption}</small>
                    {step.state === "current" && <em>Next</em>}
                  </span>
                </>
              );
              return disabled ? (
                <button
                  type="button"
                  className={className}
                  key={step.id}
                  disabled
                  title={step.lockReason || (ideasUnavailable
                    ? "Idea data is unavailable."
                    : "Create an idea to access this step.")}
                  aria-label={`${step.label}. ${step.lockReason || (ideasUnavailable
                    ? "Idea data is unavailable."
                    : "Create an idea to access this step.")}`}
                >
                  {contents}
                </button>
              ) : (
                <Link
                  className={className}
                  key={step.id}
                  to={step.path}
                  title={step.caption}
                  aria-current={step.state === "current" ? "step" : undefined}
                >
                  {contents}
                </Link>
              );
            })}
          </div>
          {ideasUnavailable ? (
            <div className="journey-empty" role="alert">
              <p>Your idea data could not be loaded. Your workflow status is unknown.</p>
              <Button variant="secondary" onClick={() => navigate("/app/ideas")}>
                View ideas <ArrowRight size={16} />
              </Button>
            </div>
          ) : !selectedIdea && (
            <div className="journey-empty">
              <p>Your startup journey begins with an idea.</p>
              <Button onClick={() => navigate("/app/ideas/create")}>
                Create your first idea <ArrowRight size={16} />
              </Button>
            </div>
          )}
        </Card>
      </section>
      <section className="stat-grid" aria-label="Workspace summary"><Card className="stat-card"><FileText size={18} /><strong>{ideas.length}</strong><span>Ideas captured</span></Card><Card className="stat-card"><CheckCircle2 size={18} /><strong>{analyzedIdeas.length}</strong><span>Analyses ready</span></Card><Card className="stat-card"><Users size={18} /><strong>{readyIdeas.length}</strong><span>Ready for teams</span></Card></section>
      <section className="dashboard-section recent-section"><div className="section-heading"><div><span className="eyebrow">Recent activity</span><h2>Your ideas</h2></div><Button variant="ghost" size="sm" onClick={() => navigate("/app/ideas")}>View all <ArrowRight size={15} /></Button></div><Card className="activity-card">{ideas.length === 0 ? <div className="empty-inline"><Lightbulb size={18} /><span>Your first idea will appear here.</span></div> : ideas.slice(0, 4).map((idea) => <button className="activity-row" key={idea._id} onClick={() => navigate(`/app/ideas/${idea._id}`)}><span className="activity-dot" /><span><strong>{idea.enhanced?.title || idea.title}</strong><small>{idea.status === "draft" ? "Draft" : "Workflow updated"}</small></span><ArrowRight size={15} /></button>)}</Card></section>
    </div>
  );
};

export default FounderDashboard;
