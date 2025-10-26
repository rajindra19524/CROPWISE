import React from 'react';
import { Link } from 'react-router-dom';

export default class AboutThree extends React.Component {
    componentDidMount() {
        const $ = window.$;

        if ($('.count-bar').length) {
            $('.count-bar').appear(function () {
                var el = $(this);
                var percent = el.data('percent');
                $(el).css('width', percent).addClass('counted');
            }, {
                accY: -50
            });
        }

        if ($(".odometer").length) {
            var odo = $(".odometer");
            odo.each(function () {
                $(this).appear(function () {
                    var countNumber = $(this).attr("data-count");
                    $(this).html(countNumber);
                });
            });
        }
    }
    render() {
        let publicUrl = process.env.PUBLIC_URL + '/'
        return (
            <>
                <section className="about-three">
                    <div className="about-three__bg" style={{ backgroundImage: 'url(' + publicUrl + 'assets/images/backgrounds/plant.jpg)' }}></div>
                    <div className="container">
                        <div className="row">

                            {/* Start About Three Counter */}
                            <div className="col-xl-2 col-lg-3 col-md-4">
                                <div className="about-three__counter">
                                    <ul>
                                        <li>
                                            <h2><span className="odometer" data-count="95">00</span>%</h2>
                                            <h3>Job Matching Accuracy</h3>
                                            <p>AI matches users to <br /> the best agro jobs.</p>
                                        </li>
                                        <li>
                                            <h2><span className="odometer" data-count="100">00</span>%</h2>
                                            <h3>User Satisfaction</h3>
                                            <p>Connect with <br /> top-rated employers.</p>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            {/* End About Three Counter */}

                            {/* Start About Three Img */}
                            <div className="col-xl-4 col-lg-5 col-md-7">
                                <div className="about-three__img">
                                    <div className="about-three__img-shape1">
                                        <img src={publicUrl + "assets/images/shapes/about-v3-shape1.png"} alt="#" />
                                    </div>
                                    <div className="inner">
                                        <img src={publicUrl + "assets/images/about/abt3.png"} alt="#" />
                                    </div>
                                </div>
                            </div>
                            {/* End About Three Img */}

                            {/* Start About Three Content */}
                            <div className="col-xl-6">
                                <div className="about-three__content">
                                    <div className="sec-title-three">
                                        <div className="sec-title-three__tagline">
                                            <h6>Agro Career Match</h6>
                                        </div>
                                        <h2 className="sec-title-three__title">
                                            Find Your <br /> Perfect Agro <br /> Career Match
                                        </h2>
                                    </div>

                                    <div className="about-three__content-text1">
                                        <p>
                                            Discover your next role in agriculture with our smart job search and AI recommendations.
                                            Add your skills, and let our system suggest the ideal job for you in the agri-industry.
                                        </p>
                                    </div>

                                    <div className="about-three__content-text2">
                                        <div className="row">
                                            <div className="col-xl-12 col-lg-12 col-md-12">
                                                <div className="single-box">
                                                    <ul>
                                                        <li>
                                                            <h4><span className="icon-tick"></span>Search and filter agro jobs with ease</h4>
                                                        </li>
                                                        <li>
                                                            <h4><span className="icon-tick"></span>Get AI-based job recommendations tailored to you</h4>
                                                        </li>
                                                        <li>
                                                            <h4><span className="icon-tick"></span>Contact and hire candidates directly</h4>
                                                        </li>
                                                    </ul>
                                                    {/* Button to Career Page */}
                                                    <div style={{ marginTop: '32px' }}>
                                                        <Link 
                                                            to="/Add-seeker" 
                                                            style={{
                                                                background: '#4CAF50',
                                                                color: '#fff',
                                                                padding: '13px 32px',
                                                                borderRadius: '28px',
                                                                fontWeight: '600',
                                                                textDecoration: 'none',
                                                                display: 'inline-block',
                                                                fontSize: '16px',
                                                                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                                                letterSpacing: '0.5px',
                                                                transition: 'background 0.2s'
                                                            }}
                                                            onMouseOver={e => e.target.style.background = '#388E3C'}
                                                            onMouseOut={e => e.target.style.background = '#4CAF50'}
                                                        >
                                                            Start Your Agro Career Search
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                            {/* End About Three Content */}
                        </div>
                    </div>
                </section>
            </>
        )
    }
}
