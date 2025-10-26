import React from 'react';
import { Link } from 'react-router-dom';
import ServiceSearchWidget from './ServiceSearchWidget';
import ServiceButtonWidget from './ServiceButtonWidget';
import ServiceSupportWidget from './ServiceSupportWidget';
import axios from 'axios';

export default class PlantCheckerSection extends React.Component {
    state = {
        image: null,
        prediction: null,
        loading: false,
        error: null
    };

    componentDidMount() {
        const $ = window.$;
        if ($('.accordion-box').length) {
            $(".accordion-box").on('click', '.acc-btn', function () {
                var outerBox = $(this).parents('.accordion-box');
                var target = $(this).parents('.accordion');
                if ($(this).hasClass('active') !== true) {
                    $(outerBox).find('.accordion .acc-btn').removeClass('active');
                }
                if ($(this).next('.acc-content').is(':visible')) {
                    return false;
                } else {
                    $(this).addClass('active');
                    $(outerBox).children('.accordion').removeClass('active-block');
                    $(outerBox).find('.accordion').children('.acc-content').slideUp(300);
                    target.addClass('active-block');
                    $(this).next('.acc-content').slideDown(300);
                }
            });
        }
    }

    handleFileChange = (e) => {
        this.setState({ image: e.target.files[0], prediction: null, error: null });
    }

    handleSubmit = async (e) => {
        e.preventDefault();
        this.setState({ loading: true, prediction: null, error: null });

        const formData = new FormData();
        formData.append('file', this.state.image);

        try {
            const res = await axios.post('http://127.0.0.1:5000/predict-image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            this.setState({ prediction: res.data, loading: false });
        } catch (err) {
            this.setState({ error: 'Error analyzing image. Please try again.', loading: false });
        }
    }

    render() {
        let publicUrl = process.env.PUBLIC_URL + '/';
        const { prediction, loading, error } = this.state;

        return (
            <>
                <section className="services-details">
                    <div className="container">
                        <div className="row">
                            {/* Main Content */}
                            <div className="col-xl-8">
                                <div className="services-details__content">

                                    <div className="services-details__content-img1">
                                        <img src={publicUrl + "assets/images/services/774.png"} alt="Plant Health Inspection" />
                                    </div>

                                    <div className="text-box1">
                                        <h2>Plant Leaf Health Checker</h2>
                                        <p className="text1">
                                            Diagnose plant leaf diseases instantly with our AI-powered tool!
                                            Upload a clear photo of a leaf and discover if your plant is healthy or at risk.
                                        </p>
                                        <p className="text2">
                                            Ideal for gardeners, farmers, or anyone who cares about plant health.
                                            Get instant results, disease details, prevention advice, and proven solutions right at your fingertips.
                                        </p>
                                        <ul>
                                            <li>
                                                <div className="icon"><span className="icon-tick"></span></div>
                                                <div className="text">
                                                    <p>Quick image upload & instant plant disease detection</p>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="icon"><span className="icon-tick"></span></div>
                                                <div className="text">
                                                    <p>Detects common leaf diseases, gives prevention and treatment tips</p>
                                                </div>
                                            </li>
                                        </ul>
                                    </div>

                                    {/* Image Upload + Prediction UI */}
                                    <div className="text-box2">
                                        <h4>Try it now!</h4>
                                        <form onSubmit={this.handleSubmit} style={{ marginBottom: 24 }}>
                                            <input type="file" accept="image/*" onChange={this.handleFileChange} required />
                                            <button type="submit" className="btn btn-success" style={{ marginLeft: 8 }}>
                                                {loading ? 'Analyzing...' : 'Check Leaf Health'}
                                            </button>
                                        </form>

                                        {error && <div style={{ color: 'red', marginBottom: 10 }}>{error}</div>}
                                        {this.state.image && (
                                            <div style={{ marginBottom: 10 }}>
                                                <img
                                                    src={URL.createObjectURL(this.state.image)}
                                                    alt="Leaf Preview"
                                                    style={{ maxHeight: 180, borderRadius: 6, boxShadow: "0 2px 8px #d0e9c6" }}
                                                />
                                            </div>
                                        )}
                                        {prediction &&
                                            <div style={{ border: '1px solid #5cb85c', borderRadius: 8, padding: 16, marginTop: 10, background: '#f8fff8' }}>
                                                <h5>Diagnosis Result</h5>
                                                <p>
                                                    <strong>Status:</strong> {prediction.label} <br />
                                                    {prediction.label === "Healthy" ? (
                                                        <span style={{ color: "#28a745" }}>Your plant is healthy! 🌱</span>
                                                    ) : (
                                                        <>
                                                            <strong>Disease:</strong> {prediction.label}<br />
                                                            <strong>Prevention:</strong> {prediction.prevention}<br />
                                                            <strong>Solution:</strong> {prediction.solution}<br />
                                                        </>
                                                    )}
                                                    <br />
                                                    <strong>Land/Plant Info:</strong> {prediction.land_specs}
                                                </p>
                                            </div>
                                        }
                                    </div>

                                    <div className="services-details__content-img2">
                                        <img src={publicUrl + "assets/images/services/775.png"} alt="Leaf Grading" />
                                    </div>

                                    <div className="text-box3">
                                        <p className="text1">
                                            Our AI model is trained on thousands of real leaf images and disease cases, delivering accurate plant health analysis wherever you are.
                                        </p>
                                        <p className="text2">
                                            No more guesswork—protect your plants early and effectively. Start by uploading a photo of your plant leaf above!
                                        </p>
                                    </div>

                                    <div className="text-box4">
                                        <div className="img-box">
                                            <img src={publicUrl + "assets/images/services/776.png"} alt="AI Plant System" />
                                        </div>
                                        <div className="content-box">
                                            <p>
                                                Benefits of the Plant Leaf Health Checker:
                                            </p>
                                            <ul>
                                                <li>
                                                    <div className="icon"><span className="icon-tick"></span></div>
                                                    <div className="text"><p>Detect diseases before they spread</p></div>
                                                </li>
                                                <li>
                                                    <div className="icon"><span className="icon-tick"></span></div>
                                                    <div className="text"><p>Smart prevention and solution recommendations</p></div>
                                                </li>
                                                <li>
                                                    <div className="icon"><span className="icon-tick"></span></div>
                                                    <div className="text"><p>Easy to use—just upload a photo, get instant insight</p></div>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>

                                    <div className="text-box5">
                                        <p>
                                            Keep your plants healthy and thriving—let our Plant Leaf Health Checker be your green thumb companion!
                                        </p>
                                    </div>

                                    {/* FAQ Section */}
                                    <div className="faq-two__accordion faq-two__accordion--services">
                                        <ul className="accordion-box">
                                            <li className="accordion block">
                                                <div className="acc-btn">
                                                    <div className="icon-outer"><i className="icon-plus-1"></i></div>
                                                    <h3>How accurate is the diagnosis?</h3>
                                                </div>
                                                <div className="acc-content">
                                                    <p>
                                                        Our engine uses cutting-edge AI trained on vast plant disease datasets for real-world accuracy. Still, always double-check for critical crops!
                                                    </p>
                                                </div>
                                            </li>
                                            <li className="accordion block active-block">
                                                <div className="acc-btn active">
                                                    <div className="icon-outer"><i className="icon-plus-1"></i></div>
                                                    <h3>Which plant species are supported?</h3>
                                                </div>
                                                <div className="acc-content current">
                                                    <p>
                                                        Most common crop and garden plants are supported. For rare species, use clear close-up leaf photos for best results.
                                                    </p>
                                                </div>
                                            </li>
                                            <li className="accordion block">
                                                <div className="acc-btn">
                                                    <div className="icon-outer"><i className="icon-plus-1"></i></div>
                                                    <h3>Can I use this on my phone?</h3>
                                                </div>
                                                <div className="acc-content">
                                                    <p>
                                                        Yes! Easily snap a leaf photo on your mobile and upload for instant disease check.
                                                    </p>
                                                </div>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            {/* Sidebar */}
                            <div className="col-xl-4">
                                <div className="sidebar">
                                    <ServiceSearchWidget />
                                    <div className="sidebar__single sidebar__category wow animated fadeInUp" data-wow-delay="0.2s">
                                        <h3 className="sidebar__title">Other Services</h3>
                                        <ul className="sidebar__category-list">
                                            <li><Link to={process.env.PUBLIC_URL + `/veggie-inspect`}>Veggie Inspector</Link></li>
                                            <li><Link to={process.env.PUBLIC_URL + `/crop-predict`}>Crop Prediction</Link></li>
                                            <li className="active"><Link to={process.env.PUBLIC_URL + `/check-plant`}>Plant Health Checker <span>Now</span></Link></li>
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
