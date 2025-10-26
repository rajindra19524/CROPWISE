import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

export default class Market extends React.Component {
  state = {
    crops: [],
    loading: true,
    error: null,
    carouselIndex: {},
    search: "",
    showBuyPopup: false,
    selectedCrop: null,
    buyKg: "",
    buying: false,
    buyError: null
  };

  async componentDidMount() {
    try {
      const res = await axios.get('http://localhost:5000/api/crops/');
      this.setState({ crops: res.data, loading: false });
    } catch (err) {
      this.setState({ error: "Failed to load market items.", loading: false });
      Swal.fire({ icon: 'error', title: 'Oops…', text: 'Failed to load market items.' });
    }
  }

  handleCarousel = (cropId, direction) => {
    this.setState(prev => {
      const idx = prev.carouselIndex[cropId] || 0;
      const crop = prev.crops.find(c => c._id === cropId);
      const images = crop?.images || [];
      let newIdx = idx + direction;
      if (newIdx < 0) newIdx = images.length - 1;
      if (newIdx >= images.length) newIdx = 0;
      return { carouselIndex: { ...prev.carouselIndex, [cropId]: newIdx } };
    });
  };

  confirmBuy = async () => {
    const { selectedCrop, buyKg } = this.state;
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');
    const kg = parseInt(buyKg, 10);

    const level = (selectedCrop?.gradinglevel || '').toLowerCase();
    if (level === "rotten") {
      this.setState({ buyError: "This crop is not available for purchase." });
      Swal.fire({ icon: 'info', title: 'Not available', text: 'This crop is marked Rotten and cannot be purchased.' });
      return;
    }

    if (!kg || kg < 1) {
      this.setState({ buyError: "Please enter a valid quantity (kg)." });
      Swal.fire({ icon: 'warning', title: 'Invalid quantity', text: 'Please enter a valid quantity (kg ≥ 1).' });
      return;
    }
    if (kg > selectedCrop.totalkg) {
      const msg = `Only ${selectedCrop.totalkg} kg available.`;
      this.setState({ buyError: msg });
      Swal.fire({ icon: 'warning', title: 'Not enough stock', text: msg });
      return;
    }

    try {
      this.setState({ buying: true, buyError: null });

      // Apply -20% discount for Intermediate purchases
      const base = Number(selectedCrop.priceperkg) || 0;
      const unitPrice = level === 'intermediate' ? base * 0.8 : base;
      const totalprice = kg * unitPrice;
      const status = "Pending";

      // 1) Create purchase
      await axios.post('http://localhost:5000/api/purchases/', {
        userid: user._id,
        cropid: selectedCrop._id,
        totalkg: kg,
        totalprice,
        status
      }, { headers: { Authorization: `Bearer ${token}` } });

      // 2) Update crop quantity
      const remainingKg = selectedCrop.totalkg - kg;
      await axios.put(`http://localhost:5000/api/crops/${selectedCrop._id}`, {
        totalkg: remainingKg
      }, { headers: { Authorization: `Bearer ${token}` } });

      // 3) Refresh list
      const res = await axios.get('http://localhost:5000/api/crops/');
      this.setState({ crops: res.data, buying: false });

      // 4) Close and notify
      this.closeBuyPopup();
      Swal.fire({
        icon: 'success',
        title: 'Purchase successful!',
        text: `You bought ${kg} kg of ${selectedCrop.cropname} for Rs. ${totalprice.toFixed(2)}.`,
        confirmButtonColor: '#0ecc83'
      });
    } catch (err) {
      const msg = err.response?.data?.message || "Purchase failed.";
      this.setState({ buyError: msg, buying: false });
      Swal.fire({ icon: 'error', title: 'Purchase failed', text: msg });
    }
  };

  handleBuy = (crop) => {
    const isRotten = (crop.gradinglevel || '').toLowerCase() === "rotten";
    if (isRotten) {
      Swal.fire({ icon: 'info', title: 'Not available', text: 'This crop is marked Rotten and cannot be purchased.' });
      return;
    }
    this.openBuyPopup(crop);
  };

  handleSearch = (e) => this.setState({ search: e.target.value });

  openBuyPopup = (crop) => this.setState({ showBuyPopup: true, selectedCrop: crop, buyKg: "", buyError: null });
  closeBuyPopup = () => this.setState({ showBuyPopup: false, selectedCrop: null, buyKg: "", buyError: null });
  handleBuyKgChange = (e) => this.setState({ buyKg: e.target.value.replace(/[^\d]/g, '') });

  render() {
    const { crops, loading, error, carouselIndex, search } = this.state;
    const publicUrl = process.env.PUBLIC_URL + '/';

    const filteredCrops = crops.filter(crop =>
      (crop.cropname || '').toLowerCase().includes(search.toLowerCase()) ||
      (`${crop.userid?.firstname || ''} ${crop.userid?.lastname || ''}`.toLowerCase().includes(search.toLowerCase())) ||
      (crop.description || '').toLowerCase().includes(search.toLowerCase())
    );

    const fmt = (n) => (Number(n) || 0).toFixed(2);

    return (
      <section className="blog-grid-page">
        <div className="container">
          <h2 style={{ fontWeight: 900, fontSize: 32, color: "#1a3267", margin: "12px 0 28px 0", textAlign: "center" }}>
            Fresh Crops Marketplace
          </h2>

          {/* Search */}
          <div style={{
            maxWidth: 420, margin: "0 auto 26px auto", display: "flex",
            alignItems: "center", background: "#f7fafc", borderRadius: 13,
            boxShadow: "0 1px 10px 0 rgba(60,180,110,0.04)"
          }}>
            <input
              type="text"
              placeholder="Search by crop, farmer, or description..."
              value={search}
              onChange={this.handleSearch}
              style={{
                flex: 1, border: "none", outline: "none", background: "transparent",
                fontSize: 17, padding: "13px 16px", borderRadius: 13,
              }}
            />
            <span style={{ fontSize: 19, color: "#0ecc83", marginRight: 16, fontWeight: 900 }}>
              <i className="fa fa-search" />
            </span>
          </div>

          {loading ? (
            <div style={{ color: "#888", fontSize: 18, textAlign: "center", margin: "32px 0" }}>Loading...</div>
          ) : error ? (
            <div style={{ color: "#e74c3c", fontSize: 16, textAlign: "center", margin: "32px 0" }}>{error}</div>
          ) : filteredCrops.length === 0 ? (
            <div style={{ color: "#aaa", fontSize: 16, textAlign: "center", margin: "32px 0" }}>No crops found.</div>
          ) : (
            <div className="row" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'stretch' }}>
              {filteredCrops.map((crop) => {
                const imageIdx = carouselIndex[crop._id] || 0;
                const images = crop.images && crop.images.length ? crop.images : [publicUrl + "assets/images/blog/blog-v1-img1.jpg"];

                const level = (crop.gradinglevel || '').toLowerCase();
                const isRotten = level === "rotten";
                const isIntermediate = level === "intermediate";
                const base = Number(crop.priceperkg) || 0;
                const discounted = isIntermediate ? base * 0.8 : base; // -20%

                return (
                  <div
                    className="col-xl-4 col-lg-4 wow animated fadeInUp"
                    data-wow-delay={".1s"}
                    key={crop._id}
                    style={{ marginBottom: 28, display: 'flex' }}
                  >
                    <div
                      className="blog-one__single"
                      style={{
                        borderRadius: 17,
                        boxShadow: "0 4px 24px 0 rgba(0,180,107,0.10)",
                        overflow: "hidden",
                        background: isRotten ? "#f8f8f8" : "#fff",
                        display: "flex",
                        flexDirection: "column",
                        height: "100%",
                        width: "100%",
                        minHeight: 540
                      }}
                    >
                      {/* Image */}
                      <div className="" style={{ position: "relative", background: "#f8fbfc" }}>
                        <img
                          src={images[imageIdx]}
                          alt={crop.cropname}
                          style={{ width: "100%", height: 205, objectFit: "cover", borderRadius: "0 0 13px 13px" }}
                        />
                        {images.length > 1 && !isRotten && (
                          <>
                            <button
                              onClick={() => this.handleCarousel(crop._id, -1)}
                              style={{
                                position: "absolute", left: 5, top: "45%", background: "#fff", border: "none",
                                borderRadius: "50%", width: 32, height: 32, fontWeight: 900, fontSize: 17, opacity: 0.82, cursor: "pointer"
                              }}>‹</button>
                            <button
                              onClick={() => this.handleCarousel(crop._id, 1)}
                              style={{
                                position: "absolute", right: 5, top: "45%", background: "#fff", border: "none",
                                borderRadius: "50%", width: 32, height: 32, fontWeight: 900, fontSize: 17, opacity: 0.82, cursor: "pointer"
                              }}>›</button>
                          </>
                        )}
                        <span style={{
                          position: "absolute", bottom: 7, right: 10,
                          background:
                            crop.gradinglevel === "Healthy" ? "#00c48c" :
                            (isRotten ? "#c0392b" : "#ffa042"),
                          color: "#fff", padding: "4px 15px", borderRadius: 9, fontWeight: 800, fontSize: 14,
                          boxShadow: "0 2px 8px 0 rgba(0,0,0,0.09)"
                        }}>
                          {crop.gradinglevel}
                        </span>
                        {isIntermediate && (
                          <span style={{
                            position: "absolute", top: 8, left: 8,
                            background: "#ffedd5", color: "#b45309", padding: "4px 10px",
                            borderRadius: 8, fontWeight: 800, fontSize: 13
                          }}>
                            -20% OFF
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="blog-one__single-content"
                           style={{ padding: "25px 20px 19px 20px", display: "flex", flexDirection: "column", flex: 1 }}>
                        <div className="blog-one__single-content-inner" style={{ marginBottom: 6 }}>
                          <h2 style={{ fontWeight: 900, fontSize: 22, marginBottom: 6, color: "#207142" }}>
                            {crop.cropname}
                          </h2>
                          <div style={{ fontWeight: 700, color: "#003", fontSize: 14.5 }}>
                            <span style={{ color: "#178" }}>Farmer:</span> {crop.userid?.firstname} {crop.userid?.lastname}
                            <br />
                            <span style={{ color: "#178" }}>Email:</span> {crop.userid?.email}
                          </div>
                          <p style={{
                            fontSize: 14.8, color: "#183c", display: "-webkit-box",
                            WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", minHeight: 68
                          }}>
                            {crop.description}
                          </p>

                          {/* Rotten warning text */}
                          {isRotten && (
                            <div style={{ color: "#c0392b", fontWeight: 700, marginTop: 6 }}>
                              This crop can’t buy due to its health condition.
                            </div>
                          )}
                        </div>

                        {/* Prices */}
                        <div style={{ display: "flex", gap: 15, alignItems: "center", fontSize: 15.7, marginBottom: 8 }}>
                          {isIntermediate ? (
                            <>
                              <span style={{
                                background: "#fff5f0", color: "#b91c1c", fontWeight: 800,
                                borderRadius: 7, padding: "4px 13px", textDecoration: "line-through"
                              }}>
                                Rs. {fmt(base)} /kg
                              </span>
                              <span style={{
                                background: "#e7fbf3", color: "#14b176", fontWeight: 900,
                                borderRadius: 7, padding: "4px 13px"
                              }}>
                                Rs. {fmt(discounted)} /kg
                              </span>
                            </>
                          ) : (
                            <span style={{ background: "#e7fbf3", color: "#14b176", fontWeight: 800, borderRadius: 7, padding: "4px 13px" }}>
                              Rs. {fmt(base)} /kg
                            </span>
                          )}
                          <span style={{ background: "#f0f5fa", color: "#223", fontWeight: 700, borderRadius: 7, padding: "4px 13px" }}>
                            {crop.totalkg} kg
                          </span>
                        </div>

                        {/* Buy button */}
                        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "auto" }}>
                          <button
                            className="btn btn-success"
                            style={{
                              background: isRotten ? "#aaa" : "linear-gradient(90deg,#0ecc83 0,#00a86b 100%)",
                              color: "#fff", fontWeight: 800, borderRadius: 7, fontSize: 16.5,
                              border: "none", padding: "10px 22px",
                              boxShadow: isRotten ? "none" : "0 2px 10px 0 rgba(0,168,107,0.12)",
                              cursor: isRotten ? "not-allowed" : "pointer",
                              pointerEvents: isRotten ? "none" : "auto"
                            }}
                            disabled={isRotten}
                            onClick={() => this.handleBuy(crop)}
                          >
                            {isRotten ? "Not Available" : "Buy"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Responsive styles */}
          <style>{`
            @media (max-width: 900px) {
              .blog-one__single-content { font-size: 94% !important; }
            }
            @media (max-width: 600px) {
              .blog-one__single-content { font-size: 88% !important; }
              .blog-one__single-img img { height: 170px !important; }
            }
          `}</style>

          {/* Buy popup */}
          {this.state.showBuyPopup && (
            <div style={{
              position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
              background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center",
              zIndex: 9999
            }}>
              <div style={{
                background: "#fff", borderRadius: 17, padding: 36, minWidth: 320, boxShadow: "0 4px 30px 0 rgba(20,80,120,0.19)"
              }}>
                <h3 style={{ fontWeight: 900, color: "#0a6" }}>
                  Buy {this.state.selectedCrop?.cropname}
                </h3>

                {(() => {
                  const sc = this.state.selectedCrop || {};
                  const level = (sc.gradinglevel || '').toLowerCase();
                  const base = Number(sc.priceperkg) || 0;
                  const disc = level === 'intermediate' ? base * 0.8 : base;
                  return (
                    <div style={{ margin: "16px 0 18px" }}>
                      <span style={{ color: "#178", fontWeight: 600 }}>
                        Available: {sc.totalkg} kg<br />
                        {level === 'intermediate' ? (
                          <>
                            Price per kg:&nbsp;
                            <span style={{ textDecoration: 'line-through', color: '#b91c1c' }}>Rs. {base.toFixed(2)}</span>
                            &nbsp;→&nbsp;
                            <span style={{ color: '#14b176', fontWeight: 800 }}>Rs. {disc.toFixed(2)}</span>
                            &nbsp;(-20%)
                          </>
                        ) : (
                          <>Price per kg: Rs. {base.toFixed(2)}</>
                        )}
                      </span>
                    </div>
                  );
                })()}

                <input
                  type="number"
                  min="1"
                  max={this.state.selectedCrop?.totalkg}
                  placeholder="Enter quantity (kg)"
                  value={this.state.buyKg}
                  onChange={this.handleBuyKgChange}
                  style={{
                    padding: "9px 14px", fontSize: 17, borderRadius: 7, border: "1px solid #c3e6cb", width: "100%", marginBottom: 12
                  }}
                />
                {this.state.buyError && (
                  <div style={{ color: "#e74c3c", marginBottom: 10 }}>{this.state.buyError}</div>
                )}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                  <button
                    onClick={this.closeBuyPopup}
                    style={{ padding: "7px 19px", borderRadius: 7, fontWeight: 700, border: "none", background: "#eee", color: "#222" }}
                    disabled={this.state.buying}
                  >Cancel</button>
                  <button
                    onClick={this.confirmBuy}
                    style={{ padding: "7px 25px", borderRadius: 7, fontWeight: 700, border: "none", background: "#0ecc83", color: "#fff" }}
                    disabled={this.state.buying}
                  >
                    {this.state.buying ? "Processing..." : "Confirm"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }
}
