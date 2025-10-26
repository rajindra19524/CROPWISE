import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ServiceSupportWidget from './ServiceSupportWidget';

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

export default class SingleJobRecommendation extends React.Component {
  state = {
    jobRecs: [],
    loading: true,
    error: null,
    expanded: null,
    search: '',
    // best-worker feature state
    targetJob: 'Crop Advisor',
    recomLoading: false,
    recomError: null,
    recomResult: null,
  };

  async componentDidMount() {
    try {
      const res = await axios.get('http://localhost:5000/api/userskills/');
      this.setState({ jobRecs: res.data, loading: false });
      console.log("res -> ", res.data);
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
    this.setState({ search: e.target.value });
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
        __source: rec, // keep original ref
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

  // --- helpers for new response shape ---
  // Normalize "39.58%" or 0.3958 to { raw: "39.58%", pct: 0.3958 }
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

  // try to map the API profile back to an original record (to show name/email)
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

  // call recommender API (new response shape)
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

      // NEW SHAPE:
      // {
      //   "best_candidate": { "confidence": "39.58%", "profile": { ... } },
      //   "target_job": "Crop Advisor"
      // }
      const apiTarget = res.data?.target_job || targetJob;
      const bestCandidate = res.data?.best_candidate || null;
      const profile = bestCandidate?.profile || null;

      const sourceRec = profile ? this.findSourceByProfile(candidates, profile) : null;
      const { raw: confidenceRaw, pct: confidencePct } =
        this.parseConfidence(bestCandidate?.confidence);

      this.setState({
        recomLoading: false,
        recomResult: {
          predicted_job: apiTarget,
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
    if (availability.toLowerCase().includes('not')) {
      color = '#e74c3c'; bg = '#ffeaea';
    } else if (availability.toLowerCase().includes('part')) {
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
    const { jobRecs, loading, error, expanded, search, targetJob, recomLoading } = this.state;
    const publicUrl = process.env.PUBLIC_URL + '/assets/images/555.png';

    const filteredRecs = jobRecs.filter(rec =>
      rec.userid?.recomendedJob &&
      rec.userid.recomendedJob.toLowerCase().includes(search.toLowerCase())
    );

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
                <form style={{ marginTop: 18, marginBottom: 28 }}>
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
                ) : (search ? filteredRecs.length === 0 : jobRecs.length === 0) ? (
                  <div style={{ textAlign: "center", fontSize: 16, color: "#aaa" }}>No job recommendations found.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                    {(search ? filteredRecs : jobRecs).map(rec => (
                      <div key={rec._id} style={{
                        background: "#fff",
                        borderRadius: 17,
                        boxShadow: "0 6px 24px 0 rgba(0,168,107,0.09)",
                        padding: "24px 17px",
                        display: "flex",
                        alignItems: "center",
                        gap: 20,
                        position: "relative",
                        marginBottom: expanded === rec._id ? 85 : 0,
                        transition: "box-shadow .16s"
                      }}>
                        <img
                          src={publicUrl}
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
                          onClick={() => this.handleExpand(rec._id)}
                          style={{
                            background: expanded === rec._id ? "#2ee4b8" : "#00a86b",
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
                          {expanded === rec._id ? "Hide Skills" : "Show Skills"}
                        </button>

                        {expanded === rec._id &&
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
