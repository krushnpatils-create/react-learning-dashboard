import { useEffect, useMemo, useState } from "react";

const initialCourses = [
  {
    id: "computer",
    title: "Computer Fundamentals",
    subtitle: "Understand how computers work",
    icon: "💻",
    color: "blue",
    lessons: [
      ["What is a Computer?", "Computer basics"],
      ["Input, Processing, Output and Storage", "IPOS computer working"],
      ["Hardware and Software", "Computer hardware vs software"],
      ["CPU, RAM and Motherboard", "CPU RAM motherboard explained"],
      ["Storage: HDD, SSD and USB", "HDD vs SSD explained"],
      ["Operating Systems", "What is an operating system"],
      ["Files, Folders and Extensions", "Computer files and folders basics"]
    ]
  },
  {
    id: "linux",
    title: "Linux Fundamentals",
    subtitle: "Learn the terminal step by step",
    icon: "🐧",
    color: "purple",
    lessons: [
      ["Introduction to Linux", "Linux operating system for beginners"],
      ["Linux distributions and Kali Linux", "Linux distributions explained Kali Linux"],
      ["Terminal and basic commands", "Linux terminal basic commands pwd ls cd"],
      ["Files and directories", "Linux mkdir touch cp mv rm commands"],
      ["Read and edit files", "Linux cat nano less commands"],
      ["Permissions and chmod", "Linux file permissions chmod explained"],
      ["Users and sudo", "Linux users groups sudo explained"]
    ]
  },
  {
    id: "cyber",
    title: "Cybersecurity",
    subtitle: "Build safe and ethical security skills",
    icon: "🛡️",
    color: "green",
    lessons: [
      ["Introduction to Cybersecurity", "Cybersecurity basics for beginners"],
      ["CIA Triad", "CIA triad confidentiality integrity availability"],
      ["Threats, Vulnerabilities and Risks", "cybersecurity threats vulnerabilities risks"],
      ["Passwords and Multi-Factor Authentication", "password security MFA explained"],
      ["Networking Basics", "computer networking basics IP DNS ports"],
      ["Phishing and Social Engineering", "phishing social engineering awareness"],
      ["Ethical Hacking and Legal Labs", "ethical hacking beginner legal practice labs"]
    ]
  }
].map(course => ({
  ...course,
  lessons: course.lessons.map((lesson, index) => ({
    id: `${course.id}-${index + 1}`,
    title: lesson[0],
    search: lesson[1],
    url: "",
    custom: false
  }))
}));

const STORE_KEY = "my-learning-dashboard-v1";
const readStore = () => {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
  catch { return {}; }
};

function App() {
  const [store, setStore] = useState(readStore);
  const [activeCourse, setActiveCourse] = useState("computer");
  const [selectedLesson, setSelectedLesson] = useState("computer-1");
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }, [store]);

  const courses = useMemo(() => initialCourses.map(course => ({
    ...course,
    lessons: [...course.lessons, ...(store.customLessons?.[course.id] || [])]
  })), [store.customLessons]);

  const currentCourse = courses.find(c => c.id === activeCourse) || courses[0];
  const completed = store.completed || [];
  const allLessons = courses.flatMap(c => c.lessons);
  const totalCount = allLessons.length;
  const completedCount = allLessons.filter(l => completed.includes(l.id)).length;
  const overallPercent = totalCount ? Math.round(completedCount / totalCount * 100) : 0;

  const isUnlocked = (course, index) => index === 0 || completed.includes(course.lessons[index - 1].id);
  const currentIndex = currentCourse.lessons.findIndex(l => l.id === selectedLesson);
  const lesson = currentCourse.lessons[currentIndex] || currentCourse.lessons[0];
  const lessonDone = lesson ? completed.includes(lesson.id) : false;
  const note = store.notes?.[lesson?.id] || "";

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function chooseCourse(id) {
    setActiveCourse(id);
    const course = courses.find(c => c.id === id);
    const firstOpen = course.lessons.find((l, i) => isUnlocked(course, i) && !completed.includes(l.id));
    setSelectedLesson(firstOpen?.id || course.lessons[0].id);
  }

  function markComplete() {
    if (!lesson || lessonDone) return;
    const next = [...completed, lesson.id];
    setStore(s => ({ ...s, completed: next }));
    const nextLesson = currentCourse.lessons[currentIndex + 1];
    if (nextLesson) setSelectedLesson(nextLesson.id);
    notify(nextLesson ? "Lesson completed! Next lesson unlocked." : "Course lessons completed. Great work!");
  }

  function saveNote(value) {
    setStore(s => ({ ...s, notes: { ...(s.notes || {}), [lesson.id]: value } }));
  }

  function addLesson(e) {
    e.preventDefault();
    const title = newTitle.trim();
    const url = newUrl.trim();
    if (!title || !url) return;
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    } catch {
      notify("Please enter a valid http:// or https:// link.");
      return;
    }
    const custom = {
      id: `${activeCourse}-custom-${Date.now()}`,
      title,
      search: title,
      url,
      custom: true
    };
    setStore(s => ({
      ...s,
      customLessons: {
        ...(s.customLessons || {}),
        [activeCourse]: [...(s.customLessons?.[activeCourse] || []), custom]
      }
    }));
    setNewTitle("");
    setNewUrl("");
    setShowAdd(false);
    setSelectedLesson(custom.id);
    notify("Your video link has been added.");
  }

  function resetProgress() {
    if (!window.confirm("Reset all completed lessons and notes? This cannot be undone.")) return;
    setStore({});
    setSelectedLesson("computer-1");
    setActiveCourse("computer");
    notify("Progress has been reset.");
  }

  const courseDone = course => course.lessons.filter(l => completed.includes(l.id)).length;
  const videoUrl = lesson?.url || `https://www.youtube.com/results?search_query=${encodeURIComponent(lesson?.search || lesson?.title || "")}`;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">✦</div><div><strong>LearnSpace</strong><span>PERSONAL LEARNING</span></div></div>
        <div className="side-label">MENU</div>
        <button className="nav-item active"><span>▦</span> Dashboard</button>
        <div className="side-label course-label">MY COURSES</div>
        {courses.map(course => (
          <button key={course.id} onClick={() => chooseCourse(course.id)} className={`nav-item ${activeCourse === course.id ? "selected" : ""}`}>
            <span>{course.icon}</span><span className="nav-course-name">{course.title}</span>
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="mini-tip"><span>💡</span><strong>Small steps every day.</strong><p>Stay consistent. Your skills will grow.</p></div>
          <button className="reset-btn" onClick={resetProgress}>↻ Reset progress</button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> My learning</div>
          <div className="top-right"><span className="status-dot"></span><span>Saved on this device</span><div className="avatar">L</div></div>
        </header>

        <section className="welcome-row">
          <div><p className="eyebrow">TUESDAY · YOUR LEARNING JOURNEY</p><h1>Welcome back, Learner <span>👋</span></h1><p className="subhead">Keep learning. One lesson at a time.</p></div>
          <div className="daily-pill">◷ <span><b>2 hours</b> daily target</span></div>
        </section>

        <section className="stats-grid">
          <div className="stat-card"><div className="stat-top"><span>Overall progress</span><span className="stat-icon blue-bg">↗</span></div><div className="stat-number">{overallPercent}<small>%</small></div><div className="progress-track"><div className="progress-fill blue-fill" style={{width: `${overallPercent}%`}} /></div><p>{completedCount} of {totalCount} lessons completed</p></div>
          <div className="stat-card"><div className="stat-top"><span>Completed lessons</span><span className="stat-icon green-bg">✓</span></div><div className="stat-number">{completedCount}<small>/{totalCount}</small></div><p className="stat-foot">Your learning progress</p></div>
          <div className="stat-card"><div className="stat-top"><span>Active courses</span><span className="stat-icon purple-bg">▤</span></div><div className="stat-number">3</div><p className="stat-foot">Computer · Linux · Cybersecurity</p></div>
        </section>

        <section className="section-heading"><div><p className="eyebrow">YOUR PATH</p><h2>My courses</h2></div><span className="muted">{courses.length} courses available</span></section>
        <section className="course-grid">
          {courses.map(course => {
            const done = courseDone(course);
            const pct = Math.round(done / course.lessons.length * 100);
            return <button key={course.id} className={`course-card ${activeCourse === course.id ? "course-active" : ""}`} onClick={() => chooseCourse(course.id)}>
              <div className={`course-icon ${course.color}`}>{course.icon}</div><div className="course-card-title">{course.title}</div><p>{course.subtitle}</p>
              <div className="course-progress-line"><div className="progress-track"><div className={`progress-fill ${course.color}-fill`} style={{width: `${pct}%`}} /></div><b>{pct}%</b></div>
              <div className="course-card-bottom"><span>{done}/{course.lessons.length} lessons</span><span>Open course →</span></div>
            </button>
          })}
        </section>

        <section className="learning-layout">
          <div className="lesson-panel">
            <div className="section-heading lesson-heading"><div><p className="eyebrow">COURSE CONTENT</p><h2>{currentCourse.title}</h2></div><button className="outline-btn" onClick={() => setShowAdd(v => !v)}>＋ Add video link</button></div>
            {showAdd && <form className="add-form" onSubmit={addLesson}><h3>Add your own lesson</h3><input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Video / lesson title" required/><input value={newUrl} onChange={e => setNewUrl(e.target.value)} placeholder="Paste YouTube or other video URL" type="url" required/><div className="form-actions"><button type="button" className="text-btn" onClick={() => setShowAdd(false)}>Cancel</button><button className="primary-btn" type="submit">Add lesson</button></div></form>}
            <div className="lesson-list">
              {currentCourse.lessons.map((item, index) => {
                const done = completed.includes(item.id);
                const unlocked = isUnlocked(currentCourse, index);
                return <button key={item.id} disabled={!unlocked} onClick={() => setSelectedLesson(item.id)} className={`lesson-row ${selectedLesson === item.id ? "lesson-selected" : ""} ${!unlocked ? "lesson-locked" : ""}`}>
                  <span className={`lesson-number ${done ? "number-done" : ""}`}>{done ? "✓" : unlocked ? String(index + 1).padStart(2, "0") : "🔒"}</span>
                  <span className="lesson-info"><strong>{item.title}</strong><small>{item.custom ? "Your video link" : "Video lesson · YouTube search"}</small></span>
                  {done ? <span className="done-tag">Completed</span> : unlocked ? <span className="play-tag">▶</span> : <span className="locked-tag">Locked</span>}
                </button>
              })}
            </div>
          </div>

          <div className="detail-column">
            <div className="video-card">
              <div className="video-card-head"><span>NOW LEARNING</span><span className="live-dot"></span></div>
              <div className="video-placeholder"><div className="video-glow"></div><div className="play-circle">▶</div><span>VIDEO LESSON</span></div>
              <div className="video-info"><p className="eyebrow">LESSON {String(Math.max(currentIndex + 1, 1)).padStart(2, "0")}</p><h3>{lesson?.title}</h3><p className="video-description">Open the video to learn this topic. When you finish watching, mark the lesson as completed to unlock the next one.</p>
                <a className="watch-btn" href={videoUrl} target="_blank" rel="noreferrer">▶ &nbsp; {lesson?.custom ? "Watch your video" : "Find videos on YouTube"} ↗</a>
                <button className={`complete-btn ${lessonDone ? "completed-btn" : ""}`} onClick={markComplete} disabled={lessonDone}>{lessonDone ? "✓ Lesson completed" : "✓ Mark as completed"}</button>
              </div>
            </div>
            <div className="notes-card"><div className="notes-title"><div><span>✎</span><strong>My lesson notes</strong></div><small>Auto-saved</small></div><textarea value={note} onChange={e => saveNote(e.target.value)} placeholder="Write your important points, commands or questions here..."/><p>Your notes are saved in this browser on this device.</p></div>
          </div>
        </section>
        <footer>LearnSpace <span>·</span> Built for your daily learning journey</footer>
      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;