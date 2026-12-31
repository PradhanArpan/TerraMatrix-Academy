import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  GraduationCap,
  MonitorPlay,
  Search,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import { Badge, EmptyState, Metric, PageIntro } from "../components/Ui";
import {
  deriveShortTitle,
  formatCourseInstructorSummary,
  formatDate,
  formatDuration,
  formatFee,
  getCourseInstructors,
  loadCourses,
  loadInstructors,
  type Course,
  type Instructor,
} from "../lib/catalogData";

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

export default function StudentDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<Course[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [level, setLevel] = useState(searchParams.get("level") || "All");
  const [mode, setMode] = useState(searchParams.get("mode") || "All");
  const [loggedInStudent, setLoggedInStudent] = useState<string | null>(null);

  useEffect(() => {
    setCourses(loadCourses());
    setInstructors(loadInstructors());
    try {
      const raw = localStorage.getItem("terramatrix_student_login") || sessionStorage.getItem("terramatrix_student_login");
      if (raw) {
        const parsed = JSON.parse(raw);
        setLoggedInStudent(parsed?.email || null);
      }
    } catch { /* ignore invalid stored session */ }
  }, []);

  useEffect(() => {
    setCategory(searchParams.get("category") || "All");
    setSearch(searchParams.get("q") || "");
    setLevel(searchParams.get("level") || "All");
    setMode(searchParams.get("mode") || "All");
  }, [searchParams]);

  const updateFilterParam = (key: "q" | "category" | "level" | "mode", value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "All") next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const categories = useMemo(() => ["All", ...unique(courses.map((course: Course) => course.category))], [courses]);
  const levels = useMemo(() => ["All", ...unique(courses.map((course: Course) => course.level))], [courses]);
  const modes = useMemo(() => ["All", ...unique(courses.map((course: Course) => course.mode))], [courses]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses.filter((course: Course) => {
      const instructorNames = getCourseInstructors(course, instructors).map((item: Instructor) => item.name).join(" ");
      const haystack = [course.title, course.shortTitle, course.category, course.theme, course.description, course.level, course.mode, instructorNames].join(" ").toLowerCase();
      return (!query || haystack.includes(query)) && (category === "All" || course.category === category) && (level === "All" || course.level === level) && (mode === "All" || course.mode === mode);
    });
  }, [courses, instructors, search, category, level, mode]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setLevel("All");
    setMode("All");
    setSearchParams({}, { replace: true });
  };

  return (
    <main>
      <PageIntro
        eyebrow="Learning catalogue"
        title="Find the capability you need next."
        description="Explore focused engineering courses and professional programmes by learning area, format, level and instructor. Each pathway is designed around practical competence and measurable outcomes."
        aside={<Metric value={courses.length} label="Published programmes" helper="Shared live catalogue" />}
      />

      {loggedInStudent && (
        <div style={{ width: "min(var(--tm3-content), calc(100% - 32px))", margin: "-16px auto 26px", padding: "14px 22px", borderRadius: 18, background: "var(--tm3-green-100)", border: "1px solid var(--tm3-line-strong)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", boxShadow: "var(--tm3-shadow-xs)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ display: "grid", placeItems: "center", width: 34, height: 34, borderRadius: 10, background: "var(--tm3-green-900)", color: "var(--tm3-lime)" }}>
              <GraduationCap size={18} />
            </span>
            <span style={{ fontSize: 13.5, color: "var(--tm3-green-950)", fontWeight: 700 }}>
              You are signed in as <strong>{loggedInStudent}</strong>. Exploring courses with your active learning session preserved.
            </span>
          </div>
          <Link to="/student-portal" className="tm3-button tm3-button--dark" style={{ minHeight: 38, padding: "8px 16px", fontSize: 13, whiteSpace: "nowrap" }}>
            Return to My Workspace <ArrowRight size={15} />
          </Link>
        </div>
      )}

      <section className="tm3-filter-shell" aria-label="Course filters">
        <label className="tm3-search-field">
          <Search size={18} aria-hidden="true" />
          <input value={search} onChange={(event) => { const v = event.target.value; setSearch(v); updateFilterParam("q", v); }} placeholder="Search programmes, tools, topics or instructors" />
        </label>
        <select value={category} onChange={(event) => { const v = event.target.value; setCategory(v); updateFilterParam("category", v); }} aria-label="Filter by category">
          {categories.map((item: string) => <option key={item} value={item}>{item === "All" ? "All learning areas" : item}</option>)}
        </select>
        <select value={level} onChange={(event) => { const v = event.target.value; setLevel(v); updateFilterParam("level", v); }} aria-label="Filter by level">
          {levels.map((item: string) => <option key={item} value={item}>{item === "All" ? "All levels" : item}</option>)}
        </select>
        <select value={mode} onChange={(event) => { const v = event.target.value; setMode(v); updateFilterParam("mode", v); }} aria-label="Filter by mode">
          {modes.map((item: string) => <option key={item} value={item}>{item === "All" ? "All formats" : item}</option>)}
        </select>
      </section>

      <section className="tm3-catalogue">
        {courses.length === 0 ? (
          <EmptyState
            icon="book"
            title="The programme catalogue is ready for publishing"
            description="No courses have been published to the shared database yet. When the academy publishes its first programme, it will appear here immediately on desktop, tablet and mobile."
          />
        ) : filtered.length === 0 ? (
          <div>
            <EmptyState
              icon="search"
              title="No programmes match these filters"
              description="Try a broader search or reset the category, level and format filters."
            />
            <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
              <button className="tm3-button tm3-button--outline" type="button" onClick={clearFilters}><SlidersHorizontal size={17} /> Reset filters</button>
            </div>
          </div>
        ) : (
          <div className="tm3-catalogue-grid">
            {filtered.map((course: Course) => {
              const courseInstructors = getCourseInstructors(course, instructors);
              return (
                <article className="tm3-programme-card" key={course.id}>
                  <div className="tm3-programme-card__image" style={{ backgroundImage: `url('${course.imageUrl}')` }}>
                    <span className="tm3-programme-card__badge"><Badge tone="gold">{course.category}</Badge></span>
                  </div>
                  <div className="tm3-programme-card__body">
                    <div className="tm3-badge-row">
                      <Badge tone="green">{course.level}</Badge>
                      <Badge>{course.mode}</Badge>
                      {course.theme && <Badge>{course.theme}</Badge>}
                    </div>
                    <h3>{deriveShortTitle(course)}</h3>
                    {course.title && course.title !== deriveShortTitle(course) && (
                      <div className="tm3-course-card__full-title">{course.title}</div>
                    )}
                    <p>{course.description}</p>
                    <div className="tm3-programme-card__meta">
                      <span><Clock3 size={14} aria-hidden="true" /> {formatDuration(course.duration)}</span>
                      <span><CalendarDays size={14} /> {formatDate(course.startDate)}</span>
                      <span><UsersRound size={14} aria-hidden="true" /> {formatCourseInstructorSummary(courseInstructors)}</span>
                      <span><MonitorPlay size={14} /> {course.mode}</span>
                    </div>
                    <div className="tm3-programme-card__footer">
                      <strong>{formatFee(course.fee)}</strong>
                      <Link className="tm3-button tm3-button--ghost" to={`/courses/${course.id}`}>View programme <ArrowRight size={16} /></Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="tm3-cta" style={{ marginTop: 0 }}>
        <div>
          <div className="tm3-eyebrow tm3-eyebrow--light">Institutional learning</div>
          <h2>Need a customised programme for your cohort or organisation?</h2>
          <p>TerraMatrix can structure focused training around your engineering domain, software stack, field context or professional development goals.</p>
        </div>
        <div className="tm3-cta__actions"><Link className="tm3-button tm3-button--lime" to="/">Discuss a programme <ArrowRight size={17} /></Link></div>
      </section>
    </main>
  );
}
