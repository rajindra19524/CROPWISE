import React from 'react';

export default class AboutTwo extends React.Component {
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
                <section className="about-two">
                    <div className="about-two__bg" style={{ backgroundImage: 'url(' + publicUrl + 'assets/images/backgrounds/about-v2-bg.png)' }}></div>
                    <div className="container">
                        <div className="row">
                            {/* Start About Two Img */}
                            <div className="col-xl-6">
                                <div className="about-two__img">
                                    <div className="about-two__img1">
                                        <img src={publicUrl + "assets/images/about/471.png"} alt="Marketplace" />
                                    </div>
                                    <div className="about-two__img2 wow zoomIn" data-wow-delay="100ms" data-wow-duration="3500ms">
                                        <img src={publicUrl + "assets/images/about/472.png"} alt="AI Market" />
                                    </div>
                                    <div className="counter-box">
                                        <h2><span className="odometer" data-count="1500">00</span> <span className="plus">+</span></h2>
                                        <p>Crops Sold <br /> Through Platform</p>
                                    </div>
                                </div>
                            </div>
                            {/* End About Two Img */}

                            {/* Start About Two Content */}
                            <div className="col-xl-6">
                                <div className="about-two__content">
                                    <div className="sec-title style2">
                                        <div className="sec-title__tagline">
                                            <div className="img-box"><img src={publicUrl + "assets/images/resources/sec-title-img2.png"} alt="icon" />
                                            </div>
                                            <h6>Smart Crop Marketplace</h6>
                                        </div>
                                        <h2 className="sec-title__title">Sell Crops <br /> Smarter With <br /> AI Market Insights</h2>
                                    </div>

                                    <div className="about-two__content-text1">
                                        <p>
                                            List your fresh produce on our AI-powered marketplace and get instant quality grading and market price suggestions. Our platform helps farmers and traders sell smarter, reach more buyers, and make confident pricing decisions.
                                        </p>
                                    </div>

                                    <div className="about-two__content-text2">
                                        <div className="row">
                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="single-box">
                                                    <div className="icon-box">
                                                        <span className="icon-market"></span>
                                                    </div>
                                                    <div className="title-box">
                                                        <h3>AI Quality <br /> Grading</h3>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="single-box">
                                                    <div className="icon-box">
                                                        <span className="icon-price"></span>
                                                    </div>
                                                    <div className="title-box">
                                                        <h3>Smart Price <br /> Suggestions</h3>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="about-two__content-text3">
                                        <p>
                                            Join thousands of farmers already benefiting from fair, transparent, and data-driven crop sales powered by AI insights.
                                        </p>
                                    </div>

                                    <div className="about-two__progress">
                                        <div className="about-two__progress-single">
                                            <div className="title">
                                                <h4>Crops Sold Above Market Average</h4>
                                            </div>
                                            <div className="bar">
                                                <div className="bar-inner count-bar" data-percent="75%">
                                                    <div className="count-text">75%</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="about-two__progress-single mb0">
                                            <div className="title">
                                                <h4>User Trust in AI Pricing</h4>
                                            </div>
                                            <div className="bar">
                                                <div className="bar-inner count-bar" data-percent="85%">
                                                    <div className="count-text">85%</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                            {/* End About Two Content */}
                        </div>
                    </div>
                </section>
            </>
        )
    }
}
