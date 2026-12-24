/* ===== EDIT YOUR PORTFOLIO HERE =====
   Change the text between the quotes, save, and refresh the page. */
window.SITE = {
  first: "Muhammad",
  last: "Zakwan",
  role: "Data analyst",
  intro: "I turn messy business data into reports people use.",

  // The three screens after the first one
  story: [
    { title: "Most data arrives like this.", text: "Missing dates, double entries, three spellings of the same customer." },
    { title: "First, I clean it.", text: "In SQL and Python. Every row is checked, and the totals have to match the source." },
    { title: "Then it can answer a question.", text: "What is selling, what is coming back and what to do next, on one Power BI page." }
  ],

  /* Each project gets a full screen.
     concept: true  shows "Concept project". Delete it when the project is finished and real.
     shape: "pipeline", "forecast" or "bars" (what the 3D cubes build).
     link: "https://..." adds a View project button. */
  projects: [
    { concept: true, name: "Sales pipeline", shape: "pipeline", tools: "SQL Server, Python, Power BI", link: "",
      text: "Daily sales files go in one end and a finished report comes out of the other. Bad rows are caught on the way." },
    { concept: true, name: "Pharmacy forecast", shape: "forecast", tools: "Python, Pandas, ARIMA", link: "",
      text: "Medicine sales rise and fall with the seasons. This finds the pattern and shows how sure the next months are." },
    { concept: true, name: "Fashion returns", shape: "bars", tools: "Excel, Python, Power BI", link: "",
      text: "Why do customers send clothes back? Orders are compared by product, channel and payment type." }
  ],
  moreProjects: [
    { name: "Customer churn", text: "Which groups are leaving, and who is worth winning back", tools: "MySQL" },
    { name: "Website chatbot", text: "Answers visitors using only the website’s own pages", tools: "Python, RAG" },
    { name: "Business data clean-up", text: "Duplicates, gaps and mixed spellings fixed in SQL", tools: "MySQL" }
  ],

  /* Real jobs only. Remove the two slashes in front of the lines and fill them in. The section appears by itself.
     Do the same for certificates. */
  experience: [
    // { role: "Job title", company: "Company", dates: "Jan 2025 to now", text: "What you did and what changed because of it." }
  ],
  certificates: [
    // { name: "Certificate name", by: "Issued by", dates: "2026", link: "images/certificate.jpg" }
  ],

  // Keep only the skills you really have
  skills: [
    { name: "Databases", items: "SQL, MySQL, SQL Server, window functions, star schema" },
    { name: "Python", items: "Pandas, NumPy, Matplotlib, SQLAlchemy, pytest" },
    { name: "Reporting", items: "Power BI, DAX, data modelling, Excel" },
    { name: "Data quality", items: "ETL pipelines, validation, reconciliation, anomaly detection" },
    { name: "AI and APIs", items: "FastAPI, Flask, RAG, LLM APIs" },
    { name: "Tools", items: "Git, GitHub, VS Code, SSMS" }
  ],

  cvs: [
    { name: "Data science", file: "cv/zakwan-cv-data-science.pdf" },
    { name: "Web development", file: "cv/zakwan-cv-web-developer.pdf" },
    { name: "Human resources", file: "cv/zakwan-cv-human-resources.pdf" }
  ],

  contactTitle: "Have data that needs sorting?",
  email: "zakwanafzal2216@gmail.com",
  phone: "+92 332 3456789",
  links: [
    // { name: "LinkedIn", link: "https://www.linkedin.com/in/..." }
  ]
};
