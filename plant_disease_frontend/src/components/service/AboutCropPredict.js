import React from 'react';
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

export default class AboutCropPredict extends React.Component {
    state = {
        expanded: null,
        loading: false,
        result: null,
        error: null,
        weather: null,
        weatherLoading: false,
        weatherError: null,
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
        }
    };

    handleExpand = (idx) => {
        this.setState({ expanded: this.state.expanded === idx ? null : idx, result: null, error: null, loading: false });
    };

    handleChange = (section, field, value) => {
        this.setState({
            [section]: {
                ...this.state[section],
                [field]: value
            }
        });
    };

    handleSubmit = async (api, data) => {
        this.setState({ loading: true, result: null, error: null });
        try {
            const res = await axios.post(api, data);
            this.setState({ result: res.data, loading: false });
        } catch (err) {
            this.setState({ error: "Error occurred while fetching prediction.", loading: false });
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

                // Find index of current time in hourly
                const idx = hourly.time.findIndex(t => t === current_weather.time);
                // Fallback: use first hour if match not found
                const i = idx >= 0 ? idx : 0;

                const weatherDetails = {
                    temperature: current_weather.temperature,
                    windspeed: current_weather.windspeed,
                    weathercode: current_weather.weathercode,
                    humidity: hourly.relative_humidity_2m[i],
                    precipitation: hourly.precipitation[i],
                    // add more fields as needed
                };

                this.setState({ weather: weatherDetails, weatherLoading: false });
            })
            .catch(() => {
                this.setState({ weatherError: 'Failed to load weather data.', weatherLoading: false });
            });
    };

    handleExpand = (idx) => {
        this.setState({ expanded: this.state.expanded === idx ? null : idx, result: null, error: null, loading: false });
        if (idx === 4) {
            // Only fetch weather if 4th section is opened
            if (navigator.geolocation) {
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
    

    render() {
        let publicUrl = process.env.PUBLIC_URL + '/';
        const { expanded, loading, result, error, cropGroupInputs, costInputs, pestInputs } = this.state;

        return (
            <>
                <section className="services-three">
                    <div className="shape2  wow slideInLeft" data-wow-delay="100ms" data-wow-duration="2500ms">
                        <img className="float-bob-y" src={publicUrl + "assets/images/shapes/services-v3-shape1.png"} alt="#" />
                    </div>
                    <div className="shape3 wow slideInRight" data-wow-delay="100ms" data-wow-duration="2500ms">
                        <img className="float-bob-y" src={publicUrl + "assets/images/shapes/services-v3-shape2.png"} alt="#" />
                    </div>
                    <div className="services-three__bg" style={{ backgroundImage: 'url(' + publicUrl + 'assets/images/backgrounds/services-v3-bg.jpg)' }}></div>
                    <div className="container">
                        <div className="services-three__top">
                            <div className="sec-title-three">
                                <div className="sec-title-three__tagline">
                                    <h6>What We Offer</h6>
                                </div>
                                <h2 className="sec-title-three__title">
                                    Smart Solutions <br /> for Modern Agriculture
                                </h2>
                            </div>

                            <div className="services-three__top-text">
                                <p>
                                    Empower your farm with AI-driven insights, real-time recommendations, and data-backed predictions.
                                    From crop planning to pest prevention and weather alerts, our platform supports every step of your agricultural journey.
                                </p>
                            </div>
                        </div>
                        <div className="row">

                            {/* Crop Group Recommendation */}
                            <div className="col-xl-3 col-lg-6 col-md-6 wow animated fadeInUp" data-wow-delay="0.1s">
                                <div className="services-three__single" style={{ minHeight: '500px' }}>
                                    <div className="shape1"></div>
                                    <div className="services-three__single-icon">
                                        <div className="inner">
                                            <span className="icon-gardener-1"></span>
                                        </div>
                                        <div className="icon"><span>+</span></div>
                                    </div>
                                    <div className="services-three__single-content">
                                        <div className="title"><h2>Crop Group Recommendation</h2></div>
                                        <p>AI suggests the best crop group for your land based on soil and weather.</p>
                                        <div className="bottom-box">
                                            <div className="count-box"><span>01</span></div>
                                        </div>
                                        {expanded !== 1 &&
                                            <button type="button" className="btn btn-primary mt-2" style={{marginTop:'10px'}} onClick={() => this.handleExpand(1)}>
                                                Show Form
                                            </button>
                                        }
                                    </div>
                                    {expanded === 1 && (
                                        <div style={{ marginTop: 12, background: '#f6f9ff', padding: 12, borderRadius: 8 }}>
                                            <button type="button" className="btn btn-outline-secondary mb-2" onClick={() => this.handleExpand(1)}>
                                                Hide Form
                                            </button>
                                           <form onSubmit={e => {
                                                e.preventDefault();
                                                // Sanitize and convert numeric values
                                                const cleanInputs = {
                                                    ...cropGroupInputs,
                                                    Soil_pH: Number(cropGroupInputs.Soil_pH),
                                                    Nitrogen_Level: Number(cropGroupInputs.Nitrogen_Level),
                                                    Phosphorus_Level: Number(cropGroupInputs.Phosphorus_Level),
                                                    Potassium_Level: Number(cropGroupInputs.Potassium_Level),
                                                    Temperature_C: Number(cropGroupInputs.Temperature_C),
                                                    Humidity_g: Number(cropGroupInputs.Humidity_g)
                                                }
                                                this.handleSubmit('http://127.0.0.1:5000/predict-crop', cleanInputs);
                                            }}>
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
                                                <br />
                                                <label>Soil pH: <input required value={cropGroupInputs.Soil_pH} onChange={e => this.handleChange('cropGroupInputs', 'Soil_pH', e.target.value)} /></label><br />
                                                <label>Nitrogen Level: <input required value={cropGroupInputs.Nitrogen_Level} onChange={e => this.handleChange('cropGroupInputs', 'Nitrogen_Level', e.target.value)} /></label><br />
                                                <label>Phosphorus Level: <input required value={cropGroupInputs.Phosphorus_Level} onChange={e => this.handleChange('cropGroupInputs', 'Phosphorus_Level', e.target.value)} /></label><br />
                                                <label>Potassium Level: <input required value={cropGroupInputs.Potassium_Level} onChange={e => this.handleChange('cropGroupInputs', 'Potassium_Level', e.target.value)} /></label><br />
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
                                                <br />                                                <label>Temperature (C): <input required value={cropGroupInputs.Temperature_C} onChange={e => this.handleChange('cropGroupInputs', 'Temperature_C', e.target.value)} /></label><br />
                                                <label>Humidity (%): <input required value={cropGroupInputs.Humidity_g} onChange={e => this.handleChange('cropGroupInputs', 'Humidity_g', e.target.value)} /></label><br />
                                                <button type="submit" className="btn btn-success" disabled={loading}>Calculate</button>
                                            </form>
                                            {loading && <p>Loading...</p>}
                                            {error && <p style={{ color: 'red' }}>{error}</p>}
                                            {result && result.recommended_crop_group && (
                                                <div style={{ marginTop: 8, background: '#e8f6e8', padding: 8, borderRadius: 4 }}>
                                                    <strong>Recommended Crop Group:</strong> {result.recommended_crop_group}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Cost Prediction */}
                            <div className="col-xl-3 col-lg-6 col-md-6 wow animated fadeInUp" data-wow-delay="0.2s">
                                <div className="services-three__single" style={{ minHeight: '500px' }}>
                                    <div className="shape1"></div>
                                    <div className="services-three__single-icon">
                                        <div className="inner">
                                            <span className="icon-shovels"></span>
                                        </div>
                                        <div className="icon"><span>+</span></div>
                                    </div>
                                    <div className="services-three__single-content">
                                        <div className="title"><h2>Cost Prediction</h2></div>
                                        <p>Estimate the cost for your crop based on land, fertilizer, water, and labor.</p>
                                        <div className="bottom-box">
                                            <div className="count-box"><span>02</span></div>
                                        </div>
                                        {expanded !== 2 &&
                                            <button type="button" className="btn btn-primary mt-2" style={{marginTop:'10px'}} onClick={() => this.handleExpand(2)}>
                                                Show Form
                                            </button>
                                        }
                                    </div>
                                    {expanded === 2 && (
                                        <div style={{ marginTop: 12, background: '#f6f9ff', padding: 12, borderRadius: 8 }}>
                                            <button type="button" className="btn btn-outline-secondary mb-2" onClick={() => this.handleExpand(2)}>
                                                Hide Form
                                            </button>
                                            <form onSubmit={e => { e.preventDefault(); this.handleSubmit('http://127.0.0.1:5000/predict-cost', costInputs); }}>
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
                                                <br />
                                                <label>Area of Land (acres): <input required value={costInputs.Area_of_Land_acres} onChange={e => this.handleChange('costInputs', 'Area_of_Land_acres', e.target.value)} /></label><br />
                                                <label>Fertilizer Usage (kg): <input required value={costInputs.Fertilizer_Usage_kg} onChange={e => this.handleChange('costInputs', 'Fertilizer_Usage_kg', e.target.value)} /></label><br />
                                                <label>Water Consumption (Liters): <input required value={costInputs.Water_Consumption_Liters} onChange={e => this.handleChange('costInputs', 'Water_Consumption_Liters', e.target.value)} /></label><br />
                                                <label>Labor Cost (LKR): <input required value={costInputs.Labor_Cost_LKR} onChange={e => this.handleChange('costInputs', 'Labor_Cost_LKR', e.target.value)} /></label><br />
                                                <button type="submit" className="btn btn-success" disabled={loading}>Calculate</button>
                                            </form>
                                            {loading && <p>Loading...</p>}
                                            {error && <p style={{ color: 'red' }}>{error}</p>}
                                            {result && result.estimated_cost_lkr && (
                                                <div style={{ marginTop: 8, background: '#e8f6e8', padding: 8, borderRadius: 4 }}>
                                                    <strong>Estimated Cost (LKR):</strong> {result.estimated_cost_lkr}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Pest Prediction */}
                            <div className="col-xl-3 col-lg-6 col-md-6 wow animated fadeInUp" data-wow-delay="0.3s">
                                <div className="services-three__single" style={{ minHeight: '500px' }}>
                                    <div className="shape1"></div>
                                    <div className="services-three__single-icon">
                                        <div className="inner">
                                            <span className="icon-agriculture"></span>
                                        </div>
                                        <div className="icon"><span>+</span></div>
                                    </div>
                                    <div className="services-three__single-content">
                                        <div className="title"><h2>Pest Prediction</h2></div>
                                        <p>Predict main pest/disease risk for your crop and conditions.</p>
                                        <div className="bottom-box">
                                            <div className="count-box"><span>03</span></div>
                                        </div>
                                        {expanded !== 3 &&
                                            <button type="button" className="btn btn-primary mt-2" style={{marginTop:'10px'}} onClick={() => this.handleExpand(3)}>
                                                Show Form
                                            </button>
                                            
                                        }
                                    </div>
                                    {expanded === 3 && (
                                        <div style={{ marginTop: 12, background: '#f6f9ff', padding: 12, borderRadius: 8 }}>
                                            <button type="button" className="btn btn-outline-secondary mb-2" onClick={() => this.handleExpand(3)}>
                                                Hide Form
                                            </button>
                                            <form onSubmit={e => {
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
                                                this.handleSubmit('http://127.0.0.1:5000/predict-pest', cleanInputs);
                                            }}>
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
                                                </label><br />                                                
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
                                                </label><br />                                                
                                                <label>Soil pH: <input required value={pestInputs.Soil_pH} onChange={e => this.handleChange('pestInputs', 'Soil_pH', e.target.value)} /></label><br />
                                                <label>Nitrogen Level: <input required value={pestInputs.Nitrogen_Level} onChange={e => this.handleChange('pestInputs', 'Nitrogen_Level', e.target.value)} /></label><br />
                                                <label>Phosphorus Level: <input required value={pestInputs.Phosphorus_Level} onChange={e => this.handleChange('pestInputs', 'Phosphorus_Level', e.target.value)} /></label><br />
                                                <label>Potassium Level: <input required value={pestInputs.Potassium_Level} onChange={e => this.handleChange('pestInputs', 'Potassium_Level', e.target.value)} /></label><br />
                                                <label>Temperature (C): <input required value={pestInputs.Temperature_C} onChange={e => this.handleChange('pestInputs', 'Temperature_C', e.target.value)} /></label><br />
                                                <label>Humidity (%): <input required value={pestInputs.Humidity_g} onChange={e => this.handleChange('pestInputs', 'Humidity_g', e.target.value)} /></label><br />
                                                <label>Rainfall (mm): <input required value={pestInputs.Rainfall_mm} onChange={e => this.handleChange('pestInputs', 'Rainfall_mm', e.target.value)} /></label><br />
                                                <label>Region:
                                                    <select required value={pestInputs.Region} onChange={e => this.handleChange('pestInputs', 'Region', e.target.value)}>
                                                        <option value="">Select Region</option>
                                                        <option value="Central">Central</option>
                                                        <option value="East">East</option>
                                                        <option value="North">North</option>
                                                        <option value="South">South</option>
                                                        <option value="West">West</option>
                                                    </select>
                                                </label><br />                                                
                                                <button type="submit" className="btn btn-success" disabled={loading}>Generate</button>
                                            </form>
                                            {loading && <p>Loading...</p>}
                                            {error && <p style={{ color: 'red' }}>{error}</p>}
                                            {result && result.predicted_pest && (
                                                <div style={{ marginTop: 8, background: '#e8f6e8', padding: 8, borderRadius: 4 }}>
                                                    <strong>Predicted Pest/Disease:</strong> {result.predicted_pest}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/*  */}
                            <div className="col-xl-3 col-lg-6 col-md-6 wow animated fadeInUp" data-wow-delay="0.4s">
                                <div className="services-three__single" style={{ minHeight: '500px', cursor: 'pointer' }} onClick={() => this.handleExpand(4)}>
                                    <div className="shape1"></div>
                                    <div className="services-three__single-icon">
                                        <div className="inner">
                                            <span className="icon-gardening"></span>
                                        </div>
                                        <div className="icon"><span>+</span></div>
                                    </div>
                                    <div className="services-three__single-content">
                                        <div className="title"><h2>Weather Conditions</h2></div>
                                        <p>See live weather details at your location—crucial for crop planning and farming decisions.</p>
                                        <div className="bottom-box">
                                            <div className="count-box"><span>04</span></div>
                                        </div>
                                        {expanded === 4 && (
                                            <div style={{ marginTop: 16, background: '#f6f9ff', padding: 12, borderRadius: 8 }}>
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
                            </div>

                        </div>
                    </div>
                </section>
            </>
        );
    }
}
