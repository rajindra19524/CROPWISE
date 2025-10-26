import React from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
  FaShoppingCart,
  FaSeedling,
  FaTractor,
  FaMapMarkerAlt,
  FaLanguage,
  FaCertificate,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle
} from 'react-icons/fa';

const SKILL_FIELDS = [
  { key: 'Education_Level', label: 'Education Level', icon: <FaCertificate /> },
  { key: 'Years_of_Experience', label: 'Years of Experience', icon: <FaClock /> },
  { key: 'Preferred_Task', label: 'Preferred Task', icon: <FaTractor /> },
  { key: 'Language', label: 'Language', icon: <FaLanguage /> },
  { key: 'Region', label: 'Region', icon: <FaMapMarkerAlt /> },
  { key: 'Physical_Fitness', label: 'Physical Fitness', icon: <FaCheckCircle /> },
  { key: 'Certification', label: 'Certification', icon: <FaCertificate /> },
  { key: 'Availability', label: 'Availability', icon: <FaClock /> },
  { key: 'Transport_Access', label: 'Transport Access', icon: <FaTractor /> },
  { key: 'Digital_Literacy', label: 'Digital Literacy', icon: <FaSeedling /> }
];

const DROPDOWN_OPTIONS = {
  Education_Level: ['Degree', 'A-Level', 'Secondary', 'Diploma', 'O-Level'],
  Years_of_Experience: Array.from({ length: 20 }, (_, i) => String(i)),
  Preferred_Task: [
    'Harvesting',
    'Irrigation',
    'Pesticide Application',
    'Planting',
    'Tractor Driving',
    'Weeding'
  ],
  Language: ['English', 'Sinhala', 'Tamil', 'Sinhala + English', 'Tamil + English'],
  Region: [
    'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
    'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
    'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
    'Matale', 'Matara', 'Moneragala', 'Mullaitivu', 'Nuwara Eliya',
    'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
  ],
  Physical_Fitness: ['Fit', 'Average', 'Not Fit'],
  Certification: ['None', 'Agri Diploma', 'Irrigation Training', 'Pesticide Training', 'Tractor License'],
  Availability: ['Full-time', 'Part-time', 'Seasonal'],
  Transport_Access: ['Yes', 'No'],
  Digital_Literacy: ['High', 'Medium', 'Low']
};

// A warm, farm-inspired theme
const COLORS = {
  bgFrom: '#f1f8f4',
  bgTo: '#e7f1ea',
  card: '#ffffff',
  text: '#1d2a2b',
  subText: '#5a6b66',
  primary: '#1e8856',
  primarySoft: '#dff3e8',
  primaryDark: '#166648',
  accent: '#a36d2f',
  border: '#e2ece7',
  chipBg: '#eef7f1',
  chipText: '#176a49',
  danger: '#e45656',
  warning: '#bb8300'
};

export default class Profile extends React.Component {
  state = {
    user: null,
    loading: true,
    error: null,
    skills: [],
    skillsLoading: false,
    showSkillModal: false,
    skillForm: {},
    skillSubmitting: false,
    skillError: null,
    showPurchasePopup: false,
    purchaseHistory: [],
    purchaseLoading: false,
    purchaseError: null
  };

  async componentDidMount() {
    await this.fetchUser();
    await this.fetchSkills();
  }

  // ——— Utility: derive human message from axios error ———
  getAxiosErrorMessage = (err) => {
    try {
      if (err?.response) {
        const { status, statusText, data } = err.response;
        let serverMsg = '';
        if (typeof data === 'string') serverMsg = data;
        else if (data && typeof data === 'object') {
          serverMsg =
            data.message ||
            data.error ||
            data.detail ||
            data.title ||
            (Array.isArray(data.errors)
              ? data.errors.map((e) => e?.msg || e?.message || String(e)).join(', ')
              : typeof data.errors === 'object'
              ? Object.values(data.errors).flat().join(', ')
              : '');
          if (!serverMsg) serverMsg = JSON.stringify(data);
        }
        return `${status} ${statusText}${serverMsg ? ` — ${serverMsg}` : ''}`;
      }
      return err?.message || 'Unknown error';
    } catch {
      return err?.message || 'Unknown error';
    }
  };

  fetchUser = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const userId = user._id;
      const res = await axios.get(`http://localhost:5000/api/users/${userId}`);
      this.setState({ user: res.data, loading: false, error: null });
    } catch (err) {
      this.setState({ error: this.getAxiosErrorMessage(err), loading: false });
    }
  };

  fetchSkills = async () => {
    this.setState({ skillsLoading: true });
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const userId = user._id;
      const res = await axios.get(`http://localhost:5000/api/userskills/user/${userId}`);
      this.setState({ skills: res.data, skillsLoading: false });
    } catch (err) {
      this.setState({ skills: [], skillsLoading: false });
    }
  };

  openPurchasePopup = async () => {
    this.setState({ showPurchasePopup: true, purchaseLoading: true, purchaseError: null, purchaseHistory: [] });
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const res = await axios.get(`http://localhost:5000/api/purchases/user/${user._id}`);
      this.setState({ purchaseHistory: res.data, purchaseLoading: false });
    } catch (err) {
      this.setState({ purchaseLoading: false, purchaseError: this.getAxiosErrorMessage(err) });
    }
  };

  closePurchasePopup = () => {
    this.setState({ showPurchasePopup: false, purchaseHistory: [], purchaseError: null });
  };

  openSkillModal = () => {
    this.setState({ showSkillModal: true, skillForm: {}, skillError: null });
  };

  closeSkillModal = () => {
    this.setState({ showSkillModal: false, skillForm: {}, skillError: null });
  };

  handleSkillChange = (e) => {
    this.setState({
      skillForm: {
        ...this.state.skillForm,
        [e.target.name]: e.target.value
      }
    });
  };

  // Save skills ONLY (no job prediction / no recommended job updates)
  handleSkillSubmit = async (e) => {
    e.preventDefault();
    this.setState({ skillSubmitting: true, skillError: null });

    try {
      const users = JSON.parse(localStorage.getItem('user'));
      const userId = users._id;
      const token = localStorage.getItem('token');

      await axios.post(
        `http://localhost:5000/api/userskills/`,
        {
          ...this.state.skillForm,
          userid: userId
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      this.setState({ skillSubmitting: false, showSkillModal: false });
      await this.fetchSkills();

      Swal.fire({
        icon: 'success',
        title: 'Skills saved',
        text: 'Your skills were saved successfully.',
        confirmButtonColor: COLORS.primary
      });
    } catch (err) {
      const msg = this.getAxiosErrorMessage(err);
      this.setState({ skillSubmitting: false, skillError: msg });
      Swal.fire({ icon: 'error', title: 'Error', text: msg, confirmButtonColor: COLORS.primary });
    }
  };

  renderChip = (text, tone = 'ok') => {
    const tones = {
      ok: { bg: COLORS.chipBg, color: COLORS.chipText, border: COLORS.border },
      warn: { bg: '#fff8e6', color: COLORS.warning, border: '#ffe9bd' },
      danger: { bg: '#ffeaea', color: COLORS.danger, border: '#ffd1d1' }
    };
    const t = tones[tone] || tones.ok;
    return (
      <span
        style={{
          display: 'inline-block',
          background: t.bg,
          color: t.color,
          border: `1px solid ${t.border}`,
          borderRadius: 999,
          fontWeight: 800,
          padding: '6px 12px',
          letterSpacing: 0.2,
          fontSize: 13
        }}
      >
        {text}
      </span>
    );
  };

  renderSkeleton = (h = 14, w = '100%', br = 8) => (
    <div className="shimmer" style={{ height: h, width: w, borderRadius: br, background: '#eaf3ee' }} />
  );

  render() {
    const {
      user,
      loading,
      error,
      skills,
      skillsLoading,
      showSkillModal,
      skillForm,
      skillSubmitting,
      skillError
    } = this.state;

    const publicUrl = process.env.PUBLIC_URL + '/assets/images/555.png';

    return (
      <div
        style={{
          minHeight: '100vh',
          background: `linear-gradient(135deg, ${COLORS.bgFrom} 0%, ${COLORS.bgTo} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '18px'
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            gap: 32,
            background: COLORS.card,
            borderRadius: 28,
            boxShadow: '0 12px 40px rgba(22, 102, 72, 0.12)',
            padding: '34px 32px',
            width: '100%',
            maxWidth: 1060,
            margin: '14px 0'
          }}
          className="profile-main-flex"
        >
          {/* LEFT: avatar + quick info */}
          <div style={{ flexShrink: 0, width: 260, minWidth: 220 }}>
            <div
              style={{
                background: '#f4faf6',
                border: `1px solid ${COLORS.border}`,
                borderRadius: 22,
                padding: 18,
                textAlign: 'center',
                position: 'relative'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  background: COLORS.primarySoft,
                  color: COLORS.primary,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 999,
                  padding: '6px 10px',
                  fontWeight: 800,
                  fontSize: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}
                title="Farmer profile"
              >
                <FaSeedling /> Farmer
              </div>

              <img
                src={publicUrl}
                alt="Profile"
                style={{
                  width: 132,
                  height: 132,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  boxShadow: '0 8px 24px rgba(16, 96, 64, 0.18)',
                  marginBottom: 14,
                  border: '5px solid #fff'
                }}
              />
              <div style={{ fontWeight: 900, fontSize: 22, color: COLORS.text }}>
                {user ? `${user.firstname} ${user.lastname}` : ''}
              </div>
              <div style={{ color: COLORS.subText, fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                {user?.usertypeid?.usertype || <span style={{ opacity: 0.6 }}>—</span>}
              </div>

              <div style={{ marginTop: 12 }}>
                {user &&
                  this.renderChip(
                    user.status === 'active' ? 'Active' : 'Inactive',
                    user.status === 'active' ? 'ok' : 'danger'
                  )}
              </div>

              <button
                style={{
                  marginTop: 16,
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  background: COLORS.primary,
                  color: '#fff',
                  border: 'none',
                  padding: '12px 16px',
                  borderRadius: 12,
                  fontSize: 16,
                  fontWeight: 800,
                  boxShadow: '0 8px 20px rgba(30,136,86,0.22)',
                  cursor: 'pointer'
                }}
                onClick={this.openPurchasePopup}
                onMouseOver={(e) => (e.currentTarget.style.background = COLORS.primaryDark)}
                onMouseOut={(e) => (e.currentTarget.style.background = COLORS.primary)}
              >
                <FaShoppingCart style={{ fontSize: 18 }} /> Purchases
              </button>

              {/* Show only if backend has a value. If you prefer, set to "None" server-side. */}
              {user?.recomendedJob && (
                <div style={{ marginTop: 12 }}>{this.renderChip(`Recommended: ${user.recomendedJob}`)}</div>
              )}
            </div>
          </div>

          {/* RIGHT: details & skills */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <FaSeedling style={{ color: COLORS.primary }} />
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: COLORS.text,
                  letterSpacing: 0.2
                }}
              >
                My Farm Profile
              </div>
            </div>

            {/* PROFILE CARD */}
            <div
              style={{
                background: '#fff',
                border: `1px solid ${COLORS.border}`,
                borderRadius: 18,
                padding: '18px 18px 10px',
                marginBottom: 18,
                boxShadow: '0 6px 20px rgba(0,0,0,0.04)'
              }}
            >
              {loading ? (
                <div style={{ display: 'grid', gap: 10 }}>
                  {this.renderSkeleton(18, '60%')}
                  {this.renderSkeleton(14, '100%')}
                  {this.renderSkeleton(14, '100%')}
                  {this.renderSkeleton(14, '70%')}
                </div>
              ) : error ? (
                <div style={{ color: COLORS.danger, fontWeight: 700 }}>
                  <FaExclamationCircle style={{ marginRight: 6 }} /> {error}
                </div>
              ) : (
                user && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <ProfileRow label="Username" value={user.username} />
                    <ProfileRow label="Email" value={user.email} />
                    <ProfileRow label="Address" value={user.address} />
                    <ProfileRow label="Contact" value={user.contactNumber} />
                    <ProfileRow label="Gender" value={user.gender} />
                    <ProfileRow label="Age" value={user.age} />
                    <ProfileRow label="Status" value={user.status} valueStyle={{ fontWeight: 800 }} />
                  </div>
                )
              )}
            </div>

            {/* SKILLS */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10
              }}
            >
              <div
                style={{
                  fontWeight: 800,
                  fontSize: 18,
                  color: COLORS.text
                }}
              >
                Skills & Experience
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {(!skills || skills.length === 0) && (
                  <button
                    onClick={this.openSkillModal}
                    style={{
                      background: COLORS.primary,
                      color: '#fff',
                      border: 'none',
                      padding: '10px 14px',
                      borderRadius: 10,
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    Add Skills
                  </button>
                )}
              </div>
            </div>

            {skillsLoading ? (
              <div style={{ display: 'grid', gap: 8 }}>
                {this.renderSkeleton(16)}
                {this.renderSkeleton(16)}
                {this.renderSkeleton(16, '80%')}
              </div>
            ) : skills && skills.length > 0 ? (
              <div
                style={{
                  background: '#fff',
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 16,
                  padding: '10px 14px',
                  boxShadow: '0 6px 14px rgba(0,0,0,0.04)'
                }}
              >
                <table
                  style={{
                    width: '100%',
                    fontSize: 15.2,
                    borderCollapse: 'separate',
                    borderSpacing: '0 6px'
                  }}
                >
                  <tbody>
                    {SKILL_FIELDS.map((f) =>
                      skills[0][f.key] ? (
                        <tr key={f.key} style={{ background: '#f8fbf9', borderRadius: 8 }}>
                          <td
                            style={{
                              color: COLORS.subText,
                              width: 220,
                              padding: '10px 12px',
                              fontWeight: 700,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10
                            }}
                          >
                            <span style={{ color: COLORS.primary }}>{f.icon}</span> {f.label}
                          </td>
                          <td
                            style={{
                              fontWeight: 800,
                              padding: '10px 12px',
                              color: COLORS.text,
                              background: '#fff',
                              border: `1px solid ${COLORS.border}`,
                              borderRadius: 8
                            }}
                          >
                            {skills[0][f.key]}
                          </td>
                        </tr>
                      ) : null
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div
                style={{
                  marginTop: 8,
                  background: '#f6fbf7',
                  border: `1px dashed ${COLORS.border}`,
                  padding: 16,
                  borderRadius: 14,
                  textAlign: 'center'
                }}
              >
                <div style={{ fontWeight: 800, color: COLORS.subText, marginBottom: 10 }}>
                  Add your skills to complete your profile
                </div>
                <button
                  style={{
                    background: COLORS.primary,
                    color: '#fff',
                    border: 'none',
                    padding: '12px 18px',
                    borderRadius: 10,
                    fontSize: 16,
                    fontWeight: 900,
                    cursor: 'pointer',
                    boxShadow: '0 8px 20px rgba(30,136,86,0.18)'
                  }}
                  onClick={this.openSkillModal}
                >
                  <FaSeedling style={{ marginRight: 8 }} /> Add Skills
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Skill Modal */}
        {showSkillModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(30, 60, 40, 0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              animation: 'fadeInBg 0.2s'
            }}
          >
            <div
              style={{
                background: '#fff',
                borderRadius: 18,
                padding: '22px 18px 16px',
                minWidth: 280,
                maxWidth: 520,
                width: '96vw',
                boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
                overflowY: 'auto',
                maxHeight: '94vh',
                border: `1px solid ${COLORS.border}`,
                animation: 'popInModal 0.22s'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10
                }}
              >
                <div style={{ fontWeight: 900, fontSize: 20, color: COLORS.text }}>
                  Add Your Skills
                </div>
                <button
                  onClick={this.closeSkillModal}
                  style={{
                    border: 'none',
                    background: '#f3f7f5',
                    color: COLORS.text,
                    fontSize: 20,
                    fontWeight: 900,
                    cursor: 'pointer',
                    borderRadius: 10,
                    width: 34,
                    height: 34
                  }}
                  title="Close"
                >
                  ×
                </button>
              </div>

              <form onSubmit={this.handleSkillSubmit}>
                {SKILL_FIELDS.map((f) => (
                  <div key={f.key} style={{ marginBottom: 12 }}>
                    <label
                      style={{
                        color: COLORS.text,
                        fontSize: 14,
                        fontWeight: 800,
                        marginBottom: 6,
                        display: 'block'
                      }}
                    >
                      {f.label}
                    </label>
                    <select
                      name={f.key}
                      value={skillForm[f.key] || ''}
                      onChange={this.handleSkillChange}
                      required
                      style={{
                        width: '100%',
                        padding: '12px 12px',
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 10,
                        fontSize: 15,
                        outline: 'none',
                        background: '#fbfdfc',
                        fontWeight: 700
                      }}
                    >
                      <option value="">Select {f.label}</option>
                      {(DROPDOWN_OPTIONS[f.key] || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}

                {skillError && (
                  <div
                    style={{
                      color: COLORS.danger,
                      fontSize: 14,
                      textAlign: 'center',
                      marginBottom: 8
                    }}
                  >
                    {skillError}
                  </div>
                )}

                <div style={{ display: 'flex', marginTop: 12, gap: 10 }}>
                  <button
                    type="submit"
                    disabled={skillSubmitting}
                    style={{
                      flex: 1,
                      padding: '12px 0',
                      background: COLORS.primary,
                      color: '#fff',
                      border: 'none',
                      borderRadius: 10,
                      fontWeight: 900,
                      fontSize: 16,
                      cursor: 'pointer',
                      boxShadow: '0 10px 22px rgba(30,136,86,0.18)'
                    }}
                  >
                    {skillSubmitting ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={this.closeSkillModal}
                    style={{
                      flex: 1,
                      padding: '12px 0',
                      background: '#f5f7f6',
                      color: COLORS.text,
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 10,
                      fontWeight: 900,
                      fontSize: 16,
                      cursor: 'pointer'
                    }}
                    disabled={skillSubmitting}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global CSS: shimmer + animations */}
        <style>{`
          .shimmer { background: linear-gradient(90deg, #eaf3ee 25%, #f4faf6 37%, #eaf3ee 63%); background-size: 400% 100%; animation: shimmer 1.4s ease infinite; }
          @keyframes shimmer { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
          @keyframes fadeInBg { 0% { background: rgba(30,60,40,0.01); } 100% { background: rgba(30,60,40,0.28); } }
          @keyframes popInModal { 0% { transform: scale(0.94) translateY(22px); opacity: 0; } 100% { transform: scale(1) translateY(0); opacity: 1; } }
          @media (max-width: 900px) { .profile-main-flex { flex-direction: column !important; gap: 22px !important; padding: 0 !important; margin: 10px 0 !important; } }
        `}</style>

        {/* Purchase popup */}
        {this.state.showPurchasePopup && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(24,44,77,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999
            }}
          >
            <div
              style={{
                background: '#fff',
                borderRadius: 20,
                padding: '0 0 14px 0',
                minWidth: 330,
                maxWidth: 720,
                width: '95vw',
                maxHeight: '82vh',
                overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
                display: 'flex',
                flexDirection: 'column',
                animation: 'popInModal 0.2s',
                border: `1px solid ${COLORS.border}`
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '18px 24px',
                  background:
                    'linear-gradient(90deg, rgba(30,136,86,1) 0%, rgba(46,182,125,1) 100%)',
                  borderRadius: '20px 20px 0 0',
                  boxShadow: '0 1px 0 #d6f5e8'
                }}
              >
                <div
                  style={{
                    fontWeight: 900,
                    fontSize: 20,
                    color: '#fff',
                    letterSpacing: 0.15,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10
                  }}
                >
                  <span
                    style={{
                      background: '#ffffff22',
                      color: '#fff',
                      padding: '6px 10px',
                      borderRadius: 8
                    }}
                  >
                    <FaShoppingCart />
                  </span>
                  Purchase History
                </div>
                <button
                  onClick={this.closePurchasePopup}
                  style={{
                    border: 'none',
                    background: '#ffffff22',
                    color: '#fff',
                    fontSize: 20,
                    fontWeight: 900,
                    cursor: 'pointer',
                    borderRadius: 10,
                    width: 36,
                    height: 36
                  }}
                  title="Close"
                >
                  ×
                </button>
              </div>

              {/* Body */}
              <div style={{ flex: 1, padding: '16px 18px', overflowY: 'auto' }}>
                {this.state.purchaseLoading ? (
                  <div
                    style={{
                      color: COLORS.primary,
                      fontWeight: 700,
                      textAlign: 'center',
                      margin: '24px 0'
                    }}
                  >
                    Loading…
                  </div>
                ) : this.state.purchaseError ? (
                  <div
                    style={{
                      color: COLORS.danger,
                      fontWeight: 700,
                      textAlign: 'center',
                      margin: '24px 0'
                    }}
                  >
                    {this.state.purchaseError}
                  </div>
                ) : this.state.purchaseHistory.length === 0 ? (
                  <div
                    style={{
                      color: COLORS.subText,
                      fontSize: 16,
                      textAlign: 'center',
                      margin: '28px 0',
                      fontWeight: 700
                    }}
                  >
                    <FaShoppingCart style={{ opacity: 0.22, fontSize: 42, marginBottom: -6 }} />
                    <br />
                    No purchases found.
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table
                      style={{
                        width: '100%',
                        fontSize: 15,
                        borderCollapse: 'separate',
                        borderSpacing: '0 8px',
                        minWidth: 560
                      }}
                      className="purchase-history-popup-table"
                    >
                      <thead>
                        <tr style={{ background: '#f3fbf7' }}>
                          <th
                            style={{
                              padding: '10px 10px',
                              fontWeight: 900,
                              color: COLORS.primary,
                              textAlign: 'left'
                            }}
                          >
                            Crop
                          </th>
                          <th style={{ padding: '10px 10px', fontWeight: 900, color: COLORS.primary }}>
                            Image
                          </th>
                          <th style={{ padding: '10px 10px', fontWeight: 900, color: COLORS.primary }}>
                            Grade
                          </th>
                          <th style={{ padding: '10px 10px', fontWeight: 900, color: COLORS.primary }}>
                            Qty (kg)
                          </th>
                          <th style={{ padding: '10px 10px', fontWeight: 900, color: COLORS.primary }}>
                            Total (Rs)
                          </th>
                          <th style={{ padding: '10px 10px', fontWeight: 900, color: COLORS.primary }}>
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {this.state.purchaseHistory.map((p) => (
                          <tr
                            key={p._id}
                            style={{
                              background: '#ffffff',
                              borderRadius: 10,
                              boxShadow: '0 2px 10px rgba(30,136,86,0.08)'
                            }}
                          >
                            <td style={{ padding: '10px 10px', fontWeight: 900, color: COLORS.text }}>
                              {p.cropid?.cropname || '-'}
                            </td>
                            <td style={{ padding: '10px 10px', textAlign: 'center' }}>
                              {p.cropid?.images?.[0] ? (
                                <img
                                  src={p.cropid.images[0]}
                                  alt="crop"
                                  style={{
                                    width: 52,
                                    height: 40,
                                    objectFit: 'cover',
                                    borderRadius: 8,
                                    border: `1px solid ${COLORS.border}`,
                                    boxShadow: '0 1px 4px #0ecc8322'
                                  }}
                                />
                              ) : (
                                '-'
                              )}
                            </td>
                            <td style={{ padding: '10px 10px', fontWeight: 800, color: COLORS.primary }}>
                              {p.cropid?.gradinglevel || '-'}
                            </td>
                            <td
                              style={{
                                padding: '10px 10px',
                                color: '#197',
                                fontWeight: 800,
                                textAlign: 'center'
                              }}
                            >
                              {p.totalkg}
                            </td>
                            <td
                              style={{
                                padding: '10px 10px',
                                color: '#094',
                                fontWeight: 900,
                                textAlign: 'center'
                              }}
                            >
                              {p.totalprice}
                            </td>
                            <td style={{ padding: '10px 10px', textAlign: 'center' }}>
                              {p.status ? (
                                <span
                                  style={{
                                    background: p.status === 'Pending' ? '#fff6e5' : '#e8fbf2',
                                    color: p.status === 'Pending' ? COLORS.warning : COLORS.primary,
                                    padding: '6px 12px',
                                    borderRadius: 999,
                                    fontWeight: 900,
                                    border: `1px solid ${COLORS.border}`
                                  }}
                                >
                                  {p.status}
                                </span>
                              ) : (
                                '-'
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}

function ProfileRow({ label, value, valueStyle }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '160px 1fr',
        background: '#fbfdfc',
        border: `1px solid ${COLORS.border}`,
        padding: '10px 12px',
        borderRadius: 12,
        alignItems: 'center'
      }}
    >
      <div style={{ color: COLORS.subText, fontWeight: 700 }}>{label}</div>
      <div style={{ color: COLORS.text, fontWeight: 700, ...valueStyle }}>{value}</div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '150px 1fr',
        background: '#fff',
        border: `1px solid ${COLORS.border}`,
        padding: '10px 12px',
        borderRadius: 10,
        alignItems: 'center'
      }}
    >
      <div style={{ color: COLORS.subText, fontWeight: 700 }}>{label}</div>
      <div style={{ color: COLORS.text, fontWeight: 800 }}>{value ?? '-'}</div>
    </div>
  );
}
