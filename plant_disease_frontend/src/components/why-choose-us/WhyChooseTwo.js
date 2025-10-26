import React from 'react';
import { Link } from 'react-router-dom';

export default class WhyChooseTwo extends React.Component {
    componentDidMount() {
        const $ = window.$;

        if ($(".tabs-box").length) {
            $(".tabs-box .tab-buttons .tab-btn").on("click", function (e) {
                e.preventDefault();
                var target = $($(this).attr("data-tab"));

                if ($(target).is(":visible")) {
                    return false;
                } else {
                    target
                        .parents(".tabs-box")
                        .find(".tab-buttons")
                        .find(".tab-btn")
                        .removeClass("active-btn");
                    $(this).addClass("active-btn");
                    target
                        .parents(".tabs-box")
                        .find(".tabs-content")
                        .find(".tab")
                        .fadeOut(0);
                    target
                        .parents(".tabs-box")
                        .find(".tabs-content")
                        .find(".tab")
                        .removeClass("active-tab");
                    $(target).fadeIn(300);
                    $(target).addClass("active-tab");
                }
            });
        }

        if ($('.masonary-layout').length) {
            $('.masonary-layout').isotope({
                layoutMode: 'masonry'
            });
        }
        if ($('.post-filter').length) {
            $('.post-filter li').children('.filter-text').on('click', function () {
                var Self = $(this);
                var selector = Self.parent().attr('data-filter');
                $('.post-filter li').removeClass('active');
                Self.parent().addClass('active');
                $('.filter-layout').isotope({
                    filter: selector,
                    animationOptions: {
                        duration: 500,
                        easing: 'linear',
                        queue: false
                    }
                });
                return false;
            });
        }

        if ($('.post-filter.has-dynamic-filters-counter').length) {
            var activeFilterItem = $('.post-filter.has-dynamic-filters-counter').find('li');
            activeFilterItem.each(function () {
                var filterElement = $(this).data('filter');
                var count = $('.filter-layout').find(filterElement).length;
                $(this).children('.filter-text').append('<span class="count">' + count + '</span>');
            });
        }
    }
    render() {
        let publicUrl = process.env.PUBLIC_URL + '/'
        return (
            <>
                <section className="why-choose-one">
                    <div className="shape1"></div>
                    <div className="shape2"><img src={publicUrl + "assets/images/shapes/why-choose-v1-shape1.png"} alt="#" /></div>
                    <div className="shape3"><img src={publicUrl + "assets/images/shapes/why-choose-v1-shape2.png"} alt="#" /></div>
                    <div className="why-choose-one__bg" style={{ backgroundImage: 'url(' + publicUrl + 'assets/images/pattern/why-choose-v1-pattern.png)' }}></div>
                    <div className="container">
                        <div className="sec-title text-center">
                            <div className="sec-title__tagline">
                                <span className="left"></span>
                                <h6>Smart Growth Assistant</h6>
                                <span className="right"></span>
                            </div>
                            <h2 className="sec-title__title">Grow Better <br />Predict Costs <br />& Pest Risks</h2>
                        </div>

                        <div className="row">
                            <div className="col-xl-12">
                                <div className="why-choose-one__inner">
                                    <div className="why-choose-one__tab-box tabs-box">
                                        <div className="row filter-layout masonary-layout">
                                            {/* Tab Buttons */}
                                            <div className="col-xl-4">
                                                <ul className="tab-buttons clearfix list-unstyled">
                                                    <li data-tab="#crop-group" className="tab-btn wow fadeInLeft"
                                                        data-wow-delay="100ms" data-wow-duration="1000ms">Crop Recommendations
                                                    </li>
                                                    <li data-tab="#cost" className="tab-btn active-btn wow fadeInLeft"
                                                        data-wow-delay="200ms" data-wow-duration="1000ms">Cost & Profit Prediction </li>
                                                    <li data-tab="#pest" className="tab-btn wow fadeInLeft"
                                                        data-wow-delay="300ms" data-wow-duration="1000ms">Pest & Disease Risk 
                                                    </li>
                                                </ul>
                                            </div>
                                            {/* Tab Content */}
                                            <div className="col-xl-8">
                                                <div className="tabs-content">

                                                    {/* Crop Group Tab */}
                                                    <div className="tab" id="crop-group">
                                                        <div className="tabs-content__inner">
                                                            <div className="tabs-content__inner-bg" style={{ backgroundImage: 'url(' + publicUrl + 'assets/images/whychoseslides/222.png)' }}></div>
                                                            <div className="tabs-content__list clearfix">
                                                                <ul className="clearfix">
                                                                    <li>
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-planting"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/crop-recommendation`}>AI Crop Group <br /> Suggestion</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                    <li className="mt30">
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-farmer"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/crop-recommendation`}>Soil & PH Based <br /> Selection</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                    <li>
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-planting"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/crop-recommendation`}>Climate-Ready <br /> Options</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {/* Cost Prediction Tab */}
                                                    <div className="tab active-tab" id="cost">
                                                        <div className="tabs-content__inner">
                                                            <div className="tabs-content__inner-bg" style={{ backgroundImage: 'url(' + publicUrl + 'assets/images/whychoseslides/224.png)' }}></div>
                                                            <div className="tabs-content__list clearfix">
                                                                <ul className="clearfix">
                                                                    <li>
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-planting"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/cost-prediction`}>Estimated <br /> Investment</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                    <li className="mt30">
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-planting"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/cost-prediction`}>Profit <br /> Forecasting</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                    <li>
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-planting"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/cost-prediction`}>Resource <br /> Optimization</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {/* Pest Tab */}
                                                    <div className="tab" id="pest">
                                                        <div className="tabs-content__inner">
                                                            <div className="tabs-content__inner-bg" style={{ backgroundImage: 'url(' + publicUrl + 'assets/images/whychoseslides/223.png)' }}></div>
                                                            <div className="tabs-content__list clearfix">
                                                                <ul className="clearfix">
                                                                    <li>
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-planting"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/pest-prediction`}>Pest Risk <br /> Assessment</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                    <li className="mt30">
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-planting"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/pest-prediction`}>Disease <br /> Warnings</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                    <li>
                                                                        <div className="inner text-center">
                                                                            <div className="icon-box">
                                                                                <span className="icon-planting"></span>
                                                                            </div>
                                                                            <h4><Link to={process.env.PUBLIC_URL + `/pest-prediction`}>Preventive <br /> Strategies</Link></h4>
                                                                        </div>
                                                                    </li>
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {/* End Tabs */}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </>
        )
    }
}
