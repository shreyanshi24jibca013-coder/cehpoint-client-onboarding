
import { useEffect, useState } from "react";
import "./App.css";
import Admin from "./Admin";

const API_URL = "http://localhost:5000/api";

function getSavedApplication() {
  try {
    return JSON.parse(localStorage.getItem("cehpointApplication") || "null");
  } catch {
    return null;
  }
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, "");

  if (path === "/admin") {
    return <Admin />;
  }

  return <ClientPortal />;
}

function ClientPortal() {
  const [screen, setScreen] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [language, setLanguage] = useState("English");
  const [matter, setMatter] = useState("Family matters");
  const [description, setDescription] = useState("");
  const [otherParty, setOtherParty] = useState("");
  const [address, setAddress] = useState("");
  const [file, setFile] = useState(null);
  const [accepted, setAccepted] = useState(false);

  const [submittedApplication, setSubmittedApplication] = useState(
    getSavedApplication
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [refresh, setRefresh] = useState(0);

  const savedApplication = submittedApplication;

  const request = savedApplication?.documentRequest
    ? `${savedApplication.documentRequest.document}: ${savedApplication.documentRequest.reason}`
    : null;

  const next = () => setScreen((value) => Math.min(value + 1, 19));
  const back = () => setScreen((value) => Math.max(value - 1, 0));

  // Fetch the latest application details from the backend
  useEffect(() => {
    const applicationId = submittedApplication?.id;

    if (!applicationId || screen < 15) return;

    let isActive = true;

    async function fetchApplication() {
      try {
        const response = await fetch(
          `${API_URL}/applications/${applicationId}`
        );

        if (!response.ok) {
          throw new Error("Could not refresh application.");
        }

        const latestApplication = await response.json();

        if (isActive) {
          setSubmittedApplication(latestApplication);

          localStorage.setItem(
            "cehpointApplication",
            JSON.stringify(latestApplication)
          );
        }
      } catch (error) {
        console.error("Application refresh error:", error);
      }
    }

    fetchApplication();

    return () => {
      isActive = false;
    };
  }, [screen, refresh, submittedApplication?.id]);

  // Submit the application to the backend
  async function submitApplication() {
    if (submitting) return;

    setSubmitting(true);
    setSubmitMessage("");

    try {
      const formData = new FormData();

      formData.append("name", name || "Sample Client");
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("matter", matter);
      formData.append("description", description);
      formData.append("otherParty", otherParty);

      if (file) {
        formData.append("document", file);
      }

      const response = await fetch(`${API_URL}/applications`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Application submission failed.");
      }

      setSubmittedApplication(data.application);

      localStorage.setItem(
        "cehpointApplication",
        JSON.stringify(data.application)
      );

      setSubmitMessage("");
      setScreen(15);
      setRefresh((value) => value + 1);
    } catch (error) {
      setSubmitMessage(
        error.message || "Could not submit application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function content() {
    switch (screen) {
      case 0:
        return (
          <>
            <div className="hero-box">
              <span className="hero-symbol">⚖</span>
              <span className="hero-small">LEGAL SUPPORT</span>
              <h2>Your legal journey starts here.</h2>
            </div>

            <h1>Welcome to Cehpoint</h1>
            <p className="muted">
              A simple way to begin your legal onboarding.
            </p>

            <label>Choose your language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>English</option>
              <option>Hindi</option>
            </select>

            <div className="notice">
              Your information will be handled privately.
            </div>
          </>
        );

      case 1:
        return (
          <>
            <h1>Create your account</h1>
            <p className="muted">Enter your details to get started.</p>

            <label>Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
            />

            <label>Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />

            <label>Mobile number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 00000 00000"
            />
          </>
        );

      case 2:
        return (
          <>
            <h1>Verify your number</h1>
            <p className="muted">
              This is a demonstration OTP screen.
            </p>

            <label>One-time password</label>
            <input maxLength="6" placeholder="Enter 123456" />

            <div className="notice">
              Demo only: use 123456. No SMS is sent.
            </div>
          </>
        );

      case 3:
        return (
          <>
            <h1>Select a matter type</h1>
            <p className="muted">
              Choose the category that best describes your matter.
            </p>

            {[
              "Family matters",
              "Property matters",
              "Business matters",
              "Employment matters",
              "Other legal matters",
            ].map((item) => (
              <button
                key={item}
                className={`choice ${matter === item ? "selected" : ""}`}
                onClick={() => setMatter(item)}
              >
                <span>{item}</span>
                <span>{matter === item ? "●" : "○"}</span>
              </button>
            ))}
          </>
        );

      case 4:
        return (
          <>
            <h1>Tell us what happened</h1>
            <p className="muted">
              Share a few details about your matter.
            </p>

            <label>Matter description</label>
            <textarea
              rows="5"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your situation..."
            />
          </>
        );

      case 5:
        return (
          <>
            <h1>Who is involved?</h1>
            <p className="muted">
              Add other people or organisations related to this matter.
            </p>

            <label>Person or organisation name</label>
            <input
              value={otherParty}
              onChange={(e) => setOtherParty(e.target.value)}
              placeholder="Enter name"
            />

            <div className="notice">
              The firm will review this information as part of its conflict check.
            </div>
          </>
        );

      case 6:
        return (
          <>
            <h1>Personal details</h1>
            <p className="muted">
              Confirm your identity and contact details.
            </p>

            <label>Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
            />

            <label>Date of birth</label>
            <input type="date" />

            <label>Mobile number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile number"
            />

            <label>Email address</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
            />

            <label>Address</label>
            <textarea
              rows="3"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your address"
            />
          </>
        );

      case 7:
        return (
          <>
            <h1>Upload documents</h1>
            <p className="muted">
              Choose a document from your device.
            </p>

            <div className="upload-box">
              <span className="upload-icon">↑</span>
              <strong>Select a document</strong>
              <p className="muted">PDF, JPG or PNG</p>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                capture="environment"
                onChange={(e) => setFile(e.target.files[0] || null)}
              />
            </div>

            {file && (
              <div className="notice">
                Selected: {file.name}
              </div>
            )}
          </>
        );

      case 8:
        return (
          <>
            <h1>Review your document</h1>
            <p className="muted">
              Check the selected file before continuing.
            </p>

            <div className="preview-box">
              <span className="upload-icon">▤</span>
              <strong>
                {file ? file.name : "No document selected"}
              </strong>
            </div>

            <div className="notice">
              Please make sure the document is clear and readable.
            </div>
          </>
        );

      case 9:
        return (
          <>
            <div className="success-icon">✓</div>
            <h1>Document ready</h1>
            <p className="muted">
              {file ? file.name : "No document selected"}
            </p>

            <div className="notice">
              Your document details will be included with this demo application.
            </div>
          </>
        );

      case 10:
        return (
          <>
            <h1>Save your progress</h1>
            <p className="muted">
              You can continue to review the engagement details.
            </p>

            <div className="notice">
              This demonstration stores the submitted application in this
              browser. Full draft saving will be added separately.
            </div>
          </>
        );

      case 11:
        return (
          <>
            <h1>Engagement letter</h1>
            <p className="muted">
              Review the sample engagement details.
            </p>

            <div className="letter">
              <strong>CEHPOINT</strong>
              <h3>Engagement Letter</h3>
              <p>Client: {name || "Sample Client"}</p>
              <p>Matter: {matter}</p>
              <hr />
              <p>
                This sample letter describes the proposed legal services and
                scope of work.
              </p>
              <p>Final terms will be confirmed by the law firm.</p>
            </div>

            <div className="notice">
              Demonstration only. This is not a real legal agreement.
            </div>
          </>
        );

      case 12:
        return (
          <>
            <h1>Estimated legal fees</h1>
            <p className="muted">Review this sample estimate.</p>

            <div className="fee-card">
              <small>ESTIMATED TOTAL</small>
              <h2>₹12,000</h2>
              <small>Sample estimate only</small>
            </div>

            <div className="detail-row">
              <span>Professional fees</span>
              <strong>₹10,000</strong>
            </div>

            <div className="detail-row">
              <span>Other estimated costs</span>
              <strong>₹2,000</strong>
            </div>

            <div className="notice">
              This is an estimate, not a final invoice.
            </div>
          </>
        );

      case 13:
        return (
          <>
            <h1>Accept engagement terms</h1>
            <p className="muted">
              Confirm that you have reviewed the sample terms.
            </p>

            <label className="check-row">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              I have reviewed and accept the sample engagement terms.
            </label>

            <div className="notice">
              Mock acceptance only. This is not a legally binding e-signature.
            </div>
          </>
        );

      case 14:
        return (
          <>
            <div className="success-icon">✓</div>
            <h1>Ready to submit</h1>
            <p className="muted">
              Review your details and submit your application to the demo firm
              portal.
            </p>

            <div className="application-card">
              <small>CLIENT</small>
              <h3>{name || "Sample Client"}</h3>
              <p>{matter}</p>
              <p>{file ? file.name : "No document uploaded"}</p>
            </div>
          </>
        );

      case 15:
        return (
          <>
            <h1>Hello, {savedApplication?.name || name || "Client"}!</h1>
            <p className="muted">
              Welcome to your client dashboard.
            </p>

            <div className="status-card">
              <small>YOUR APPLICATION</small>
              <h2>{savedApplication?.status || "Draft"}</h2>
              <p>{savedApplication?.id || "Not submitted yet"}</p>
            </div>

            <h3 className="section-heading">Your progress</h3>

            <div className="detail-row">
              <span>Application submitted</span>
              <strong>{savedApplication ? "✓" : "Pending"}</strong>
            </div>

            <div className="detail-row">
              <span>Document review</span>
              <strong>
                {savedApplication?.documentRequest
                  ? "Action required"
                  : savedApplication
                  ? "Pending"
                  : "Not started"}
              </strong>
            </div>

            {request && (
              <div className="notice">
                <strong>New document request</strong>
                <p>{request}</p>
              </div>
            )}
          </>
        );

      case 16:
        return (
          <>
            <h1>Matter status</h1>
            <p className="muted">
              Track the progress of your application.
            </p>

            {[
              "Application received",
              "Initial review",
              "Conflict check",
              "Advocate assignment",
            ].map((item, index) => (
              <div className="timeline-row" key={item}>
                <span className={`timeline-dot ${index === 0 ? "done" : ""}`}>
                  {index === 0 ? "✓" : ""}
                </span>
                <div>
                  <strong>{item}</strong>
                  <small>
                    {index === 0 ? "Received" : "Pending review"}
                  </small>
                </div>
              </div>
            ))}
          </>
        );

      case 17:
        return (
          <>
            <h1>Your documents</h1>
            <p className="muted">
              Documents associated with your application.
            </p>

            <div className="document-row">
              <span>▤</span>
              <div>
                <strong>
                  {savedApplication?.document || "No submitted document"}
                </strong>
                <small>Submission record</small>
              </div>
            </div>

            {request && (
              <div className="notice">
                <strong>Firm request:</strong>
                <p>{request}</p>
              </div>
            )}
          </>
        );

      case 18:
        return (
          <>
            <h1>Additional documents</h1>
            <p className="muted">
              Upload a document requested by the firm.
            </p>

            {request ? (
              <div className="notice">
                <strong>Requested by the firm</strong>
                <p>{request}</p>
              </div>
            ) : (
              <div className="notice">
                No additional documents have been requested.
              </div>
            )}

            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              capture="environment"
            />
          </>
        );

      case 19:
        return (
          <>
            <h1>Next steps and help</h1>
            <p className="muted">
              Here is what you can do next.
            </p>

            <div className="help-card">
              <strong>Check your matter status</strong>
              <p>Visit your dashboard for updates.</p>
            </div>

            <div className="help-card">
              <strong>Check your documents</strong>
              <p>Review documents and requests from the firm.</p>
            </div>

            <div className="help-card">
              <strong>Contact the firm</strong>
              <p>Use the contact details shared by your law firm.</p>
            </div>
          </>
        );

      default:
        return null;
    }
  }

  return (
    <div className="app-shell">
      <div className="phone">
        <header className="topbar">
          <button
            className="back-button"
            onClick={back}
            disabled={screen === 0}
          >
            ←
          </button>

          <strong>
            cehpoint<span>.</span>
          </strong>

          <span className="top-language">
            {language === "English" ? "EN" : "हि"}
          </span>
        </header>

        {screen < 15 && (
          <div className="progress-area">
            <div className="progress-label">
              <span>STEP {Math.min(screen + 1, 15)} OF 15</span>
              <span>{Math.round(((screen + 1) / 15) * 100)}%</span>
            </div>

            <div className="progress-track">
              <div
                style={{
                  width: `${((screen + 1) / 15) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        <main className="screen-content">
          {content()}

          {submitMessage && (
            <div className="notice">{submitMessage}</div>
          )}
        </main>

        <footer className="bottom-area">
          <button
            className="primary-button"
            disabled={
              (screen === 13 && !accepted) ||
              (screen === 14 && submitting)
            }
            onClick={() => {
              if (screen === 14) {
                submitApplication();
              } else if (screen === 19) {
                setScreen(15);
              } else {
                next();
              }
            }}
          >
            {screen === 14
              ? submitting
                ? "Submitting..."
                : "Submit application"
              : screen === 19
              ? "Back to dashboard"
              : screen === 13
              ? "Continue"
              : "Continue →"}
          </button>

          {screen >= 15 && (
            <div className="bottom-nav">
              <button
                onClick={() => {
                  setScreen(15);
                  setRefresh((value) => value + 1);
                }}
              >
                ⌂
                <small>Home</small>
              </button>

              <button
                onClick={() => {
                  setScreen(16);
                  setRefresh((value) => value + 1);
                }}
              >
                ◷
                <small>Status</small>
              </button>

              <button
                onClick={() => {
                  setScreen(17);
                  setRefresh((value) => value + 1);
                }}
              >
                ▤
                <small>Documents</small>
              </button>

              <button
                onClick={() => {
                  setScreen(19);
                  setRefresh((value) => value + 1);
                }}
              >
                ☰
                <small>Help</small>
              </button>
            </div>
          )}

          <p className="footer-note">
            Your information is handled securely.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
