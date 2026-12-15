
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const dataFolder = path.join(__dirname, "data");
const uploadFolder = path.join(__dirname, "uploads");
const dataFile = path.join(dataFolder, "applications.json");

// Create folders if they do not exist
fs.mkdirSync(dataFolder, { recursive: true });
fs.mkdirSync(uploadFolder, { recursive: true });

if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, "[]", "utf8");
}

app.use("/uploads", express.static(uploadFolder));

console.log("APPLICATION DATA FILE:", dataFile);

function readApplications() {
  try {
    const content = fs.readFileSync(dataFile, "utf8");
    const applications = JSON.parse(content);
    return Array.isArray(applications) ? applications : [];
  } catch (error) {
    console.error("Error reading applications:", error.message);
    return [];
  }
}

function saveApplications(applications) {
  fs.writeFileSync(
    dataFile,
    JSON.stringify(applications, null, 2),
    "utf8"
  );
  console.log("Applications saved:", applications.length);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, JPG and PNG files are allowed."));
    }
  },
});

// Test backend
app.get("/", (req, res) => {
  res.json({ message: "Cehpoint backend is running!" });
});

// Get all applications
app.get("/api/applications", (req, res) => {
  res.json(readApplications());
});

// Submit application
app.post("/api/applications", upload.single("document"), (req, res) => {
  try {
    const applications = readApplications();

    const application = {
      id: `CP-${Date.now()}`,
      name: req.body.name || "",
      email: req.body.email || "",
      phone: req.body.phone || "",
      matter: req.body.matter || "",
      description: req.body.description || "",
      otherParty: req.body.otherParty || "",
      address: req.body.address || "",
      language: req.body.language || "English",
      document: req.file ? req.file.originalname : "",
      documentPath: req.file ? `/uploads/${req.file.filename}` : "",
      status: "New",
      date: new Date().toLocaleDateString("en-IN"),
      createdAt: new Date().toISOString(),
    };

    applications.push(application);
    saveApplications(applications);

    res.status(201).json({
      message: "Application submitted successfully.",
      application,
    });
  } catch (error) {
    console.error("Submission error:", error);
    res.status(500).json({
      message: "Could not save application.",
    });
  }
});

// Update application status
app.patch("/api/applications/:id/status", (req, res) => {
  const applications = readApplications();

  const application = applications.find(
    (item) => item.id === req.params.id
  );

  if (!application) {
    return res.status(404).json({ message: "Application not found." });
  }

  application.status = req.body.status;
  saveApplications(applications);

  res.json({
    message: "Status updated.",
    application,
  });
});

// Request missing document
app.post("/api/applications/:id/request-document", (req, res) => {
  const applications = readApplications();

  const application = applications.find(
    (item) => item.id === req.params.id
  );

  if (!application) {
    return res.status(404).json({ message: "Application not found." });
  }

  application.documentRequest = {
    document: req.body.document,
    reason: req.body.reason,
    requestedAt: new Date().toISOString(),
  };

  application.status = "Documents pending";
  saveApplications(applications);

  res.json({
    message: "Document request saved.",
    application,
  });
});

// Get one application
app.get("/api/applications/:id", (req, res) => {
  const application = readApplications().find(
    (item) => item.id === req.params.id
  );

  if (!application) {
    return res.status(404).json({ message: "Application not found." });
  }

  res.json(application);
});

// Error handler
app.use((error, req, res, next) => {
  console.error("Server error:", error.message);
  res.status(400).json({
    message: error.message || "Something went wrong.",
  });
});

app.listen(PORT, () => {
  console.log(`Cehpoint backend running at http://localhost:${PORT}`);
});
