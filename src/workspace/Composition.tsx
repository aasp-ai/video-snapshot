import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  SCENE_TIMING,
  TOTAL_FRAMES,
  TRANSITION_OVERLAP,
  VIDEO_CONFIG,
} from "./VideoConfig";
import { CalendarAppTemplate } from "./template-catalog/templates/CalendarAppTemplate";
import { StripeDashboardTemplate } from "./template-catalog/templates/StripeDashboardTemplate";
import { ZomatoAppTemplate } from "./template-catalog/templates/ZomatoAppTemplate";

const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const sceneSequence = [
  SCENE_TIMING.scene1Hook,
  SCENE_TIMING.scene2Flow,
  SCENE_TIMING.scene3Workspace,
  SCENE_TIMING.scene4Controls,
  SCENE_TIMING.scene5Landing,
  SCENE_TIMING.scene6Dashboard,
  SCENE_TIMING.scene7Calendar,
  SCENE_TIMING.scene8Outro,
] as const;

const SceneMotion: React.FC<{
  duration: number;
  enterX?: number;
  exitX?: number;
  enterScale?: number;
  exitScale?: number;
  children: React.ReactNode;
}> = ({
  duration,
  enterX = 86,
  exitX = -96,
  enterScale = 1.03,
  exitScale = 0.97,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 130, mass: 0.9 },
  });
  const exitSpring = spring({
    frame: frame - (duration - TRANSITION_OVERLAP),
    fps,
    config: { damping: 20, stiffness: 120, mass: 1 },
  });

  const enter = interpolate(enterSpring, [0, 1], [0, 1], CLAMP);
  const exit = interpolate(exitSpring, [0, 1], [0, 1], CLAMP);

  const x =
    interpolate(enter, [0, 1], [enterX, 0], CLAMP) +
    interpolate(exit, [0, 1], [0, exitX], CLAMP);
  const scale =
    interpolate(enter, [0, 1], [enterScale, 1], CLAMP) *
    interpolate(exit, [0, 1], [1, exitScale], CLAMP);
  const opacity =
    interpolate(enter, [0, 1], [0, 1], CLAMP) *
    interpolate(exit, [0, 0.75, 1], [1, 1, 0], CLAMP);

  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${scale})`, opacity }}>
      {children}
    </AbsoluteFill>
  );
};

const ChapterProgress: React.FC = () => {
  const frame = useCurrentFrame();
  const total = sceneSequence[sceneSequence.length - 1].from + sceneSequence[sceneSequence.length - 1].duration;
  const overall = interpolate(frame, [0, total], [0, 1], CLAMP);

  return (
    <div
      style={{
        position: "absolute",
        top: 16,
        left: 24,
        right: 24,
        zIndex: 200,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          height: 4,
          borderRadius: 999,
          background: "rgba(255,255,255,0.18)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${overall * 100}%`,
            height: "100%",
            background: "linear-gradient(90deg, #ff6a2f 0%, #7a8dff 100%)",
          }}
        />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(8, 1fr)",
          gap: 8,
          marginTop: 8,
        }}
      >
        {sceneSequence.map((scene, index) => {
          const active = frame >= scene.from && frame < scene.from + scene.duration;
          return (
            <div
              key={scene.from}
              style={{
                height: 3,
                borderRadius: 999,
                background: active ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.25)",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const AmbientOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const orbX = Math.sin(frame / 80) * 120;
  const orbY = Math.cos(frame / 92) * 90;
  const orbX2 = Math.cos(frame / 76) * 140;
  const orbY2 = Math.sin(frame / 86) * 70;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 30 }}>
      <div
        style={{
          position: "absolute",
          top: -200,
          right: -140,
          width: 620,
          height: 620,
          borderRadius: "50%",
          transform: `translate(${orbX}px, ${orbY}px)`,
          background:
            "radial-gradient(circle, rgba(255,106,47,0.10) 0%, rgba(255,106,47,0.0) 72%)",
          filter: "blur(18px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -140,
          bottom: -210,
          width: 560,
          height: 560,
          borderRadius: "50%",
          transform: `translate(${orbX2}px, ${orbY2}px)`,
          background:
            "radial-gradient(circle, rgba(122,141,255,0.12) 0%, rgba(122,141,255,0.0) 70%)",
          filter: "blur(20px)",
        }}
      />
    </AbsoluteFill>
  );
};

const IntroHookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const words = ["From", "Prompt", "To", "Product", "Launch"];

  return (
    <SceneMotion duration={SCENE_TIMING.scene1Hook.duration} enterScale={1.05}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 620px at 84% 20%, rgba(255,106,47,0.16), transparent), radial-gradient(1000px 620px at 18% 88%, rgba(100,124,255,0.16), transparent), #06070b",
          color: "#f8f9ff",
          fontFamily: "Inter, sans-serif",
          padding: 52,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 700 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg, #ff6a2f, #ff9c5a)",
              }}
            />
            OCULER
          </div>
          <div style={{ fontSize: 16, color: "rgba(255,255,255,0.7)" }}>Product Demo Engine</div>
        </div>

        <div style={{ marginTop: 68 }}>
          <div
            style={{
              fontSize: 16,
              color: "rgba(255,255,255,0.62)",
              letterSpacing: 2.2,
              textTransform: "uppercase",
            }}
          >
            High-Retention Motion Narrative
          </div>
          <div style={{ marginTop: 18, display: "flex", gap: 14, flexWrap: "wrap" }}>
            {words.map((word, index) => {
              const p = interpolate(
                frame,
                [8 + index * 10, 34 + index * 10],
                [0, 1],
                { ...CLAMP, easing: Easing.bezier(0.2, 0.8, 0.2, 1) },
              );
              const y = interpolate(p, [0, 1], [90, 0], CLAMP);
              return (
                <div
                  key={word}
                  style={{
                    fontSize: 118,
                    fontWeight: 800,
                    lineHeight: 1,
                    color: word === "Launch" ? "#ff6a2f" : "#f8f9ff",
                    opacity: p,
                    transform: `translateY(${y}px)`,
                  }}
                >
                  {word}
                </div>
              );
            })}
          </div>
          <div
            style={{
              marginTop: 26,
              maxWidth: 1300,
              fontSize: 38,
              lineHeight: 1.3,
              color: "rgba(248,249,255,0.72)",
            }}
          >
            Fast-paced visual storytelling with premium transitions, synced SFX,
            and interface-focused product framing.
          </div>
        </div>

        <div style={{ position: "absolute", right: 86, bottom: 90, width: 400, height: 220 }}>
          {[0, 1, 2].map((i) => {
            const p = interpolate(frame, [35 + i * 16, 85 + i * 16], [0, 1], CLAMP);
            const x = 70 + i * 130;
            const y = i === 1 ? 38 : 156;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  background: "radial-gradient(circle at 30% 30%, #a1b1ff, #6972f0)",
                  transform: `scale(${interpolate(p, [0, 1], [0.4, 1], CLAMP)})`,
                  opacity: p,
                }}
              />
            );
          })}
          <svg width={400} height={220} style={{ position: "absolute", inset: 0, opacity: 0.6 }}>
            <line x1="95" y1="184" x2="200" y2="66" stroke="#8790ff" strokeWidth={3} />
            <line x1="200" y1="66" x2="322" y2="184" stroke="#8790ff" strokeWidth={3} />
            <line x1="95" y1="184" x2="322" y2="184" stroke="#8790ff" strokeWidth={3} />
          </svg>
        </div>
      </AbsoluteFill>
    </SceneMotion>
  );
};

const FlowScene: React.FC = () => {
  const frame = useCurrentFrame();
  const steps = [
    "Input Prompt",
    "Scene Planning",
    "Asset Binding",
    "Render Preview",
  ];

  return (
    <SceneMotion duration={SCENE_TIMING.scene2Flow.duration} enterX={120}>
      <AbsoluteFill
        style={{
          background: "#070910",
          color: "#f2f5ff",
          fontFamily: "Inter, sans-serif",
          padding: 56,
        }}
      >
        <div style={{ fontSize: 70, fontWeight: 800, lineHeight: 1.05 }}>
          One pipeline.
          <br />
          <span style={{ color: "#ff6a2f" }}>Four decisive steps.</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, marginTop: 44 }}>
          {steps.map((step, index) => {
            const p = interpolate(frame, [10 + index * 14, 40 + index * 14], [0, 1], CLAMP);
            const glow = 0.15 + Math.max(0, Math.sin((frame + index * 14) / 28)) * 0.25;
            return (
              <div
                key={step}
                style={{
                  borderRadius: 20,
                  border: "1px solid rgba(255,255,255,0.14)",
                  padding: 20,
                  minHeight: 190,
                  background: `linear-gradient(180deg, rgba(255,255,255,${0.05 + glow * 0.4}), rgba(255,255,255,0.02))`,
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [24, 0], CLAMP)}px)`,
                }}
              >
                <div style={{ fontSize: 14, color: "rgba(255,255,255,0.65)" }}>STEP {index + 1}</div>
                <div style={{ marginTop: 10, fontSize: 34, fontWeight: 700 }}>{step}</div>
                <div style={{ marginTop: 10, color: "rgba(255,255,255,0.72)", fontSize: 18, lineHeight: 1.3 }}>
                  {index === 0 && "Capture creative intent and pacing goals."}
                  {index === 1 && "Break into beat-synced visual blocks."}
                  {index === 2 && "Attach media, themes, and SFX choices."}
                  {index === 3 && "Assemble smooth transitions and export."}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            bottom: 82,
            height: 8,
            borderRadius: 999,
            background: "rgba(255,255,255,0.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${interpolate(frame, [0, 220], [0, 100], CLAMP)}%`,
              height: "100%",
              background: "linear-gradient(90deg, #ff6a2f, #7a8dff)",
            }}
          />
        </div>
      </AbsoluteFill>
    </SceneMotion>
  );
};

const WorkspaceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const phases = ["Planning", "Asset Gen", "Video Build", "Preview"];

  return (
    <SceneMotion duration={SCENE_TIMING.scene3Workspace.duration} enterX={100}>
      <AbsoluteFill style={{ background: "#070a11", color: "#f6f8ff", fontFamily: "Inter, sans-serif", padding: "44px 56px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 30, height: "100%" }}>
          <div style={{ borderRadius: 24, border: "1px solid rgba(255,255,255,0.10)", background: "linear-gradient(180deg, rgba(16,20,30,0.96), rgba(8,10,17,0.95))", padding: 24, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ fontSize: 22, fontWeight: 600 }}>Prompt Workspace</div>
              <div style={{ color: "rgba(255,255,255,0.62)" }}>Mar 10, 2026</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,0.10)", borderRadius: 16, padding: 18, fontSize: 20, lineHeight: 1.45, color: "rgba(255,255,255,0.86)" }}>
              Build a launch-ready promo in Oculer style. Keep transitions cinematic,
              pacing aggressive, and motion active every second.
            </div>
            <div style={{ marginTop: 16, border: "1px solid rgba(255,255,255,0.09)", borderRadius: 16, overflow: "hidden" }}>
              {phases.map((phase, index) => {
                const p = interpolate(frame, [20 + index * 20, 52 + index * 20], [0, 1], CLAMP);
                return (
                  <div
                    key={phase}
                    style={{
                      padding: "15px 16px",
                      borderBottom: index < phases.length - 1 ? "1px solid rgba(255,255,255,0.07)" : "none",
                      display: "flex",
                      justifyContent: "space-between",
                      opacity: p,
                      transform: `translateY(${interpolate(p, [0, 1], [10, 0], CLAMP)}px)`,
                    }}
                  >
                    <span style={{ fontSize: 20 }}>{phase}</span>
                    <span style={{ color: p > 0.95 ? "#43d58d" : "#93a0bf", fontWeight: 600 }}>
                      {p > 0.95 ? "Completed" : "Running"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ borderRadius: 24, border: "1px solid rgba(255,255,255,0.09)", background: "linear-gradient(180deg, rgba(19,22,32,1), rgba(10,12,18,1))", padding: 20, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ width: 360, height: 640, borderRadius: 28, background: "linear-gradient(180deg, #eceff6, #dfe4ec)", position: "relative", overflow: "hidden", boxShadow: "0 40px 80px rgba(0,0,0,0.45)" }}>
              <div style={{ position: "absolute", top: 38, width: "100%", textAlign: "center", fontSize: 54, fontWeight: 700, color: "#121b32" }}>
                The Paradigm Shift
              </div>
              {[0, 1, 2].map((idx) => {
                const pulse = 1 + Math.sin((frame + idx * 22) / 16) * 0.08;
                const coords = [
                  { x: 72, y: 264, size: 64 },
                  { x: 248, y: 280, size: 74 },
                  { x: 152, y: 468, size: 76 },
                ][idx];
                return (
                  <div
                    key={idx}
                    style={{
                      position: "absolute",
                      left: coords.x,
                      top: coords.y,
                      width: coords.size,
                      height: coords.size,
                      borderRadius: "50%",
                      transform: `scale(${pulse})`,
                      background: "radial-gradient(circle at 30% 30%, #92a3ff, #5f67e4)",
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </SceneMotion>
  );
};

const ControlsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const panelX = interpolate(frame, [0, 28], [520, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const rows = [12, 26, 40, 54, 68, 82].map((start) =>
    interpolate(frame, [start, start + 14], [0, 1], CLAMP),
  );

  return (
    <SceneMotion duration={SCENE_TIMING.scene4Controls.duration} enterX={120}>
      <AbsoluteFill style={{ background: "#05070d", color: "#f4f5fb", fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 62, top: 120, maxWidth: 920 }}>
          <div style={{ fontSize: 74, fontWeight: 800, lineHeight: 1.04 }}>
            Direct the output
            <br />
            <span style={{ color: "#ff6a2f" }}>like a motion studio.</span>
          </div>
          <div style={{ marginTop: 24, color: "rgba(255,255,255,0.68)", fontSize: 32, lineHeight: 1.35 }}>
            Aspect ratio, duration, visual style, voice, and SFX are locked before render.
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 550,
            height: "100%",
            borderLeft: "1px solid rgba(255,114,31,0.48)",
            background: "linear-gradient(180deg, #111216, #0b0c11)",
            transform: `translateX(${panelX}px)`,
            padding: "24px 22px",
          }}
        >
          <div style={{ fontSize: 40, fontWeight: 700 }}>Control Module</div>
          <div style={{ marginTop: 4, color: "rgba(255,255,255,0.64)", fontSize: 19 }}>
            Fine-tune generation settings
          </div>

          {[
            "Aspect Ratio: Portrait (9:16)",
            "Duration: 30s • 60 FPS",
            "Visual Style: Cinematic",
            "Theme: Cool Neon",
            "Voiceover: Enabled",
            "Sound Effects: Enabled",
          ].map((line, index) => (
            <div
              key={line}
              style={{
                marginTop: 12,
                borderRadius: 14,
                border: "1px solid rgba(255,255,255,0.12)",
                padding: "14px 16px",
                opacity: rows[index],
                transform: `translateY(${interpolate(rows[index], [0, 1], [10, 0], CLAMP)}px)`,
                background: index === 2 ? "linear-gradient(90deg, rgba(255,106,47,0.27), rgba(255,106,47,0.08))" : "rgba(255,255,255,0.02)",
                fontSize: 20,
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </SceneMotion>
  );
};

const LandingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const promptIn = interpolate(frame, [24, 62], [0, 1], CLAMP);
  const stat1 = interpolate(frame, [70, 130], [0, 1], CLAMP);
  const stat2 = interpolate(frame, [86, 146], [0, 1], CLAMP);
  const stat3 = interpolate(frame, [102, 162], [0, 1], CLAMP);

  return (
    <SceneMotion duration={SCENE_TIMING.scene5Landing.duration} enterScale={1.02}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 600px at 8% 90%, rgba(59,192,255,0.11), transparent), radial-gradient(900px 600px at 95% 20%, rgba(255,161,109,0.15), transparent), #f7f5f2",
          color: "#131417",
          fontFamily: "Inter, sans-serif",
        }}
      >
        <div style={{ height: 88, borderBottom: "1px solid rgba(18,18,21,0.14)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 52px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 34, fontWeight: 700 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg, #151515, #2a2a2a)" }} />
            OCULER
          </div>
          <div style={{ display: "flex", gap: 30, fontSize: 26, color: "rgba(18,18,21,0.8)" }}>
            <span>How It Works</span>
            <span>Pricing</span>
            <span>Contact</span>
            <span>Try Now</span>
          </div>
        </div>

        <div style={{ maxWidth: 1340, margin: "64px auto 0", textAlign: "center", padding: "0 24px" }}>
          <div style={{ fontSize: 24, letterSpacing: 2.6, color: "rgba(18,18,21,0.58)", textTransform: "uppercase" }}>
            AI Motion Graphic Video Generation
          </div>
          <div style={{ marginTop: 24, fontSize: 116, fontWeight: 800, lineHeight: 1.02 }}>
            Create Video With Words.
            <br />
            <span style={{ color: "#ff6a2f" }}>Ship Faster.</span>
          </div>
          <div style={{ marginTop: 24, fontSize: 38, color: "rgba(18,18,21,0.56)", lineHeight: 1.3 }}>
            Oculer transforms imagination into cinema-grade motion graphics for post-ready campaigns.
          </div>

          <div
            style={{
              margin: "34px auto 0",
              maxWidth: 1140,
              borderRadius: 24,
              border: "1px solid rgba(18,18,21,0.12)",
              background: "rgba(255,255,255,0.58)",
              padding: "20px 24px",
              textAlign: "left",
              opacity: promptIn,
              transform: `translateY(${interpolate(promptIn, [0, 1], [16, 0], CLAMP)}px)`,
            }}
          >
            <div style={{ fontSize: 34, color: "rgba(18,18,21,0.56)" }}>
              Create a product launch opener with fast cuts, premium transitions, and synced sound design...
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18, marginTop: 30 }}>
            {[
              { label: "Creators", value: `${Math.floor(1 + stat1 * 9)}K+` },
              { label: "Videos Generated", value: `${Math.floor(8 + stat2 * 16)}K+` },
              { label: "Render Standard", value: `${Math.floor(48 + stat3 * 12)} FPS` },
            ].map((item) => (
              <div key={item.label} style={{ textAlign: "left" }}>
                <div style={{ fontSize: 62, fontWeight: 700 }}>{item.value}</div>
                <div style={{ marginTop: 4, color: "rgba(18,18,21,0.58)", letterSpacing: 2, textTransform: "uppercase" }}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </SceneMotion>
  );
};

const DashboardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const cueA = interpolate(frame, [52, 80], [0, 1], CLAMP);
  const cueB = interpolate(frame, [110, 140], [0, 1], CLAMP);
  const cueC = interpolate(frame, [168, 198], [0, 1], CLAMP);

  return (
    <SceneMotion duration={SCENE_TIMING.scene6Dashboard.duration} enterX={90}>
      <AbsoluteFill>
        <StripeDashboardTemplate
          title="Realtime Product Metrics"
          grossVolumeTarget={12482.9}
          yesterdayTarget={9380.3}
          grossVolumeCardTarget={50420}
          mrrTarget={78250}
          accentColor="#ff6a2f"
        />
        <div style={{ position: "absolute", left: 56, top: 98, display: "grid", gap: 12 }}>
          {[
            { title: "Onboarding conversion +18%", p: cueA },
            { title: "Avg. watch time now 24.1s", p: cueB },
            { title: "Launch campaign CTR +2.3x", p: cueC },
          ].map((item) => (
            <div
              key={item.title}
              style={{
                background: "rgba(11,13,20,0.78)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 14,
                color: "#f7f9ff",
                fontSize: 24,
                padding: "12px 16px",
                opacity: item.p,
                transform: `translateY(${interpolate(item.p, [0, 1], [10, 0], CLAMP)}px)`,
              }}
            >
              {item.title}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </SceneMotion>
  );
};

const CalendarScene: React.FC = () => {
  const frame = useCurrentFrame();
  const updates = [
    interpolate(frame, [28, 56], [0, 1], CLAMP),
    interpolate(frame, [86, 114], [0, 1], CLAMP),
    interpolate(frame, [144, 172], [0, 1], CLAMP),
  ];

  return (
    <SceneMotion duration={SCENE_TIMING.scene7Calendar.duration} enterX={90}>
      <AbsoluteFill>
        <CalendarAppTemplate titleLeft="Oculer Cal" titleAccent="" primaryColor="#ff6a2f" />
        <div style={{ position: "absolute", right: 44, top: 118, width: 470, display: "grid", gap: 10 }}>
          {[
            "Publish timeline auto-adjusted",
            "Scene handoff synced to voice beats",
            "Final export staged for 60 FPS",
          ].map((line, idx) => (
            <div
              key={line}
              style={{
                borderRadius: 14,
                background: "rgba(10,10,14,0.72)",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#f3f4f9",
                padding: "12px 14px",
                fontSize: 20,
                opacity: updates[idx],
                transform: `translateY(${interpolate(updates[idx], [0, 1], [9, 0], CLAMP)}px)`,
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </SceneMotion>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const titleIn = interpolate(frame, [24, 72], [0, 1], CLAMP);
  const ctaIn = interpolate(frame, [68, 120], [0, 1], CLAMP);
  const ring = 1 + Math.sin(frame / 12) * 0.05;

  return (
    <SceneMotion duration={SCENE_TIMING.scene8Outro.duration} exitX={-18} exitScale={1}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(700px 420px at 50% 38%, rgba(122,141,255,0.24), transparent), radial-gradient(900px 620px at 50% 70%, rgba(255,106,47,0.24), transparent), #05060a",
          color: "#f6f8ff",
          fontFamily: "Inter, sans-serif",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 260,
            height: 260,
            borderRadius: "50%",
            border: "2px solid rgba(255,255,255,0.28)",
            transform: `scale(${ring})`,
            marginBottom: 34,
          }}
        />
        <div style={{ textAlign: "center", opacity: titleIn, transform: `translateY(${interpolate(titleIn, [0, 1], [20, 0], CLAMP)}px)` }}>
          <div style={{ fontSize: 28, color: "#ff7c41", letterSpacing: 3.2, textTransform: "uppercase" }}>
            Product Launch Ready
          </div>
          <div style={{ marginTop: 8, fontSize: 96, fontWeight: 800, lineHeight: 1.02 }}>
            Oculer Video Agent
            <br />
            <span style={{ color: "#ff6a2f" }}>Build. Sync. Publish.</span>
          </div>
        </div>
        <div
          style={{
            marginTop: 24,
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.2)",
            padding: "12px 26px",
            fontSize: 30,
            opacity: ctaIn,
            transform: `translateY(${interpolate(ctaIn, [0, 1], [12, 0], CLAMP)}px)`,
          }}
        >
          oculer.video
        </div>
      </AbsoluteFill>
    </SceneMotion>
  );
};

const sfxCues: Array<{
  from: number;
  file: string;
  volume?: number;
  duration?: number;
}> = [
  { from: 0, file: "logo-sting-93.mp3", volume: 0.16, duration: 80 },
  { from: 42, file: "cinematic-hit-19.mp3", volume: 0.12, duration: 70 },
  { from: 126, file: "click-button-35.mp3", volume: 0.09, duration: 40 },
  { from: SCENE_TIMING.scene2Flow.from, file: "transition-whoosh-13.mp3", volume: 0.11, duration: 54 },
  { from: SCENE_TIMING.scene3Workspace.from, file: "short-whoosh-1.mp3", volume: 0.10, duration: 44 },
  { from: SCENE_TIMING.scene4Controls.from, file: "transition-whoosh-13.mp3", volume: 0.11, duration: 54 },
  { from: SCENE_TIMING.scene5Landing.from, file: "riser-whoosh-6.mp3", volume: 0.10, duration: 72 },
  { from: 980, file: "notification-pop-42.mp3", volume: 0.08, duration: 38 },
  { from: SCENE_TIMING.scene6Dashboard.from, file: "short-whoosh-1.mp3", volume: 0.10, duration: 44 },
  { from: 1220, file: "swipe-tick-48.mp3", volume: 0.08, duration: 36 },
  { from: SCENE_TIMING.scene7Calendar.from, file: "transition-whoosh-13.mp3", volume: 0.10, duration: 52 },
  { from: 1468, file: "ui-confirm-39.mp3", volume: 0.09, duration: 38 },
  { from: SCENE_TIMING.scene8Outro.from, file: "riser-whoosh-6.mp3", volume: 0.12, duration: 76 },
  { from: 1740, file: "success-sting-91.mp3", volume: 0.14, duration: 86 },
];

export const MyComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#040507", overflow: "hidden" }}>
      <Sequence from={SCENE_TIMING.scene1Hook.from} durationInFrames={SCENE_TIMING.scene1Hook.duration} name="Scene1_Hook">
        <IntroHookScene />
      </Sequence>
      <Sequence from={SCENE_TIMING.scene2Flow.from} durationInFrames={SCENE_TIMING.scene2Flow.duration} name="Scene2_Flow">
        <FlowScene />
      </Sequence>
      <Sequence from={SCENE_TIMING.scene3Workspace.from} durationInFrames={SCENE_TIMING.scene3Workspace.duration} name="Scene3_Workspace">
        <WorkspaceScene />
      </Sequence>
      <Sequence from={SCENE_TIMING.scene4Controls.from} durationInFrames={SCENE_TIMING.scene4Controls.duration} name="Scene4_Controls">
        <ControlsScene />
      </Sequence>
      <Sequence from={SCENE_TIMING.scene5Landing.from} durationInFrames={SCENE_TIMING.scene5Landing.duration} name="Scene5_Landing">
        <LandingScene />
      </Sequence>
      <Sequence from={SCENE_TIMING.scene6Dashboard.from} durationInFrames={SCENE_TIMING.scene6Dashboard.duration} name="Scene6_Dashboard">
        <DashboardScene />
      </Sequence>
      <Sequence from={SCENE_TIMING.scene7Calendar.from} durationInFrames={SCENE_TIMING.scene7Calendar.duration} name="Scene7_Calendar">
        <CalendarScene />
      </Sequence>
      <Sequence from={SCENE_TIMING.scene8Outro.from} durationInFrames={SCENE_TIMING.scene8Outro.duration} name="Scene8_Outro">
        <OutroScene />
      </Sequence>

      <Sequence from={0} durationInFrames={TOTAL_FRAMES} name="AmbientBed">
        <Audio src={staticFile("sfx/generated/room-tone-quiet-142.mp3")} volume={0.022} loop />
      </Sequence>
      <Sequence from={0} durationInFrames={TOTAL_FRAMES} name="TextureBed">
        <Audio src={staticFile("sfx/generated/white-noise-subtle-146.mp3")} volume={0.012} loop />
      </Sequence>

      {sfxCues.map((cue, index) => (
        <Sequence key={`${cue.file}-${cue.from}-${index}`} from={cue.from} durationInFrames={cue.duration ?? 44} name={`SFX_${index + 1}`}>
          <Audio src={staticFile(`sfx/generated/${cue.file}`)} volume={cue.volume ?? 0.1} />
        </Sequence>
      ))}

      <AmbientOverlay />
      <ChapterProgress />
    </AbsoluteFill>
  );
};

export { VIDEO_CONFIG, TOTAL_FRAMES };
