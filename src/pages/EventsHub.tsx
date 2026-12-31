import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  MapPin,
  Search,
  Sparkles,
  UsersRound,
  BriefcaseBusiness,
} from "lucide-react";
import EventCatalogue from "../components/EventCatalogue";
import { Badge, EmptyState, Metric, PageIntro } from "../components/Ui";
import {
  ENGINEERING_BRANCHES,
  loadOpportunities,
  type OpportunityItem,
} from "../lib/knowledgeHubData";
import { loadEvents } from "../lib/catalogData";

type EventsTab = "webinars" | "workshops" | "opportunities";

export default function EventsHub({
  initialTab = "webinars",
}: {
  initialTab?: EventsTab;
}) {
  const [activeTab, setActiveTab] = useState<EventsTab>(initialTab);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [webinarCount, setWebinarCount] = useState(0);
  const [workshopCount, setWorkshopCount] = useState(0);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setOpportunities(loadOpportunities());
    setWebinarCount(loadEvents("webinars").length);
    setWorkshopCount(loadEvents("workshops").length);
  }, []);

  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((o) => {
      const matchBranch = selectedBranch === "All" || o.branch === selectedBranch;
      const matchQ =
        !searchQuery.trim() ||
        `${o.title} ${o.organization} ${o.specialization} ${o.location} ${o.type}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchBranch && matchQ;
    });
  }, [opportunities, selectedBranch, searchQuery]);

  return (
    <main>
      <PageIntro
        eyebrow="Live Sessions & Fellowships"
        title="Webinars, workshops & verified engineering opportunities."
        description="Join expert briefings, hands-on practice workshops, and curated research fellowships, internships and national engineering competitions."
        aside={
          <div style={{ display: "grid", gap: 10 }}>
            <Metric
              value={webinarCount + workshopCount + opportunities.length}
              label="Active opportunities"
              helper="Webinars · Workshops · Fellowships"
            />
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--tm3-muted)", fontWeight: 700 }}>
              <Sparkles size={14} style={{ color: "var(--tm3-lime)" }} /> Deadline-tracked academic calendar
            </div>
          </div>
        }
      />

      <section className="tm3-shell" style={{ marginBottom: 24 }}>
        <div
          role="tablist"
          aria-label="Events and opportunities sections"
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            paddingBottom: 16,
            borderBottom: "1px solid var(--tm3-border)",
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "webinars"}
            className={`tm3-button ${activeTab === "webinars" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ minHeight: 42, padding: "9px 18px" }}
            onClick={() => setActiveTab("webinars")}
          >
            <UsersRound size={16} aria-hidden="true" /> Webinars ({webinarCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "workshops"}
            className={`tm3-button ${activeTab === "workshops" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ minHeight: 42, padding: "9px 18px" }}
            onClick={() => setActiveTab("workshops")}
          >
            <BriefcaseBusiness size={16} aria-hidden="true" /> Workshops ({workshopCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "opportunities"}
            className={`tm3-button ${activeTab === "opportunities" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ minHeight: 42, padding: "9px 18px" }}
            onClick={() => setActiveTab("opportunities")}
          >
            <Briefcase size={16} aria-hidden="true" /> Internships & Fellowships ({opportunities.length})
          </button>
        </div>
      </section>

      {activeTab === "webinars" && <EventCatalogue kind="webinars" embedded />}
      {activeTab === "workshops" && <EventCatalogue kind="workshops" embedded />}

      {activeTab === "opportunities" && (
        <section className="tm3-shell" style={{ marginBottom: 60 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 14,
              marginBottom: 24,
            }}
          >
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--tm3-text-soft)", marginRight: 4 }}>
                Branch:
              </span>
              <button
                type="button"
                className={`tm3-button ${selectedBranch === "All" ? "tm3-button--dark" : "tm3-button--ghost"}`}
                onClick={() => setSelectedBranch("All")}
                style={{ fontSize: "0.76rem", padding: "4px 10px", minHeight: 28 }}
              >
                All Branches
              </button>
              {ENGINEERING_BRANCHES.map((branch) => (
                <button
                  key={branch}
                  type="button"
                  className={`tm3-button ${selectedBranch === branch ? "tm3-button--dark" : "tm3-button--ghost"}`}
                  onClick={() => setSelectedBranch(branch)}
                  style={{ fontSize: "0.76rem", padding: "4px 10px", minHeight: 28 }}
                >
                  {branch.split("&")[0].trim()}
                </button>
              ))}
            </div>

            <div style={{ minWidth: 260 }}>
              <div style={{ position: "relative" }}>
                <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--tm3-text-soft)" }} />
                <input
                  type="text"
                  placeholder="Search internships, fellowships..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: 30, height: 34, fontSize: "0.8rem", width: "100%", borderRadius: 8 }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                Verified Internships, Fellowships & Engineering Competitions
              </h2>
              <span style={{ fontSize: "0.76rem", color: "var(--tm3-text-soft)" }}>
                Showing {filteredOpportunities.length} opportunities with direct institutional application portals
              </span>
            </div>

            {filteredOpportunities.map((item) => (
              <article
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 16,
                  padding: "16px 20px",
                  borderRadius: 12,
                  background: "var(--tm3-surface)",
                  border: "1px solid var(--tm3-border)",
                  boxShadow: "var(--tm3-shadow-sm)",
                }}
              >
                <div style={{ flex: "1 1 380px", minWidth: 260 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <Badge tone="green">{item.type}</Badge>
                    <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
                      {item.organization}
                    </span>
                    {item.verified && (
                      <span style={{ fontSize: "0.7rem", color: "#10b981", display: "inline-flex", alignItems: "center", gap: 3, fontWeight: 700 }}>
                        <CheckCircle2 size={12} /> Verified
                      </span>
                    )}
                  </div>
                  <h3 style={{ margin: "0 0 4px", fontSize: "1.04rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                    {item.title}
                  </h3>
                  <p style={{ margin: "0 0 8px", fontSize: "0.8rem", color: "var(--tm3-text-soft)", lineHeight: 1.4 }}>
                    {item.description}
                  </p>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", fontSize: "0.74rem", color: "var(--tm3-text-soft)" }}>
                    <span><strong>Specialization:</strong> {item.specialization}</span>
                    <span>•</span>
                    <span><MapPin size={11} style={{ display: "inline" }} /> {item.location} ({item.mode})</span>
                    <span>•</span>
                    <span><strong>Eligibility:</strong> {item.eligibility}</span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 16, alignItems: "center", fontSize: "0.8rem" }}>
                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontSize: "0.68rem", textTransform: "uppercase", color: "var(--tm3-text-soft)", display: "block" }}>
                      Stipend / Prize
                    </span>
                    <strong style={{ color: "var(--tm3-primary-ink)" }}>{item.stipendOrPrize}</strong>
                  </div>
                  <div style={{ height: 28, width: 1, background: "var(--tm3-border)" }} />
                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontSize: "0.68rem", textTransform: "uppercase", color: "var(--tm3-text-soft)", display: "block" }}>
                      Deadline
                    </span>
                    <strong style={{ color: "var(--tm3-ink)" }}>{item.deadline}</strong>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  <a
                    href={item.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tm3-button tm3-button--gold"
                    style={{ fontSize: "0.8rem", padding: "8px 16px", minHeight: 36, gap: 6 }}
                  >
                    Apply on Official Portal <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>
            ))}

            {filteredOpportunities.length === 0 && (
              <EmptyState
                icon="spark"
                title="No opportunities found"
                description="Try switching branches or clearing your search filter."
              />
            )}
          </div>
        </section>
      )}
    </main>
  );
}
