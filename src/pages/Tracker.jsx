import { useEffect, useState } from "react";
import data from "../data/mock-data.json";

const Tracker = () => {
  const [jobs, setJobs] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("bookmarkedJobs") || "[]");
    setBookmarkedIds(saved);

    // Filter only bookmarked jobs
    const filtered = data.jobs.filter((job) => saved.includes(job.id));
    setJobs(filtered);
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Application Tracker</h1>

      {jobs.length === 0 && <p>No bookmarked jobs yet.</p>}

      <div>
        {jobs.map((job) => (
          <div
            key={job.id}
            data-testid={`job-card-${job.id}`}
            style={{
              border: "1px solid #ccc",
              borderRadius: 8,
              padding: 12,
              marginBottom: 12,
            }}
          >
            <h3>{job.title}</h3>
            <p><b>Location:</b> {job.location}</p>
            <p><b>Type:</b> {job.jobType}</p>
            <p><b>Salary:</b> ${job.salary}</p>
            <p><b>Skills:</b> {job.skills.join(", ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Tracker;
