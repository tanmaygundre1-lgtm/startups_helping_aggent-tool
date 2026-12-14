import Badge from "../common/Badge";
import Button from "../common/Button";

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const getIdeaTitle = (invitation) =>
  invitation?.ideaId?.title || "Startup opportunity";
const getStatusValue = (invitation) => {
  const value = invitation?.status || "Pending";
  return String(value).trim() || "Pending";
};
const getNameInitials = (name) =>
  String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?";
const getCollegeName = (profile) =>
  typeof profile?.college === "string"
    ? profile.college
    : profile?.college?.name || "";
const getLocation = (profile) => {
  const location = profile?.location;
  if (typeof location === "string") return location;
  return [location?.city, location?.state].filter(Boolean).join(", ");
};

const PersonIdentity = ({ person, name, label }) => (
  <div className="invitation-person">
    <span className="invitation-avatar" aria-hidden="true">
      {person?.profileImage
        ? <img src={person.profileImage} alt="" />
        : getNameInitials(name)}
    </span>
    <div className="invitation-person-copy">
      {label && <span className="invitation-person-label">{label}</span>}
      <strong>{name}</strong>
      {(getCollegeName(person) || getLocation(person)) && (
        <small>{[getCollegeName(person), getLocation(person)].filter(Boolean).join(" · ")}</small>
      )}
    </div>
  </div>
);

const InvitationCard = ({
  invitation,
  onViewDetails,
  showIdeaTitle = true,
  viewAs = "candidate",
}) => {
  const status = getStatusValue(invitation);
  const isFounderView = viewAs === "founder";
  const candidate = invitation?.toCandidate;
  const founder = invitation?.fromFounder;
  const personName = isFounderView
    ? candidate?.name || "Candidate unavailable"
    : founder?.name || "Founder";
  const matchContext = invitation?.matchContext || {};
  const matchedSkills = Array.isArray(matchContext.matchedSkills)
    ? matchContext.matchedSkills.filter(Boolean)
    : [];
  const missingSkills = Array.isArray(matchContext.missingSkills)
    ? matchContext.missingSkills.filter(Boolean)
    : [];
  const score = Number.isFinite(Number(matchContext.score))
    ? Math.round(Number(matchContext.score))
    : null;

  return (
    <div className={`invitation-card${status === "Pending" ? " invitation-card-pending" : ""}`}>
      <div className="invitation-card-heading">
        <div>
          <div className="invitation-domain">
            {invitation?.ideaId?.domain || "Startup"}
          </div>
          {showIdeaTitle && (
            <div className="invitation-idea-label">
              {getIdeaTitle(invitation)}
            </div>
          )}
        </div>
        <Badge variant={status === "Pending" ? "accent" : "neutral"}>
          {status}
        </Badge>
      </div>

      <PersonIdentity
        person={isFounderView ? candidate : founder}
        name={personName}
        label={isFounderView ? "Invited candidate" : "Founder:"}
      />
      <div className="invitation-role">
        <strong>{isFounderView ? "Invited role:" : "Role:"}</strong>{" "}
        {invitation?.role || "Role unspecified"}
      </div>

      <p className="invitation-message">
        {invitation?.message || "No message added."}
      </p>

      <div className="invitation-match-details">
        {score !== null && <Badge variant="accent">Match {score}%</Badge>}
        {matchedSkills.map((skill) => (
          <Badge key={skill}>{skill}</Badge>
        ))}
      </div>

      {missingSkills.length > 0 && (
        <div className="invitation-missing-skills">
          <strong>Missing skills:</strong> {missingSkills.join(", ")}
        </div>
      )}

      <div className="invitation-card-footer">
        <div className="invitation-dates">
          <span className="invitation-date">
            {isFounderView ? "Sent" : "Received"}: {formatDate(invitation?.createdAt)}
          </span>
          {invitation?.respondedAt && (
            <span className="invitation-date">
              Responded: {formatDate(invitation.respondedAt)}
            </span>
          )}
        </div>
        <Button variant="secondary" size="sm" onClick={() => onViewDetails(invitation)}>
          View details
        </Button>
      </div>
    </div>
  );
};

export default InvitationCard;
