import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ServiceSupportWidget from './ServiceSupportWidget';

// Fields to show in the "Requested Details" table
const JOB_FIELDS = [
  { key: "Gender", label: "Gender" },
  { key: "Education_Level", label: "Education Level" },
  { key: "Years_of_Experience", label: "Years of Experience" },
  { key: "Preferred_Task", label: "Preferred Task" },
  { key: "Language", label: "Language" },
  { key: "Region", label: "Region" },
  { key: "Physical_Fitness", label: "Physical Fitness" },
  { key: "Certification", label: "Certification" },
  { key: "Availability", label: "Availability" },
  { key: "Transport_Access", label: "Transport Access" },
  { key: "Digital_Literacy", label: "Digital Literacy" },
];

// ---------- WhatsApp helpers ----------
function normalizePhoneToWhatsApp(rawPhone, defaultCountryCode = '94') {
  // wa.me requires digits only, in international format (no + or leading 0)
  if (!rawPhone) return null;
  let digits = String(rawPhone).replace(/\D/g, ''); // strip all non-digits

  // Handle +94######### or 94######### or 0#########
  // If starts with 0, swap leading 0 with default country code
  if (digits.startsWith('0')) {
    digits = defaultCountryCode + digits.slice(1);
  }
  // If starts with + (already stripped) do nothing; if starts with country code keep as is
  // If number length seems short (<= 9), we can't reliably build it → return null
  if (digits.length < 9) return null;

  return digits; // e.g., 94771234567
}

function buildWhatsAppLink(rawPhone, message = '') {
  const waNumber = normalizePhoneToWhatsApp(rawPhone);
  if (!waNumber) return null;
  const encoded = encodeURIComponent(message || '');
  return `https://wa.me/${waNumber}${encoded ? `?text=${encoded}` : ''}`;
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso || '-';
  }
}

// Small inline modal component
const JobDetailsModal = ({ job, onClose }) => {
  if (!job) return null;
  const { createdBy = {} } = job;

  const msg = `Hello ${createdBy.firstname || ''}, I'm interested in the "${job.title}" position you posted. Could we discuss details?`;
  const waLink = buildWhatsAppLink(createdBy.contactNumber, msg);

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          zIndex: 1000
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'min(860px, 94vw)',
          maxHeight: '85vh',
          overflow: 'auto',
          background: '#fff',
          borderRadius: 14,
          boxShadow: '0 18px 60px rgba(0,0,0,.20)',
          zIndex: 1001,
          padding: '22px 22px 10px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#1a3267', marginBottom: 4 }}>
              {job.title}
            </div>
            <div style={{ color: '#6a7a95', fontWeight: 600, fontSize: 13 }}>
              Posted: {formatDate(job.createdAt)}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                title="Contact via WhatsApp"
                style={{
                  textDecoration: 'none',
                  background: '#25D366',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: 8,
                  fontWeight: 900,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8
                }}
              >
                <span style={{ fontSize: 18 }}>🟢</span>
                Contact
              </a>
            )}
            <button
              onClick={onClose}
              aria-label="Close"
              style={{
                border: 'none',
                background: '#f3f5f9',
                padding: '6px 12px',
                borderRadius: 8,
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: 18,
          marginTop: 16
        }}>
          {/* Left: Description + Requested details */}
          <div>
            <div style={{
              background: '#f7fbff',
              border: '1px solid #e6eef8',
              borderRadius: 10,
              padding: '14px 14px',
              marginBottom: 14
            }}>
              <div style={{ fontWeight: 800, color: '#19416b', marginBottom: 6 }}>Description</div>
              <div style={{ color: '#2f3b52', fontWeight: 600, lineHeight: 1.5 }}>
                {job.description || '-'}
              </div>
            </div>

            <div style={{
              background: '#f8fbff',
              border: '1px solid #e6eef8',
              borderRadius: 10,
              padding: '14px 14px',
            }}>
              <div style={{ fontWeight: 800, color: '#19416b', marginBottom: 10 }}>Requested Details</div>
              <table style={{ width: '100%', fontSize: 15.3 }}>
                <tbody>
                  {JOB_FIELDS.map(f => (
                    <tr key={f.key}>
                      <td style={{ color: '#7d8da5', width: 180, padding: '7px 0', fontWeight: 600 }}>{f.label}</td>
                      <td style={{ fontWeight: 700 }}>{String(job[f.key] ?? '-')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Poster details */}
          <div>
            <div style={{
              background: '#fff8ef',
              border: '1px solid #ffe6c8',
              borderRadius: 10,
              padding: '14px 14px',
              marginBottom: 14
            }}>
              <div style={{ fontWeight: 900, color: '#8a4b0f', marginBottom: 8 }}>Job Poster</div>
              <div style={{ fontWeight: 700, color: '#2a3a4f', marginBottom: 4 }}>
                {(createdBy.firstname || '') + ' ' + (createdBy.lastname || '')}
              </div>

              <div style={{ color: '#6e7d94', fontWeight: 600, marginBottom: 4 }}>
                Email: <span style={{ color: '#2b4a7f', fontWeight: 800 }}>{createdBy.email || '-'}</span>
              </div>
              <div style={{ color: '#6e7d94', fontWeight: 600, marginBottom: 4 }}>
                Contact: <span style={{ color: '#2b4a7f', fontWeight: 800 }}>{createdBy.contactNumber || '-'}</span>
              </div>
              <div style={{ color: '#6e7d94', fontWeight: 600, marginBottom: 4 }}>
                Location: <span style={{ color: '#2b4a7f', fontWeight: 800 }}>{createdBy.address || '-'}</span>
              </div>
            </div>

            <div style={{
              background: '#f0f7ff',
              border: '1px solid #e2ecfb',
              borderRadius: 10,
              padding: '14px 14px',
            }}>
              <div style={{ fontWeight: 900, color: '#19416b', marginBottom: 8 }}>Recommended Role (Poster)</div>
              <div style={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: 999,
                border: '1px solid #9ec5fe',
                background: '#e7f1ff',
                color: '#19416b',
                fontWeight: 800
              }}>
                {createdBy.recomendedJob || '—'}
              </div>
            </div>
          </div>
        </div>

        <div style={{ height: 10 }} />
      </div>
    </>
  );
};

export default class SingleJobAddRecommendation extends React.Component {
  state = {
    jobs: [],
    loading: true,
    error: null,
    search: '',
    selectedJob: null, // for modal
  };

  async componentDidMount() {
    try {
      // NOTE: adjust base URL if needed
      const res = await axios.get('http://localhost:5000/api/jobs');
      this.setState({ jobs: res.data || [], loading: false });
    } catch (err) {
      this.setState({ error: 'Failed to load available jobs.', loading: false });
    }
  }

  handleSearchChange = (e) => {
    this.setState({ search: e.target.value });
  };

  openJob = (job) => {
    this.setState({ selectedJob: job });
  };

  closeModal = () => {
    this.setState({ selectedJob: null });
  };

  renderAvailabilityBadge = (availability) => {
    if (!availability) return null;
    let color = '#00c48c', bg = '#e7fbf3', label = availability;
    if ((availability + '').toLowerCase().includes('not')) {
      color = '#e74c3c'; bg = '#ffeaea';
    } else if ((availability + '').toLowerCase().includes('part') || (availability + '').toLowerCase().includes('season')) {
      color = '#f39c12'; bg = '#fff8e4';
    }
    return (
      <span style={{
        display: "inline-block",
        fontSize: 13,
        fontWeight: 800,
        color: color,
        background: bg,
        borderRadius: 8,
        padding: "3px 12px",
        marginLeft: 6,
        letterSpacing: 0.2,
        border: `1.3px solid ${color}`,
        boxShadow: "0 2px 8px 0 rgba(0,168,107,0.05)"
      }}>
        {label}
      </span>
    );
  };

  // Quick WhatsApp contact from card
  handleQuickWhatsApp = (e, job) => {
    e.stopPropagation();
    const phone = job?.createdBy?.contactNumber;
    const msg = `Hi, I'm interested in the "${job?.title}" job. Is it still available?`;
    const link = buildWhatsAppLink(phone, msg);
    if (link) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else {
      alert('Sorry, a valid WhatsApp number is not available for this job.');
    }
  };

  render() {
    const { jobs, loading, error, search, selectedJob } = this.state;
    const publicUrl = process.env.PUBLIC_URL + '/assets/images/555.png';

    // Search by title or region (case-insensitive)
    const filtered = jobs.filter(j => {
      const s = search.trim().toLowerCase();
      if (!s) return true;
      return (j.title || '').toLowerCase().includes(s) ||
             (j.Region || '').toLowerCase().includes(s);
    });

    return (
      <section className="services-details">
        <div className="container">
          <div className="row">
            {/* Main Content */}
            <div className="col-xl-8">
              <div className="services-details__content" style={{ padding: 0 }}>
                <h2 style={{
                  fontWeight: 900,
                  fontSize: 29,
                  marginBottom: 18,
                  color: "#1a3267",
                  textAlign: "left",
                  letterSpacing: 0.3
                }}>
                  Available Jobs
                </h2>

                <form style={{ marginBottom: 28 }}>
                  <input
                    type="text"
                    value={search}
                    onChange={this.handleSearchChange}
                    placeholder="Search by title or region..."
                    style={{
                      width: "100%",
                      padding: "12px 15px",
                      fontSize: 16,
                      border: "1.5px solid #e3e6ee",
                      borderRadius: 9,
                      outline: "none",
                      boxSizing: "border-box",
                      fontWeight: 600,
                      color: "#19416b"
                    }}
                  />
                </form>

                {loading ? (
                  <div style={{ color: "#888", fontSize: 19, textAlign: "center" }}>Loading...</div>
                ) : error ? (
                  <div style={{ color: "#e74c3c", fontSize: 17, textAlign: "center" }}>{error}</div>
                ) : filtered.length === 0 ? (
                  <div style={{ textAlign: "center", fontSize: 16, color: "#aaa" }}>No jobs found.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                    {filtered.map(job => (
                      <div key={job._id} style={{
                        background: "#fff",
                        borderRadius: 17,
                        boxShadow: "0 6px 24px 0 rgba(0,168,107,0.09)",
                        padding: "18px 17px",
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                        cursor: 'pointer',
                        transition: "box-shadow .16s"
                      }}
                        onClick={() => this.openJob(job)}
                        title="Click to view details"
                      >
                        <img
                          src={publicUrl}
                          alt="Job"
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: "3px solid #e2eafc",
                            boxShadow: "0 2px 10px 0 rgba(100,150,200,0.09)"
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontWeight: 900,
                            fontSize: 18.5,
                            color: "#27344a",
                            marginBottom: 4
                          }}>
                            {job.title}
                          </div>
                          <div style={{ color: "#51607a", fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
                            Region: <b>{job.Region || '-'}</b> &nbsp;|&nbsp; Language: <b>{job.Language || '-'}</b> &nbsp;|&nbsp; Experience: <b>{job.Years_of_Experience ?? '-'}</b> yrs
                          </div>
                          <div style={{ marginTop: 2 }}>
                            <span style={{
                              background: "#f0f7ff",
                              color: "#115a3a",
                              fontWeight: 800,
                              borderRadius: 7,
                              padding: "5px 12px",
                              fontSize: 13.8,
                              marginRight: 7
                            }}>
                              Preferred Task: {job.Preferred_Task || '—'}
                            </span>
                            {this.renderAvailabilityBadge(job.Availability)}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); this.openJob(job); }}
                            style={{
                              background: "#00a86b",
                              color: "#fff",
                              border: "none",
                              borderRadius: 7,
                              fontWeight: 800,
                              fontSize: 14.5,
                              padding: "9px 12px",
                              cursor: "pointer",
                              boxShadow: "0 2px 10px 0 rgba(44,180,140,0.09)"
                            }}
                          >
                            View Details
                          </button>
                          <button
                            onClick={(e) => this.handleQuickWhatsApp(e, job)}
                            title="Contact via WhatsApp"
                            style={{
                              background: "#25D366",
                              color: "#fff",
                              border: "none",
                              borderRadius: 7,
                              fontWeight: 900,
                              fontSize: 14.5,
                              padding: "9px 12px",
                              cursor: "pointer",
                              boxShadow: "0 2px 10px 0 rgba(44,180,140,0.09)"
                            }}
                          >
                            Contact
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="col-xl-4">
              <div className="sidebar">
                <div className="sidebar__single sidebar__search wow animated fadeInUp" data-wow-delay="0.1s">
                  <form action="#" className="sidebar__search-form" onSubmit={e => e.preventDefault()}>
                    <input
                      type="search"
                      placeholder="Search by title or region..."
                      value={search}
                      onChange={this.handleSearchChange}
                    />
                    <button type="submit"><i className="fa fa-search"></i></button>
                  </form>
                </div>
                <div className="sidebar__single sidebar__category wow animated fadeInUp" data-wow-delay="0.2s">
                  <h3 className="sidebar__title">Other Services</h3>
                  <ul className="sidebar__category-list">
                    <li><Link to={process.env.PUBLIC_URL + `/veggie-inspect`}>Veggie Inspector </Link></li>
                    <li><Link to={process.env.PUBLIC_URL + `/crop-predict`}>Crop Prediction </Link></li>
                    <li><Link to={process.env.PUBLIC_URL + `/check-plant`}>Plant Health Checker </Link></li>
                    <li><Link to={process.env.PUBLIC_URL + `/job-seeker`}>Job Portal </Link></li>
                  </ul>
                </div>
                <ServiceSupportWidget />
              </div>
            </div>
          </div>
        </div>

        {/* Modal */}
        {selectedJob && <JobDetailsModal job={selectedJob} onClose={this.closeModal} />}

        {/* Responsive styles */}
        <style>{`
          @media (max-width: 900px) {
            .services-details__content { padding: 0 !important; }
          }
          @media (max-width: 600px) {
            div[style*="borderRadius: 17px"] { padding: 12px 5px !important; }
            .services-details__content { font-size: 90% !important; }
          }
        `}</style>
      </section>
    );
  }
}
