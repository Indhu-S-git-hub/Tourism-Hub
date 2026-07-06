export default function Explore({ places = [], onView }) {

  const getImageURL = (image) => {
    if (!image) return "/images/viewpoint.jpg";
    if (image.startsWith("http")) return image;
    if (image.startsWith("/")) return image;
    return `/images/${image}`;
  };

  return (
    <div style={{
      marginTop: "50px",
      padding: "20px",
      color: "white"
    }}>

      {/* GRID */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "25px",
        maxWidth: "1200px",
        margin: "0 auto"
      }}>

        {places.map((place, i) => {
          const imageURL = getImageURL(place.image);

          return (
            <div key={i} style={{
              borderRadius: "18px",
              overflow: "hidden",
              background: "rgba(30, 41, 59, 0.9)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              cursor: "pointer"
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-8px)";
                e.currentTarget.style.boxShadow = "0 20px 45px rgba(0,0,0,0.6)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0px)";
                e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.4)";
              }}
            >

              {/* IMAGE */}
              <div style={{
                position: "relative",
                height: "220px",
                overflow: "hidden"
              }}>
                <img
                  src={imageURL}
                  alt={place.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover"
                  }}
                />

                <div style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "60%",
                  background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)"
                }} />
              </div>

              {/* CONTENT */}
              <div style={{ padding: "18px" }}>
                <h2 style={{ fontSize: "1.4rem", marginBottom: "5px" }}>
                  {place.name}
                </h2>

                <p style={{ color: "#93c5fd", marginBottom: "10px" }}>
                  📍 {place.location}
                </p>

                <p style={{
                  color: "#cbd5e1",
                  fontSize: "0.95rem",
                  lineHeight: "1.4"
                }}>
                  {place.description}
                </p>

                {/* SAFE BUTTON */}
                <button
                  onClick={() => {
                    if (typeof onView === "function") {
                      onView(place);
                    }
                  }}
                  style={{
                    marginTop: "15px",
                    width: "100%",
                    padding: "12px",
                    borderRadius: "12px",
                    background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
                    color: "white",
                    border: "none",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "0.3s"
                  }}
                >
                  View Details
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}