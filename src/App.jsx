
import { useState } from "react";
import "./App.css";

const courses = [
  {
    name: "Computer Fundamentals",
    videos: [
      { title: "Introduction to Computer", url: "https://www.youtube.com/results?search_query=introduction+to+computer+for+beginners" },
      { title: "Computer Hardware and Software", url: "https://www.youtube.com/results?search_query=computer+hardware+and+software" },
      { title: "CPU, RAM and ROM", url: "https://www.youtube.com/results?search_query=CPU+RAM+ROM+explained" },
      { title: "SSD and HDD", url: "https://www.youtube.com/results?search_query=SSD+vs+HDD+explained" }
    ]
  },
  {
    name: "Linux Fundamentals",
    videos: [
      { title: "Introduction to Linux", url: "https://www.youtube.com/results?search_query=linux+for+beginners" },
      { title: "Basic Linux Commands", url: "https://www.youtube.com/results?search_query=basic+linux+commands" }
    ]
  },
  {
    name: "Cybersecurity",
    videos: [
      { title: "Introduction to Cybersecurity", url: "https://www.youtube.com/results?search_query=cybersecurity+for+beginners" },
      { title: "Networking Basics", url: "https://www.youtube.com/results?search_query=networking+basics+for+beginners" }
    ]
  }
];

function App() {
  const [completed, setCompleted] = useState(() => {
    return JSON.parse(localStorage.getItem("completedVideos") || "[]");
  });

  const toggleComplete = (id) => {
    const updated = completed.includes(id)
      ? completed.filter(item => item !== id)
      : [...completed, id];

    setCompleted(updated);
    localStorage.setItem("completedVideos", JSON.stringify(updated));
  };

  const total = courses.reduce((sum, course) => sum + course.videos.length, 0);

  return (
    <div className="app">
      <header>
        <h1>My Learning Dashboard</h1>
        <p>Computer • Linux • Cybersecurity</p>
      </header>

      <section className="progress">
        <h2>My Progress</h2>
        <h3>{completed.length} / {total} Videos Completed</h3>
        <progress value={completed.length} max={total} />
      </section>

      {courses.map((course, courseIndex) => (
        <section className="course" key={course.name}>
          <h2>{course.name}</h2>

          {course.videos.map((video, videoIndex) => {
            const id = `${courseIndex}-${videoIndex}`;
            const isDone = completed.includes(id);
            const previousId = videoIndex > 0
              ? `${courseIndex}-${videoIndex - 1}`
              : null;

            const unlocked = videoIndex === 0 ||
              completed.includes(previousId);

            return (
              <div className="video" key={id}>
                <div>
                  <strong>{video.title}</strong>
                  <p>{isDone ? "Completed ✓" : unlocked ? "Available" : "Locked 🔒"}</p>
                </div>

                <div className="actions">
                  {unlocked && (
                    <a href={video.url} target="_blank" rel="noreferrer">
                      Watch Video ↗
                    </a>
                  )}

                  {unlocked && (
                    <label>
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleComplete(id)}
                      />
                      Done
                    </label>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

export default App;
