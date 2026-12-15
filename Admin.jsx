
import { useEffect, useState } from "react";
import "./Admin.css";

const API_URL = "http://localhost:5000/api";

function Admin() {
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [status, setStatus] = useState("New");
  const [documentRequest, setDocumentRequest] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [activePage, setActivePage] = useState("Overview");
  const [loading, setLoading] = useState(true);

  // Fetch applications from the backend
  async function refreshApplications() {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/applications`);

      if (!response.ok) {
        throw new Error("Could not load applications.");
      }

      const data = await response.json();
      setApplications(data);

      if (selectedApplication) {
        const latest = data.find(
          (item) => item.id === selectedApplication.id
        );

        if (latest) {
          setSelectedApplication(latest);
          setStatus(latest.status);
        } else {
          setSelectedApplication(null);
        }
      }

      setMessage("Application list refreshed.");
    } catch (error) {
      setMessage("Could not connect to the backend. Check that your server is running.");
    } finally {
      setLoading(false);
    }
  }

  // Load applications when the Admin Panel opens
  useEffect(() => {
    refreshApplications();
  }, []);

  // Update application status through the backend
  async function saveStatus(newStatus) {
    if (!selectedApplication) return;

    try {
      const response = await fetch(
        `${API_URL}/applications/${selectedApplication.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update status.");
      }

      setSelectedApplication(data.application);
      setStatus(data.application.status);

      setApplications((previous) =>
        previous.map((item) =>
          item.id === data.application.id ? data.application : item
        )
      );

      setMessage("Application status updated successfully.");
    } catch (error) {
      setMessage(error.message || "Could not update application status.");
    }
  }

  // Send a missing-document request through the backend
  async function sendDocumentRequest() {
    if (!selectedApplication || !documentRequest || !reason.trim()) {
      setMessage("Please select a document and enter a reason.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/applications/${selectedApplication.id}/request-document`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            document: documentRequest,
            reason: reason.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not send document request.");
      }

      setSelectedApplication(data.application);
      setStatus(data.application.status);

      setApplications((previous) =>
        previous.map((item) =>
          item.id === data.application.id ? data.application : item
        )
      );

      setMessage("Document request sent successfully.");
      setDocumentRequest("");
      setReason("");
    } catch (error) {
      setMessage(error.message || "Could not send document request.");
    }
  }

  function openReview(app) {
    setSelectedApplication(app);
    setStatus(app.status || "New");
    setMessage("");
    setDocumentRequest("");
    setReason("");
  }

  const selected = Boolean(selectedApplication);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          cehpoint<span>.</span>
          <small>LAW FIRM PORTAL</small>
        </div>

        <p className="admin-menu-label">WORKSPACE</p>

        {["Overview", "Applications", "Documents", "Settings"].map((page) => (
          <button
            key={page}
            className={`admin-nav-item ${activePage === page ? "active" : ""}`}
            onClick={() => {
              setActivePage(page);
              setSelectedApplication(null);
              setMessage("");
            }}
          >
            <span>
              {page === "Overview"
                ? "⌂"
                : page === "Applications"
                ? "▤"
                : page === "Documents"
                ? "▧"
                : "⚙"}
            </span>
            {page}
          </button>
        ))}

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Admin User</strong>
              <small>Firm administrator</small>
            </div>
          </div>

          <button
            className="admin-client-link"
            onClick={() => {
              window.location.href = "/";
            }}
          >
            ← Open Client Portal
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">CEHPOINT / WORKSPACE</span>
            <h1>{activePage}</h1>
          </div>

          <div className="admin-header-right">
            <button
              className="admin-outline-button"
              onClick={refreshApplications}
            >
              ↻ Refresh
            </button>
            <div className="admin-avatar">A</div>
          </div>
        </header>

        {activePage === "Overview" && (
          <>
            <div className="admin-welcome">
              <div>
                <h2>Welcome to your workspace</h2>
                <p>Review and manage client applications.</p>
              </div>
              <span className="admin-welcome-icon">⚖</span>
            </div>

            <section className="admin-stats">
              <div className="admin-stat-card">
                <span>Total applications</span>
                <strong>{applications.length}</strong>
                <small>Applications received</small>
              </div>

              <div className="admin-stat-card">
                <span>New applications</span>
                <strong>
                  {applications.filter((a) => a.status === "New").length}
                </strong>
                <small>Awaiting review</small>
              </div>

              <div className="admin-stat-card">
                <span>Under review</span>
                <strong>
                  {applications.filter(
                    (a) => a.status === "Under review"
                  ).length}
                </strong>
                <small>Being reviewed</small>
              </div>

              <div className="admin-stat-card">
                <span>Documents pending</span>
                <strong>
                  {applications.filter(
                    (a) => a.status === "Documents pending"
                  ).length}
                </strong>
                <small>Client action required</small>
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <h3>Recent applications</h3>
                  <p>Applications submitted by clients.</p>
                </div>

                <button
                  className="admin-outline-button"
                  onClick={() => setActivePage("Applications")}
                >
                  View all →
                </button>
              </div>

              {loading ? (
                <p className="admin-muted">Loading applications...</p>
              ) : (
                <ApplicationList
                  applications={applications}
                  onReview={openReview}
                />
              )}
            </section>
          </>
        )}

        {activePage === "Applications" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>All applications</h3>
                <p>Review client submissions and their details.</p>
              </div>

              <span className="admin-count">
                {applications.length} application(s)
              </span>
            </div>

            {loading ? (
              <p className="admin-muted">Loading applications...</p>
            ) : (
              <ApplicationList
                applications={applications}
                onReview={openReview}
              />
            )}
          </section>
        )}

        {activePage === "Documents" && (
          <section className="admin-panel">
            <h3>Submitted documents</h3>
            <p className="admin-muted">
              Documents recorded with client submissions.
            </p>

            {applications.filter((app) => app.document).length > 0 ? (
              applications
                .filter((app) => app.document)
                .map((app) => (
                  <div className="admin-document-row" key={app.id}>
                    <span className="admin-document-icon">▤</span>
                    <div>
                      <strong>{app.document}</strong>
                      <small>
                        {app.name} · {app.id}
                      </small>
                      {app.documentPath && (
                        <a
                          href={`http://localhost:5000${app.documentPath}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View document
                        </a>
                      )}
                    </div>
                  </div>
                ))
            ) : (
              <p className="admin-muted">
                No documents have been submitted yet.
              </p>
            )}
          </section>
        )}

        {activePage === "Settings" && (
          <section className="admin-panel">
            <h3>Settings</h3>
            <p className="admin-muted">
              Demonstration administrator account.
            </p>

            <div className="admin-document-row">
              <div>
                <strong>Admin User</strong>
                <small>Firm administrator · Demo account</small>
              </div>
            </div>

            <div className="admin-document-row">
              <div>
                <strong>Portal language</strong>
                <small>English</small>
              </div>
            </div>
          </section>
        )}

        {selected && selectedApplication && (
          <section className="admin-panel admin-review-panel">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-eyebrow">APPLICATION REVIEW</span>
                <h3>{selectedApplication.name}</h3>
                <p>
                  {selectedApplication.id} · {selectedApplication.matter}
                </p>
              </div>

              <button
                className="admin-outline-button"
                onClick={() => setSelectedApplication(null)}
              >
                Close
              </button>
            </div>

            <div className="admin-review-details">
              <div>
                <small>Client email</small>
                <strong>{selectedApplication.email || "Not provided"}</strong>
              </div>

              <div>
                <small>Phone number</small>
                <strong>{selectedApplication.phone || "Not provided"}</strong>
              </div>

              <div>
                <small>Submission date</small>
                <strong>{selectedApplication.date || "Not available"}</strong>
              </div>

              <div>
                <small>Current status</small>
                <strong>{status}</strong>
              </div>

              <div>
                <small>Other party</small>
                <strong>
                  {selectedApplication.otherParty || "Not provided"}
                </strong>
              </div>

              <div>
                <small>Uploaded document</small>
                <strong>
                  {selectedApplication.document || "No document uploaded"}
                </strong>
              </div>
            </div>

            <h4>Matter description</h4>
            <p className="admin-muted">
              {selectedApplication.description || "No description provided."}
            </p>

            {selectedApplication.documentRequest && (
              <>
                <h4>Previous document request</h4>
                <p className="admin-muted">
                  {selectedApplication.documentRequest.document}:{" "}
                  {selectedApplication.documentRequest.reason}
                </p>
              </>
            )}

            <h4>Update application status</h4>

            <div className="admin-action-row">
              <button
                className="admin-outline-button"
                onClick={() => saveStatus("Under review")}
              >
                Mark under review
              </button>

              <button
                className="admin-outline-button"
                onClick={() => saveStatus("Declined")}
              >
                Decline
              </button>
            </div>

            <h4>Request a missing document</h4>

            <label>Document required</label>
            <select
              value={documentRequest}
              onChange={(e) => setDocumentRequest(e.target.value)}
            >
              <option value="">Select document</option>
              <option>Identity proof</option>
              <option>Address proof</option>
              <option>Supporting document</option>
              <option>Additional matter document</option>
            </select>

            <label>Reason for request</label>
            <textarea
              rows="3"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this document is required..."
            />

            <button
              className="admin-primary-button"
              onClick={sendDocumentRequest}
            >
              Send document request
            </button>

            {message && <p className="admin-message">{message}</p>}
          </section>
        )}

        {!selected && message && (
          <p className="admin-message">{message}</p>
        )}

        <footer className="admin-footer">
          Cehpoint · Internal administration portal · Demo version
        </footer>
      </main>
    </div>
  );
}

function ApplicationList({ applications, onReview }) {
  if (!applications.length) {
    return (
      <p className="admin-muted">
        No applications yet. Submit one through the client portal first.
      </p>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>CLIENT</th>
            <th>APPLICATION ID</th>
            <th>MATTER TYPE</th>
            <th>STATUS</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {applications.map((app) => (
            <tr key={app.id}>
              <td>
                <strong>{app.name}</strong>
              </td>
              <td>{app.id}</td>
              <td>{app.matter}</td>
              <td>
                <span className="admin-status">{app.status}</span>
              </td>
              <td>
                <button
                  className="admin-view-button"
                  onClick={() => onReview(app)}
                >
                  Review →
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Admin;
