import { useEffect, useMemo, useState } from "react";
import data from "../data/mock-data.json";
import "./Home.css";

const ALL_SKILLS = [
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "CSS",
  "HTML",
  "Redux",
  "Docker",
  "AWS",
];

const PAGE_SIZE = 10;

const Home = () => {
  const [jobs, setJobs] = useState([]);

  // UI state
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [jobTypeFilter, setJobTypeFilter] = useState(""); // "", "Remote", "Hybrid", "Onsite"
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [minSalary, setMinSalary] = useState(0);
  const [maxSalary, setMaxSalary] = useState(200000);
  const [search, setSearch] = useState("");
  const [sortSalaryDesc, setSortSalaryDesc] = useState(false);
  const [page, setPage] = useState(1);

  // Bookmarks
  const [bookmarked, setBookmarked] = useState([]);

  useEffect(() => {
    setJobs(data.jobs);

    const saved = JSON.parse(localStorage.getItem("bookmarkedJobs") || "[]");
    setBookmarked(saved);
  }, []);

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
    setPage(1);
  };

  const toggleBookmark = (jobId) => {
    setBookmarked((prev) => {
      let next;
      if (prev.includes(jobId)) {
        next = prev.filter((id) => id !== jobId);
      } else {
        next = [...prev, jobId];
      }
      localStorage.setItem("bookmarkedJobs", JSON.stringify(next));
      return next;
    });
  };

  const clearFilters = () => {
    setJobTypeFilter("");
    setSelectedSkills([]);
    setMinSalary(0);
    setMaxSalary(200000);
    setSearch("");
    setSortSalaryDesc(false);
    setPage(1);
  };

  // Filtering + sorting
  const filteredJobs = useMemo(() => {
    let result = jobs.filter((job) => {
      // Job type
      if (jobTypeFilter && job.jobType !== jobTypeFilter) return false;

      // Skills (must contain ALL)
      if (selectedSkills.length > 0) {
        const hasAll = selectedSkills.every((s) => job.skills.includes(s));
        if (!hasAll) return false;
      }

      // Salary
      if (job.salary < minSalary || job.salary > maxSalary) return false;

      // Search (title or company name)
      if (search.trim()) {
        const term = search.toLowerCase();
        const company = data.companies.find((c) => c.id === job.companyId);
        const companyName = company ? company.name.toLowerCase() : "";
        if (
          !job.title.toLowerCase().includes(term) &&
          !companyName.includes(term)
        ) {
          return false;
        }
      }

      return true;
    });

    if (sortSalaryDesc) {
      result = [...result].sort((a, b) => b.salary - a.salary);
    }

    return result;
  }, [
    jobs,
    jobTypeFilter,
    selectedSkills,
    minSalary,
    maxSalary,
    search,
    sortSalaryDesc,
  ]);

  // Pagination
  const totalPages = Math.ceil(filteredJobs.length / PAGE_SIZE);
  const pagedJobs = filteredJobs.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const isGrid = viewMode === "grid";

  return (
    <div className="page">
      <h1>Job Listings</h1>

      {/* Navbar / Filters */}
      <div className="navbar">
        {/* View Toggle */}
        <div className="nav-section">
          <button data-testid="grid-view-btn" onClick={() => setViewMode("grid")}>
            Grid
          </button>
          <button data-testid="list-view-btn" onClick={() => setViewMode("list")}>
            List
          </button>
        </div>

        {/* Search */}
        <div className="nav-section">
          <input
            data-testid="search-input"
            placeholder="Search by title or company..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {/* Sort */}
        <div className="nav-section">
          <button
            data-testid="sort-salary-desc"
            onClick={() => setSortSalaryDesc(true)}
          >
            Sort Salary ↓
          </button>
        </div>

        {/* Job Type */}
        <div className="nav-section">
          <label>
            <input
              type="radio"
              name="jobType"
              data-testid="filter-job-type-remote"
              checked={jobTypeFilter === "Remote"}
              onChange={() => {
                setJobTypeFilter("Remote");
                setPage(1);
              }}
            />{" "}
            Remote
          </label>
          <label>
            <input
              type="radio"
              name="jobType"
              data-testid="filter-job-type-hybrid"
              checked={jobTypeFilter === "Hybrid"}
              onChange={() => {
                setJobTypeFilter("Hybrid");
                setPage(1);
              }}
            />{" "}
            Hybrid
          </label>
          <label>
            <input
              type="radio"
              name="jobType"
              checked={jobTypeFilter === "Onsite"}
              onChange={() => {
                setJobTypeFilter("Onsite");
                setPage(1);
              }}
            />{" "}
            Onsite
          </label>
        </div>

        {/* Salary */}
        <div className="nav-section" data-testid="filter-salary-slider">
          Min
          <input
            type="number"
            value={minSalary}
            onChange={(e) => {
              setMinSalary(Number(e.target.value));
              setPage(1);
            }}
            style={{ width: 80 }}
          />
          Max
          <input
            type="number"
            value={maxSalary}
            onChange={(e) => {
              setMaxSalary(Number(e.target.value));
              setPage(1);
            }}
            style={{ width: 80 }}
          />
        </div>

        {/* Clear */}
        <div className="nav-section">
          <button data-testid="clear-filters-btn" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      </div>

      {/* Skills Filter */}
      <div data-testid="filter-skills" className="skills-box">
        <strong>Skills:</strong>
        <div className="skills-row">
          {ALL_SKILLS.map((skill) => (
            <label key={skill}>
              <input
                type="checkbox"
                checked={selectedSkills.includes(skill)}
                onChange={() => toggleSkill(skill)}
              />{" "}
              {skill}
            </label>
          ))}
        </div>
      </div>

      {/* Job List */}
      <div
        data-testid="job-list-container"
        data-view-mode={viewMode}
        className="job-list"
        style={{
          gridTemplateColumns: isGrid ? "repeat(3, 1fr)" : "1fr",
        }}
      >
        {pagedJobs.map((job) => {
          const isBookmarked = bookmarked.includes(job.id);
          return (
            <div
              key={job.id}
              data-testid={`job-card-${job.id}`}
              className="job-card"
            >
              <h3>{job.title}</h3>
              <div className="job-meta">
                {job.location} • {job.jobType}
              </div>
              <div className="salary" data-testid="job-salary">
                ${job.salary}
              </div>

              <div className="badges">
                {job.skills.map((s) => (
                  <span key={s} className="badge">
                    {s}
                  </span>
                ))}
              </div>

              <div className="card-footer">
                <span></span>
                <button
                  className="bookmark-btn"
                  data-testid={`bookmark-btn-${job.id}`}
                  data-bookmarked={isBookmarked ? "true" : "false"}
                  onClick={() => toggleBookmark(job.id)}
                >
                  {isBookmarked ? "★" : "☆"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <div data-testid="pagination-controls" className="pagination">
        <button
          data-testid="pagination-next"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Home;
