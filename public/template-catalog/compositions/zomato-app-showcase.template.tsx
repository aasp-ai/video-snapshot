const {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  Img,
} = window.Remotion;

export const durationInFrames_zomato_app_showcase = 240;

const ZomatoAppShowcase = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Red circle animation - scales from 0-100% with bounce, behind phone
  const redCircleScale = spring({
    frame: frame - 10,
    fps,
    config: { damping: 10, stiffness: 100 },
  });

  // Phone entrance animation
  const phoneScale = spring({
    frame: frame - 5,
    fps,
    config: { damping: 12, stiffness: 80 },
  });

  const phoneRotate = interpolate(frame, [0, 15], [5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Card slide in
  const cardSlide = spring({
    frame: frame - 15,
    fps,
    config: { damping: 15, stiffness: 100 },
  });

  // Header animations - separate for heading and subheading
  const headingOpacity = interpolate(frame, [20, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headingY = interpolate(frame, [20, 24], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  const subheadingOpacity = interpolate(frame, [23, 27], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subheadingY = interpolate(frame, [23, 27], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Category pills animation - staggered
  const pill1Opacity = interpolate(frame, [26, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pill1Y = interpolate(frame, [26, 30], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  const pill2Opacity = interpolate(frame, [28, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pill2Y = interpolate(frame, [28, 32], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  const pill3Opacity = interpolate(frame, [30, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pill3Y = interpolate(frame, [30, 34], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Food items stagger
  const item1Opacity = interpolate(frame, [35, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const item1Y = interpolate(frame, [35, 42], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  const item2Opacity = interpolate(frame, [38, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const item2Y = interpolate(frame, [38, 45], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Restaurant section heading
  const restaurantHeadingOpacity = interpolate(frame, [48, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const restaurantHeadingY = interpolate(frame, [48, 52], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Restaurant cards - staggered
  const restaurant1Opacity = interpolate(frame, [50, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const restaurant1Y = interpolate(frame, [50, 56], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  const restaurant2Opacity = interpolate(frame, [53, 59], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const restaurant2Y = interpolate(frame, [53, 59], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Number count-up animations
  const balanceCount = Math.min(
    1500,
    Math.floor(interpolate(frame, [15, 59], [0, 1500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })),
  );
  const rating1Count = Math.min(
    400,
    Math.floor(interpolate(frame, [50, 59], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })),
  );
  const rating2Count = Math.min(
    320,
    Math.floor(interpolate(frame, [53, 59], [0, 320], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })),
  );

  // Background + decorations - scattered with staggered bounce
  const plus1Scale = spring({ frame: frame - 8, fps, config: { damping: 8, stiffness: 120 } });
  const plus2Scale = spring({ frame: frame - 12, fps, config: { damping: 8, stiffness: 120 } });
  const plus3Scale = spring({ frame: frame - 16, fps, config: { damping: 8, stiffness: 120 } });
  const plus4Scale = spring({ frame: frame - 20, fps, config: { damping: 8, stiffness: 120 } });
  const plus5Scale = spring({ frame: frame - 24, fps, config: { damping: 8, stiffness: 120 } });

  // Floating sparkles
  const sparkle1Y = interpolate(frame, [0, 120], [0, -30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sparkle1Opacity = Math.sin(frame * 0.2) * 0.3 + 0.7;

  const sparkle2Y = interpolate(frame, [0, 120], [0, -40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sparkle2Opacity = Math.sin(frame * 0.16 + 1) * 0.3 + 0.7;

  // Bottom nav pulse
  const navPulse = Math.sin(frame * 0.3) * 0.1 + 1;

  // Calculate red circle size (50% of phone height)
  const circleSize = 610;

  return (
    <AbsoluteFill style={{ backgroundColor: "#f5f5f5" }}>
      {/* Red circle behind phone - centered on screen */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          transform: `translate(-50%, -50%) scale(${redCircleScale})`,
          width: circleSize,
          height: circleSize,
          borderRadius: "50%",
          backgroundColor: "#E23744",
          zIndex: 0,
        }}
      />

      {/* Scattered + decorations with staggered bounce */}
      <div style={{ position: "absolute", left: "18%", top: "35%", transform: `scale(${plus1Scale})`, fontSize: 48, color: "#E23744", fontWeight: "bold", zIndex: 1 }}>+</div>
      <div style={{ position: "absolute", right: "15%", top: "25%", transform: `scale(${plus2Scale})`, fontSize: 36, color: "#E23744", fontWeight: "bold", zIndex: 1 }}>+</div>
      <div style={{ position: "absolute", left: "10%", bottom: "30%", transform: `scale(${plus3Scale})`, fontSize: 40, color: "#E23744", fontWeight: "bold", zIndex: 1 }}>+</div>
      <div style={{ position: "absolute", right: "20%", bottom: "20%", transform: `scale(${plus4Scale})`, fontSize: 44, color: "#E23744", fontWeight: "bold", zIndex: 1 }}>+</div>
      <div style={{ position: "absolute", left: "25%", top: "15%", transform: `scale(${plus5Scale})`, fontSize: 32, color: "#E23744", fontWeight: "bold", zIndex: 1 }}>+</div>

      {/* Sparkle decorations */}
      <div style={{ position: "absolute", left: "15%", top: "20%", transform: `translateY(${sparkle1Y}px)`, opacity: sparkle1Opacity, zIndex: 1 }}>
        <Sparkle size={40} color="#E23744" />
      </div>
      <div style={{ position: "absolute", left: "12%", top: "25%", transform: `translateY(${sparkle1Y * 0.7}px)`, opacity: sparkle1Opacity * 0.8, zIndex: 1 }}>
        <Sparkle size={24} color="#E23744" />
      </div>
      <div style={{ position: "absolute", right: "12%", bottom: "15%", transform: `translateY(${sparkle2Y}px)`, opacity: sparkle2Opacity, zIndex: 1 }}>
        <Sparkle size={50} color="#E23744" />
      </div>

      {/* Title text */}
      <div style={{ position: "absolute", top: 30, left: "50%", transform: "translateX(-50%)", textAlign: "center", zIndex: 2 }}>
        <div style={{ fontSize: 72, fontWeight: 800, color: "#E23744", marginBottom: 10, letterSpacing: -2, opacity: headingOpacity, transform: `translateY(${headingY}px)` }}>Zomato</div>
        <div style={{ fontSize: 32, color: "#666", fontWeight: 500, opacity: subheadingOpacity, transform: `translateY(${subheadingY}px)` }}>Order Food, Anytime</div>
      </div>

      {/* Phone mockup */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          transform: `translate(-50%, -50%) scale(${phoneScale}) rotate(${phoneRotate}deg)`,
          width: 400,
          height: 820,
          zIndex: 10,
        }}
      >
        {/* Phone frame */}
        <div style={{ width: "100%", height: "100%", backgroundColor: "#1a1a1a", borderRadius: 50, padding: 12, boxShadow: "0 40px 80px rgba(0,0,0,0.3)" }}>
          {/* Screen */}
          <div style={{ width: "100%", height: "100%", backgroundColor: "#fff", borderRadius: 40, overflow: "hidden", position: "relative" }}>
            {/* Notch */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: "50%",
                transform: "translateX(-50%)",
                width: 140,
                height: 30,
                backgroundColor: "#1a1a1a",
                borderBottomLeftRadius: 20,
                borderBottomRightRadius: 20,
                zIndex: 10,
              }}
            />

            {/* Status bar with icons */}
            <div style={{ padding: "8px 20px", display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 600, alignItems: "center" }}>
              <span>9:41</span>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <window.IconifyIcon icon="mdi:signal" style={{ fontSize: 14, color: "#333" }} />
                <window.IconifyIcon icon="mdi:wifi" style={{ fontSize: 14, color: "#333" }} />
                <window.IconifyIcon icon="mdi:battery" style={{ fontSize: 14, color: "#333" }} />
              </div>
            </div>

            {/* App content */}
            <div style={{ padding: "10px 20px" }}>
              {/* Location header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 9, color: "#E23744", marginBottom: 2 }}>📍 Location</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>Durga Nagar, Ponneri.</div>
                </div>
                <div style={{ width: 36, height: 36, borderRadius: 18, overflow: "hidden" }}>
                  <Img
                    src={window.BazaarAvatars["downie"]}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
              </div>

              {/* Search bar */}
              <div style={{ backgroundColor: "#f5f5f5", borderRadius: 10, padding: "10px 12px", marginBottom: 16, fontSize: 11, color: "#999", display: "flex", alignItems: "center", gap: 8 }}>
                <window.IconifyIcon icon="mdi:magnify" style={{ fontSize: 16, color: "#999" }} />
                <span>Search Restaurant or Food Items</span>
              </div>

              {/* Zomato card */}
              <div
                style={{
                  background: "linear-gradient(135deg, #E23744 0%, #C62828 100%)",
                  borderRadius: 16,
                  padding: 20,
                  marginBottom: 16,
                  position: "relative",
                  overflow: "hidden",
                  transform: `translateY(${(1 - cardSlide) * 50}px)`,
                  opacity: cardSlide,
                }}
              >
                <div style={{ position: "absolute", bottom: -20, left: -20, width: 100, height: 100, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.1)" }} />
                <div style={{ position: "absolute", bottom: -10, left: -10, width: 80, height: 80, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.1)" }} />
                <div style={{ fontSize: 24, fontWeight: 700, color: "rgba(255,255,255,0.3)", marginBottom: 20 }}>zomato</div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.9)", marginBottom: 4 }}>Food Card Balance</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: "#fff" }}>₹{balanceCount.toLocaleString()}</div>
                </div>
              </div>

              {/* Category pills */}
              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <div style={{ backgroundColor: "#E23744", borderRadius: 20, padding: "8px 16px", fontSize: 11, color: "#fff", display: "flex", alignItems: "center", gap: 6, opacity: pill1Opacity, transform: `translateY(${pill1Y}px)` }}>
                  <window.IconifyIcon icon="mdi:hamburger" style={{ fontSize: 14 }} />
                  <span>Fast Food</span>
                </div>
                <div style={{ backgroundColor: "#fff", border: "1px solid #E23744", borderRadius: 20, padding: "8px 16px", fontSize: 11, color: "#E23744", display: "flex", alignItems: "center", gap: 6, opacity: pill2Opacity, transform: `translateY(${pill2Y}px)` }}>
                  <window.IconifyIcon icon="mdi:cup" style={{ fontSize: 14 }} />
                  <span>Drink</span>
                </div>
                <div style={{ backgroundColor: "#fff", border: "1px solid #E23744", borderRadius: 20, padding: "8px 16px", fontSize: 11, color: "#E23744", display: "flex", alignItems: "center", gap: 6, opacity: pill3Opacity, transform: `translateY(${pill3Y}px)` }}>
                  <window.IconifyIcon icon="mdi:ice-cream" style={{ fontSize: 14 }} />
                  <span>Ice Cream</span>
                </div>
              </div>

              {/* Popular Items */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#E23744" }}>Popular Item</div>
                <div style={{ fontSize: 10, color: "#999" }}>See All</div>
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
                <div style={{ flex: 1, backgroundColor: "#fff", borderRadius: 16, padding: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", opacity: item1Opacity, transform: `translateY(${item1Y}px)` }}>
                  <div style={{ width: "100%", height: 80, backgroundColor: "#f5f5f5", borderRadius: 12, marginBottom: 8, overflow: "hidden", position: "relative" }}>
                    <Img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/790a21ee-aedc-4ea6-98ea-de112b2fd209/images/1760960210129-88ef2260-cc35-4e29-a218-337631c0f223.jpg" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#333", marginBottom: 2 }}>Chicken Burger</div>
                  <div style={{ fontSize: 9, color: "#999", marginBottom: 6 }}>Cheesy Mozarella</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#E23744" }}>₹149.00</div>
                    <div style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: "#E23744", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 16 }}>+</div>
                  </div>
                </div>

                <div style={{ flex: 1, backgroundColor: "#fff", borderRadius: 16, padding: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", opacity: item2Opacity, transform: `translateY(${item2Y}px)` }}>
                  <div style={{ width: "100%", height: 80, backgroundColor: "#f5f5f5", borderRadius: 12, marginBottom: 8, overflow: "hidden", position: "relative" }}>
                    <Img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/790a21ee-aedc-4ea6-98ea-de112b2fd209/images/1760960073450-6a818449-d893-4d7a-be72-6e9bde7f31e9.jpg" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#333", marginBottom: 2 }}>Masala Fries</div>
                  <div style={{ fontSize: 9, color: "#999", marginBottom: 6 }}>Cheesy Fries</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#E23744" }}>₹79.00</div>
                    <div style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: "#E23744", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 16 }}>+</div>
                  </div>
                </div>
              </div>

              {/* Restaurant Near You */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, opacity: restaurantHeadingOpacity, transform: `translateY(${restaurantHeadingY}px)` }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#E23744" }}>Restaurant Near You</div>
                <div style={{ fontSize: 10, color: "#999" }}>See All</div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1, height: 100, backgroundColor: "#f5f5f5", borderRadius: 12, position: "relative", overflow: "hidden", opacity: restaurant1Opacity, transform: `translateY(${restaurant1Y}px)` }}>
                  <Img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/052598dc-087e-45c5-8c04-790a2eb74891/images/1760701007447-8a06c797-4931-497d-a407-f8c34de1c4f2.jpg" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div style={{ position: "absolute", top: 8, left: 8, backgroundColor: "#fff", borderRadius: 8, padding: "4px 8px", fontSize: 9, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                    <span>⭐</span>
                    <span>4.5</span>
                    <span style={{ color: "#999" }}>({rating1Count})</span>
                  </div>
                </div>
                <div style={{ flex: 1, height: 100, backgroundColor: "#f5f5f5", borderRadius: 12, position: "relative", overflow: "hidden", opacity: restaurant2Opacity, transform: `translateY(${restaurant2Y}px)` }}>
                  <Img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/052598dc-087e-45c5-8c04-790a2eb74891/images/1760701144812-b75c9884-4fd6-4e76-a3da-de1c0f46a84b.webp" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div style={{ position: "absolute", top: 8, left: 8, backgroundColor: "#fff", borderRadius: 8, padding: "4px 8px", fontSize: 9, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                    <span>⭐</span>
                    <span>4.8</span>
                    <span style={{ color: "#999" }}>({rating2Count})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom navigation */}
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 70, backgroundColor: "#fff", borderTop: "1px solid #f0f0f0", display: "flex", justifyContent: "space-around", alignItems: "center", paddingBottom: 10 }}>
              <NavIcon icon={<window.IconifyIcon icon="mdi:home" style={{ fontSize: 24 }} />} active />
              <NavIcon icon={<window.IconifyIcon icon="mdi:clipboard-text-outline" style={{ fontSize: 24 }} />} />
              <div style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: "#E23744", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, transform: `scale(${navPulse})`, boxShadow: "0 4px 12px rgba(226, 55, 68, 0.3)" }}>
                <window.IconifyIcon icon="mdi:shopping" style={{ fontSize: 28, color: "#fff" }} />
              </div>
              <NavIcon icon={<window.IconifyIcon icon="mdi:heart-outline" style={{ fontSize: 24 }} />} badge />
              <NavIcon icon={<window.IconifyIcon icon="mdi:cog-outline" style={{ fontSize: 24 }} />} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Sparkle = ({ size, color }) => {
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: size, height: size * 0.25, backgroundColor: color, borderRadius: size }} />
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%) rotate(90deg)", width: size, height: size * 0.25, backgroundColor: color, borderRadius: size }} />
    </div>
  );
};

const NavIcon = ({ icon, active, badge }) => {
  return (
    <div style={{ position: "relative" }}>
      <div style={{ opacity: active ? 1 : 0.4, color: active ? "#E23744" : "#666" }}>{icon}</div>
      {badge && <div style={{ position: "absolute", top: -4, right: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: "#E23744" }} />}
    </div>
  );
};

export default ZomatoAppShowcase;
