import React from 'react';
import { Link } from 'react-router-dom';
import ServiceSearchWidget from './ServiceSearchWidget';
import ServiceButtonWidget from './ServiceButtonWidget';
import ServiceSupportWidget from './ServiceSupportWidget';
import axios from 'axios';

export default class SingleGradeManagement extends React.Component {
  state = {
    image: null,
    loading: false,
    error: null,
    // new: server fields
    prediction: null,          // res.data.prediction
    healthStatus: null,        // res.data.health_status
    detailed: null,            // res.data.detailed_predictions
    modelInfo: null            // res.data.model_info
  };

  componentDidMount() {
    const $ = window.$;
    if ($ && $('.accordion-box').length) {
      $('.accordion-box').on('click', '.acc-btn', function () {
        const outerBox = $(this).parents('.accordion-box');
        const target = $(this).parents('.accordion');
        if (!$(this).hasClass('active')) {
          $(outerBox).find('.accordion .acc-btn').removeClass('active');
        }
        if ($(this).next('.acc-content').is(':visible')) return false;
        $(this).addClass('active');
        $(outerBox).children('.accordion').removeClass('active-block');
        $(outerBox).find('.accordion').children('.acc-content').slideUp(300);
        target.addClass('active-block');
        $(this).next('.acc-content').slideDown(300);
      });
    }
  }

  handleFileChange = (e) => {
    this.setState({
      image: e.target.files[0],
      error: null,
      prediction: null,
      healthStatus: null,
      detailed: null,
      modelInfo: null
    });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    if (!this.state.image) return;

    this.setState({ loading: true, error: null });

    const formData = new FormData();
    // IMPORTANT: the backend expects key name "image" (not "file")
    formData.append('image', this.state.image);

    try {
      const res = await axios.post('http://127.0.0.1:5000/predict-health', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const { prediction, health_status, detailed_predictions, model_info } = res.data || {};
      this.setState({
        loading: false,
        prediction: prediction || null,
        healthStatus: health_status || null,
        detailed: detailed_predictions || null,
        modelInfo: model_info || null
      });
    } catch (err) {
      this.setState({
        loading: false,
        error: 'Error analyzing image. Please try again.'
      });
    }
  };

  badgeStyle = (status) => {
    const base = {
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 600
    };
    if (!status) return base;
    const s = String(status).toLowerCase();
    if (s.includes('critical')) return { ...base, background: '#ffe6e6', color: '#b30000', border: '1px solid #ffb3b3' };
    if (s.includes('warning') || s.includes('moderate')) return { ...base, background: '#fff4e0', color: '#a45500', border: '1px solid #ffd9a8' };
    return { ...base, background: '#e9fff1', color: '#0b7a3e', border: '1px solid #bff0cf' };
  };

  render() {
    let publicUrl = process.env.PUBLIC_URL + '/';
    const { loading, error, prediction, healthStatus, detailed, modelInfo } = this.state;

    const confidencePct =
      prediction?.confidence !== undefined
        ? Number(prediction.confidence).toFixed(2)
        : prediction?.confidence_score !== undefined
        ? (Number(prediction.confidence_score) * 100).toFixed(2)
        : null;

    return (
      <>
        <section className="services-details">
          <div className="container">
            <div className="row">
              {/* Main Content */}
              <div className="col-xl-8">
                <div className="services-details__content">
                  <div className="services-details__content-img1">
                    <img src={publicUrl + 'assets/images/services/771.png'} alt="Vegetable Health Inspection" />
                  </div>

                  <div className="text-box1">
                    <h2>Vegetable Health Checker</h2>
                    <p className="text1">
                      Upload a photo and get an instant AI assessment of your crop’s health: <strong>Healthy</strong>,{' '}
                      <strong>Intermediate</strong>, or <strong>Rotten</strong>.
                    </p>
                    <ul>
                      <li>
                        <div className="icon"><span className="icon-tick" /></div>
                        <div className="text"><p>Form-data upload with real-time prediction</p></div>
                      </li>
                      <li>
                        <div className="icon"><span className="icon-tick" /></div>
                        <div className="text"><p>Actionable health status & recommendations</p></div>
                      </li>
                    </ul>
                  </div>

                  {/* Upload + Prediction */}
                  <div className="text-box2">
                    <h4>Try it now</h4>
                    <form onSubmit={this.handleSubmit} style={{ marginBottom: 24 }}>
                      <input type="file" accept="image/*" onChange={this.handleFileChange} required />
                      <button type="submit" className="btn btn-success" style={{ marginLeft: 8 }}>
                        {loading ? 'Analyzing...' : 'Check Health'}
                      </button>
                    </form>

                    {error && <div style={{ color: 'red', marginBottom: 10 }}>{error}</div>}

                    {this.state.image && (
                      <div style={{ marginBottom: 10 }}>
                        <img
                          src={URL.createObjectURL(this.state.image)}
                          alt="preview"
                          style={{ maxHeight: 180, borderRadius: 6, boxShadow: '0 2px 8px #d0e9c6' }}
                        />
                      </div>
                    )}

                    {(prediction || healthStatus) && (
                      <div
                        style={{
                          border: '1px solid #cfe9cf',
                          borderRadius: 8,
                          padding: 16,
                          marginTop: 10,
                          background: '#f8fff8'
                        }}
                      >
                        <h5 style={{ marginBottom: 12 }}>Result</h5>

                        {prediction && (
                          <div style={{ marginBottom: 12 }}>
                            <div style={{ fontSize: 14, marginBottom: 6 }}>
                              <strong>Prediction:</strong>{' '}
                              <span style={{ ...this.badgeStyle(prediction.class), marginLeft: 6 }}>
                                {prediction.class || '—'}
                              </span>
                            </div>
                            {confidencePct && (
                              <div style={{ fontSize: 14 }}>
                                <strong>Confidence:</strong> {confidencePct}%
                              </div>
                            )}
                          </div>
                        )}

                        {healthStatus && (
                          <div style={{ marginTop: 8 }}>
                            <div style={{ fontSize: 14, marginBottom: 6 }}>
                              <strong>Status:</strong>{' '}
                              <span style={{ ...this.badgeStyle(healthStatus.status), marginLeft: 6 }}>
                                {healthStatus.status}
                              </span>
                              {healthStatus.urgency_level && (
                                <span style={{ marginLeft: 8, ...this.badgeStyle(healthStatus.urgency_level) }}>
                                  {healthStatus.urgency_level}
                                </span>
                              )}
                            </div>
                            {healthStatus.recommendation && (
                              <div style={{ fontSize: 14, marginBottom: 4 }}>
                                <strong>Recommendation:</strong> {healthStatus.recommendation}
                              </div>
                            )}
                            {healthStatus.suggested_action && (
                              <div style={{ fontSize: 14 }}>
                                <strong>Suggested Action:</strong> {healthStatus.suggested_action}
                              </div>
                            )}
                          </div>
                        )}

                        {detailed && (
                          <div style={{ marginTop: 16 }}>
                            <details>
                              <summary style={{ cursor: 'pointer' }}>Show detailed probabilities</summary>
                              <table className="table" style={{ marginTop: 8 }}>
                                <thead>
                                  <tr>
                                    <th>Class</th>
                                    <th>Probability</th>
                                    <th>Percentage</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {Object.entries(detailed).map(([k, v]) => (
                                    <tr key={k}>
                                      <td>{k}</td>
                                      <td>{Number(v.probability).toFixed(4)}</td>
                                      <td>{Number(v.percentage).toFixed(2)}%</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </details>
                          </div>
                        )}

                        {modelInfo && (
                          <div style={{ marginTop: 8, fontSize: 12, opacity: 0.75 }}>
                            <em>
                              Model acc: {Number(modelInfo.accuracy * 100).toFixed(2)}% | Classes: {modelInfo.classes?.join(', ')}
                            </em>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="services-details__content-img2">
                    <img src={publicUrl + 'assets/images/services/772.png'} alt="Vegetable Health" />
                  </div>

                  {/* … keep the rest of your content unchanged … */}
                </div>
              </div>

              {/* Sidebar */}
              <div className="col-xl-4">
                <div className="sidebar">
                  <ServiceSearchWidget />
                  <div className="sidebar__single sidebar__category wow animated fadeInUp" data-wow-delay="0.2s">
                    <h3 className="sidebar__title">Other Services</h3>
                    <ul className="sidebar__category-list">
                      <li className="active">
                        <Link to={process.env.PUBLIC_URL + `/veggie-inspect`}>Veggie Inspector <span>Now</span></Link>
                      </li>
                      <li><Link to={process.env.PUBLIC_URL + `/crop-predict`}>Crop Prediction</Link></li>
                      <li><Link to={process.env.PUBLIC_URL + `/check-plant`}>Plant Health Checker</Link></li>
                      <li><Link to={process.env.PUBLIC_URL + `/job-seeker`}>Job Portal</Link></li>
                    </ul>
                  </div>
                  <ServiceButtonWidget />
                  <ServiceSupportWidget />
                </div>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }
}
