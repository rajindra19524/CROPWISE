import React from 'react';
import emailjs from 'emailjs-com';
import Swal from 'sweetalert2';

export default class ContactOne extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            fullName: '',
            email: '',
            subject: '',
            message: ''
        };
    }

    componentDidMount() {
        const $ = window.$;
        $('select:not(.ignore)').niceSelect();
    }

    handleChange = (e) => {
        this.setState({ [e.target.name]: e.target.value });
    }

    handleSubmit = (e) => {
        e.preventDefault();

        const templateParams = {
            subject: this.state.subject,
            fullName: this.state.fullName,
            email: this.state.email,
            message: this.state.message
        };

        emailjs.send(
            "service_s94w9lt",
            "template_f49wosd",
            templateParams,
            "CeP34tKraws0w-WwR"
        ).then(
            (result) => {
                console.log(result.text);
                Swal.fire('Success!', 'Your message was sent!', 'success');
                this.setState({
                    fullName: '',
                    email: '',
                    subject: '',
                    message: ''
                });
            },
            (error) => {
                console.error(error.text);
                Swal.fire('Error!', 'Something went wrong. Please try again.', 'error');
            }
        );
    }

    render() {
        let publicUrl = process.env.PUBLIC_URL + '/';
        return (
            <>
                <section className="contact-one">
                    <div className="contact-one__img wow slideInRight" data-wow-delay="500ms" data-wow-duration="2500ms">
                        <img className="float-bob-y" src={publicUrl + "assets/images/resources/gardener01.jpg"} alt="#" />
                    </div>
                    <div className="shape1"><img src={publicUrl + "assets/images/shapes/contact-v1-shape1.png"} alt="#" /></div>
                    <div className="shape2"><img src={publicUrl + "assets/images/shapes/contact-v1-shape2.png"} alt="#" /></div>
                    <div className="container">
                        <div className="row">
                            {/* Start Contact One Form */}
                            <div className="col-xl-8">
                                <div className="contact-one__form">
                                    <div className="sec-title">
                                        <div className="sec-title__tagline">
                                            <h6>Contact Us</h6>
                                            <span className="right"></span>
                                        </div>
                                        <h2 className="sec-title__title">You Can Contact Us <br /> Easily</h2>
                                    </div>

                                    <form className="default-form2" onSubmit={this.handleSubmit}>
                                        <div className="row">
                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="input-box">
                                                    <input
                                                        type="text"
                                                        name="fullName"
                                                        placeholder="Your Name"
                                                        value={this.state.fullName}
                                                        onChange={this.handleChange}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="input-box">
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        placeholder="Email Address"
                                                        value={this.state.email}
                                                        onChange={this.handleChange}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="input-box">
                                                    <input
                                                        type="text"
                                                        name="subject"
                                                        placeholder="Subject"
                                                        value={this.state.subject}
                                                        onChange={this.handleChange}
                                                    />
                                                </div>
                                            </div>

                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="input-box">
                                                    <input
                                                        type="text"
                                                        name="message"
                                                        placeholder="Enter your Message"
                                                        value={this.state.message}
                                                        onChange={this.handleChange}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-xl-6 col-lg-6 col-md-6">
                                                <div className="contact-one__form-btn">
                                                    <button className="thm-btn" type="submit">
                                                        <span className="txt">Contact Us</span>
                                                        <i className="icon-double-chevron"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                            {/* End Contact One Form */}
                        </div>
                    </div>
                </section>
            </>
        );
    }
}
