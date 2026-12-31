import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  MessageSquareText,
  Play,
  Search,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import { Badge, EmptyState, Metric, PageIntro } from "../components/Ui";
import { InterviewVivaSimulator } from "../components/InterviewVivaSimulator";
import {
  FullPaperViewer,
  QuestionResponseInput,
  TopicQuestionBankPanel,
  TrackSpecList,
} from "../components/ExamStudyModes";
import { MathText } from "../components/MathText";
import {
  DISCIPLINE_TRACKS,
  getCalendarUrgency,
  loadExamCalendars,
  type ExamCalendarItem,
} from "../lib/knowledgeHubData";
import {
  EXAM_QUESTIONS,
  OFFICIAL_PYQ_ARCHIVES,
  evaluateQuestionResponse,
  isQuestionAttempted,
  loadExamTracks,
  loadUserExamAttempts,
  saveUserExamAttempt,
  type ExamAttemptResult,
  type ExamHeadCategory,
  type ExamQuestion,
  type ExamTrack,
  type UserQuestionResponse,
} from "../lib/examBankData";
import { buildExamPaperQuestions, fetchPublicExamPapers } from "../lib/appsScriptApi";

type QuestionStatus = "not_visited" | "not_answered" | "answered" | "marked_for_review";
type PortalSection = "papers" | "bank" | "interview" | "calendars";

const EXAM_HEAD_ORDER: Array<"All" | ExamHeadCategory> = [
  "All",
  "GATE (National Level)",
  "UPSC ESE / IES",
  "State AE / JE & SSC",
  "Research & PSUs (ISRO/BARC)",
  "Campus Placement & Viva",
  "Engineering Aptitude",
];

export default function ExamPractice() {
  const [section, setSection] = useState<PortalSection>("papers");
  const [activePaperTrack, setActivePaperTrack] = useState<ExamTrack | null>(null);
  const [tracks, setTracks] = useState<ExamTrack[]>(() => loadExamTracks());
  const [allQuestions, setAllQuestions] = useState<ExamQuestion[]>(EXAM_QUESTIONS);
  const [calendars, setCalendars] = useState<ExamCalendarItem[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<ExamAttemptResult[]>([]);
  const [selectedHead, setSelectedHead] = useState<"All" | ExamHeadCategory>("All");
  const [calendarBranch, setCalendarBranch] = useState<string>("All");
  const [calendarPhaseFilter, setCalendarPhaseFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [studentLogin, setStudentLogin] = useState<{ email: string; name?: string; tier?: string } | null>(null);

  // CBT Modal State
  const [cbtTrack, setCbtTrack] = useState<ExamTrack | null>(null);
  const [cbtQuestions, setCbtQuestions] = useState<ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, UserQuestionResponse>>({});
  const [reviewedIds, setReviewedIds] = useState<Record<string, boolean>>({});
  const [visitedIds, setVisitedIds] = useState<Record<string, boolean>>({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(1800);
  const [isCbtOpen, setIsCbtOpen] = useState(false);
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [examResult, setExamResult] = useState<ExamAttemptResult | null>(null);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  useEffect(() => {
    setTracks(loadExamTracks());
    setCalendars(loadExamCalendars());
    void fetchPublicExamPapers().then(({ tracks: nextTracks, questions: nextQuestions }) => {
      setTracks(nextTracks);
      setAllQuestions(nextQuestions);
    });
    let parsedLogin: { email: string; name?: string; tier?: string } | null = null;
    const raw =
      localStorage.getItem("terramatrix_student_login") ||
      sessionStorage.getItem("terramatrix_student_login");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.email) {
          parsedLogin = parsed;
          setStudentLogin(parsed);
        }
      } catch {
        setStudentLogin(null);
      }
    }
    const scopedEmail = parsedLogin?.email || "anonymous_student@terramatrix.academy";
    setRecentAttempts(loadUserExamAttempts(scopedEmail).slice(0, 3));
  }, []);

  useEffect(() => {
    if (!isCbtOpen || isResultOpen) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isCbtOpen, isResultOpen, userAnswers]);

  const filteredTracks = useMemo(() => {
    return tracks.filter((t) => {
      const matchHead = selectedHead === "All" || t.headCategory === selectedHead;
      const matchSearch =
        !searchQuery.trim() ||
        `${t.name} ${t.headline} ${t.description} ${t.headCategory} ${t.topics.join(" ")}`
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase());
      return matchHead && matchSearch;
    });
  }, [tracks, selectedHead, searchQuery]);

  const filteredCalendars = useMemo(() => {
    return calendars.filter((c) => {
      const matchBranch = calendarBranch === "All" || c.branch === calendarBranch;
      const matchPhase =
        calendarPhaseFilter === "All" ||
        (calendarPhaseFilter === "open" && c.status === "Active Registration") ||
        (calendarPhaseFilter === "upcoming" && (c.status === "Exam Upcoming" || c.status === "Upcoming Announcement")) ||
        (calendarPhaseFilter === "closed" && c.status === "Closed · Next Cycle Expected");
      const matchQ =
        !searchQuery.trim() ||
        `${c.examName} ${c.conductingBody} ${c.department} ${c.eligibility}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchBranch && matchPhase && matchQ;
    });
  }, [calendars, calendarBranch, calendarPhaseFilter, searchQuery]);

  const launchCbt = (track: ExamTrack) => {
    const requestedCount = studentLogin ? (track.totalQuestions || 25) : Math.min(16, track.totalQuestions || 16);
    const questions = buildExamPaperQuestions(allQuestions, track.id, requestedCount);
    if (questions.length === 0) return;

    setCbtTrack(track);
    setCbtQuestions(questions);
    setCurrentIndex(0);
    setUserAnswers({});
    setReviewedIds({});
    setVisitedIds({ [questions[0].id]: true });
    setSecondsRemaining((track.durationMinutes || 30) * 60);
    setIsResultOpen(false);
    setConfirmExitOpen(false);
    setIsCbtOpen(true);
  };

  const launchComprehensiveLearnerMock = () => {
    if (!studentLogin) return;
    const count = Math.min(50, allQuestions.length);
    const mockTrack: ExamTrack = {
      id: "all",
      name: `Comprehensive Multi-Discipline CBT Mock (${count} Questions)`,
      category: "General",
      headCategory: "GATE (National Level)",
      discipline: "All Engineering",
      headline: "Learner-Exclusive Extended Mock Examination",
      description: `Full-length ${count}-question randomized mixed mock combining MCQ, MSQ, and NAT problems.`,
      badge: `Learner Full Mock · ${count} Qs`,
      totalQuestions: count,
      sampleQuestionsCount: count,
      durationMinutes: 60,
      topics: ["Mathematics", "Core Subjects", "Engineering Aptitude"],
    };
    launchCbt(mockTrack);
  };

  const handleResponseChange = (qId: string, next: UserQuestionResponse) => {
    setUserAnswers((prev) => ({ ...prev, [qId]: next }));
  };

  const handleClearOption = (qId: string) => {
    setUserAnswers((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const toggleMarkForReview = (qId: string) => {
    setReviewedIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const goToQuestion = (index: number) => {
    if (index >= 0 && index < cbtQuestions.length) {
      setCurrentIndex(index);
      const targetId = cbtQuestions[index].id;
      setVisitedIds((prev) => ({ ...prev, [targetId]: true }));
    }
  };

  const submitExam = () => {
    if (!cbtTrack) return;
    let score = 0;
    const answersRecord: Record<string, { selected: number; correct: number; isCorrect: boolean }> = {};

    cbtQuestions.forEach((q) => {
      const response = userAnswers[q.id];
      const evalResult = evaluateQuestionResponse(q, response);
      score = Math.max(0, score + evalResult.deltaMarks);

      answersRecord[q.id] = {
        selected: response?.selectedIndex ?? -1,
        correct: q.correctIndex,
        isCorrect: evalResult.isCorrect,
      };
    });

    const roundedScore = Math.round(score * 100) / 100;
    const percentage = Math.round((roundedScore / cbtQuestions.length) * 100);
    const totalTimeSpent = (cbtTrack.durationMinutes || 30) * 60 - secondsRemaining;

    const attemptEmail = studentLogin?.email || "anonymous_student@terramatrix.academy";
    const result: ExamAttemptResult = {
      id: `attempt_${Date.now()}`,
      userEmail: attemptEmail,
      trackId: cbtTrack.id,
      topic: cbtTrack.name,
      totalQuestions: cbtQuestions.length,
      score: roundedScore,
      percentage: Math.max(0, percentage),
      timeSpentSeconds: Math.max(1, totalTimeSpent),
      date: new Date().toISOString(),
      answers: answersRecord,
    };

    saveUserExamAttempt(result);
    setRecentAttempts(loadUserExamAttempts(attemptEmail).slice(0, 3));
    setExamResult(result);
    setIsResultOpen(true);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const currentQ = cbtQuestions[currentIndex];

  const getQuestionStatus = (q: ExamQuestion): QuestionStatus => {
    const isAnswered = isQuestionAttempted(q, userAnswers[q.id]);
    const isReviewed = reviewedIds[q.id];
    const isVisited = visitedIds[q.id];
    if (isReviewed) return "marked_for_review";
    if (isAnswered) return "answered";
    if (isVisited) return "not_answered";
    return "not_visited";
  };

  const paletteCounts = useMemo(() => {
    let answered = 0;
    let marked = 0;
    let notAnswered = 0;
    let notVisited = 0;
    cbtQuestions.forEach((q) => {
      const status = getQuestionStatus(q);
      if (status === "answered") answered++;
      else if (status === "marked_for_review") marked++;
      else if (status === "not_answered") notAnswered++;
      else notVisited++;
    });
    return { answered, marked, notAnswered, notVisited };
  }, [cbtQuestions, userAnswers, reviewedIds, visitedIds]);

  return (
    <main>
      <PageIntro
        eyebrow="Examination & Interview Repository"
        title="Exam & Interview Prep"
        description="Structured repository of full question paper sets, topic-indexed MCQ/MSQ/NAT question banks, worked mathematical solutions, technical viva boards and official examination calendars."
        aside={
          <Metric
            value={`${tracks.length} Sets · ${allQuestions.length} Qs`}
            label="Verified Repository"
            helper="Full Sets · MCQ · MSQ · NAT"
          />
        }
      />

      <section className="tm3-shell" style={{ marginBottom: 64 }}>
        <div className="tm3-exam-shell">
          {/* Left Serious Directory Sidebar */}
          <aside className="tm3-exam-rail" aria-label="Assessment repository navigation">
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--tm3-text-soft)", marginBottom: 8 }}>
                Repository Section
              </div>
              <nav className="tm3-exam-rail__nav">
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${section === "papers" ? "is-active" : ""}`}
                  onClick={() => { setSection("papers"); setActivePaperTrack(null); }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <FileText size={15} aria-hidden="true" /> Question Papers & Sets
                  </span>
                  <span>{tracks.length}</span>
                </button>
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${section === "bank" ? "is-active" : ""}`}
                  onClick={() => { setSection("bank"); setActivePaperTrack(null); }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <BookOpen size={15} aria-hidden="true" /> Topic Question Bank
                  </span>
                  <span>{allQuestions.length}</span>
                </button>
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${section === "interview" ? "is-active" : ""}`}
                  onClick={() => { setSection("interview"); setActivePaperTrack(null); }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <MessageSquareText size={15} aria-hidden="true" /> Technical Viva & Boards
                  </span>
                  <span>5</span>
                </button>
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${section === "calendars" ? "is-active" : ""}`}
                  onClick={() => { setSection("calendars"); setActivePaperTrack(null); }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <Calendar size={15} aria-hidden="true" /> Official Exam Calendar
                  </span>
                  <span>{calendars.length}</span>
                </button>
              </nav>
            </div>

            {section === "papers" && !activePaperTrack && (
              <div style={{ borderTop: "1px solid var(--tm3-border)", paddingTop: 14 }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--tm3-text-soft)", marginBottom: 8 }}>
                  Examination Category
                </div>
                <div style={{ display: "grid", gap: 4 }}>
                  {EXAM_HEAD_ORDER.map((head) => (
                    <button
                      key={head}
                      type="button"
                      className={`tm3-exam-rail__btn ${selectedHead === head ? "is-active" : ""}`}
                      style={{ fontSize: "0.79rem", padding: "7px 10px" }}
                      onClick={() => setSelectedHead(head)}
                    >
                      <span>{head === "All" ? "All Categories" : head}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {recentAttempts.length > 0 && (
              <div style={{ borderTop: "1px solid var(--tm3-border)", paddingTop: 14, display: "grid", gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: "0.7rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--tm3-text-soft)" }}>
                    {studentLogin ? "Your Latest Attempt" : "Guest Browser Attempt"}
                  </span>
                  {!studentLogin && (
                    <button
                      type="button"
                      onClick={() => {
                        const existing = loadUserExamAttempts().filter((a) => a.userEmail !== "anonymous_student@terramatrix.academy");
                        localStorage.setItem("terramatrix_exam_attempts", JSON.stringify(existing));
                        setRecentAttempts([]);
                      }}
                      style={{ border: 0, background: "transparent", padding: 0, fontSize: "0.68rem", color: "var(--tm3-primary-ink)", textDecoration: "underline", cursor: "pointer" }}
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div style={{ fontSize: "0.79rem", fontWeight: 700, color: "var(--tm3-ink)" }}>
                  {recentAttempts[0].topic}
                </div>
                <div style={{ fontSize: "0.76rem", color: "var(--tm3-primary-ink)", fontWeight: 800 }}>
                  Score: {recentAttempts[0].score} / {recentAttempts[0].totalQuestions} ({recentAttempts[0].percentage}%)
                </div>
              </div>
            )}
          </aside>

          {/* Right Main Pane */}
          <div style={{ minWidth: 0, display: "grid", gap: 16 }}>
            {section === "papers" && activePaperTrack && (
              <FullPaperViewer
                track={activePaperTrack}
                questionsOverride={allQuestions.filter((q) => q.trackId === activePaperTrack.id)}
                previewLimit={studentLogin ? undefined : 16}
                onBack={() => setActivePaperTrack(null)}
                onLaunchTimedCbt={launchCbt}
              />
            )}

            {section === "papers" && !activePaperTrack && (
              <>
                <div
                  className="tm3-paper-sheet"
                  style={{
                    background: studentLogin ? "var(--tm3-primary-soft)" : "var(--tm3-surface-muted)",
                    border: "1px solid var(--tm3-border-strong)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "grid", gap: 4 }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--tm3-primary-ink)" }}>
                      {studentLogin ? `Signed in as ${studentLogin.name || studentLogin.email}` : "Guest Quick Preview (Up to 16 Qs / Paper)"}
                    </span>
                    <strong style={{ fontSize: "0.96rem", color: "var(--tm3-ink)" }}>
                      {studentLogin
                        ? `Full-Length ${Math.min(50, allQuestions.length)}-Question Comprehensive CBT Mock Unlocked`
                        : `Create a Free Learner Account to unlock the ${Math.min(50, allQuestions.length)}-Question Comprehensive Mock & saved scores`}
                    </strong>
                  </div>
                  {studentLogin ? (
                    <button
                      type="button"
                      className="tm3-button tm3-button--dark"
                      style={{ minHeight: 38, padding: "6px 14px", fontSize: "0.8rem", whiteSpace: "nowrap" }}
                      onClick={launchComprehensiveLearnerMock}
                    >
                      <Play size={14} fill="currentColor" aria-hidden="true" /> Start {Math.min(50, allQuestions.length)}-Q Full Mock (60m)
                    </button>
                  ) : (
                    <Link
                      to="/student-login?mode=free"
                      className="tm3-button tm3-button--dark"
                      style={{ minHeight: 38, padding: "6px 14px", fontSize: "0.8rem", whiteSpace: "nowrap" }}
                    >
                      <Sparkles size={14} aria-hidden="true" /> Unlock Free With Email
                    </Link>
                  )}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: "1.22rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                      {selectedHead === "All" ? "All Question Paper Sets" : selectedHead}
                    </h2>
                    <p style={{ margin: "2px 0 0", fontSize: "0.82rem", color: "var(--tm3-text-soft)" }}>
                      Open any solved paper sequentially or start a timed CBT session, or access official organizing institute Master PYQ PDFs below.
                    </p>
                  </div>
                  <div style={{ minWidth: 250 }}>
                    <div style={{ position: "relative" }}>
                      <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--tm3-text-soft)" }} />
                      <input
                        type="text"
                        aria-label="Filter paper sets"
                        placeholder="Search subjects, exams, topics..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ paddingLeft: 30, height: 36, fontSize: "0.82rem", width: "100%", borderRadius: 8 }}
                      />
                    </div>
                  </div>
                </div>

                <TrackSpecList
                  tracks={filteredTracks}
                  onReadPaper={(track) => setActivePaperTrack(track)}
                  onStartCbt={launchCbt}
                />

                <div className="tm3-paper-sheet" style={{ marginTop: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <span className="tm3-eyebrow tm3-eyebrow--green">Direct Organizing Institute Repositories</span>
                      <h3 style={{ margin: "4px 0 2px", fontSize: "1.02rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                        Official Previous Year Master Papers & Answer Keys (PDF)
                      </h3>
                      <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--tm3-text-soft)" }}>
                        Download unedited official question papers and final keys published directly by IITs, UPSC, ISRO, and BARC.
                      </p>
                    </div>
                  </div>

                  <div className="tm3-opp-list">
                    {OFFICIAL_PYQ_ARCHIVES.map((arc) => (
                      <article key={arc.id} className="tm3-opp-row">
                        <div className="tm3-opp-row__main">
                          <div className="tm3-opp-row__top">
                            <Badge tone="green">{arc.organizer}</Badge>
                            <Badge>{arc.years}</Badge>
                          </div>
                          <h4 className="tm3-opp-row__title">{arc.exam}</h4>
                          <p className="tm3-opp-row__desc">{arc.coverage}</p>
                        </div>
                        <div className="tm3-opp-row__col">
                          <span className="tm3-opp-row__label">Source Authority</span>
                          <strong style={{ color: "var(--tm3-ink)" }}>{arc.organizer}</strong>
                        </div>
                        <div className="tm3-opp-row__col">
                          <span className="tm3-opp-row__label">Format</span>
                          <strong style={{ color: "var(--tm3-primary-ink)" }}>Official PDF & Keys</strong>
                        </div>
                        <div className="tm3-opp-row__action">
                          <a
                            href={arc.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tm3-button tm3-button--outline"
                            style={{ fontSize: "0.78rem", padding: "7px 12px", minHeight: 34, gap: 5, whiteSpace: "nowrap" }}
                          >
                            Official PDF Portal <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </>
            )}

            {section === "bank" && <TopicQuestionBankPanel tracks={tracks} questions={allQuestions} />}

            {section === "interview" && <InterviewVivaSimulator />}

            {section === "calendars" && (
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    {[
                      { id: "All", label: "All Cycles" },
                      { id: "open", label: "Registration Open" },
                      { id: "upcoming", label: "Upcoming Exam / Notice" },
                      { id: "closed", label: "Closed · Next Expected" },
                    ].map((phase) => (
                      <button
                        key={phase.id}
                        type="button"
                        className={`tm3-button ${calendarPhaseFilter === phase.id ? "tm3-button--dark" : "tm3-button--outline"}`}
                        onClick={() => setCalendarPhaseFilter(phase.id)}
                        style={{ fontSize: "0.76rem", padding: "4px 10px", minHeight: 28 }}
                      >
                        {phase.label}
                      </button>
                    ))}
                    <select
                      aria-label="Filter exam calendars by discipline"
                      value={calendarBranch}
                      onChange={(e) => setCalendarBranch(e.target.value)}
                      style={{ height: 30, fontSize: "0.76rem", borderRadius: 8, paddingInline: 8 }}
                    >
                      <option value="All">All Disciplines</option>
                      {DISCIPLINE_TRACKS.map((d) => (
                        <option key={d.branch} value={d.branch}>{d.label.split("&")[0].trim()}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ minWidth: 220 }}>
                    <input
                      type="text"
                      aria-label="Search exam schedules"
                      placeholder="Search exam or body..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ height: 34, fontSize: "0.8rem", width: "100%", borderRadius: 8, paddingInline: 10 }}
                    />
                  </div>
                </div>

                <div className="tm3-opp-list">
                  {filteredCalendars.map((item) => {
                    const urgency = getCalendarUrgency(item);
                    const isClosedCycle = item.status === "Closed · Next Cycle Expected";
                    return (
                      <article key={item.id} className="tm3-opp-row">
                        <div className="tm3-opp-row__main">
                          <div className="tm3-opp-row__top">
                            <Badge tone={item.status === "Active Registration" ? "green" : isClosedCycle ? "neutral" : "gold"}>
                              {item.status}
                            </Badge>
                            <Badge tone={urgency.tone}>{urgency.label}</Badge>
                            <span style={{ fontSize: "0.74rem", color: "var(--tm3-primary-ink)", fontWeight: 700 }}>
                              {item.conductingBody}
                            </span>
                          </div>
                          <h3 className="tm3-opp-row__title">{item.examName}</h3>
                          <p className="tm3-opp-row__desc">{item.notes}</p>
                          <div className="tm3-opp-row__meta">
                            <span><strong>Branches:</strong> {item.department}</span>
                            {item.expectedNextNotice && (
                              <span style={{ color: "var(--tm3-primary-ink)", fontWeight: 700 }}>
                                <strong>Next Milestone:</strong> {item.expectedNextNotice}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="tm3-opp-row__col">
                          <span className="tm3-opp-row__label">Application Window</span>
                          <strong
                            style={{
                              color: item.applicationClosed ? "var(--tm3-text-soft)" : "var(--tm3-primary-ink)",
                              textDecoration: item.applicationClosed ? "line-through" : "none",
                            }}
                          >
                            {item.applicationWindow}
                          </strong>
                        </div>
                        <div className="tm3-opp-row__col">
                          <span className="tm3-opp-row__label">Exam Schedule</span>
                          <strong
                            style={{
                              color: isClosedCycle ? "var(--tm3-text-soft)" : "var(--tm3-ink)",
                              textDecoration: isClosedCycle ? "line-through" : "none",
                            }}
                          >
                            {item.examDate}
                          </strong>
                        </div>
                        <div className="tm3-opp-row__action" style={{ display: "grid", gap: 6, justifyItems: "end" }}>
                          <a
                            href={item.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tm3-button tm3-button--dark"
                            style={{ fontSize: "0.78rem", padding: "7px 12px", minHeight: 34, gap: 5, whiteSpace: "nowrap" }}
                          >
                            Official Portal <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                          {item.pastPapersUrl && (
                            <a
                              href={item.pastPapersUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--tm3-primary-ink)", textDecoration: "underline" }}
                            >
                              Official PYQs
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                  {filteredCalendars.length === 0 && (
                    <EmptyState icon="calendar" title="No exam calendars matched" description="Try another cycle status, discipline or search keyword." />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FULL-SCREEN TIMED CBT CONSOLE */}
      {isCbtOpen && cbtTrack && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 6000,
            background: "var(--tm3-canvas)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <header className="tm3-cbt-header">
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <span style={{ fontWeight: 800, fontSize: "0.98rem", color: "var(--tm3-primary-ink)", display: "flex", alignItems: "center", gap: 7, whiteSpace: "nowrap" }}>
                <Award size={17} aria-hidden="true" /> CBT Console
              </span>
              <span style={{ height: 18, width: 1, background: "var(--tm3-border)" }} />
              <div style={{ minWidth: 0 }}>
                <strong style={{ fontSize: "0.88rem", color: "var(--tm3-ink)", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {cbtTrack.name}
                </strong>
                <small style={{ fontSize: "0.72rem", color: "var(--tm3-text-soft)" }}>
                  Questions: {cbtQuestions.length} · Max Marks: {cbtQuestions.length}.00
                </small>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 8,
                  background: secondsRemaining < 300 ? "var(--tm3-danger-soft)" : "var(--tm3-surface-muted)",
                  border: `1px solid ${secondsRemaining < 300 ? "var(--tm3-danger)" : "var(--tm3-border)"}`,
                  color: secondsRemaining < 300 ? "var(--tm3-danger)" : "var(--tm3-ink)",
                  fontWeight: 800,
                  fontSize: "0.9rem",
                  fontFamily: "monospace",
                }}
              >
                <Clock size={15} aria-hidden="true" /> {formatTime(secondsRemaining)}
              </div>

              <button
                type="button"
                className="tm3-button tm3-button--ghost"
                onClick={() => setConfirmExitOpen(true)}
                style={{ fontSize: "0.8rem", padding: "6px 10px", color: "var(--tm3-danger)" }}
              >
                <X size={16} aria-hidden="true" /> Exit
              </button>
            </div>
          </header>

          <div className="tm3-cbt-body">
            <section className="tm3-cbt-question">
              {currentQ && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--tm3-border)", paddingBottom: 12, marginBottom: 18, flexWrap: "wrap", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--tm3-primary-ink)" }}>
                        Question {currentIndex + 1} of {cbtQuestions.length}
                      </span>
                      <Badge tone="green">{currentQ.topic}</Badge>
                      {currentQ.source && <Badge>{currentQ.source}</Badge>}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--tm3-text-soft)", fontWeight: 700 }}>
                      {(currentQ.questionType || "MCQ") === "MCQ"
                        ? <>MCQ · +1.00 / -0.33</>
                        : <>{currentQ.questionType} · +1.00 / 0 neg</>}
                    </div>
                  </div>

                  <div style={{ fontSize: "1.02rem", color: "var(--tm3-ink)", lineHeight: 1.65, marginBottom: 22, fontWeight: 500 }}>
                    <MathText text={currentQ.question} />
                  </div>

                  <div style={{ marginBottom: 28 }}>
                    <QuestionResponseInput
                      question={currentQ}
                      response={userAnswers[currentQ.id]}
                      onChange={(next) => handleResponseChange(currentQ.id, next)}
                    />
                  </div>

                  <div style={{ marginTop: "auto", borderTop: "1px solid var(--tm3-border)", paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="tm3-button tm3-button--outline"
                        onClick={() => toggleMarkForReview(currentQ.id)}
                        style={{ fontSize: "0.82rem", padding: "6px 14px", color: reviewedIds[currentQ.id] ? "#d97706" : undefined }}
                      >
                        {reviewedIds[currentQ.id] ? "Unmark Review" : "Mark for Review"}
                      </button>
                      <button
                        type="button"
                        className="tm3-button tm3-button--ghost"
                        onClick={() => handleClearOption(currentQ.id)}
                        style={{ fontSize: "0.82rem", padding: "6px 14px" }}
                        disabled={!isQuestionAttempted(currentQ, userAnswers[currentQ.id])}
                      >
                        Clear Response
                      </button>
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="tm3-button tm3-button--outline"
                        onClick={() => goToQuestion(currentIndex - 1)}
                        disabled={currentIndex === 0}
                        style={{ fontSize: "0.82rem", padding: "6px 14px" }}
                      >
                        <ChevronLeft size={16} aria-hidden="true" /> Previous
                      </button>

                      {currentIndex < cbtQuestions.length - 1 ? (
                        <button
                          type="button"
                          className="tm3-button tm3-button--dark"
                          onClick={() => goToQuestion(currentIndex + 1)}
                          style={{ fontSize: "0.82rem", padding: "6px 16px" }}
                        >
                          Save & Next <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="tm3-button tm3-button--dark"
                          onClick={submitExam}
                          style={{ fontSize: "0.82rem", padding: "6px 16px" }}
                        >
                          Submit Paper
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </section>

            <aside className="tm3-cbt-palette">
              <div style={{ marginBottom: 16 }}>
                <span className="tm3-eyebrow" style={{ marginBottom: 8, display: "block" }}>
                  Question Palette
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: "0.74rem", color: "var(--tm3-text-soft)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 12, height: 12, borderRadius: 3, background: "#10b981" }} />
                    Answered ({paletteCounts.answered})
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 12, height: 12, borderRadius: 3, background: "#ef4444" }} />
                    Not Answered ({paletteCounts.notAnswered})
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 12, height: 12, borderRadius: 3, background: "#f59e0b" }} />
                    Review ({paletteCounts.marked})
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 12, height: 12, borderRadius: 3, background: "var(--tm3-surface-muted)", border: "1px solid var(--tm3-border)" }} />
                    Not Visited ({paletteCounts.notVisited})
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginBottom: 20 }}>
                {cbtQuestions.map((q, idx) => {
                  const status = getQuestionStatus(q);
                  const isCurrent = idx === currentIndex;
                  let bg = "var(--tm3-surface-muted)";
                  let color = "var(--tm3-ink)";
                  let border = "1px solid var(--tm3-border)";

                  if (status === "answered") {
                    bg = "#10b981";
                    color = "#ffffff";
                    border = "1px solid #10b981";
                  } else if (status === "marked_for_review") {
                    bg = "#f59e0b";
                    color = "#ffffff";
                    border = "1px solid #f59e0b";
                  } else if (status === "not_answered") {
                    bg = "#ef4444";
                    color = "#ffffff";
                    border = "1px solid #ef4444";
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToQuestion(idx)}
                      style={{
                        height: 34,
                        borderRadius: 6,
                        background: bg,
                        color,
                        border: isCurrent ? "2px solid var(--tm3-primary-ink)" : border,
                        fontWeight: 800,
                        fontSize: "0.8rem",
                        cursor: "pointer",
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: "auto" }}>
                <button
                  type="button"
                  className="tm3-button tm3-button--dark"
                  onClick={submitExam}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  <Award size={16} aria-hidden="true" /> Submit Test Paper
                </button>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* RESULT & WORKED SOLUTIONS MODAL */}
      {isResultOpen && examResult && cbtTrack && (
        <div className="tm3-modal-backdrop" style={{ zIndex: 6200 }} role="presentation">
          <div className="tm3-modal" style={{ maxWidth: 860, maxHeight: "90vh", display: "flex", flexDirection: "column" }} role="dialog" aria-modal="true">
            <div className="tm3-modal__head" style={{ borderBottom: "1px solid var(--tm3-border)", paddingBottom: 12 }}>
              <div>
                <span className="tm3-eyebrow">Evaluated Assessment Transcript</span>
                <h2 style={{ fontSize: "1.2rem", margin: "4px 0 0" }}>{cbtTrack.name}</h2>
              </div>
              <button type="button" className="tm3-modal__close" onClick={() => { setIsResultOpen(false); setIsCbtOpen(false); }} aria-label="Close">
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div style={{ overflowY: "auto", padding: "16px 0", display: "grid", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
                <div style={{ padding: 14, borderRadius: 12, background: "var(--tm3-primary-soft)", border: "1px solid var(--tm3-border-strong)" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--tm3-text-soft)", textTransform: "uppercase", fontWeight: 700 }}>Score</span>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--tm3-primary-ink)" }}>{examResult.score} / {examResult.totalQuestions}</div>
                </div>
                <div style={{ padding: 14, borderRadius: 12, background: "var(--tm3-surface-muted)", border: "1px solid var(--tm3-border)" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--tm3-text-soft)", textTransform: "uppercase", fontWeight: 700 }}>Accuracy</span>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--tm3-ink)" }}>{examResult.percentage}%</div>
                </div>
                <div style={{ padding: 14, borderRadius: 12, background: "var(--tm3-surface-muted)", border: "1px solid var(--tm3-border)" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--tm3-text-soft)", textTransform: "uppercase", fontWeight: 700 }}>Time Taken</span>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--tm3-ink)" }}>{formatTime(examResult.timeSpentSeconds)}</div>
                </div>
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                {cbtQuestions.map((q, idx) => {
                  const ans = examResult.answers[q.id];
                  const wasAttempted = ans && ans.selected !== -1;
                  const isCorrect = ans?.isCorrect;
                  return (
                    <article key={q.id} style={{ padding: 16, borderRadius: 12, background: "var(--tm3-surface)", border: "1px solid var(--tm3-border)", display: "grid", gap: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <strong style={{ fontSize: "0.88rem" }}>Q{idx + 1}. {q.topic}</strong>
                        <Badge tone={!wasAttempted ? "neutral" : isCorrect ? "green" : "gold"}>
                          {!wasAttempted ? "Unattempted" : isCorrect ? "Correct" : "Incorrect"}
                        </Badge>
                      </div>
                      <div style={{ fontSize: "0.9rem", color: "var(--tm3-ink)" }}><MathText text={q.question} /></div>
                      <div style={{ padding: 10, borderRadius: 8, background: "var(--tm3-primary-soft)", fontSize: "0.82rem" }}>
                        <strong style={{ color: "var(--tm3-primary-ink)", display: "block", marginBottom: 4 }}>Solution:</strong>
                        <MathText text={q.explanation} />
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="tm3-modal__actions" style={{ borderTop: "1px solid var(--tm3-border)", paddingTop: 12 }}>
              <button className="tm3-button tm3-button--outline" type="button" onClick={() => { setIsResultOpen(false); setIsCbtOpen(false); }}>
                Close & Return
              </button>
              <button className="tm3-button tm3-button--dark" type="button" onClick={() => launchCbt(cbtTrack)}>
                <Shuffle size={14} aria-hidden="true" /> Re-attempt Shuffled Set
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmExitOpen && (
        <div className="tm3-modal-backdrop" style={{ zIndex: 6300 }} role="presentation">
          <div className="tm3-modal" style={{ maxWidth: 420 }} role="dialog" aria-modal="true">
            <div className="tm3-modal__head">
              <h2>Exit Timed Examination?</h2>
              <button type="button" className="tm3-modal__close" onClick={() => setConfirmExitOpen(false)} aria-label="Close"><X size={18} aria-hidden="true" /></button>
            </div>
            <p style={{ margin: "0 0 18px", fontSize: "0.85rem", color: "var(--tm3-text-soft)" }}>
              Un-submitted responses will not be scored or logged.
            </p>
            <div className="tm3-modal__actions">
              <button className="tm3-button tm3-button--outline" type="button" onClick={() => setConfirmExitOpen(false)}>Resume</button>
              <button className="tm3-button tm3-button--dark" type="button" onClick={() => { setConfirmExitOpen(false); setIsCbtOpen(false); }}>Exit Test</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
