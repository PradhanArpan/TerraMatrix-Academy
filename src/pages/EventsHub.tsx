import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  UsersRound,
} from "lucide-react";
import EventCatalogue from "../components/EventCatalogue";
import { Badge, EmptyState, Metric, PageIntro } from "../components/Ui";
import { fetchPublicOpportunities } from "../lib/appsScriptApi";
import {
  DISCIPLINE_TRACKS,
  getDeadlineUrgency,
  loadOpportunities,
  sortOpportunitiesByUrgency,
  type OpportunityItem,
} from "../lib/knowledgeHubData";
import { loadEvents } from "../lib/catalogData";

type EventsTab = "opportunities" | "webinars" | "workshops";

export default function EventsHub({
  initialTab = "opportunities",
}: {
  initialTab?: EventsTab;
}) {
  const [activeTab, setActiveTab] = useState<EventsTab>(initialTab);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>(() => loadOpportunities());
  const [selectedBranch, setSelectedBranch] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [webinarCount, setWebinarCount] = useState(0);
  const [workshopCount, setWorkshopCount] = useState(0);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setWebinarCount(loadEvents("webinars").length);
    setWorkshopCount(loadEvents("workshops").length);
    void fetchPublicOpportunities().then((rows) => {
      if (rows.length > 0) setOpportunities(rows);
    });
  }, []);

  const opportunityCategories = useMemo(
    () => ["All", ...Array.from(new Set(opportunities.map((o) => o.type)))],
    [opportunities]
  );

  const filteredOpportunities = useMemo(() => {
    const filtered = opportunities.filter((o) => {
      const matchBranch = selectedBranch === "All" || o.branch === selectedBranch;
      const matchCat = selectedCategory === "All" || o.type === selectedCategory;
      const matchQ =
        !searchQuery.trim() ||
        `${o.title} ${o.organization} ${o.specialization} ${o.location} ${o.type}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchBranch && matchCat && matchQ;
    });
    return sortOpportunitiesByUrgency(filtered);
  }, [opportunities, selectedBranch, selectedCategory, searchQuery]);

  return (
    <main>
      <PageIntro
        eyebrow="Open Calls, Fellowships & Live Sessions"
        title="Internships, fellowships & academic events"
        description="Verified research fellowships, industrial internships and national competitions from IITs, CSIR and public institutions, alongside scheduled webinars and workshops."
        aside={
          <Metric
            value={opportunities.length + webinarCount + workshopCount}
            label="Active listings"
            helper="Sorted nearest deadline first"
          />
        }
      />

      <section className="tm3-shell" style={{ marginBottom: 20 }}>
        <div
          role="tablist"
          aria-label="Opportunities and events sections"
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            paddingBottom: 14,
            borderBottom: "1px solid var(--tm3-border)",
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "opportunities"}
            className={`tm3-button ${activeTab === "opportunities" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ minHeight: 40, padding: "8px 16px" }}
            onClick={() => setActiveTab("opportunities")}
          >
            <Briefcase size={15} aria-hidden="true" /> Internships & Fellowships ({opportunities.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "webinars"}
            className={`tm3-button ${activeTab === "webinars" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ minHeight: 40, padding: "8px 16px" }}
            onClick={() => setActiveTab("webinars")}
          >
            <UsersRound size={15} aria-hidden="true" /> Webinars ({webinarCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "workshops"}
            className={`tm3-button ${activeTab === "workshops" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ minHeight: 40, padding: "8px 16px" }}
            onClick={() => setActiveTab("workshops")}
          >
            <BriefcaseBusiness size={15} aria-hidden="true" /> Workshops ({workshopCount})
          </button>
        </div>
      </section>

      {activeTab === "opportunities" && (
        <section className="tm3-shell" style={{ marginBottom: 60 }}>
          <div style={{ display: "grid", gap: 10, marginBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--tm3-text-soft)", marginRight: 4 }}>
                  Discipline:
                </span>
                <button
                  type="button"
                  className={`tm3-button ${selectedBranch === "All" ? "tm3-button--dark" : "tm3-button--ghost"}`}
                  onClick={() => setSelectedBranch("All")}
                  style={{ fontSize: "0.76rem", padding: "4px 10px", minHeight: 28 }}
                >
                  All Disciplines
                </button>
                {DISCIPLINE_TRACKS.map((track) => (
                  <button
                    key={track.branch}
                    type="button"
                    className={`tm3-button ${selectedBranch === track.branch ? "tm3-button--dark" : "tm3-button--ghost"}`}
                    onClick={() => setSelectedBranch(track.branch)}
                    style={{ fontSize: "0.76rem", padding: "4px 10px", minHeight: 28 }}
                  >
                    {track.label.split("&")[0].trim()}
                  </button>
                ))}
              </div>

              <div style={{ minWidth: 250 }}>
                <div style={{ position: "relative" }}>
                  <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--tm3-text-soft)" }} />
                  <input
                    type="text"
                    aria-label="Search fellowships and internships"
                    placeholder="Search title, institute, focus..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: 30, height: 34, fontSize: "0.8rem", width: "100%", borderRadius: 8 }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--tm3-text-soft)", marginRight: 4 }}>
                Type:
              </span>
              {opportunityCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`tm3-button ${selectedCategory === cat ? "tm3-button--dark" : "tm3-button--outline"}`}
                  onClick={() => setSelectedCategory(cat)}
                  style={{ fontSize: "0.74rem", padding: "4px 10px", minHeight: 28 }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
              Verified Opportunities Noticeboard
            </h2>
            <span style={{ fontSize: "0.76rem", color: "var(--tm3-text-soft)" }}>
              {filteredOpportunities.length} listings · nearest active deadline first
            </span>
          </div>

          <div className="tm3-opp-list">
            {filteredOpportunities.map((item) => {
              const urgency = getDeadlineUrgency(item);
              const isOpen = item.applicationStatus !== "Upcoming / Tentative" && item.applicationStatus !== "Closed";
              return (
                <article className="tm3-opp-row" key={item.id}>
                  <div className="tm3-opp-row__main">
                    <div className="tm3-opp-row__top">
                      <Badge tone="green">{item.type}</Badge>
                      <Badge tone={urgency.tone}>
                        <Clock size={11} style={{ marginRight: 4, verticalAlign: -1 }} aria-hidden="true" />
                        {urgency.label}
                      </Badge>
                      <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
                        {item.organization}
                      </span>
                      {item.verified && (
                        <span style={{ fontSize: "0.7rem", color: "#10b981", display: "inline-flex", alignItems: "center", gap: 3, fontWeight: 700 }}>
                          <CheckCircle2 size={12} aria-hidden="true" /> Direct Portal
                        </span>
                      )}
                    </div>
                    <h3 className="tm3-opp-row__title">{item.title}</h3>
                    <p className="tm3-opp-row__desc">{item.description}</p>
                    <div className="tm3-opp-row__meta">
                      <span><strong>Focus:</strong> {item.specialization}</span>
                      <span><MapPin size={11} style={{ display: "inline", verticalAlign: -1 }} aria-hidden="true" /> {item.location} ({item.mode})</span>
                      <span><strong>Eligibility:</strong> {item.eligibility}</span>
                    </div>
                  </div>

                  <div className="tm3-opp-row__col">
                    <span className="tm3-opp-row__label">Support / Stipend</span>
                    <strong style={{ color: "var(--tm3-primary-ink)" }}>{item.stipendOrPrize}</strong>
                  </div>

                  <div className="tm3-opp-row__col">
                    <span className="tm3-opp-row__label">Timeline / Deadline</span>
                    <strong style={{ color: "var(--tm3-ink)" }}>{item.deadline}</strong>
                  </div>

                  <div className="tm3-opp-row__action">
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tm3-button tm3-button--dark"
                      style={{ fontSize: "0.78rem", padding: "7px 13px", minHeight: 34, gap: 5, whiteSpace: "nowrap" }}
                    >
                      {isOpen ? "Apply" : "Official Portal"} <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}

            {filteredOpportunities.length === 0 && (
              <EmptyState
                icon="spark"
                title="No opportunities found"
                description="Try switching disciplines or clearing your search filter."
              />
            )}
          </div>
        </section>
      )}

      {activeTab === "webinars" && <EventCatalogue kind="webinars" embedded />}
      {activeTab === "workshops" && <EventCatalogue kind="workshops" embedded />}
    </main>
  );
}
