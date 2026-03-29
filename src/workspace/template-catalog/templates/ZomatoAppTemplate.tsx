import { Icon } from "@iconify/react";
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useAnimationProgress, useCountUp, useOscillation } from "../hooks/useAnimationProgress";
import { useStagger } from "../hooks/useStagger";

export const ZOMATO_APP_TEMPLATE_DURATION = 240;

type FoodItem = {
  name: string;
  subtitle: string;
  price: string;
  imageSrc: string;
};

type RestaurantCard = {
  imageSrc: string;
  rating: string;
  reviews: number;
};

export type ZomatoAppTemplateProps = {
  title?: string;
  subtitle?: string;
  accentColor?: string;
  balanceTarget?: number;
  locationText?: string;
  avatarSrc?: string;
  foodItems?: FoodItem[];
  restaurants?: RestaurantCard[];
};

const DEFAULT_FOOD_ITEMS: FoodItem[] = [
  {
    name: "Chicken Burger",
    subtitle: "Cheesy Mozarella",
    price: "149.00",
    imageSrc:
      "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/790a21ee-aedc-4ea6-98ea-de112b2fd209/images/1760960210129-88ef2260-cc35-4e29-a218-337631c0f223.jpg",
  },
  {
    name: "Masala Fries",
    subtitle: "Cheesy Fries",
    price: "79.00",
    imageSrc:
      "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/790a21ee-aedc-4ea6-98ea-de112b2fd209/images/1760960073450-6a818449-d893-4d7a-be72-6e9bde7f31e9.jpg",
  },
];

const DEFAULT_RESTAURANTS: RestaurantCard[] = [
  {
    imageSrc:
      "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/052598dc-087e-45c5-8c04-790a2eb74891/images/1760701007447-8a06c797-4931-497d-a407-f8c34de1c4f2.jpg",
    rating: "4.5",
    reviews: 400,
  },
  {
    imageSrc:
      "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/052598dc-087e-45c5-8c04-790a2eb74891/images/1760701144812-b75c9884-4fd6-4e76-a3da-de1c0f46a84b.webp",
    rating: "4.8",
    reviews: 320,
  },
];

const Sparkle: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <div style={{ position: "relative", width: size, height: size }}>
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: size,
        height: size * 0.25,
        backgroundColor: color,
        borderRadius: size,
      }}
    />
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%) rotate(90deg)",
        width: size,
        height: size * 0.25,
        backgroundColor: color,
        borderRadius: size,
      }}
    />
  </div>
);

const NavIcon: React.FC<{ icon: string; active?: boolean; badge?: boolean; accentColor: string }> = ({
  icon,
  active = false,
  badge = false,
  accentColor,
}) => (
  <div style={{ position: "relative" }}>
    <Icon icon={icon} style={{ fontSize: 24, opacity: active ? 1 : 0.45, color: active ? accentColor : "#666" }} />
    {badge ? (
      <div
        style={{
          position: "absolute",
          top: -4,
          right: -4,
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: accentColor,
        }}
      />
    ) : null}
  </div>
);

export const ZomatoAppTemplate: React.FC<ZomatoAppTemplateProps> = ({
  title = "Zomato",
  subtitle = "Order Food, Anytime",
  accentColor = "#E23744",
  balanceTarget = 1500,
  locationText = "Durga Nagar, Ponneri.",
  avatarSrc = "https://i.pravatar.cc/120?img=12",
  foodItems = DEFAULT_FOOD_ITEMS,
  restaurants = DEFAULT_RESTAURANTS,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const redCircleScale = spring({ frame: frame - 10, fps, config: { damping: 10, stiffness: 100 } });
  const phoneScale = spring({ frame: frame - 5, fps, config: { damping: 12, stiffness: 80 } });
  const phoneRotate = interpolate(frame, [0, 15], [5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cardSlide = spring({ frame: frame - 15, fps, config: { damping: 15, stiffness: 100 } });

  const headingProgress = useAnimationProgress({ startFrame: 20, endFrame: 24 });
  const subheadingProgress = useAnimationProgress({ startFrame: 23, endFrame: 27 });

  const foodCardA = useStagger(0, { startFrame: 35, stepFrames: 3, durationFrames: 8, fromY: 30 });
  const foodCardB = useStagger(1, { startFrame: 35, stepFrames: 3, durationFrames: 8, fromY: 30 });
  const restaurantA = useStagger(0, { startFrame: 50, stepFrames: 3, durationFrames: 8, fromY: 40 });
  const restaurantB = useStagger(1, { startFrame: 50, stepFrames: 3, durationFrames: 8, fromY: 40 });
  const pillA = useStagger(0, { startFrame: 26, stepFrames: 2, durationFrames: 6, fromY: 20 });
  const pillB = useStagger(1, { startFrame: 26, stepFrames: 2, durationFrames: 6, fromY: 20 });
  const pillC = useStagger(2, { startFrame: 26, stepFrames: 2, durationFrames: 6, fromY: 20 });

  const balanceCount = useCountUp({ from: 0, to: balanceTarget, startFrame: 15, endFrame: 59, round: true });
  const rating1Count = useCountUp({ from: 0, to: restaurants[0]?.reviews ?? 0, startFrame: 50, endFrame: 59, round: true });
  const rating2Count = useCountUp({ from: 0, to: restaurants[1]?.reviews ?? 0, startFrame: 53, endFrame: 59, round: true });

  const floatY = useOscillation({ amplitude: 30, speed: 0.016 });
  const sparkleOpacity = 0.7 + useOscillation({ amplitude: 0.3, speed: 0.2 });
  const navPulse = 1 + useOscillation({ amplitude: 0.1, speed: 0.3 });

  const headingY = interpolate(headingProgress, [0, 1], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subheadingY = interpolate(subheadingProgress, [0, 1], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#f5f5f5" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          transform: `translate(-50%, -50%) scale(${redCircleScale})`,
          width: 610,
          height: 610,
          borderRadius: "50%",
          backgroundColor: accentColor,
          zIndex: 0,
        }}
      />

      <div style={{ position: "absolute", left: "15%", top: "20%", transform: `translateY(${floatY}px)`, opacity: sparkleOpacity }}>
        <Sparkle size={40} color={accentColor} />
      </div>
      <div style={{ position: "absolute", right: "12%", bottom: "15%", transform: `translateY(${floatY * 0.8}px)`, opacity: sparkleOpacity * 0.85 }}>
        <Sparkle size={48} color={accentColor} />
      </div>

      <div style={{ position: "absolute", top: 30, left: "50%", transform: "translateX(-50%)", textAlign: "center", zIndex: 2 }}>
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: accentColor,
            marginBottom: 10,
            letterSpacing: -2,
            opacity: headingProgress,
            transform: `translateY(${headingY}px)`,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 32, color: "#666", fontWeight: 500, opacity: subheadingProgress, transform: `translateY(${subheadingY}px)` }}>{subtitle}</div>
      </div>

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
        <div style={{ width: "100%", height: "100%", backgroundColor: "#1a1a1a", borderRadius: 50, padding: 12, boxShadow: "0 40px 80px rgba(0,0,0,0.3)" }}>
          <div style={{ width: "100%", height: "100%", backgroundColor: "#fff", borderRadius: 40, overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 140, height: 30, backgroundColor: "#1a1a1a", borderBottomLeftRadius: 20, borderBottomRightRadius: 20, zIndex: 10 }} />
            <div style={{ padding: "8px 20px", display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 600 }}>
              <span>9:41</span>
              <div style={{ display: "flex", gap: 8 }}>
                <Icon icon="mdi:signal" />
                <Icon icon="mdi:wifi" />
                <Icon icon="mdi:battery" />
              </div>
            </div>

            <div style={{ padding: "10px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 9, color: accentColor, marginBottom: 2 }}>Location</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>{locationText}</div>
                </div>
                <div style={{ width: 36, height: 36, borderRadius: 18, overflow: "hidden" }}>
                  <Img src={avatarSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              </div>

              <div style={{ backgroundColor: "#f5f5f5", borderRadius: 10, padding: "10px 12px", marginBottom: 16, fontSize: 11, color: "#999", display: "flex", alignItems: "center", gap: 8 }}>
                <Icon icon="mdi:magnify" />
                <span>Search Restaurant or Food Items</span>
              </div>

              <div
                style={{
                  background: `linear-gradient(135deg, ${accentColor} 0%, #C62828 100%)`,
                  borderRadius: 16,
                  padding: 20,
                  marginBottom: 16,
                  transform: `translateY(${(1 - cardSlide) * 50}px)`,
                  opacity: cardSlide,
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 700, color: "rgba(255,255,255,0.3)", marginBottom: 20 }}>zomato</div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.9)", marginBottom: 4 }}>Food Card Balance</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: "#fff" }}>₹{Math.max(0, balanceCount).toLocaleString()}</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                {[
                  { label: "Fast Food", anim: pillA, active: true },
                  { label: "Drink", anim: pillB, active: false },
                  { label: "Ice Cream", anim: pillC, active: false },
                ].map((pill) => (
                  <div
                    key={pill.label}
                    style={{
                      borderRadius: 20,
                      padding: "8px 16px",
                      fontSize: 11,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      opacity: pill.anim.opacity,
                      transform: pill.anim.transform,
                      backgroundColor: pill.active ? accentColor : "#fff",
                      border: pill.active ? "none" : `1px solid ${accentColor}`,
                      color: pill.active ? "#fff" : accentColor,
                    }}
                  >
                    <span>{pill.label}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
                {foodItems.slice(0, 2).map((item, index) => {
                  const anim = index === 0 ? foodCardA : foodCardB;
                  return (
                    <div key={item.name} style={{ flex: 1, backgroundColor: "#fff", borderRadius: 16, padding: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", opacity: anim.opacity, transform: anim.transform }}>
                      <div style={{ width: "100%", height: 80, borderRadius: 12, marginBottom: 8, overflow: "hidden" }}>
                        <Img src={item.imageSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#333" }}>{item.name}</div>
                      <div style={{ fontSize: 9, color: "#999", marginBottom: 6 }}>{item.subtitle}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: accentColor }}>₹{item.price}</div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                {restaurants.slice(0, 2).map((restaurant, index) => {
                  const anim = index === 0 ? restaurantA : restaurantB;
                  const reviewValue = index === 0 ? rating1Count : rating2Count;
                  return (
                    <div key={restaurant.imageSrc} style={{ flex: 1, height: 100, borderRadius: 12, overflow: "hidden", opacity: anim.opacity, transform: anim.transform, position: "relative" }}>
                      <Img src={restaurant.imageSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <div style={{ position: "absolute", top: 8, left: 8, backgroundColor: "#fff", borderRadius: 8, padding: "4px 8px", fontSize: 9, fontWeight: 600 }}>
                        ⭐ {restaurant.rating} ({Math.max(0, reviewValue)})
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 70, backgroundColor: "#fff", borderTop: "1px solid #f0f0f0", display: "flex", justifyContent: "space-around", alignItems: "center", paddingBottom: 10 }}>
              <NavIcon icon="mdi:home" active accentColor={accentColor} />
              <NavIcon icon="mdi:clipboard-text-outline" accentColor={accentColor} />
              <div style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: accentColor, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${navPulse})` }}>
                <Icon icon="mdi:shopping" style={{ color: "#fff", fontSize: 28 }} />
              </div>
              <NavIcon icon="mdi:heart-outline" badge accentColor={accentColor} />
              <NavIcon icon="mdi:cog-outline" accentColor={accentColor} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
