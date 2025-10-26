import React from 'react';

export default class AboutOne extends React.Component {
    render(){
        let publicUrl = process.env.PUBLIC_URL+'/'
        return (
            <>
                <section className="about-one">
                    <div className="shape1 float-bob-y"><img src={publicUrl+"assets/images/shapes/about-v1-shape1.png"} alt="#" /></div>
                    <div className="shape2 float-bob-y"><img src={publicUrl+"assets/images/shapes/about-v1-shape2.png"} alt="#" /></div>
                    <div className="shape3"></div>
                    <div className="about-one__bg" style={{backgroundImage: 'url('+publicUrl+'assets/images/about/plantidenti.jpg)'}}>
                        <div className="about-one__bg-content">
                            <div className="img-box">
                                <div className="inner">
                                    <img src={publicUrl+"assets/images/about/plantidenti2.jpg"} alt="#" />
                                </div>
                                <div className="content-box">
                                    <div className="icon-box">
                                        <span className="icon-butterflies"></span>
                                    </div>

                                    <div className="text-box">
                                        <h2>Plant Disease <br /> Identifier</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="container">
                        <div className="row">
                            <div className="col-xl-6"></div>
                            {/* Start About One Content */}
                            <div className="col-xl-6">
                                <div className="about-one__content">
                                    <div className="sec-title">
                                        <div className="sec-title__tagline">
                                            <h6>About Plant disease identification</h6>
                                            <span className="right"></span>
                                        </div>
                                        <h2 className="sec-title__title">Detect Crop Issues Early <br /> Protect Your Harvest</h2>
                                    </div>

                                    <div className="about-one__content-text1">
                                        <p className="text1">
                                            Our tool helps farmers and gardeners identify diseases in their crops using just a photo.
                                        </p>
                                        <p className="text2">
                                            We currently detect diseases in Grapes, Tomatoes, Potatoes, and Corn – including common issues like Black Rot, Leaf Spot, and Yellow Leaf Curl Virus. Stay ahead of plant problems and improve your yield with fast and accurate identification.
                                        </p>
                                    </div>

                                    <div className="about-one__content-text2">
                                        <div className="row">
                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="about-one__content-text2-single">
                                                    <h3> <span className="icon-confirmation"></span> Grape, Tomato & Potato</h3>
                                                    <p>Identify fungal, bacterial, and viral diseases early using photo detection.</p>
                                                </div>
                                            </div>

                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="about-one__content-text2-single">
                                                    <h3> <span className="icon-confirmation"></span> Corn Leaf Diseases</h3>
                                                    <p>Catch leaf blights and rust in maize crops to prevent major damage.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    

                                </div>
                            </div>
                            {/* End About One Content */}
                        </div>
                    </div>
                </section>
            </>
        )
    }
}