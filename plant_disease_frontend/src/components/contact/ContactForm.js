import React from 'react';
import emailjs from 'emailjs-com';
import Swal from 'sweetalert2';

export default class ContactForm extends React.Component {
    constructor(props) {
        super(props);
        this.form = React.createRef();
    }

    sendEmail = (e) => {
        e.preventDefault();

        emailjs.sendForm(
            "service_s94w9lt",
            "template_f49wosd",
            this.form.current,
            "CeP34tKraws0w-WwR"
        ).then(
            (result) => {
                console.log(result.text);
                Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: 'Message sent successfully!',
                    confirmButtonColor: '#3085d6',
                });
            },
            (error) => {
                console.log(error.text);
                Swal.fire({
                    icon: 'error',
                    title: 'Oops...',
                    text: 'Something went wrong! Please try again.',
                    confirmButtonColor: '#d33',
                });
            }
        );

        e.target.reset();
    }

    render() {
        let publicUrl = process.env.PUBLIC_URL + '/';
        return (
            <section className="contact-page">
                <div className="container">
                    <div className="row">

                        <div className="col-xl-8">
                            <div className="contact-one__form contact-one__form--contact">
                                <div className="sec-title">
                                    <div className="sec-title__tagline">
                                        <h6>Call to Action</h6>
                                        <span className="right"></span>
                                    </div>
                                    <h2 className="sec-title__title">You Can Easily Book Our <br /> Appointment</h2>
                                </div>

                                <form ref={this.form} onSubmit={this.sendEmail} className="default-form2 contact-form-validated" noValidate>
                                    <div className="row">
                                        <div className="col-xl-6 col-lg-6 col-md-6">
                                            <div className="input-box">
                                                <input type="text" name="fullName" placeholder="Your Name" required />
                                            </div>
                                        </div>
                                        <div className="col-xl-6 col-lg-6 col-md-6">
                                            <div className="input-box">
                                                <input type="email" name="email" placeholder="Email Address" required />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-xl-6 col-lg-6 col-md-6">
                                            <div className="input-box">
                                                <input type="text" placeholder="Phone" name="phone" />
                                            </div>
                                        </div>

                                        <div className="col-xl-6 col-lg-6 col-md-6">
                                            <div className="input-box">
                                                <input type="text" placeholder="Subject" name="subject" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-xl-12">
                                            <div className="input-box">
                                                <textarea name="message" placeholder="Write a Message"></textarea>
                                            </div>
                                        </div>

                                        <div className="col-xl-6 col-lg-6 col-md-6">
                                            <div className="contact-one__form-btn">
                                                <button className="thm-btn" type="submit">
                                                    <span className="txt">Contact Now</span>
                                                    <i className="fa fa-angle-double-right"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>


                        <div className="col-xl-4">
                            <div className="contact-page__img">
                                <img src={publicUrl + "assets/images/resources/contactus01.png"} alt="Contact" />
                            </div>
                        </div>

                    </div>
                </div>
            </section>
        );
    }
}
