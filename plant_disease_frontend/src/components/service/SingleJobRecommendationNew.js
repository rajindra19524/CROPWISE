// CombinedTalentAndJobsPage.jsx
import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ServiceSupportWidget from './ServiceSupportWidget';

/* ===============================
   Small shared components
================================ */
const Tabs = ({ active, onChange }) => (
  <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
    {[
      { id: 'seekers', label: 'Find Talent (Seeker List + Best Worker)' },
      { id: 'jobs', label: 'Available Jobs (Add Seeker to Job)' },
    ].map(t => (
      <button
        key={t.id}
        onClick={() => onChange(t.id)}
        style={{
          background: active === t.id ? '#0aa679' : '#f3f6fb',
          color: active === t.id ? '#fff' : '#26415f',
          border: '1px solid ' + (active === t.id ? '#0aa679' : '#e2e8f5'),
          padding: '10px 14px',
          fontWeight: 900,
          borderRadius: 10,
          cursor: 'pointer',
          boxShadow: active === t.id ? '0 6px 16px rgba(10,166,121,0.25)' : 'none'
        }}
      >
        {t.label}
      </button>
    ))}
  </div>
);

function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const push = p => pages.push(p);
  const addRange = (s, e) => { for (let i = s; i <= e; i++) push(i); };

  const left = Math.max(1, page - 1);
  const right = Math.min(totalPages, page + 1);

  if (left > 2) { push(1); push('...l'); }
  addRange(left, right);
  if (right < totalPages - 1) { push('...r'); push(totalPages); }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 14 }}>
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
        style={btnStyle(page === 1)}
        aria-label="Previous page"
      >‹ Prev</button>

      {pages.map((p, idx) => (
        typeof p === 'number' ? (
          <button
            key={idx}
            onClick={() => onPageChange(p)}
            style={{
              ...btnStyle(false),
              background: p === page ? '#0aa679' : '#fff',
              color: p === page ? '#fff' : '#19416b',
              borderColor: p === page ? '#0aa679' : '#dbe5f2',
              fontWeight: 900,
              minWidth: 40
            }}
          >
            {p}
          </button>
        ) : (
          <span key={idx} style={{ alignSelf: 'center', color: '#7b8aa5', padding: '0 4px' }}>…</span>
        )
      ))}

      <button
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        style={btnStyle(page === totalPages)}
        aria-label="Next page"
      >Next ›</button>
    </div>
  );
}

const btnStyle = (disabled) => ({
  background: disabled ? '#eef2f7' : '#fff',
  color: disabled ? '#9aa8bf' : '#19416b',
  border: '1px solid ' + (disabled ? '#e5ecf6' : '#dbe5f2'),
  padding: '8px 12px',
  borderRadius: 8,
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontWeight: 800
});

/* ===============================
   PAGE 1 (Seeker list + Best worker)
================================ */
const SKILL_FIELDS = [
  { key: "Education_Level", label: "Education Level" },
  { key: "Years_of_Experience", label: "Years of Experience" },
  { key: "Preferred_Task", label: "Preferred Task" },
  { key: "Language", label: "Language" },
  { key: "Region", label: "Region" },
  { key: "Physical_Fitness", label: "Physical Fitness" },
  { key: "Certification", label: "Certification" },
  { key: "Availability", label: "Availability" },
  { key: "Transport_Access", label: "Transport Access" },
  { key: "Digital_Literacy", label: "Digital Literacy" }
];

class SeekersTab extends React.Component {
  state = {
    jobRecs: [],
    loading: true,
    error: null,
    expanded: null,
    search: '',
    // pagination
    page: 1,
    pageSize: 8,
    // best-worker
    targetJob: 'Crop Advisor',
    recomLoading: false,
    recomError: null,
    recomResult: null,
  };

  async componentDidMount() {
    try {
      const res = await axios.get('http://localhost:5000/api/userskills/');
      this.setState({ jobRecs: res.data, loading: false });
    } catch (err) {
      this.setState({ error: "Failed to load job recommendations.", loading: false });
    }
  }

  handleExpand = (id) => {
    this.setState(prev => ({
      expanded: prev.expanded === id ? null : id
    }));
  };

  handleSearchChange = (e) => {
    this.setState({ search: e.target.value, page: 1 });
  };

  // build candidate array for recommender API
  buildCandidates = () => {
    const { jobRecs } = this.state;

    const toNum = (v) => {
      const n = typeof v === 'string' ? parseInt(v, 10) : v;
      return Number.isFinite(n) ? n : undefined;
    };

    return jobRecs.map(rec => {
      const u = rec.userid || {};
      return {
        Age: toNum(rec.Age ?? u.age),
        Gender: rec.Gender ?? u.gender,
        Education_Level: rec.Education_Level ?? u.educationLevel,
        Years_of_Experience: toNum(rec.Years_of_Experience),
        Preferred_Task: rec.Preferred_Task,
        Language: rec.Language,
        Region: rec.Region,
        Physical_Fitness: rec.Physical_Fitness,
        Certification: rec.Certification,
        Availability: rec.Availability,
        Transport_Access: rec.Transport_Access,
        Digital_Literacy: rec.Digital_Literacy,
        __source: rec,
      };
    }).filter(c =>
      Object.values({
        Age: c.Age,
        Gender: c.Gender,
        Education_Level: c.Education_Level,
        Years_of_Experience: c.Years_of_Experience,
        Preferred_Task: c.Preferred_Task,
        Language: c.Language,
        Region: c.Region,
        Physical_Fitness: c.Physical_Fitness,
        Certification: c.Certification,
        Availability: c.Availability,
        Transport_Access: c.Transport_Access,
        Digital_Literacy: c.Digital_Literacy
      }).some(v => v !== undefined && v !== null && v !== '')
    );
  };

  getAxiosErrorMessage = (err) => {
    try {
      if (err?.response) {
        const { status, statusText, data } = err.response;
        let serverMsg = '';
        if (typeof data === 'string') {
          serverMsg = data;
        } else if (data && typeof data === 'object') {
          serverMsg =
            data.message ||
            data.error ||
            data.detail ||
            data.title ||
            (Array.isArray(data.errors)
              ? data.errors.map(e => e?.msg || e?.message || String(e)).join(', ')
              : (typeof data.errors === 'object'
                ? Object.values(data.errors).flat().join(', ')
                : ''));
          if (!serverMsg) serverMsg = JSON.stringify(data);
        }
        return `${status} ${statusText}${serverMsg ? ` — ${serverMsg}` : ''}`;
      }
      return err?.message || 'Unknown error';
    } catch {
      return err?.message || 'Unknown error';
    }
  };

  parseConfidence = (conf) => {
    if (conf == null) return { raw: '—', pct: null };
    if (typeof conf === 'number') return { raw: `${(conf * 100).toFixed(2)}%`, pct: conf };
    const s = String(conf).trim();
    if (s.endsWith('%')) {
      const num = parseFloat(s.slice(0, -1));
      return isFinite(num) ? { raw: `${num.toFixed(2)}%`, pct: num / 100 } : { raw: s, pct: null };
    }
    const num = parseFloat(s);
    return isFinite(num) ? { raw: `${num.toFixed(2)}%`, pct: num / 100 } : { raw: s, pct: null };
  };

  findSourceByProfile = (candidates, profile) => {
    const keyEq = (a, b) =>
      (a ?? '').toString().toLowerCase() === (b ?? '').toString().toLowerCase();
    const numEq = (a, b) => Number(a) === Number(b);

    const match = candidates.find(c =>
      (profile.Gender ? keyEq(c.Gender, profile.Gender) : true) &&
      (profile.Language ? keyEq(c.Language, profile.Language) : true) &&
      (profile.Region ? keyEq(c.Region, profile.Region) : true) &&
      (profile.Preferred_Task ? keyEq(c.Preferred_Task, profile.Preferred_Task) : true) &&
      (profile.Education_Level ? keyEq(c.Education_Level, profile.Education_Level) : true) &&
      (profile.Certification ? keyEq(c.Certification, profile.Certification) : true) &&
      (typeof profile.Years_of_Experience !== 'undefined'
        ? numEq(c.Years_of_Experience, profile.Years_of_Experience) : true) &&
      (typeof profile.Age !== 'undefined' ? numEq(c.Age, profile.Age) : true)
    );

    return match?.__source || null;
  };

  handleFindBest = async () => {
    const { targetJob } = this.state;
    const candidates = this.buildCandidates();

    this.setState({ recomLoading: true, recomError: null, recomResult: null });

    try {
      if (!candidates.length) throw new Error('No candidates available to evaluate.');

      const payload = {
        target_job: targetJob,
        candidates: candidates.map(({ __source, ...rest }) => rest)
      };

      const res = await axios.post('http://127.0.0.1:5000/recommend-worker', payload, {
        headers: { 'Content-Type': 'application/json' }
      });

      const data = res.data || {};

      const profileKeys = [
        "Age","Availability","Certification","Digital_Literacy","Education_Level",
        "Gender","Language","Physical_Fitness","Preferred_Task","Region",
        "Transport_Access","Years_of_Experience"
      ];
      const profile = {};
      profileKeys.forEach(k => {
        if (typeof data[k] !== 'undefined') profile[k] = data[k];
      });

      const sourceRec = this.findSourceByProfile(candidates, profile);
      const confidenceRaw = typeof data.Confidence !== 'undefined' ? String(data.Confidence) : '—';
      const confidencePct = (() => {
        if (!data.Confidence) return null;
        const s = String(data.Confidence).trim();
        if (s.endsWith('%')) return parseFloat(s) / 100;
        const n = parseFloat(s);
        return isFinite(n) ? n : null;
      })();

      this.setState({
        recomLoading: false,
        recomResult: {
          predicted_job: data.Predicted_Job || targetJob,
          confidenceRaw,
          confidencePct,
          candidate: profile,
          sourceRec,
        }
      });
    } catch (err) {
      this.setState({
        recomLoading: false,
        recomError: this.getAxiosErrorMessage(err) || 'Failed to get best worker.'
      });
      console.error('Best worker request failed:', err);
    }
  };

  renderAvailabilityBadge = (availability) => {
    if (!availability) return null;
    let color = '#00c48c', bg = '#e7fbf3', label = availability;
    if ((availability + '').toLowerCase().includes('not')) {
      color = '#e74c3c'; bg = '#ffeaea';
    } else if ((availability + '').toLowerCase().includes('part')) {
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
        marginBottom: 0,
        letterSpacing: 0.2,
        border: `1.3px solid ${color}`,
        boxShadow: "0 2px 8px 0 rgba(0,168,107,0.05)"
      }}>
        {label}
      </span>
    );
  };

  renderBestWorkerCard() {
    const { recomLoading, recomError, recomResult, targetJob } = this.state;
    const publicUrl = process.env.PUBLIC_URL + '/assets/images/555.png';

    if (recomLoading) {
      return <div style={{ color: "#888", fontSize: 16 }}>Finding best worker for <b>{targetJob}</b>…</div>;
    }
    if (recomError) {
      return <div style={{ color: "#e74c3c", fontSize: 15 }}>{recomError}</div>;
    }
    if (!recomResult) return null;

    const { predicted_job, confidenceRaw, candidate, sourceRec } = recomResult;
    const u = sourceRec?.userid || {};
    const name = [u.firstname, u.lastname].filter(Boolean).join(' ') || 'Candidate';

    return (
      <div style={{
        background: "#fff",
        borderRadius: 14,
        boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
        padding: 18,
        border: "1px solid #e8eef7",
        marginTop: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
          <img
            src={publicUrl}
            alt="Candidate"
            style={{ width: 54, height: 54, borderRadius: "50%", border: "2px solid #eaf1ff" }}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, color: "#213659", fontSize: 18 }}>
              Best Worker for {predicted_job || targetJob}
            </div>
            <div style={{ color: "#54637a", fontWeight: 600, fontSize: 14 }}>
              Confidence: {confidenceRaw || '—'}
            </div>
          </div>
        </div>

        <div style={{ fontWeight: 700, color: "#2b3f5c", marginBottom: 6 }}>{name}</div>
        <div style={{ color: "#3c4e67", fontSize: 14.5, lineHeight: 1.5 }}>
          <div><b>Gender:</b> {candidate?.Gender || u.gender || '—'}</div>
          <div><b>Age:</b> {candidate?.Age ?? u.age ?? '—'}</div>
          <div><b>Education:</b> {candidate?.Education_Level || '—'}</div>
          <div><b>Experience:</b> {typeof candidate?.Years_of_Experience !== 'undefined' ? `${candidate.Years_of_Experience} years` : '—'}</div>
          <div><b>Preferred Task:</b> {candidate?.Preferred_Task || '—'}</div>
          <div><b>Language:</b> {candidate?.Language || '—'}</div>
          <div><b>Region:</b> {candidate?.Region || '—'}</div>
          <div><b>Fitness:</b> {candidate?.Physical_Fitness || '—'}</div>
          <div><b>Certification:</b> {candidate?.Certification || '—'}</div>
          <div><b>Availability:</b> {candidate?.Availability || '—'} {this.renderAvailabilityBadge(candidate?.Availability)}</div>
          <div><b>Transport:</b> {candidate?.Transport_Access || '—'}</div>
          <div><b>Digital Literacy:</b> {candidate?.Digital_Literacy || '—'}</div>
          {u.email && <div><b>Email:</b> {u.email}</div>}
        </div>
      </div>
    );
  }

  render() {
    const { jobRecs, loading, error, search, targetJob, recomLoading, page, pageSize } = this.state;

    // filter + paginate
    const list = jobRecs.filter(rec =>
      rec.userid?.recomendedJob &&
      rec.userid.recomendedJob.toLowerCase().includes(search.toLowerCase())
    );
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;
    const paged = list.slice(start, end);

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
                  Find the Best Talent for your&nbsp;Job
                </h2>

                {/* Target Job + Best Worker action */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 12,
                  alignItems: 'center',
                  marginBottom: 16
                }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: 13, color: '#6b7a90', marginBottom: 6 }}>
                      Target Job
                    </label>
                    <select
                      value={targetJob}
                      onChange={e => this.setState({ targetJob: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '1.5px solid #e3e6ee',
                        borderRadius: 9,
                        fontWeight: 700,
                        color: '#19416b',
                        outline: 'none'
                      }}
                    >
                      <option value="Crop Advisor">Crop Advisor</option>
                      <option value="Equipment Operator">Equipment Operator</option>
                      <option value="Farm Supervisor">Farm Supervisor</option>
                      <option value="Farm Worker">Farm Worker</option>
                    </select>
                  </div>
                  <button
                    onClick={this.handleFindBest}
                    disabled={recomLoading}
                    style={{
                      marginTop: 20,
                      background: '#0aa679',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 9,
                      fontWeight: 900,
                      fontSize: 15,
                      padding: '12px 16px',
                      cursor: recomLoading ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 12px rgba(10,166,121,0.25)',
                      transition: 'transform .06s'
                    }}
                  >
                    {recomLoading ? 'Evaluating…' : 'Find Best Worker'}
                  </button>
                </div>

                {/* best worker result card */}
                {this.renderBestWorkerCard()}

                {/* Existing search */}
                <form style={{ marginTop: 18, marginBottom: 18 }}>
                  <input
                    type="text"
                    value={search}
                    onChange={this.handleSearchChange}
                    placeholder="Search by recommended job..."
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
                ) : total === 0 ? (
                  <div style={{ textAlign: "center", fontSize: 16, color: "#aaa" }}>No job recommendations found.</div>
                ) : (
                  <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                      {paged.map(rec => (
                        <div key={rec._id} style={{
                          background: "#fff",
                          borderRadius: 17,
                          boxShadow: "0 6px 24px 0 rgba(0,168,107,0.09)",
                          padding: "24px 17px",
                          display: "flex",
                          alignItems: "center",
                          gap: 20,
                          position: "relative",
                          marginBottom: this.state.expanded === rec._id ? 85 : 0,
                          transition: "box-shadow .16s"
                        }}>
                          <img
                            src={process.env.PUBLIC_URL + '/assets/images/555.png'}
                            alt="Profile"
                            style={{
                              width: 70,
                              height: 70,
                              borderRadius: "50%",
                              objectFit: "cover",
                              border: "3px solid #e2eafc",
                              boxShadow: "0 2px 10px 0 rgba(100,150,200,0.09)"
                            }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                              fontWeight: 800,
                              fontSize: 19,
                              color: "#27344a",
                              marginBottom: 2
                            }}>
                              {rec.userid?.firstname} {rec.userid?.lastname}
                              <span style={{
                                fontWeight: 500, fontSize: 14, color: "#3db37a", marginLeft: 6
                              }}>{rec.userid?.status === "active" ? "●" : "○"}</span>
                            </div>
                            <div style={{ color: "#444", fontWeight: 500, fontSize: 15 }}>
                              <span style={{ color: "#7d8da5" }}>Email:</span> {rec.userid?.email || '—'} &nbsp;|&nbsp;
                              <span style={{ color: "#7d8da5" }}>Age:</span> {rec.userid?.age ?? rec.Age ?? '—'} &nbsp;|&nbsp;
                              <span style={{ color: "#7d8da5" }}>Gender:</span> {rec.userid?.gender ?? rec.Gender ?? '—'}
                            </div>
                            <div style={{ marginTop: 7 }}>
                              <span style={{
                                background: "#f0f7ff",
                                color: "#115a3a",
                                fontWeight: 700,
                                borderRadius: 7,
                                padding: "5px 14px",
                                fontSize: 15.3,
                                marginRight: 7
                              }}>
                                Recommended: {rec.userid?.recomendedJob || <i>No recommendation</i>}
                              </span>
                              {this.renderAvailabilityBadge(rec.Availability)}
                            </div>
                          </div>
                          <button
                            onClick={() => this.setState({ expanded: this.state.expanded === rec._id ? null : rec._id })}
                            style={{
                              background: this.state.expanded === rec._id ? "#2ee4b8" : "#00a86b",
                              color: "#fff",
                              border: "none",
                              borderRadius: 7,
                              fontWeight: 800,
                              fontSize: 15,
                              padding: "9px 20px",
                              cursor: "pointer",
                              boxShadow: "0 2px 10px 0 rgba(44,180,140,0.09)",
                              marginLeft: 9,
                              transition: "background .18s"
                            }}
                          >
                            {this.state.expanded === rec._id ? "Hide Skills" : "Show Skills"}
                          </button>

                          {this.state.expanded === rec._id &&
                            <div style={{
                              position: "absolute",
                              left: 0, right: 0, top: "104%",
                              background: "#f7fafc",
                              borderRadius: 13,
                              boxShadow: "0 4px 16px 0 rgba(20,100,100,0.12)",
                              padding: "20px 24px 10px 24px",
                              marginTop: 10,
                              zIndex: 5,
                              border: "1px solid #e5eaf7"
                            }}>
                              <div style={{
                                fontWeight: 700,
                                fontSize: 17,
                                color: "#19416b",
                                marginBottom: 10,
                                letterSpacing: 0.12
                              }}>
                                Skill Profile
                              </div>
                              <table style={{
                                width: "100%",
                                fontSize: 15.3,
                                background: "#f8fbff",
                                borderRadius: 7,
                                marginBottom: 6
                              }}>
                                <tbody>
                                  {SKILL_FIELDS.map(f =>
                                    rec[f.key] &&
                                    <tr key={f.key}>
                                      <td style={{ color: "#7d8da5", width: 140, padding: "7px 0", fontWeight: 500 }}>{f.label}</td>
                                      <td style={{ fontWeight: 600 }}>{rec[f.key]}</td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          }
                        </div>
                      ))}
                    </div>

                    <Pagination
                      page={safePage}
                      totalPages={totalPages}
                      onPageChange={(p) => this.setState({ page: p })}
                    />
                  </>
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
                      placeholder="Search by recommended job..."
                      value={this.state.search}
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
                    <li className="active"><Link to={process.env.PUBLIC_URL + `/job-seeker`}>Job Portal <span>Now</span></Link></li>
                  </ul>
                </div>
                <ServiceSupportWidget />
              </div>
            </div>
          </div>
        </div>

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

/* ===============================
   PAGE 2 (Jobs list + modal)
   + Login awareness + prediction on click
================================ */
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

// WhatsApp helpers
function normalizePhoneToWhatsApp(rawPhone, defaultCountryCode = '94') {
  if (!rawPhone) return null;
  let digits = String(rawPhone).replace(/\D/g, '');
  if (digits.startsWith('0')) digits = defaultCountryCode + digits.slice(1);
  if (digits.length < 9) return null;
  return digits;
}
function buildWhatsAppLink(rawPhone, message = '') {
  const waNumber = normalizePhoneToWhatsApp(rawPhone);
  if (!waNumber) return null;
  const encoded = encodeURIComponent(message || '');
  return `https://wa.me/${waNumber}${encoded ? `?text=${encoded}` : ''}`;
}
function formatDate(iso) {
  try { return new Date(iso).toLocaleString(); } catch { return iso || '-'; }
}

const JobDetailsModal = ({ job, onClose }) => {
  if (!job) return null;
  const { createdBy = {} } = job;
  const msg = `Hello ${createdBy.firstname || ''}, I'm interested in the "${job.title}" position you posted. Could we discuss details?`;
  const waLink = buildWhatsAppLink(createdBy.contactNumber, msg);

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000 }}
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: 'min(860px, 94vw)', maxHeight: '85vh', overflow: 'auto',
          background: '#fff', borderRadius: 14, boxShadow: '0 18px 60px rgba(0,0,0,.20)',
          zIndex: 1001, padding: '22px 22px 10px'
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
                textDecoration: 'none', background: '#25D366', color: '#fff',
                border: 'none', padding: '8px 14px', borderRadius: 8, fontWeight: 900,
                display: 'inline-flex', alignItems: 'center', gap: 8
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
              border: 'none', background: '#f3f5f9', padding: '6px 12px',
              borderRadius: 8, fontWeight: 800, cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 18, marginTop: 16 }}>
          {/* Left: Description + Requested details */}
          <div>
            <div style={{ background: '#f7fbff', border: '1px solid #e6eef8', borderRadius: 10, padding: '14px', marginBottom: 14 }}>
              <div style={{ fontWeight: 800, color: '#19416b', marginBottom: 6 }}>Description</div>
              <div style={{ color: '#2f3b52', fontWeight: 600, lineHeight: 1.5 }}>
                {job.description || '-'}
              </div>
            </div>

            <div style={{ background: '#f8fbff', border: '1px solid #e6eef8', borderRadius: 10, padding: '14px' }}>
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
            <div style={{ background: '#fff8ef', border: '1px solid #ffe6c8', borderRadius: 10, padding: '14px', marginBottom: 14 }}>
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

            <div style={{ background: '#f0f7ff', border: '1px solid #e2ecfb', borderRadius: 10, padding: '14px' }}>
              <div style={{ fontWeight: 900, color: '#19416b', marginBottom: 8 }}>Recommended Role (Poster)</div>
              <div style={{
                display: 'inline-block', padding: '6px 12px', borderRadius: 999,
                border: '1px solid #9ec5fe', background: '#e7f1ff', color: '#19416b', fontWeight: 800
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

class JobsTab extends React.Component {
  state = {
    // data
    jobs: [],
    loading: true,
    error: null,

    // search + pagination
    search: '',
    page: 1,
    pageSize: 8,

    // modal
    selectedJob: null,

    // login & skills
    isLogged: false,
    authUser: null,
    userSkills: null,
    skillsLoading: false,
    skillsError: null,

    // prediction
    predLoading: false,
    predError: null,
    predResult: null,
    predMatchedJob: null
  };

  componentDidMount() {
    this.bootstrap();
  }

  // ---- helpers
  readAuth = () => {
    try {
      const token = localStorage.getItem('token') || '';
      const userStr = localStorage.getItem('user') || '';
      const user = userStr ? JSON.parse(userStr) : null;
      const isLogged = !!token && !!user?._id;
      return { isLogged, user, token };
    } catch {
      return { isLogged: false, user: null, token: '' };
    }
  };

  toNum = (v) => {
    const n = typeof v === 'string' ? parseInt(v, 10) : v;
    return Number.isFinite(n) ? n : undefined;
  };

  mapJobsForPredict = (jobs) => {
    return jobs.map((j, idx) => ({
      Job_ID: j.Job_ID || j._id || `JOB_${idx + 1}`,
      title: j.title,
      Education_Level: j.Education_Level,
      Preferred_Task: j.Preferred_Task,
      Language: j.Language,
      Region: j.Region,
      Years_of_Experience: this.toNum(j.Years_of_Experience),
      Physical_Fitness: j.Physical_Fitness,
      Certification: j.Certification,
      Availability: j.Availability,
      Transport_Access: j.Transport_Access,
      Digital_Literacy: j.Digital_Literacy
    }));
  };

  async bootstrap() {
    // 1) Jobs
    try {
      const jobsRes = await axios.get('http://localhost:5000/api/jobs');
      const jobs = (jobsRes.data || []).map((j, idx) => ({
        ...j,
        Job_ID: j.Job_ID || j._id || `JOB_${idx + 1}`
      }));
      this.setState({ jobs, loading: false });
    } catch (err) {
      this.setState({ error: 'Failed to load available jobs.', loading: false });
    }

    // 2) Auth + Skills (if logged)
    const { isLogged, user, token } = this.readAuth();
    if (!isLogged) {
      this.setState({ isLogged: false, authUser: null });
      return;
    }
    this.setState({ isLogged: true, authUser: user, skillsLoading: true, skillsError: null });

    try {
      const skillsUrl = `http://localhost:5000/api/userskills/user/${user._id}`;
      const skillsRes = await axios.get(skillsUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });

      const skillsArr = Array.isArray(skillsRes.data) ? skillsRes.data : [];
      const firstSkill = skillsArr[0] || null;
      this.setState({ userSkills: firstSkill, skillsLoading: false });
      // IMPORTANT: Do NOT auto-run prediction here anymore.
    } catch (err) {
      this.setState({ skillsError: 'Failed to load your skills.', skillsLoading: false });
    }
  }

  // Explicitly triggered by clicking the button
  async runPrediction() {
    const { userSkills, jobs } = this.state;
    if (!userSkills || !jobs.length) return;

    const worker = {
      Age: this.toNum(userSkills.Age),
      Gender: userSkills.Gender,
      Education_Level: userSkills.Education_Level,
      Years_of_Experience: this.toNum(userSkills.Years_of_Experience),
      Preferred_Task: userSkills.Preferred_Task,
      Language: userSkills.Language,
      Region: userSkills.Region,
      Physical_Fitness: userSkills.Physical_Fitness,
      Certification: userSkills.Certification,
      Availability: userSkills.Availability,
      Transport_Access: userSkills.Transport_Access,
      Digital_Literacy: userSkills.Digital_Literacy
    };

    const jobsPayload = this.mapJobsForPredict(jobs);

    this.setState({ predLoading: true, predError: null, predResult: null, predMatchedJob: null });
    try {
      const res = await axios.post('http://127.0.0.1:5000/predict-job', {
        worker,
        jobs: jobsPayload
      }, { headers: { 'Content-Type': 'application/json' } });

      const result = res.data || {};
      const matched = jobs.find(j => String(j.Job_ID) === String(result.Job_ID)) || null;

      this.setState({
        predLoading: false,
        predResult: result,
        predMatchedJob: matched
      });
    } catch (err) {
      this.setState({
        predLoading: false,
        predError: 'Failed to get your best-matching job.'
      });
      console.error('predict-job failed:', err);
    }
  }

  handleSearchChange = (e) => {
    this.setState({ search: e.target.value, page: 1 });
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

  // Renders banner card with the EXACT matched job + confidence + reason
  renderPredictionBanner() {
    const { predLoading, predError, predResult, predMatchedJob } = this.state;
    if (predLoading) {
      return (
        <div style={{
          background: '#f7fbff', border: '1px solid #dbe9ff',
          borderRadius: 12, padding: '14px 16px', marginBottom: 14
        }}>
          <b style={{ color: '#1a3267' }}>Finding your best match…</b>
          <div style={{ color: '#4a5a75', marginTop: 4 }}>We’re comparing your skills with all available jobs.</div>
        </div>
      );
    }
    if (predError) {
      return (
        <div style={{
          background: '#fff5f5', border: '1px solid #ffd7d7',
          borderRadius: 12, padding: '14px 16px', marginBottom: 14, color: '#a63a3a'
        }}>
          {predError}
        </div>
      );
    }
    if (!predResult || !predMatchedJob) return null;

    const confidence = predResult.Confidence || '—';
    const reason = predResult.Reason || '-';
    const job = predMatchedJob;

    return (
      <div style={{
        background: '#e8fff6',
        border: '1px solid #b8f2dc',
        borderRadius: 12,
        padding: '16px',
        marginBottom: 16,
        boxShadow: '0 6px 18px rgba(10,166,121,0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 22 }}>✅</div>
          <div>
            <div style={{ fontWeight: 900, color: '#115a3a', fontSize: 18 }}>
              Best Match For You: {predResult.title || job.title}
            </div>
            <div style={{ color: '#1a6e50', fontWeight: 700 }}>
              Confidence: {confidence}
            </div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <button
              onClick={() => this.openJob(job)}
              style={{
                background: '#00a86b', color: '#fff', border: 'none',
                borderRadius: 8, padding: '8px 12px', fontWeight: 900, cursor: 'pointer'
              }}
            >
              View Job
            </button>
          </div>
        </div>
        <div style={{ marginTop: 10, color: '#235b4b', fontWeight: 700, lineHeight: 1.5 }}>
          <span style={{ opacity: 0.85 }}>Reason:</span> {reason}
        </div>
      </div>
    );
  }

  render() {
    const {
      jobs, loading, error, search, selectedJob, page, pageSize,
      isLogged, userSkills, skillsLoading
    } = this.state;

    // filter + paginate
    const filtered = jobs.filter(j => {
      const s = search.trim().toLowerCase();
      if (!s) return true;
      return (j.title || '').toLowerCase().includes(s) || (j.Region || '').toLowerCase().includes(s);
    });
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;
    const paged = filtered.slice(start, end);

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

                {/* Search + button (dynamic) */}
                <div style={{ marginBottom: 12, display: 'grid', gridTemplateColumns: '1fr auto', gap: 10 }}>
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

                  {/* If logged & has skills => trigger prediction on click.
                      If logged & no skills => go to /profile to add skills.
                  */}
                  {isLogged && !skillsLoading && (
                    userSkills ? (
                      <button
                        onClick={() => this.runPrediction()}
                        style={{
                          background: '#19416b',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 9,
                          fontWeight: 900,
                          fontSize: 14.5,
                          padding: '12px 14px',
                          boxShadow: '0 4px 12px rgba(25,65,107,0.2)',
                          cursor: 'pointer'
                        }}
                        title="Find best matching job for you"
                      >
                        Find My Best Match
                      </button>
                    ) : (
                      <Link
                        to="/profile"
                        style={{
                          textDecoration: 'none',
                          background: '#19416b',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 9,
                          fontWeight: 900,
                          fontSize: 14.5,
                          padding: '12px 14px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 4px 12px rgba(25,65,107,0.2)'
                        }}
                        title="Add your Skills"
                      >
                        + Add your Skills
                      </Link>
                    )
                  )}
                </div>

                {/* Prediction banner only after clicking "Find My Best Match" */}
                {this.renderPredictionBanner()}

                {loading ? (
                  <div style={{ color: "#888", fontSize: 19, textAlign: "center" }}>Loading...</div>
                ) : error ? (
                  <div style={{ color: "#e74c3c", fontSize: 17, textAlign: "center" }}>{error}</div>
                ) : total === 0 ? (
                  <div style={{ textAlign: "center", fontSize: 16, color: "#aaa" }}>No jobs found.</div>
                ) : (
                  <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                      {paged.map(job => (
                        <div key={job._id || job.Job_ID} style={{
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
                            src={process.env.PUBLIC_URL + '/assets/images/555.png'}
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
                                fontSize: "13.8px",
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

                    <Pagination
                      page={safePage}
                      totalPages={totalPages}
                      onPageChange={(p) => this.setState({ page: p })}
                    />
                  </>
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
                      value={this.state.search}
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

/* ===============================
   Parent wrapper with Tabs
================================ */
export default function CombinedTalentAndJobsPage() {
  const [activeTab, setActiveTab] = React.useState('seekers'); // 'seekers' | 'jobs'
  return (
    <div className="services-details" style={{ marginTop: 10 }}>
      <div className="container">
        <Tabs active={activeTab} onChange={(id) => setActiveTab(id)} />
      </div>
      {activeTab === 'seekers' ? <SeekersTab /> : <JobsTab />}
    </div>
  );
}
