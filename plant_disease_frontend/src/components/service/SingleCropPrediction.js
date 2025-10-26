import React from 'react';
import { Link } from 'react-router-dom';
import ServiceSearchWidget from './ServiceSearchWidget';
import ServiceButtonWidget from './ServiceButtonWidget';
import ServiceSupportWidget from './ServiceSupportWidget';
import axios from 'axios';

const weatherCodeMap = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Freezing light drizzle",
    57: "Freezing dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Freezing light rain",
    67: "Freezing heavy rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
};

export default class SingleCropPrediction extends React.Component {
    state = {
        expanded: null,
        aiLoading: false,
        aiResult: null,
        aiError: null,
        cropGroupInputs: {
            Soil_Type: "",
            Soil_pH: "",
            Nitrogen_Level: "",
            Phosphorus_Level: "",
            Potassium_Level: "",
            Weather_Condition: "",
            Temperature_C: "",
            Humidity_g: ""
        },
        costInputs: {
            Crop_Type: "",
            Area_of_Land_acres: "",
            Fertilizer_Usage_kg: "",
            Water_Consumption_Liters: "",
            Labor_Cost_LKR: ""
        },
        pestInputs: {
            Crop_Type: "",
            Soil_Type: "",
            Soil_pH: "",
            Nitrogen_Level: "",
            Phosphorus_Level: "",
            Potassium_Level: "",
            Temperature_C: "",
            Humidity_g: "",
            Rainfall_mm: "",
            Region: ""
        },
        // Weather
        weather: null,
        weatherLoading: false,
        weatherError: null,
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

    handleExpand = (idx) => {
        this.setState({ expanded: this.state.expanded === idx ? null : idx, aiResult: null, aiError: null, aiLoading: false });
        if (idx === 4) {
            // Weather
            if (navigator.geolocation) {
                this.setState({ weatherLoading: true, weather: null, weatherError: null });
                navigator.geolocation.getCurrentPosition(
                    pos => {
                        const { latitude, longitude } = pos.coords;
                        this.getWeatherForLocation(latitude, longitude);
                    },
                    () => {
                        this.setState({ weatherError: "Location access denied.", weatherLoading: false });
                    }
                );
            } else {
                this.setState({ weatherError: "Geolocation not supported.", weatherLoading: false });
            }
        }
    };

    handleChange = (section, field, value) => {
        this.setState({
            [section]: {
                ...this.state[section],
                [field]: value
            }
        });
    };

    handleAISubmit = async (api, data) => {
        this.setState({ aiLoading: true, aiResult: null, aiError: null });
        try {
            const res = await axios.post(api, data);
            this.setState({ aiResult: res.data, aiLoading: false });
        } catch (err) {
            this.setState({ aiError: "Error occurred while fetching prediction.", aiLoading: false });
        }
    };

    getWeatherForLocation = (lat, lon) => {
        this.setState({ weatherLoading: true, weather: null, weatherError: null });
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,weathercode,precipitation,wind_speed_10m`;

        axios.get(url)
            .then(res => {
                const { current_weather, hourly } = res.data;
                if (!current_weather || !hourly) {
                    this.setState({ weatherError: "Weather data unavailable.", weatherLoading: false });
                    return;
                }
                const idx = hourly.time.findIndex(t => t === current_weather.time);
                const i = idx >= 0 ? idx : 0;

                const weatherDetails = {
                    temperature: current_weather.temperature,
                    windspeed: current_weather.windspeed,
                    weathercode: current_weather.weathercode,
                    humidity: hourly.relative_humidity_2m[i],
                    precipitation: hourly.precipitation[i],
                };
                this.setState({ weather: weatherDetails, weatherLoading: false });
            })
            .catch(() => {
                this.setState({ weatherError: 'Failed to load weather data.', weatherLoading: false });
            });
    };

    render() {
        let publicUrl = process.env.PUBLIC_URL + '/';
        const { expanded, aiLoading, aiResult, aiError, cropGroupInputs, costInputs, pestInputs } = this.state;

        return (
            <>
                <section className='services-details'>
                    <div className="container">
                        <div className="row">
                            {/* Main Content */}
                            <div className="col-xl-8">
                                <div>
                                    {/* Banner */}
                                    <div style={{ marginBottom: 24 }}>
                                        <img src={publicUrl + "assets/images/services/770.png"} alt="Crop Prediction" />
                                    </div>
                                    <div style={{ marginBottom: 24 }}>
                                        <h2>Crop Suggestion & Smart Agriculture AI</h2>
                                        <p>
                                            Unlock the power of data-driven agriculture! Use this platform to get instant, AI-powered recommendations for crop selection, yield cost estimation, pest/disease risk prediction, and real-time weather insights.
                                            <br /><br />
                                            Optimize your harvest and make confident farming decisions—just enter your field’s details, and let our system do the rest!
                                        </p>
                                    </div>

                                    {/* AI Tools Section */}
                                    <div style={{ margin: "32px 0 16px 0", padding: "0 0 24px 0", borderBottom: "1px solid #ececec" }}>
                                        <h4 style={{ marginBottom: 16 }}>Crop Recommendation Tools</h4>

                                        {/* Crop Group */}
                                        <div style={{ marginBottom: 24, background: '#f6f9ff', padding: 18, borderRadius: 12 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <h5 style={{ margin: 0 }}>Crop Group Recommendation</h5>
                                                <button type="button" className="btn btn-outline-primary" onClick={() => this.handleExpand(1)}>
                                                    {expanded === 1 ? 'Hide' : 'Show'} Form
                                                </button>
                                            </div>
                                            {expanded === 1 && (
                                                <form style={{ marginTop: 18 }} onSubmit={e => {
                                                    e.preventDefault();
                                                    const cleanInputs = {
                                                        ...cropGroupInputs,
                                                        Soil_pH: Number(cropGroupInputs.Soil_pH),
                                                        Nitrogen_Level: Number(cropGroupInputs.Nitrogen_Level),
                                                        Phosphorus_Level: Number(cropGroupInputs.Phosphorus_Level),
                                                        Potassium_Level: Number(cropGroupInputs.Potassium_Level),
                                                        Temperature_C: Number(cropGroupInputs.Temperature_C),
                                                        Humidity_g: Number(cropGroupInputs.Humidity_g)
                                                    }
                                                    this.handleAISubmit('http://127.0.0.1:5000/predict-crop', cleanInputs);
                                                }}>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                                                        <label>Soil Type:
                                                            <select required value={cropGroupInputs.Soil_Type} onChange={e => this.handleChange('cropGroupInputs', 'Soil_Type', e.target.value)}>
                                                                <option value="">Select Soil Type</option>
                                                                <option value="Chalky">Chalky</option>
                                                                <option value="Clay">Clay</option>
                                                                <option value="Loamy">Loamy</option>
                                                                <option value="Peaty">Peaty</option>
                                                                <option value="Sandy">Sandy</option>
                                                                <option value="Silty">Silty</option>
                                                            </select>
                                                        </label>
                                                        <label>Soil pH: <input required value={cropGroupInputs.Soil_pH} onChange={e => this.handleChange('cropGroupInputs', 'Soil_pH', e.target.value)} /></label>
                                                        <label>Nitrogen Level: <input required value={cropGroupInputs.Nitrogen_Level} onChange={e => this.handleChange('cropGroupInputs', 'Nitrogen_Level', e.target.value)} /></label>
                                                        <label>Phosphorus Level: <input required value={cropGroupInputs.Phosphorus_Level} onChange={e => this.handleChange('cropGroupInputs', 'Phosphorus_Level', e.target.value)} /></label>
                                                        <label>Potassium Level: <input required value={cropGroupInputs.Potassium_Level} onChange={e => this.handleChange('cropGroupInputs', 'Potassium_Level', e.target.value)} /></label>
                                                        <label>Weather Condition:
                                                            <select required value={cropGroupInputs.Weather_Condition} onChange={e => this.handleChange('cropGroupInputs', 'Weather_Condition', e.target.value)}>
                                                                <option value="">Select Weather</option>
                                                                <option value="Cloudy">Cloudy</option>
                                                                <option value="Humid">Humid</option>
                                                                <option value="Rainy">Rainy</option>
                                                                <option value="Stormy">Stormy</option>
                                                                <option value="Sunny">Sunny</option>
                                                            </select>
                                                        </label>
                                                        <label>Temperature (C): <input required value={cropGroupInputs.Temperature_C} onChange={e => this.handleChange('cropGroupInputs', 'Temperature_C', e.target.value)} /></label>
                                                        <label>Humidity (%): <input required value={cropGroupInputs.Humidity_g} onChange={e => this.handleChange('cropGroupInputs', 'Humidity_g', e.target.value)} /></label>
                                                    </div>
                                                    <button type="submit" className="btn btn-success" disabled={aiLoading} style={{ marginTop: 12 }}>Get Recommendation</button>
                                                </form>
                                            )}
                                            {expanded === 1 && aiLoading && <p>Loading...</p>}
                                            {expanded === 1 && aiError && <p style={{ color: 'red' }}>{aiError}</p>}
                                            {expanded === 1 && aiResult && aiResult.recommended_crop && (
                                                <div style={{ marginTop: 8, background: '#e8f6e8', padding: 8, borderRadius: 4 }}>
                                                    <strong>Recommended Crop Group:</strong> {aiResult.recommended_crop}
                                                </div>
                                            )}
                                        </div>

                                        {/* Cost Prediction */}
                                        <div style={{ marginBottom: 24, background: '#f6f9ff', padding: 18, borderRadius: 12 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <h5 style={{ margin: 0 }}>Cost Prediction</h5>
                                                <button type="button" className="btn btn-outline-primary" onClick={() => this.handleExpand(2)}>
                                                    {expanded === 2 ? 'Hide' : 'Show'} Form
                                                </button>
                                            </div>
                                            {expanded === 2 && (
                                                <form style={{ marginTop: 18 }} onSubmit={e => { e.preventDefault(); this.handleAISubmit('http://127.0.0.1:5000/predict-cost', costInputs); }}>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                                                        <label>Crop Type:
                                                            <select required value={costInputs.Crop_Type} onChange={e => this.handleChange('costInputs', 'Crop_Type', e.target.value)}>
                                                                <option value="">Select Crop Type</option>
                                                                <option value="Maize">Maize</option>
                                                                <option value="Paddy">Paddy</option>
                                                                <option value="Sugarcane">Sugarcane</option>
                                                                <option value="Tea">Tea</option>
                                                                <option value="Tomato">Tomato</option>
                                                                <option value="Wheat">Wheat</option>
                                                            </select>
                                                        </label>
                                                        <label>Area of Land (acres): <input required value={costInputs.Area_of_Land_acres} onChange={e => this.handleChange('costInputs', 'Area_of_Land_acres', e.target.value)} /></label>
                                                        <label>Fertilizer Usage (kg): <input required value={costInputs.Fertilizer_Usage_kg} onChange={e => this.handleChange('costInputs', 'Fertilizer_Usage_kg', e.target.value)} /></label>
                                                        <label>Water Consumption (Liters): <input required value={costInputs.Water_Consumption_Liters} onChange={e => this.handleChange('costInputs', 'Water_Consumption_Liters', e.target.value)} /></label>
                                                        <label>Labor Cost (LKR): <input required value={costInputs.Labor_Cost_LKR} onChange={e => this.handleChange('costInputs', 'Labor_Cost_LKR', e.target.value)} /></label>
                                                    </div>
                                                    <button type="submit" className="btn btn-success" disabled={aiLoading} style={{ marginTop: 12 }}>Estimate Cost</button>
                                                </form>
                                            )}
                                            {expanded === 2 && aiLoading && <p>Loading...</p>}
                                            {expanded === 2 && aiError && <p style={{ color: 'red' }}>{aiError}</p>}
                                            {expanded === 2 && aiResult && aiResult.estimated_cost_lkr && (
                                                <div style={{ marginTop: 8, background: '#e8f6e8', padding: 8, borderRadius: 4 }}>
                                                    <strong>Estimated Cost (LKR):</strong> {aiResult.estimated_cost_lkr}
                                                </div>
                                            )}
                                        </div>

                                        {/* Pest Prediction */}
                                        <div style={{ marginBottom: 24, background: '#f6f9ff', padding: 18, borderRadius: 12 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <h5 style={{ margin: 0 }}>Pest & Disease Prediction</h5>
                                                <button type="button" className="btn btn-outline-primary" onClick={() => this.handleExpand(3)}>
                                                    {expanded === 3 ? 'Hide' : 'Show'} Form
                                                </button>
                                            </div>
                                            {expanded === 3 && (
                                                <form style={{ marginTop: 18 }} onSubmit={e => {
                                                    e.preventDefault();
                                                    const cleanInputs = {
                                                        ...pestInputs,
                                                        Soil_pH: Number(pestInputs.Soil_pH),
                                                        Nitrogen_Level: Number(pestInputs.Nitrogen_Level),
                                                        Phosphorus_Level: Number(pestInputs.Phosphorus_Level),
                                                        Potassium_Level: Number(pestInputs.Potassium_Level),
                                                        Temperature_C: Number(pestInputs.Temperature_C),
                                                        Humidity_g: Number(pestInputs.Humidity_g),
                                                        Rainfall_mm: Number(pestInputs.Rainfall_mm)
                                                    }
                                                    this.handleAISubmit('http://127.0.0.1:5000/predict-pest', cleanInputs);
                                                }}>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                                                        <label>Crop Type:
                                                            <select required value={pestInputs.Crop_Type} onChange={e => this.handleChange('pestInputs', 'Crop_Type', e.target.value)}>
                                                                <option value="">Select Crop Type</option>
                                                                <option value="Brinjal">Brinjal</option>
                                                                <option value="Maize">Maize</option>
                                                                <option value="Paddy">Paddy</option>
                                                                <option value="Sugarcane">Sugarcane</option>
                                                                <option value="Tea">Tea</option>
                                                                <option value="Tomato">Tomato</option>
                                                                <option value="Wheat">Wheat</option>
                                                            </select>
                                                        </label>
                                                        <label>Soil Type:
                                                            <select required value={pestInputs.Soil_Type} onChange={e => this.handleChange('pestInputs', 'Soil_Type', e.target.value)}>
                                                                <option value="">Select Soil Type</option>
                                                                <option value="Chalky">Chalky</option>
                                                                <option value="Clay">Clay</option>
                                                                <option value="Loamy">Loamy</option>
                                                                <option value="Peaty">Peaty</option>
                                                                <option value="Sandy">Sandy</option>
                                                                <option value="Silty">Silty</option>
                                                            </select>
                                                        </label>
                                                        <label>Soil pH: <input required value={pestInputs.Soil_pH} onChange={e => this.handleChange('pestInputs', 'Soil_pH', e.target.value)} /></label>
                                                        <label>Nitrogen Level: <input required value={pestInputs.Nitrogen_Level} onChange={e => this.handleChange('pestInputs', 'Nitrogen_Level', e.target.value)} /></label>
                                                        <label>Phosphorus Level: <input required value={pestInputs.Phosphorus_Level} onChange={e => this.handleChange('pestInputs', 'Phosphorus_Level', e.target.value)} /></label>
                                                        <label>Potassium Level: <input required value={pestInputs.Potassium_Level} onChange={e => this.handleChange('pestInputs', 'Potassium_Level', e.target.value)} /></label>
                                                        <label>Temperature (C): <input required value={pestInputs.Temperature_C} onChange={e => this.handleChange('pestInputs', 'Temperature_C', e.target.value)} /></label>
                                                        <label>Humidity (%): <input required value={pestInputs.Humidity_g} onChange={e => this.handleChange('pestInputs', 'Humidity_g', e.target.value)} /></label>
                                                        <label>Rainfall (mm): <input required value={pestInputs.Rainfall_mm} onChange={e => this.handleChange('pestInputs', 'Rainfall_mm', e.target.value)} /></label>
                                                        <label>Region:
                                                            <select required value={pestInputs.Region} onChange={e => this.handleChange('pestInputs', 'Region', e.target.value)}>
                                                                <option value="">Select Region</option>
                                                                <option value="Central">Central</option>
                                                                <option value="East">East</option>
                                                                <option value="North">North</option>
                                                                <option value="South">South</option>
                                                                <option value="West">West</option>
                                                            </select>
                                                        </label>
                                                    </div>
                                                    <button type="submit" className="btn btn-success" disabled={aiLoading} style={{ marginTop: 12 }}>Predict Risk</button>
                                                </form>
                                            )}
                                            {expanded === 3 && aiLoading && <p>Loading...</p>}
                                            {expanded === 3 && aiError && <p style={{ color: 'red' }}>{aiError}</p>}
                                            {expanded === 3 && aiResult && aiResult.predicted_pest && (
                                                <div style={{ marginTop: 8, background: '#e8f6e8', padding: 8, borderRadius: 4 }}>
                                                    <strong>Predicted Pest/Disease:</strong> {aiResult.predicted_pest}
                                                </div>
                                            )}
                                        </div>

                                        {/* Weather */}
                                        <div style={{ background: '#f6f9ff', padding: 18, borderRadius: 12 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <h5 style={{ margin: 0 }}>Weather Conditions (Live)</h5>
                                                <button type="button" className="btn btn-outline-primary" onClick={() => this.handleExpand(4)}>
                                                    {expanded === 4 ? 'Hide' : 'Show'} Weather
                                                </button>
                                            </div>
                                            {expanded === 4 && (
                                                <div style={{ marginTop: 16 }}>
                                                    <h6>Current Weather at Your Location</h6>
                                                    {this.state.weatherLoading && <p>Loading weather...</p>}
                                                    {this.state.weatherError && <p style={{ color: "red" }}>{this.state.weatherError}</p>}
                                                    {this.state.weather && (
                                                        <div>
                                                            <p><b>Temperature:</b> {this.state.weather.temperature} °C</p>
                                                            <p><b>Humidity:</b> {this.state.weather.humidity} %</p>
                                                            <p><b>Precipitation:</b> {this.state.weather.precipitation} mm</p>
                                                            <p><b>Wind Speed:</b> {this.state.weather.windspeed} km/h</p>
                                                            <p><b>Weather:</b> {weatherCodeMap[this.state.weather.weathercode] || this.state.weather.weathercode}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* FAQ Section */}
                                    <div className="faq-two__accordion faq-two__accordion--services" style={{ marginTop: 32 }}>
                                        <ul className="accordion-box">
                                            <li className="accordion block">
                                                <div className="acc-btn">
                                                    <div className="icon-outer"><i className="icon-plus-1"></i></div>
                                                    <h3>How do these AI recommendations work?</h3>
                                                </div>
                                                <div className="acc-content">
                                                    <p>
                                                        All predictions use advanced AI models and real-time weather data. Just fill the forms as accurately as possible for the best results!
                                                    </p>
                                                </div>
                                            </li>
                                            <li className="accordion block active-block">
                                                <div className="acc-btn active">
                                                    <div className="icon-outer"><i className="icon-plus-1"></i></div>
                                                    <h3>Can I use these tools on my mobile?</h3>
                                                </div>
                                                <div className="acc-content current">
                                                    <p>
                                                        Yes! All tools are mobile-friendly and designed for quick, on-field use.
                                                    </p>
                                                </div>
                                            </li>
                                            <li className="accordion block">
                                                <div className="acc-btn">
                                                    <div className="icon-outer"><i className="icon-plus-1"></i></div>
                                                    <h3>What crops are supported?</h3>
                                                </div>
                                                <div className="acc-content">
                                                    <p>
                                                        The system supports a wide range of crops common in your region. Contact us if you need a custom crop model!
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
                                            <li className="active"><Link to={process.env.PUBLIC_URL + `/crop-predict`}>Crop Prediction</Link></li>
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
