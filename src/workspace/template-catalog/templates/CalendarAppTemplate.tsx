import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useAnimationProgress } from "../hooks/useAnimationProgress";
import { useStagger } from "../hooks/useStagger";

export const CALENDAR_APP_TEMPLATE_DURATION = 150;

const BLUE = "#2979FF";
const PURPLE = "#9C27B0";
const CYAN = "#00BCD4";
const PINK = "#E91E63";
const DARK = "#37474F";
const GRAY = "#90A4AE";
const TEAL = "#009688";

const miniCalDays = [
  [30, 1, 2, 3, 4, 5, 6],
  [7, 8, 9, 10, 11, 12, 13],
  [14, 15, 16, 17, 18, 19, 20],
  [21, 22, 23, 24, 25, 26, 27],
  [28, 29, 30, 1, 2, 3, 4],
];

const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fullDayHeaders = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const useSpringVal = (frame: number, delay: number, config: Record<string, number> = {}) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps: 30,
    config: { damping: 18, stiffness: 120, mass: 1, ...config },
  });

const MiniCalendar: React.FC = () => (
  <div style={{ paddingBottom: 12 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
      <span style={{ fontSize: 14, color: GRAY, padding: "0 6px", fontWeight: 500 }}>{"<"}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: DARK }}>April</span>
      <span style={{ fontSize: 14, color: GRAY, padding: "0 6px", fontWeight: 500 }}>{">"}</span>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 4 }}>
      {dayHeaders.map((d) => (
        <div key={d} style={{ textAlign: "center", fontSize: 9, color: GRAY, fontWeight: 500, padding: "2px 0" }}>
          {d}
        </div>
      ))}
    </div>
    {miniCalDays.map((row, ri) => (
      <div key={ri} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 2 }}>
        {row.map((day, ci) => {
          const isToday = ri === 0 && ci === 2 && day === 2;
          const isAccent = (ri === 3 && ci === 1) || (ri === 3 && ci === 2) || (ri === 2 && ci === 6);
          const isGray = (ri === 0 && ci === 0) || (ri === 4 && ci >= 4);
          const bg = isToday ? BLUE : isAccent ? PURPLE : "transparent";
          const color = isToday || isAccent ? "#fff" : isGray ? "#CFD8DC" : DARK;
          return (
            <div key={`${ri}-${ci}`} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color, fontWeight: isToday ? 700 : 500 }}>
                {day}
              </div>
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

const TagPill: React.FC<{ label: string; color: string; scale: number }> = ({ label, color, scale }) => (
  <div style={{ background: color, color: "#fff", borderRadius: 20, padding: "4px 12px", fontSize: 11, fontWeight: 600, transform: `scale(${scale})`, display: "inline-block" }}>
    {label}
  </div>
);

const EventItem: React.FC<{
  dot: string;
  line1: string;
  line2?: string;
  time: string;
  opacity: number;
  translateY: number;
}> = ({ dot, line1, line2, time, opacity, translateY }) => (
  <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 12, opacity, transform: `translateY(${translateY}px)` }}>
    <div style={{ fontSize: 9, color: GRAY, minWidth: 28, paddingTop: 2, textAlign: "right", fontWeight: 500 }}>{time}</div>
    <div style={{ width: 7, height: 7, borderRadius: "50%", background: dot, marginTop: 4, flexShrink: 0 }} />
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, color: DARK }}>{line1}</div>
      {line2 ? <div style={{ fontSize: 9, color: GRAY }}>{line2}</div> : null}
    </div>
  </div>
);

const MainCalendar: React.FC<{ frame: number }> = ({ frame }) => {
  const easingFn = Easing.bezier(0.4, 0, 0.2, 1);
  const rows = miniCalDays;

  const cellDelay = (row: number, col: number) => 10 + (row * 7 + col);
  const getCellOpacity = (row: number, col: number) =>
    interpolate(frame, [cellDelay(row, col), cellDelay(row, col) + 15], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easingFn,
    });
  const getCellTranslate = (row: number, col: number) =>
    interpolate(frame, [cellDelay(row, col), cellDelay(row, col) + 15], [8, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easingFn,
    });

  return (
    <div style={{ flex: 1, padding: "20px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 20, fontWeight: 600, color: DARK, flex: 1, textAlign: "center" }}>April</div>
        <div style={{ flex: 1, display: "flex", justifyContent: "flex-end", gap: 4 }}>
          <div style={{ border: "1px solid #E0E0E0", borderRadius: 4, padding: "3px 10px", fontSize: 11, color: DARK, fontWeight: 500 }}>Month</div>
          <div style={{ border: "1px solid #E0E0E0", borderRadius: 4, padding: "3px 10px", fontSize: 11, color: GRAY }}>Week</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: "1px solid #F0F2F5" }}>
        {fullDayHeaders.map((d, i) => (
          <div key={d} style={{ textAlign: "center", fontSize: 11, color: i === 2 ? BLUE : GRAY, fontWeight: i === 2 ? 600 : 400, padding: "6px 0", borderBottom: i === 2 ? `2px solid ${BLUE}` : "2px solid transparent" }}>
            {d}
          </div>
        ))}
      </div>

      {rows.map((row, ri) => (
        <div key={ri} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: "1px solid #F5F5F5" }}>
          {row.map((day, ci) => {
            const isToday = ri === 0 && ci === 2 && day === 2;
            const isGray = (ri === 0 && ci === 0) || (ri === 4 && ci >= 3);
            return (
              <div key={`${ri}-${ci}`} style={{ padding: "8px 6px", minHeight: 88, opacity: getCellOpacity(ri, ci), transform: `translateY(${getCellTranslate(ri, ci)}px)`, borderRight: ci < 6 ? "1px solid #F5F5F5" : "none" }}>
                <div style={{ width: 22, height: 22, borderRadius: "50%", background: isToday ? BLUE : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: isToday ? 700 : 400, color: isToday ? "#fff" : isGray ? "#CFD8DC" : DARK, marginBottom: 4 }}>
                  {day}
                </div>
                {ri === 1 && ci === 1 ? <div style={{ background: PURPLE, color: "#fff", borderRadius: 3, fontSize: 9, padding: "1px 4px", fontWeight: 500 }}>1:1 with Manager</div> : null}
                {ri === 2 && ci === 3 ? <div style={{ background: BLUE, color: "#fff", borderRadius: 3, fontSize: 9, padding: "1px 4px", fontWeight: 500 }}>Sprint Planning</div> : null}
                {ri === 3 && ci === 1 ? <div style={{ background: PURPLE, color: "#fff", borderRadius: 3, fontSize: 9, padding: "1px 4px", fontWeight: 500 }}>Discovery</div> : null}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export type CalendarAppTemplateProps = {
  titleLeft?: string;
  titleAccent?: string;
  primaryColor?: string;
};

export const CalendarAppTemplate: React.FC<CalendarAppTemplateProps> = ({
  titleLeft = "Cal",
  titleAccent = ".",
  primaryColor = BLUE,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const topTri = useSpringVal(frame, 0, { damping: 22, stiffness: 160 });
  const bottomTri = useSpringVal(frame, 5, { damping: 22, stiffness: 160 });
  const triOpacity = useAnimationProgress({ startFrame: 2, endFrame: 10 });

  const sidebar = useStagger(0, { startFrame: 0, durationFrames: 18, fromY: 0 });
  const tag1 = useSpringVal(frame, 28, { damping: 12, stiffness: 200 });
  const tag2 = useSpringVal(frame, 33, { damping: 12, stiffness: 200 });
  const tag3 = useSpringVal(frame, 38, { damping: 12, stiffness: 200 });
  const ev1 = useStagger(0, { startFrame: 14, durationFrames: 8, fromY: 10 });
  const ev2 = useStagger(0, { startFrame: 20, durationFrames: 8, fromY: 10 });
  const ev3 = useStagger(0, { startFrame: 26, durationFrames: 8, fromY: 10 });
  const buttonPulse = interpolate(frame, [50, 60, 70, 80], [1, 1.06, 1, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "#f0f2f5", fontFamily: "Inter" }}>
      <div style={{ position: "absolute", top: 0, right: 0, opacity: triOpacity, width: 0, height: 0, borderStyle: "solid", borderWidth: "0 600px 600px 0", borderColor: `transparent ${primaryColor} transparent transparent`, transform: `translate(${interpolate(topTri, [0, 1], [-600, 0])}px, ${interpolate(topTri, [0, 1], [600, 0])}px)` }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, opacity: triOpacity, width: 0, height: 0, borderStyle: "solid", borderWidth: "540px 0 0 540px", borderColor: `transparent transparent transparent ${primaryColor}`, transform: `translate(${interpolate(bottomTri, [0, 1], [540, 0])}px, ${interpolate(bottomTri, [0, 1], [-540, 0])}px)` }} />

      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: Math.min(width * 0.82, 1265), height: Math.min(height * 0.72, 782), background: "#fff", borderRadius: 20, boxShadow: "0 8px 40px rgba(0,0,0,0.12)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 28px", borderBottom: "1px solid #F5F5F5" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: DARK }}>{titleLeft}</span>
            <span style={{ fontSize: 22, fontWeight: 700, color: primaryColor }}>{titleAccent}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ background: primaryColor, color: "#fff", borderRadius: 24, padding: "8px 18px", fontSize: 13, fontWeight: 600, transform: `scale(${buttonPulse})`, boxShadow: "0 2px 12px rgba(41,121,255,0.35)" }}>+ New Event</div>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #90A4AE, #607D8B)", border: "2px solid #E0E0E0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#fff", fontWeight: 600 }}>U</div>
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          <div style={{ width: 220, borderRight: "1px solid #F5F5F5", padding: "16px 14px", opacity: sidebar.opacity, transform: `translateX(${interpolate(sidebar.opacity, [0, 1], [-60, 0])}px)` }}>
            <MiniCalendar />
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
              <TagPill label="Work" color={PURPLE} scale={tag1} />
              <TagPill label="Personal" color={CYAN} scale={tag2} />
              <TagPill label="Urgent" color={PINK} scale={tag3} />
            </div>
            <EventItem dot={PURPLE} line1="Design Review" line2="Weekly sync" time="09:00" opacity={ev1.opacity} translateY={ev1.y} />
            <EventItem dot={TEAL} line1="Client Call" line2="Roadmap discussion" time="11:30" opacity={ev2.opacity} translateY={ev2.y} />
            <EventItem dot={PINK} line1="Gym" time="18:00" opacity={ev3.opacity} translateY={ev3.y} />
          </div>

          <MainCalendar frame={frame} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
