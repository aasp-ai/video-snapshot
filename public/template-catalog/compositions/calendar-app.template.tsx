const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } = window.Remotion;

export const durationInFrames_calendarApp = 150;
export const durationInFrames = durationInFrames_calendarApp;

const easingFn = Easing.bezier(0.4, 0, 0.2, 1);

function useSpringVal(frame, delay, config = {}) {
  return spring({
    frame: Math.max(0, frame - delay),
    fps: 30,
    config: { damping: 18, stiffness: 120, mass: 1, ...config },
  });
}

const BLUE = '#2979FF';
const PURPLE = '#9C27B0';
const CYAN = '#00BCD4';
const PINK = '#E91E63';
const DARK = '#37474F';
const GRAY = '#90A4AE';
const TEAL = '#009688';

// Mini calendar data
const miniCalDays = [
  [30, 1, 2, 3, 4, 5, 6],
  [7, 8, 9, 10, 11, 12, 13],
  [14, 15, 16, 17, 18, 19, 20],
  [21, 22, 23, 24, 25, 26, 27],
  [28, 29, 30, 1, 2, 3, 4],
];

const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fullDayHeaders = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const mainCalRows = [
  [30, 1, 2, 3, 4, 5, 6],
  [7, 8, 9, 10, 11, 12, 13],
  [14, 15, 16, 17, 18, 19, 20],
  [21, 22, 23, 24, 25, 26, 27],
  [28, 29, 30, 1, 2, 3, 4],
];

function MiniCalendar({ frame }) {
  return (
    <div style={{ padding: '0 0 12px 0' }}>
      {/* Month header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 14, color: GRAY, cursor: 'pointer', padding: '0 6px', fontWeight: 500 }}>{'‹'}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: DARK }}>April</span>
        <span style={{ fontSize: 14, color: GRAY, cursor: 'pointer', padding: '0 6px', fontWeight: 500 }}>{'›'}</span>
      </div>
      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
        {dayHeaders.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 9, color: GRAY, fontWeight: 500, padding: '2px 0' }}>{d}</div>
        ))}
      </div>
      {/* Days grid */}
      {miniCalDays.map((row, ri) => (
        <div key={ri} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 2 }}>
          {row.map((day, ci) => {
            const isToday = ri === 0 && ci === 2 && day === 2;
            const isPurple = ri === 3 && ci === 1 && day === 22;
            const isCyan = ri === 3 && ci === 2 && day === 23;
            const isTeal = ri === 2 && ci === 6 && day === 20;
            const isGray = (ri === 0 && ci === 0) || (ri === 4 && ci >= 4);
            let bg = 'transparent', color = isGray ? '#CFD8DC' : DARK, fontWeight = 400;
            if (isToday) { bg = BLUE; color = 'white'; fontWeight = 700; }
            if (isPurple) { bg = PURPLE; color = 'white'; fontWeight = 600; }
            if (isCyan) { bg = CYAN; color = 'white'; fontWeight = 600; }
            if (isTeal) { bg = TEAL; color = 'white'; fontWeight = 600; }
            return (
              <div key={ci} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%', background: bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, color, fontWeight,
                }}>
                  {day}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function TagPill({ label, color, scale }) {
  return (
    <div style={{
      background: color, color: 'white', borderRadius: 20, padding: '4px 12px',
      fontSize: 11, fontWeight: 600, transform: `scale(${scale})`, display: 'inline-block',
    }}>
      {label}
    </div>
  );
}

function EventItem({ dot, title, time, opacity, translateY }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 12,
      opacity, transform: `translateY(${translateY}px)`,
    }}>
      <div style={{ fontSize: 9, color: GRAY, minWidth: 28, paddingTop: 2, textAlign: 'right', fontWeight: 500 }}>{time}</div>
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: dot, marginTop: 4, flexShrink: 0 }} />
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: DARK }}>{title.line1}</div>
        {title.line2 && <div style={{ fontSize: 9, color: GRAY }}>{title.line2}</div>}
      </div>
    </div>
  );
}

function MainCalendar({ frame }) {
  const cellDelay = (row, col) => 10 + (row * 7 + col) * 1;

  const getCellOpacity = (row, col) => {
    const d = cellDelay(row, col);
    return interpolate(frame, [d, d + 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });
  };

  const getCellTranslate = (row, col) => {
    const d = cellDelay(row, col);
    return interpolate(frame, [d, d + 15], [8, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });
  };

  return (
    <div style={{ flex: 1, padding: '20px 24px' }}>
      {/* April heading + toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 20, fontWeight: 600, color: DARK, flex: 1, textAlign: 'center' }}>April</div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
          <div style={{ border: `1px solid #E0E0E0`, borderRadius: 4, padding: '3px 10px', fontSize: 11, color: DARK, fontWeight: 500, background: 'white' }}>Month</div>
          <div style={{ border: `1px solid #E0E0E0`, borderRadius: 4, padding: '3px 10px', fontSize: 11, color: GRAY, background: 'white' }}>Week</div>
        </div>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid #F0F2F5', marginBottom: 0 }}>
        {fullDayHeaders.map((d, i) => (
          <div key={d} style={{
            textAlign: 'center', fontSize: 11, color: i === 2 ? BLUE : GRAY,
            fontWeight: i === 2 ? 600 : 400, padding: '6px 0',
            borderBottom: i === 2 ? `2px solid ${BLUE}` : '2px solid transparent',
          }}>{d}</div>
        ))}
      </div>

      {/* Calendar rows */}
      {mainCalRows.map((row, ri) => (
        <div key={ri} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid #F5F5F5' }}>
          {row.map((day, ci) => {
            const isGray = (ri === 0 && ci === 0) || (ri === 4 && ci >= 3);
            const isToday = ri === 0 && ci === 2 && day === 2;
            const op = getCellOpacity(ri, ci);
            const ty = getCellTranslate(ri, ci);

            let events = null;
            if (ri === 0 && ci === 2) events = (
              <div>
                <div style={{ fontSize: 9, color: BLUE, fontWeight: 500 }}>• Dentist</div>
                <div style={{ fontSize: 9, color: BLUE }}>+ 2 more</div>
              </div>
            );
            if (ri === 0 && ci === 4) events = (
              <div>
                <div style={{ background: CYAN, color: 'white', borderRadius: 3, fontSize: 9, padding: '1px 4px', marginBottom: 2, fontWeight: 500 }}>Team Standup</div>
              </div>
            );
            if (ri === 0 && ci === 6) events = (
              <div>
                <div style={{ fontSize: 9, color: PINK, fontWeight: 500 }}>• Deadline</div>
              </div>
            );
            if (ri === 1 && ci === 1) events = (
              <div>
                <div style={{ background: PURPLE, color: 'white', borderRadius: 3, fontSize: 9, padding: '1px 4px', marginBottom: 2, fontWeight: 500 }}>1:1 with Manager</div>
              </div>
            );
            if (ri === 1 && ci === 3) events = (
              <div>
                <div style={{ fontSize: 9, color: TEAL, fontWeight: 500 }}>• Lunch w/ Sarah</div>
                <div style={{ fontSize: 9, color: BLUE }}>+ 1 more</div>
              </div>
            );
            if (ri === 1 && ci === 5) events = (
              <div>
                <div style={{ background: PINK, color: 'white', borderRadius: 3, fontSize: 9, padding: '1px 4px', fontWeight: 500 }}>Gym</div>
              </div>
            );
            if (ri === 2 && ci === 0) events = (
              <div>
                <div style={{ fontSize: 9, color: PURPLE, fontWeight: 500 }}>• Design Review</div>
              </div>
            );
            if (ri === 2 && ci === 3) events = (
              <div>
                <div style={{ background: BLUE, color: 'white', borderRadius: 3, fontSize: 9, padding: '1px 4px', marginBottom: 2, fontWeight: 500 }}>Sprint Planning</div>
                <div style={{ fontSize: 9, color: BLUE }}>+ 1 more</div>
              </div>
            );
            if (ri === 2 && ci === 6) events = (
              <div>
                <div style={{ fontSize: 9, color: TEAL, fontWeight: 500 }}>• Plan website</div>
                <div style={{ fontSize: 9, color: BLUE }}>+ 2 more</div>
              </div>
            );
            if (ri === 3 && ci === 1) events = (
              <div>
                <div style={{ background: PURPLE, color: 'white', borderRadius: 3, fontSize: 9, padding: '1px 4px', marginBottom: 2, fontWeight: 500 }}>Discovery</div>
                <div style={{ fontSize: 9, color: BLUE }}>+ 8 more</div>
              </div>
            );
            if (ri === 3 && ci === 2) events = (
              <div>
                <div style={{ background: PURPLE, color: 'white', borderRadius: 3, fontSize: 9, padding: '1px 4px', marginBottom: 2, fontWeight: 500 }}>Discovery Meeting</div>
                <div style={{ fontSize: 9, color: BLUE }}>+ 1 more</div>
              </div>
            );
            if (ri === 3 && ci === 4) events = (
              <div>
                <div style={{ fontSize: 9, color: CYAN, fontWeight: 500 }}>• Product Demo</div>
              </div>
            );
            if (ri === 4 && ci === 0) events = (
              <div>
                <div style={{ background: TEAL, color: 'white', borderRadius: 3, fontSize: 9, padding: '1px 4px', fontWeight: 500 }}>Retro</div>
              </div>
            );
            if (ri === 4 && ci === 2) events = (
              <div>
                <div style={{ fontSize: 9, color: PINK, fontWeight: 500 }}>• Monthly Review</div>
              </div>
            );

            return (
              <div key={ci} style={{
                padding: '8px 6px', minHeight: 88,
                opacity: op, transform: `translateY(${ty}px)`,
                borderRight: ci < 6 ? '1px solid #F5F5F5' : 'none',
              }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: isToday ? BLUE : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: isToday ? 700 : 400,
                  color: isToday ? 'white' : isGray ? '#CFD8DC' : DARK,
                  marginBottom: 4,
                }}>
                  {day}
                </div>
                {events}
              </div>
            );
          })}
        </div>
      ))}


    </div>
  );
}

export default function CalendarApp() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Background fade
  const bgOpacity = 1;

  // Card fade
  const cardOpacity = 1;

  // Sidebar slide in
  const sidebarSpring = useSpringVal(frame, 0);
  const sidebarX = interpolate(sidebarSpring, [0, 1], [-60, 0]);
  const sidebarOpacity = interpolate(sidebarSpring, [0, 1], [0, 1]);

  // Main calendar fade+scale
  const mainCalOpacity = 1;
  const mainCalScale = 1;

  // Event items stagger
  const ev1Op = interpolate(frame, [14, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });
  const ev1Y = interpolate(frame, [14, 22], [10, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });
  const ev2Op = interpolate(frame, [20, 28], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });
  const ev2Y = interpolate(frame, [20, 28], [10, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });
  const ev3Op = interpolate(frame, [26, 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });
  const ev3Y = interpolate(frame, [26, 34], [10, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });

  // Tags pop in
  const tag1Spring = useSpringVal(frame, 28, { damping: 12, stiffness: 200 });
  const tag2Spring = useSpringVal(frame, 33, { damping: 12, stiffness: 200 });
  const tag3Spring = useSpringVal(frame, 38, { damping: 12, stiffness: 200 });

  // Button pulse
  const btnPulse = interpolate(
    frame,
    [50, 60, 70, 80],
    [1, 1.06, 1, 1.04],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn }
  );

  // Decorative triangles
  const triOpacity = interpolate(frame, [2, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easingFn });
  const triTopSpring = useSpringVal(frame, 0, { damping: 22, stiffness: 160 });
  const triTopX = interpolate(triTopSpring, [0, 1], [-600, 0]);
  const triTopY = interpolate(triTopSpring, [0, 1], [600, 0]);
  const triBottomSpring = useSpringVal(frame, 5, { damping: 22, stiffness: 160 });
  const triBottomX = interpolate(triBottomSpring, [0, 1], [540, 0]);
  const triBottomY = interpolate(triBottomSpring, [0, 1], [-540, 0]);

  return (
    <AbsoluteFill style={{ background: '#f0f2f5', opacity: bgOpacity, fontFamily: 'Inter' }}>
      {/* Decorative top-right triangle */}
      <div style={{
        position: 'absolute', top: 0, right: 0, opacity: triOpacity,
        width: 0, height: 0,
        borderStyle: 'solid',
        borderWidth: '0 600px 600px 0',
        borderColor: `transparent ${BLUE} transparent transparent`,
        transform: `translate(${triTopX}px, ${triTopY}px)`,
      }} />
      {/* Decorative bottom-left triangle */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, opacity: triOpacity,
        width: 0, height: 0,
        borderStyle: 'solid',
        borderWidth: '540px 0 0 540px',
        borderColor: `transparent transparent transparent ${BLUE}`,
        transform: `translate(${triBottomX}px, ${triBottomY}px)`,
      }} />

      {/* Main Card */}
      <div style={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: `translate(-50%, -50%)`,
        width: 1265, height: 782,
        background: 'white',
        borderRadius: 20,
        boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
        opacity: cardOpacity,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Top Nav */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 28px', borderBottom: '1px solid #F5F5F5', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: DARK }}>Cal</span>
            <span style={{ fontSize: 22, fontWeight: 700, color: BLUE }}>.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              background: BLUE, color: 'white', borderRadius: 24,
              padding: '8px 18px', fontSize: 13, fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 6,
              transform: `scale(${btnPulse})`,
              boxShadow: '0 2px 12px rgba(41,121,255,0.35)',
            }}>
              <span style={{ fontSize: 16, fontWeight: 400 }}>+</span> New Event
            </div>
            {/* Avatar */}
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, #90A4AE, #607D8B)',
              border: '2px solid #E0E0E0',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, color: 'white', fontWeight: 600,
            }}>U</div>
          </div>
        </div>

        {/* Body */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Sidebar */}
          <div style={{
            width: 220, borderRight: '1px solid #F5F5F5', padding: '16px 14px',
            flexShrink: 0, overflowY: 'auto',
            opacity: sidebarOpacity,
            transform: `translateX(${sidebarX}px)`,
          }}>
            <MiniCalendar frame={frame} />

            {/* Tag pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
              <TagPill label="Work" color={PURPLE} scale={tag1Spring} />
              <TagPill label="Personal" color={CYAN} scale={tag2Spring} />
              <TagPill label="Urgent" color={PINK} scale={tag3Spring} />
              <div style={{
                width: 22, height: 22, borderRadius: '50%', border: `1.5px solid ${GRAY}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, color: GRAY, cursor: 'pointer',
              }}>+</div>
            </div>

            <div style={{ borderTop: '1px solid #F0F2F5', paddingTop: 12 }}>
              {/* Today's Events heading */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ fontSize: 14 }}>📅</div>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#78909C' }}>Today's Events</span>
              </div>

              <EventItem
                dot={BLUE} time="3:30"
                title={{ line1: "Dentist Appointment", line2: "3:30 PM - 4:30 PM" }}
                opacity={ev1Op} translateY={ev1Y}
              />
              <EventItem
                dot="#4CAF50" time="1:15"
                title={{ line1: "Sparky goes to Groomer", line2: "2:15 PM" }}
                opacity={ev2Op} translateY={ev2Y}
              />
              <EventItem
                dot={GRAY} time="11:11"
                title={{ line1: "Call with John O'leary", line2: "" }}
                opacity={ev3Op} translateY={ev3Y}
              />
            </div>

            <div style={{ borderTop: '1px solid #F0F2F5', paddingTop: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 14 }}>📅</div>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#78909C' }}>Yesterdays Events</span>
              </div>
            </div>
          </div>

          {/* Main Calendar */}
          <div style={{
            flex: 1, overflowY: 'auto',
            opacity: mainCalOpacity,
            transform: `scale(${mainCalScale})`,
            transformOrigin: 'center top',
          }}>
            <MainCalendar frame={frame} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, Img } = window.Remotion;

export const durationInFrames_instagramProfile = 150;
export const durationInFrames = durationInFrames_instagramProfile;

// Image URLs
const AVATAR_URL = "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773106019922-b93abff6-nanobanana_Profile_photo_of_a_fit_young_woman_fitne.jpg";
const BOTTOM_NAV_AVATAR_URL = "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/c4c4a589-ee68-4314-8aa6-e0edc11f69e3/images/1773105549762-bdfa3a44-5aef-48f0-a17b-590132ebca5e.png";
const THUMB_URLS = [
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773106055202-e1fd4be0-nanobanana_Fitness_influencer_girl_doing_a_morning.jpg",
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773106083601-ddb98e83-nanobanana_Healthy_meal_prep_flat_lay_colorful_aca.jpg",
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773106112539-871aa7da-nanobanana_Fit_girl_doing_yoga_at_sunrise_on_roofto.jpg",
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773106141349-e1c58ac5-nanobanana_Fitness_influencer_girl_running_on_beach.jpg",
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773106169373-5aba8fd7-nanobanana_Fit_girl_holding_green_protein_smoothie.jpg",
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773106197918-3bc9e40b-nanobanana_Fitness_influencer_girl_mirror_selfie_in.jpg",
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773107825515-3d72563d-nanobanana_Fitness_influencer_girl_doing_a_barbell.jpg",
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773107857799-3646748e-nanobanana_Fit_girl_stretching_on_a_yoga_mat_at_hom.jpg",
  "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1773107901668-e87523e9-nanobanana_Fitness_influencer_girl_taking_a_postwo.jpg",
];

const Avatar = ({ frame }) => {
  const pulse = Math.sin(frame * 0.05) * 0.015 + 1;
  return (
    <div style={{ position: 'relative', width: 82, height: 82 }}>
      {/* Story ring gradient */}
      <div style={{
        position: 'absolute',
        top: -3, left: -3, right: -3, bottom: -3,
        borderRadius: '50%',
        background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)',
        transform: `scale(${pulse})`,
      }} />
      {/* White gap */}
      <div style={{
        position: 'absolute',
        top: 2, left: 2, right: 2, bottom: 2,
        borderRadius: '50%',
        background: '#000',
      }} />
      {/* Avatar photo */}
      <div style={{
        position: 'absolute',
        top: 5, left: 5, right: 5, bottom: 5,
        borderRadius: '50%',
        overflow: 'hidden',
      }}>
        <Img src={AVATAR_URL} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      {/* Plus button */}
      <div style={{
        position: 'absolute',
        bottom: 1, right: 1,
        width: 22, height: 22,
        borderRadius: '50%',
        background: '#0095f6',
        border: '2px solid #000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
        lineHeight: 1,
      }}>+</div>
    </div>
  );
};

const ThreadsIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
    <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.5 12.068c0-3.516.85-6.37 2.495-8.423C5.845 1.341 8.598.16 12.18.136h.014c2.746.018 5.1.818 6.998 2.376 1.798 1.476 2.994 3.537 3.556 6.126l-2.882.62c-.44-2.045-1.317-3.628-2.607-4.706-1.35-1.124-3.138-1.7-5.315-1.714-2.447.016-4.38.75-5.748 2.182-1.31 1.37-1.974 3.37-1.974 5.948 0 2.578.664 4.578 1.974 5.948 1.368 1.432 3.3 2.166 5.748 2.182 2.178-.016 3.966-.592 5.315-1.714 1.29-1.078 2.167-2.661 2.607-4.706l2.882.62c-.562 2.589-1.758 4.65-3.556 6.126-1.898 1.558-4.252 2.358-6.998 2.376z"/>
    <path d="M12 7c-2.757 0-5 2.243-5 5s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5zm0 8c-1.654 0-3-1.346-3-3s1.346-3 3-3 3 1.346 3 3-1.346 3-3 3z"/>
  </svg>
);

const GridIcon = ({ active }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill={active ? 'white' : '#666'}>
    <rect x="2" y="2" width="7" height="7" rx="1"/>
    <rect x="10" y="2" width="7" height="7" rx="1"/>
    <rect x="18" y="2" width="4" height="7" rx="1"/>
    <rect x="2" y="10" width="7" height="7" rx="1"/>
    <rect x="10" y="10" width="7" height="7" rx="1"/>
    <rect x="18" y="10" width="4" height="7" rx="1"/>
    <rect x="2" y="18" width="7" height="4" rx="1"/>
    <rect x="10" y="18" width="7" height="4" rx="1"/>
    <rect x="18" y="18" width="4" height="4" rx="1"/>
  </svg>
);

const ReelIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="1.5">
    <rect x="2" y="2" width="20" height="20" rx="4"/>
    <circle cx="12" cy="12" r="3"/>
    <line x1="2" y1="7" x2="22" y2="7"/>
    <line x1="2" y1="17" x2="22" y2="17"/>
    <line x1="7" y1="2" x2="7" y2="7"/>
    <line x1="12" y1="2" x2="12" y2="7"/>
    <line x1="17" y1="2" x2="17" y2="7"/>
  </svg>
);

const TagIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="1.5">
    <circle cx="12" cy="8" r="4"/>
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
    <circle cx="18" cy="8" r="3" fill="none"/>
    <line x1="16" y1="8" x2="20" y2="8"/>
  </svg>
);

const PlayIcon = ({ size = 18, color = 'white' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <polygon points="5,3 19,12 5,21"/>
  </svg>
);

const HomeIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const ReelNavIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8">
    <rect x="2" y="2" width="20" height="20" rx="4"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const SendIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);

const SearchIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const Thumbnail = ({ url, hasPlay = true }) => (
  <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#111' }}>
    <Img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    {hasPlay && (
      <div style={{ position: 'absolute', top: 6, right: 6 }}>
        <div style={{ background: 'rgba(0,0,0,0.55)', borderRadius: 4, padding: '2px 5px', display: 'flex', alignItems: 'center' }}>
          <PlayIcon size={12} />
        </div>
      </div>
    )}
  </div>
);

// Main component - renders the Instagram profile as a phone mockup centered on 1920x1080
export default function InstagramProfileBG() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const easing = Easing.bezier(0.4, 0, 0.2, 1);

  // Entrance animations
  const fadeIn = interpolate(frame, [0, 25], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
  });
  const slideUp = interpolate(frame, [0, 30], [40, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
  });
  const profileFade = interpolate(frame, [10, 40], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
  });
  const statsFade = interpolate(frame, [20, 50], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
  });
  const gridFade = interpolate(frame, [40, 70], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
  });
  const gridSlide = interpolate(frame, [40, 70], [30, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
  });

  // Phone dimensions: 390x844 scaled to fit in 1080 height with some padding
  const phoneW = 390;
  const phoneH = 844;
  const scale = Math.min((height - 40) / phoneH, (width * 0.5) / phoneW);
  const scaledW = phoneW * scale;
  const scaledH = phoneH * scale;

  // Thumbnail cell size
  const thumbW = (phoneW - 4) / 3;
  const thumbH = thumbW * 1.25;

  // iPhone 15 Pro frame dimensions
  const frameW = phoneW + 24; // bezel on each side
  const frameH = phoneH + 28; // top + bottom bezel
  const scaledFrameW = frameW * scale;
  const scaledFrameH = frameH * scale;
  const bezelX = 12 * scale;
  const bezelY = 14 * scale;

  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Fitness lifestyle gradient background */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(160deg, #fff5f0 0%, #ffe4d6 30%, #ffd6e7 60%, #f0e6ff 100%)',
      }} />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 70% 20%, rgba(255,107,152,0.25) 0%, transparent 60%)',
      }} />

      {/* iPhone outer frame (titanium look) */}
      <div style={{
        position: 'relative',
        width: scaledFrameW,
        height: scaledFrameH,
        opacity: fadeIn,
        transform: `translateY(${slideUp}px)`,
      }}>
        {/* Outer body — black finish */}
        <div style={{
          position: 'absolute', inset: 0,
          borderRadius: 52 * scale,
          background: 'linear-gradient(145deg, #2a2a2a 0%, #1a1a1a 40%, #111111 60%, #252525 100%)',
          boxShadow: `0 ${30 * scale}px ${80 * scale}px rgba(0,0,0,0.7), 0 ${6 * scale}px ${20 * scale}px rgba(0,0,0,0.5), inset 0 0 0 ${1 * scale}px rgba(255,255,255,0.08), inset 0 ${1 * scale}px ${2 * scale}px rgba(255,255,255,0.12)`,
        }} />
        {/* Inner bezel ring */}
        <div style={{
          position: 'absolute',
          inset: 3 * scale,
          borderRadius: 50 * scale,
          border: `${1 * scale}px solid rgba(255,255,255,0.06)`,
          pointerEvents: 'none',
        }} />

        {/* Side button — mute/silent toggle */}
        <div style={{
          position: 'absolute',
          left: -3.5 * scale,
          top: 58 * scale,
          width: 3.5 * scale,
          height: 24 * scale,
          background: 'linear-gradient(90deg, #1a1a1a, #2e2e2e)',
          borderRadius: `${3 * scale}px 0 0 ${3 * scale}px`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.5)`,
        }} />
        {/* Side buttons — volume up */}
        <div style={{
          position: 'absolute',
          left: -3.5 * scale,
          top: 98 * scale,
          width: 3.5 * scale,
          height: 36 * scale,
          background: 'linear-gradient(90deg, #1a1a1a, #2e2e2e)',
          borderRadius: `${3 * scale}px 0 0 ${3 * scale}px`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.5)`,
        }} />
        {/* Volume down */}
        <div style={{
          position: 'absolute',
          left: -3.5 * scale,
          top: 144 * scale,
          width: 3.5 * scale,
          height: 36 * scale,
          background: 'linear-gradient(90deg, #1a1a1a, #2e2e2e)',
          borderRadius: `${3 * scale}px 0 0 ${3 * scale}px`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.5)`,
        }} />
        {/* Power button */}
        <div style={{
          position: 'absolute',
          right: -3.5 * scale,
          top: 108 * scale,
          width: 3.5 * scale,
          height: 72 * scale,
          background: 'linear-gradient(270deg, #1a1a1a, #2e2e2e)',
          borderRadius: `0 ${3 * scale}px ${3 * scale}px 0`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.5)`,
        }} />

        {/* Screen area */}
        <div style={{
          position: 'absolute',
          left: bezelX,
          top: bezelY,
          width: scaledW,
          height: scaledH,
          borderRadius: 44 * scale,
          overflow: 'hidden',
          background: '#000',
        }}>
          {/* Scale inner content */}
          <div style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            width: phoneW,
            height: phoneH,
            position: 'absolute',
            top: 0, left: 0,
            display: 'flex',
            flexDirection: 'column',
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif',
            background: '#000',
            overflow: 'hidden',
          }}>

          {/* STATUS BAR */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '14px 20px 6px',
            opacity: fadeIn,
          }}>
            <span style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>9:18</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {/* Signal bars */}
              <svg width="17" height="12" viewBox="0 0 17 12">
                <rect x="0" y="6" width="3" height="6" fill="white" rx="0.5"/>
                <rect x="4.5" y="4" width="3" height="8" fill="white" rx="0.5"/>
                <rect x="9" y="2" width="3" height="10" fill="white" rx="0.5"/>
                <rect x="13.5" y="0" width="3" height="12" fill="white" rx="0.5"/>
              </svg>
              {/* Wifi */}
              <svg width="16" height="12" viewBox="0 0 16 12" fill="white">
                <path d="M8 9.5a1.5 1.5 0 110 3 1.5 1.5 0 010-3z"/>
                <path d="M8 6C5.8 6 3.8 6.9 2.3 8.4L1 7.1C2.9 5.2 5.3 4 8 4s5.1 1.2 7 3.1l-1.3 1.3C12.2 6.9 10.2 6 8 6z"/>
                <path d="M8 2.5C4.7 2.5 1.7 3.9 0 6.1l-1-1C1 2.5 4.3.5 8 .5s7 2 9 4.6l-1 1C14.3 3.9 11.3 2.5 8 2.5z" opacity="0.5"/>
              </svg>
              {/* Battery */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <div style={{
                  width: 25, height: 12, border: '1.5px solid white', borderRadius: 3,
                  position: 'relative', display: 'flex', alignItems: 'center', padding: '1px',
                }}>
                  <div style={{ width: '87%', height: '100%', background: 'white', borderRadius: 1.5 }} />
                  <div style={{
                    position: 'absolute', right: -4, top: '50%', transform: 'translateY(-50%)',
                    width: 3, height: 6, background: 'white', borderRadius: '0 1px 1px 0',
                  }} />
                </div>

              </div>
            </div>
          </div>

          {/* NAVIGATION BAR */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '8px 20px 12px',
            opacity: fadeIn,
          }}>
            <span style={{ color: '#fff', fontSize: 28, fontWeight: '300', lineHeight: 1 }}>+</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>alexfit.life</span>
              <span style={{ color: '#fff', fontSize: 14 }}>˅</span>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff0000' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ color: '#fff', fontSize: 22, lineHeight: 1 }}>≡</span>
            </div>
          </div>

          {/* PROFILE SECTION */}
          <div style={{ padding: '0 16px', opacity: profileFade }}>
            {/* Avatar row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 4 }}>
              <Avatar frame={frame} />

              {/* Stats */}
              <div style={{ display: 'flex', gap: 20, opacity: statsFade }}>
                {[['312','posts'],['128K','followers'],['847','following']].map(([num, label]) => (
                  <div key={label} style={{ textAlign: 'center' }}>
                    <div style={{ color: '#fff', fontSize: 20, fontWeight: '700', lineHeight: 1.2 }}>{num}</div>
                    <div style={{ color: '#fff', fontSize: 13, lineHeight: 1.3 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* NAME + BIO */}
            <div style={{ marginTop: 10 }}>
              <div style={{ color: '#fff', fontSize: 14, fontWeight: '700', lineHeight: 1.4 }}>Alex Rivera 🏋️‍♀️</div>
              <div style={{ color: '#fff', fontSize: 14, lineHeight: 1.4, fontWeight: '400', marginTop: 1 }}>
                Certified PT • Nutrition Coach 🥑
              </div>
              <div style={{ color: '#aaa', fontSize: 13, lineHeight: 1.4 }}>
                Helping you build strength & confidence ✨
              </div>
              <div style={{ color: '#aaa', fontSize: 13, lineHeight: 1.4 }}>
                🔥 New workout drops every Monday
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00A0E3" strokeWidth="2">
                  <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
                </svg>
                <span style={{ color: '#00A0E3', fontSize: 14 }}>linktr.ee/alexfit.life</span>
              </div>
            </div>

            {/* BUTTONS */}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              {['Edit profile', 'Share profile'].map(label => (
                <div key={label} style={{
                  flex: 1,
                  background: '#262626',
                  borderRadius: 10,
                  padding: '9px 0',
                  textAlign: 'center',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: '600',
                }}>
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* TAB BAR */}
          <div style={{
            display: 'flex',
            marginTop: 14,
            borderBottom: '1px solid #222',
            opacity: profileFade,
          }}>
            {[
              { icon: <GridIcon active={true} />, active: true },
              { icon: <ReelIcon />, active: false },
              { icon: <TagIcon />, active: false },
            ].map((tab, i) => (
              <div key={i} style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                paddingBottom: 8,
                paddingTop: 8,
                borderBottom: tab.active ? '2px solid white' : '2px solid transparent',
                marginBottom: -1,
              }}>
                {tab.icon}
              </div>
            ))}
          </div>

          {/* PHOTO GRID */}
          <div style={{
            flex: 1,
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 2,
            }}>
              {THUMB_URLS.map((url, i) => {
                const staggerStart = 40 + i * 8;
                const staggerEnd = staggerStart + 22;
                const thumbOpacity = interpolate(frame, [staggerStart, staggerEnd], [0, 1], {
                  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
                });
                const thumbY = interpolate(frame, [staggerStart, staggerEnd], [18, 0], {
                  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
                });
                return (
                  <div key={i} style={{
                    height: thumbH,
                    overflow: 'hidden',
                    opacity: thumbOpacity,
                    transform: `translateY(${thumbY}px)`,
                  }}>
                    <Thumbnail url={url} hasPlay={true} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* BOTTOM NAV */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            padding: '10px 10px 20px',
            borderTop: '1px solid #1a1a1a',
            background: '#000',
            opacity: fadeIn,
          }}>
            <HomeIcon />
            <ReelNavIcon />
            <div style={{ position: 'relative' }}>
              <SendIcon />
              <div style={{
                position: 'absolute', bottom: -2, right: -2,
                width: 8, height: 8, borderRadius: '50%',
                background: '#ff0000',
                border: '1.5px solid #000',
              }} />
            </div>
            <SearchIcon />
            {/* Profile avatar mini */}
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              overflow: 'hidden',
              position: 'relative',
              border: '2px solid white',
            }}>
              <Img src={BOTTOM_NAV_AVATAR_URL} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{
                position: 'absolute', bottom: -2, right: -2,
                width: 8, height: 8, borderRadius: '50%',
                background: '#ff0000',
                border: '1.5px solid #000',
              }} />
            </div>
          </div>
          </div>{/* end scale inner */}

          {/* Dynamic Island notch */}
          <div style={{
            position: 'absolute',
            top: 12 * scale,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 120 * scale,
            height: 34 * scale,
            background: '#000',
            borderRadius: 20 * scale,
            zIndex: 10,
          }} />
        </div>{/* end screen area */}

        {/* Home indicator */}
        <div style={{
          position: 'absolute',
          bottom: 8 * scale,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 130 * scale,
          height: 5 * scale,
          background: 'rgba(255,255,255,0.2)',
          borderRadius: 3 * scale,
        }} />
      </div>{/* end iPhone outer frame */}

    </AbsoluteFill>
  );
}


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } = window.Remotion;

// Year data: 69 years (1957-2025)
const yearData = [
  { year: 1957, russia: 2 }, { year: 1958, russia: 1, us: 1 }, { year: 1959, russia: 2, us: 1 },
  { year: 1960, russia: 3, us: 1 }, { year: 1961, russia: 5, us: 2 }, { year: 1962, russia: 13, us: 6 },
  { year: 1963, russia: 12, us: 6 }, { year: 1964, russia: 22, us: 12 }, { year: 1965, russia: 40, us: 20 },
  { year: 1966, russia: 52, us: 26, france: 1, europe: 1 }, { year: 1967, russia: 66, us: 30, france: 1, europe: 2 },
  { year: 1968, russia: 57, us: 24, france: 1, europe: 2 }, { year: 1969, russia: 60, us: 26, france: 1, europe: 2 },
  { year: 1970, russia: 56, us: 22, france: 1, japan: 1, europe: 2 }, { year: 1971, russia: 72, us: 25, france: 1, japan: 1, europe: 2 },
  { year: 1972, russia: 72, us: 23, france: 1, japan: 1, europe: 2 }, { year: 1973, russia: 62, us: 19, france: 1, japan: 1, europe: 2 },
  { year: 1974, russia: 66, us: 18, france: 1, japan: 1, china: 1, europe: 2 }, { year: 1975, russia: 64, us: 17, france: 1, japan: 1, china: 1, europe: 3 },
  { year: 1976, russia: 88, us: 19, france: 1, japan: 1, china: 1, europe: 4 }, { year: 1977, russia: 82, us: 17, france: 1, japan: 1, china: 1, europe: 4 },
  { year: 1978, russia: 80, us: 17, france: 1, japan: 1, china: 1, europe: 4 }, { year: 1979, russia: 74, us: 15, france: 1, japan: 1, china: 1, europe: 4 },
  { year: 1980, russia: 76, us: 14, france: 1, japan: 1, china: 1, europe: 5 }, { year: 1981, russia: 80, us: 16, france: 1, japan: 1, china: 1, europe: 5 },
  { year: 1982, russia: 89, us: 18, france: 1, japan: 1, china: 1, europe: 5 }, { year: 1983, russia: 75, us: 15, france: 1, japan: 1, china: 1, europe: 4 },
  { year: 1984, russia: 83, us: 17, france: 1, japan: 1, china: 1, europe: 5 }, { year: 1985, russia: 88, us: 17, france: 1, japan: 1, china: 1, europe: 6 },
  { year: 1986, russia: 78, us: 12, france: 1, japan: 1, china: 1, europe: 6 }, { year: 1987, russia: 80, us: 12, france: 1, japan: 1, china: 1, europe: 6 },
  { year: 1988, russia: 74, us: 11, france: 1, japan: 1, china: 1, europe: 6 }, { year: 1989, russia: 73, us: 12, france: 1, japan: 1, china: 1, europe: 6 },
  { year: 1990, russia: 79, us: 14, france: 1, japan: 1, china: 2, europe: 6 }, { year: 1991, russia: 59, us: 11, france: 1, japan: 1, china: 2, europe: 5 },
  { year: 1992, russia: 68, us: 14, france: 1, japan: 1, china: 3, europe: 6 }, { year: 1993, russia: 55, us: 13, france: 1, japan: 1, china: 3, europe: 6 },
  { year: 1994, russia: 56, us: 14, france: 1, japan: 1, china: 4, europe: 6 }, { year: 1995, russia: 50, us: 14, france: 1, japan: 1, china: 4, europe: 6 },
  { year: 1996, russia: 52, us: 15, france: 1, japan: 1, china: 5, europe: 7 }, { year: 1997, russia: 52, us: 17, france: 1, japan: 1, china: 6, europe: 7 },
  { year: 1998, russia: 48, us: 18, france: 1, japan: 1, china: 6, europe: 7 }, { year: 1999, russia: 43, us: 16, france: 1, japan: 1, china: 5, europe: 7 },
  { year: 2000, russia: 50, us: 17, france: 1, japan: 1, china: 6, europe: 8 }, { year: 2001, russia: 33, us: 11, france: 1, japan: 1, china: 5, europe: 6 },
  { year: 2002, russia: 35, us: 12, france: 1, japan: 1, china: 5, europe: 7 }, { year: 2003, russia: 32, us: 10, france: 1, japan: 1, china: 6, europe: 7 },
  { year: 2004, russia: 29, us: 9, france: 1, japan: 1, china: 6, europe: 6 }, { year: 2005, russia: 30, us: 10, france: 1, japan: 1, china: 6, europe: 6 },
  { year: 2006, russia: 35, us: 12, france: 1, japan: 1, china: 8, europe: 7, india: 1 }, { year: 2007, russia: 35, us: 13, france: 1, japan: 1, china: 9, europe: 7, india: 1 },
  { year: 2008, russia: 34, us: 13, france: 1, japan: 1, china: 11, europe: 7, india: 1 }, { year: 2009, russia: 38, us: 15, france: 1, japan: 1, china: 12, europe: 7, india: 2 },
  { year: 2010, russia: 36, us: 14, france: 1, japan: 1, china: 13, europe: 7, india: 1 }, { year: 2011, russia: 40, us: 18, france: 1, japan: 1, china: 15, europe: 7, india: 1 },
  { year: 2012, russia: 36, us: 16, france: 1, japan: 1, china: 15, europe: 7, india: 1 }, { year: 2013, russia: 37, us: 18, france: 1, japan: 1, china: 15, europe: 7, india: 1 },
  { year: 2014, russia: 38, us: 22, france: 1, japan: 1, china: 20, europe: 7, india: 2 }, { year: 2015, russia: 33, us: 22, france: 1, japan: 1, china: 20, europe: 7, india: 2 },
  { year: 2016, russia: 30, us: 22, france: 1, japan: 1, china: 21, europe: 7, india: 2 }, { year: 2017, russia: 28, us: 28, france: 1, japan: 1, china: 22, europe: 7, india: 2 },
  { year: 2018, russia: 22, us: 40, france: 1, japan: 1, china: 37, europe: 7, india: 2 }, { year: 2019, russia: 22, us: 35, france: 1, japan: 1, china: 33, europe: 7, india: 2 },
  { year: 2020, russia: 17, us: 55, france: 1, japan: 1, china: 30, europe: 7, india: 2 }, { year: 2021, russia: 18, us: 80, france: 1, japan: 1, china: 35, europe: 7, india: 2 },
  { year: 2022, russia: 22, us: 110, france: 1, japan: 1, china: 40, europe: 7, india: 3 }, { year: 2023, russia: 20, us: 145, france: 1, japan: 1, china: 45, europe: 7, india: 3 },
  { year: 2024, russia: 18, us: 180, france: 1, japan: 1, china: 55, europe: 5, india: 2 }, { year: 2025, russia: 18, us: 230, france: 1, japan: 1, china: 65, europe: 5, india: 3 }
];

// Country colors
const countryColors = {
  russia: "#0d1b2a", us: "#4a90d9", france: "#8b1a6b", japan: "#c8960c", italy: "#0a1628",
  uk: "#5ba3b0", china: "#8b1a1a", europe: "#5a8a3c", india: "#7a7a7a", israel: "#2d6b5e",
  brazil: "#c8b560", nkorea: "#6b9fd4", skorea: "#8fa8d4", iran: "#d45a2a"
};

// Stacking order
const countryOrder = ["russia", "us", "france", "japan", "italy", "uk", "china", "europe", "india", "israel", "brazil", "nkorea", "skorea", "iran"];

// Legend labels
const legendLabels = ["Russia", "United States", "France", "Japan", "Italy", "United Kingdom", "China", "Europe", "India", "Israel", "Brazil", "North Korea", "South Korea", "Iran"];

const maxY = 350;
const numBars = yearData.length;

export default function TemplateScene() {
  const rawFrame = useCurrentFrame();
  const frame = Math.min(rawFrame, 150);
  const { width, height } = useVideoConfig();

  const frameWidth = width * 0.8;
  const frameX = (width - frameWidth) / 2;
  const frameHeight = height * 0.62;
  const legendHeight = 30;
  const legendGap = 14;
  const titleBlockHeight = 85;
  const totalContentHeight = titleBlockHeight + frameHeight + legendGap + legendHeight;
  const frameY = titleBlockHeight + (height - totalContentHeight) / 2;
  
  const chartPadding = { left: 45, right: 15, top: 20, bottom: 45 };
  const chartWidth = frameWidth - chartPadding.left - chartPadding.right;
  const chartHeight = frameHeight - chartPadding.top - chartPadding.bottom;
  
  const barWidth = chartWidth / numBars - 1;
  const barMaxHeight = chartHeight;

  // Title and subtitle animation
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleSlide = interpolate(frame, [0, 20], [15, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  // Frame entrance
  const frameOpacity = interpolate(frame, [15, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const frameSlide = interpolate(frame, [15, 35], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  // Legend fade in
  const legendOpacity = interpolate(frame, [80, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Calculate bar heights for each year
  const getBarSegments = (yearIndex, currentFrame) => {
    const year = yearData[yearIndex];
    const staggerDelay = (yearIndex / numBars) * 50;
    const barStart = 30 + staggerDelay;
    const barEnd = barStart + 70;
    
    const progress = interpolate(currentFrame, [barStart, barEnd], [0, 1], { 
      extrapolateLeft: "clamp", 
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 0.2, 1)
    });
    
    // Calculate cumulative heights for stacking
    let cumulative = 0;
    const segments = [];
    
    for (const country of countryOrder) {
      const value = year[country] || 0;
      if (value > 0) {
        const segmentHeight = (value / maxY) * barMaxHeight * progress;
        segments.push({
          country,
          height: segmentHeight,
          y: cumulative,
          color: countryColors[country]
        });
        cumulative += segmentHeight;
      }
    }
    
    return { segments, totalHeight: cumulative };
  };

  // Y-axis gridlines
  const gridlines = [0, 50, 100, 150, 200, 250, 300, 350];

  return (
    <AbsoluteFill style={{ backgroundColor: "#f5f0e8" }}>
      {/* Title */}
      <div style={{
        position: "absolute",
        top: frameY - titleBlockHeight + 8 - 100,
        left: 0,
        right: 0,
        textAlign: "center",
        opacity: titleOpacity,
        transform: `translateY(${titleSlide}px)`,
      }}>
        <span style={{
          fontFamily: "Merriweather",
          fontSize: 68,
          fontWeight: "bold",
          color: "#1a2744",
        }}>
          Orbital Launches By Year and Country
        </span>
      </div>

      {/* Subtitle */}
      <div style={{
        position: "absolute",
        top: frameY - titleBlockHeight + 96 - 100,
        left: 0,
        right: 0,
        textAlign: "center",
        opacity: titleOpacity,
        transform: `translateY(${titleSlide}px)`,
      }}>
        <span style={{
          fontFamily: "Merriweather",
          fontSize: 24,
          color: "#666",
        }}>
          Orbital launches from other celestial bodies than Earth are not included (ex. Apollo LM ascents from the Moon's surface)
        </span>
      </div>

      {/* Chart Frame */}
      <div style={{
        position: "absolute",
        left: frameX,
        top: frameY,
        width: frameWidth,
        height: frameHeight,
        backgroundColor: "#fdfaf4",
        border: "1.5px solid #c8c2b4",
        borderRadius: 8,
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        opacity: frameOpacity,
        transform: `translateY(${frameSlide}px)`,
        display: "flex",
        flexDirection: "column",
      }}>
        {/* Y-axis labels and grid */}
        <div style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: chartPadding.left,
          height: chartHeight,
          paddingTop: chartPadding.top,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}>
          {gridlines.map((val, i) => (
            <div key={i} style={{
              position: "absolute",
              left: 8,
              fontFamily: "Merriweather",
              fontSize: 10,
              color: "#666",
              transform: "translateY(-50%)",
              top: chartPadding.top + (1 - val / maxY) * chartHeight,
            }}>
              {val}
            </div>
          ))}
        </div>

        {/* Chart area with bars */}
        <div style={{
          position: "absolute",
          left: chartPadding.left,
          top: chartPadding.top,
          width: chartWidth,
          height: chartHeight,
        }}>
          {/* Grid lines */}
          {gridlines.map((val, i) => (
            <div key={i} style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: (1 - val / maxY) * chartHeight,
              height: 1,
              backgroundColor: "rgba(200, 194, 180, 0.4)",
            }} />
          ))}

          {/* Bars */}
          {yearData.map((year, yearIndex) => {
            const { segments } = getBarSegments(yearIndex, frame);
            return (
              <div key={yearIndex} style={{
                position: "absolute",
                left: yearIndex * (barWidth + 1),
                bottom: 0,
                width: barWidth,
                display: "flex",
                flexDirection: "column-reverse",
              }}>
                {segments.map((seg, segIndex) => (
                  <div key={segIndex} style={{
                    width: "100%",
                    height: seg.height,
                    backgroundColor: seg.color,
                  }} />
                ))}
              </div>
            );
          })}
        </div>

        {/* X-axis year labels (every 2 years) */}
        <div style={{
          position: "absolute",
          left: chartPadding.left,
          right: chartPadding.right,
          bottom: 10,
          height: 30,
        }}>
          {yearData.filter((_, i) => i % 2 === 0).map((year, i) => {
            const idx = i * 2;
            return (
              <div key={i} style={{
                position: "absolute",
                left: idx * (barWidth + 1) + barWidth / 2,
                bottom: 0,
                fontFamily: "Merriweather",
                fontSize: 9.5,
                color: "#666",
                transform: "rotate(-45deg)",
                transformOrigin: "center bottom",
                whiteSpace: "nowrap",
              }}>
                {year.year}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: frameY + frameHeight + legendGap,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 14,
        opacity: legendOpacity,
        flexWrap: "nowrap",
        padding: "0 20px",
      }}>
        {legendLabels.map((label, i) => (
          <div key={i} style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
          }}>
            <div style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              backgroundColor: countryColors[countryOrder[i]],
              flexShrink: 0,
            }} />
            <span style={{
              fontFamily: "Merriweather",
              fontSize: 20,
              color: "#1a2744",
              whiteSpace: "nowrap",
            }}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Source credit */}
      <div style={{
        position: "absolute",
        left: frameX + 5,
        top: frameY + frameHeight + legendGap + legendHeight + 6,
        fontFamily: "Merriweather",
        fontSize: 11,
        fontStyle: "italic",
        color: "#999",
      }}>
        Source: spacestatsonline.com
      </div>

      {/* A16Z watermark */}
      <div style={{
        position: "absolute",
        right: frameX + 5,
        top: frameY + frameHeight + legendGap + legendHeight + 6,
        fontFamily: "Merriweather",
        fontSize: 13,
        fontWeight: "bold",
        color: "#bbb",
      }}>
        a16z
      </div>
    </AbsoluteFill>
  );
}

export const durationInFrames_mmjwv2s5 = 240;
export const durationInFrames = durationInFrames_mmjwv2s5;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } = window.Remotion;

export const durationInFrames_ba0a6f64 = 150;
export const durationInFrames = durationInFrames_ba0a6f64;

const barData = [
  { label: "Q4 2002", frac: 0.010 }, { label: "Q2 2003", frac: 0.012 },
  { label: "Q4 2003", frac: 0.014 }, { label: "Q2 2004", frac: 0.016 },
  { label: "Q4 2004", frac: 0.018 }, { label: "Q2 2005", frac: 0.020 },
  { label: "Q4 2005", frac: 0.022 }, { label: "Q2 2006", frac: 0.024 },
  { label: "Q4 2006", frac: 0.026 }, { label: "Q2 2007", frac: 0.028 },
  { label: "Q4 2007", frac: 0.030 }, { label: "Q2 2008", frac: 0.033 },
  { label: "Q4 2008", frac: 0.040 }, { label: "Q2 2009", frac: 0.045 },
  { label: "Q4 2009", frac: 0.052 }, { label: "Q2 2010", frac: 0.058 },
  { label: "Q4 2010", frac: 0.065 }, { label: "Q2 2011", frac: 0.075 },
  { label: "Q4 2011", frac: 0.090 },
  { label: "Q2 2012", frac: 0.095 },
  { label: "Q4 2012", frac: 0.100 }, { label: "Q2 2013", frac: 0.108 },
  { label: "Q4 2013", frac: 0.115 },
  { label: "Q2 2014", frac: 0.130 },
  { label: "Q4 2014", frac: 0.145 }, { label: "Q2 2015", frac: 0.175 },
  { label: "Q4 2015", frac: 0.200 },
  { label: "Q2 2016", frac: 0.230 },
  { label: "Q4 2016", frac: 0.255 }, { label: "Q2 2017", frac: 0.270 },
  { label: "Q4 2017", frac: 0.295 },
  { label: "Q2 2018", frac: 0.330 },
  { label: "Q4 2018", frac: 0.380 },
  { label: "Q2 2019", frac: 0.420 },
  { label: "Q4 2019", frac: 0.440 },
  { label: "Q2 2020", frac: 0.460 },
  { label: "Q4 2020", frac: 0.530 },
  { label: "Q2 2021", frac: 0.560 },
  { label: "Q4 2021", frac: 0.600 },
  { label: "Q2 2022", frac: 0.630 },
  { label: "Q4 2022", frac: 0.640 },
  { label: "Q2 2023", frac: 0.650 },
  { label: "Q4 2023", frac: 0.680 },
  { label: "Q2 2024", frac: 0.730 },
  { label: "Q4 2024", frac: 0.780 },
  { label: "Q2 2025", frac: 0.840 },
  { label: "Q4 2025", frac: 0.900 },
];

// Content budget data: independent values in $b, mapped to Y-axis (max $50b)
// These are actual content spend figures, NOT revenue
const budgetData: { barLabel: string; valueBillions: number; badge: string }[] = [
  { barLabel: "Q4 2011", valueBillions: 2.79,  badge: "$2.79b" },
  { barLabel: "Q2 2012", valueBillions: 2.56,  badge: "$2.56b" },
  { barLabel: "Q4 2013", valueBillions: 3.47,  badge: "$3.47b" },
  { barLabel: "Q2 2014", valueBillions: 4.45,  badge: "$4.45b" },
  { barLabel: "Q4 2015", valueBillions: 6.45,  badge: "$6.45b" },
  { barLabel: "Q2 2016", valueBillions: 8.10,  badge: "$8.1b" },
  { barLabel: "Q4 2017", valueBillions: 9.56,  badge: "$9.56b" },
  { barLabel: "Q2 2018", valueBillions: 10.81, badge: "$10.81b" },
  { barLabel: "Q4 2018", valueBillions: 13.04, badge: "$13.04b" },
  { barLabel: "Q2 2019", valueBillions: 13.92, badge: "$13.92b" },
  { barLabel: "Q4 2019", valueBillions: 13.35, badge: "$13.35b" },
  { barLabel: "Q2 2020", valueBillions: 11.78, badge: "$11.78b" },
  { barLabel: "Q4 2020", valueBillions: 17.70, badge: "$17.7b" },
  { barLabel: "Q2 2021", valueBillions: 15.37, badge: "$15.37b" },
  { barLabel: "Q4 2021", valueBillions: 17.70, badge: "$17.7b" },
  { barLabel: "Q2 2022", valueBillions: 16.84, badge: "$16.84b" },
  { barLabel: "Q4 2022", valueBillions: 14.71, badge: "$14.71b" },
  { barLabel: "Q2 2023", valueBillions: 13.01, badge: "$13.01b" },
  { barLabel: "Q4 2023", valueBillions: 15.31, badge: "$15.31b" },
  { barLabel: "Q4 2025", valueBillions: 17.10, badge: "$17.1b" },
];

// Expand to ~92 bars by interpolating between keyframes
const fullBars: { label: string; frac: number }[] = [];
const keys = barData;
for (let i = 0; i < keys.length - 1; i++) {
  fullBars.push(keys[i]);
  // Add intermediate bar between each pair
  fullBars.push({
    label: "",
    frac: (keys[i].frac + keys[i + 1].frac) / 2,
  });
}
fullBars.push(keys[keys.length - 1]);

// Build a lookup: barLabel -> index in fullBars
const barLabelToIndex: Record<string, number> = {};
fullBars.forEach((b, i) => { if (b.label) barLabelToIndex[b.label] = i; });

const TOTAL_BARS = fullBars.length;

export default function NetflixChart() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // 80% frame: 10% margin on each side
  const frameMarginX = width * 0.10;
  const frameMarginY = height * 0.10;
  const frameW = width * 0.80;
  const frameH = height * 0.80;

  const paddingLeft = 70;
  const paddingRight = 30;
  const paddingTop = 90;
  const paddingBottom = 80;

  const chartWidth = frameW - paddingLeft - paddingRight;
  const chartHeight = frameH - paddingTop - paddingBottom;

  const maxVal = 50;
  const yTicks = [0, 10, 20, 30, 40, 50];

  const barWidth = chartWidth / TOTAL_BARS;
  const barGap = barWidth * 0.15;
  const barActualWidth = barWidth - barGap;

  // Title fade in
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Dashed line path points — uses independent budgetData values on Y-axis
  const budgetPoints = budgetData.map((bd) => {
    const idx = barLabelToIndex[bd.barLabel];
    if (idx === undefined) return null;
    const x = frameMarginX + paddingLeft + idx * barWidth + barWidth / 2;
    const y = frameMarginY + paddingTop + chartHeight - (bd.valueBillions / maxVal) * chartHeight;
    return { x, y, idx };
  }).filter(Boolean) as { x: number; y: number; idx: number }[];

  // Build SVG path for dashed line through budget points
  let dashPath = "";
  budgetPoints.forEach((pt, i) => {
    if (i === 0) dashPath += `M ${pt.x} ${pt.y}`;
    else dashPath += ` L ${pt.x} ${pt.y}`;
  });

  // For progressive clip: use x range of budget points
  const budgetStartX = budgetPoints.length > 0 ? budgetPoints[0].x : paddingLeft;
  const budgetEndX = budgetPoints.length > 0 ? budgetPoints[budgetPoints.length - 1].x : paddingLeft + chartWidth;
  const budgetLineWidth = budgetEndX - budgetStartX;

  // How many bars are revealed at this frame
  const barsRevealed = interpolate(frame, [5, 145], [0, TOTAL_BARS], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Dashed line progress — starts at frame 50
  const lineProgress = interpolate(frame, [50, 145], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  return (
    <AbsoluteFill style={{ background: '#FAF7F0', fontFamily: 'Merriweather' }}>
      {/* Title */}
      <div style={{
        position: 'absolute',
        top: frameMarginY + 10,
        left: frameMarginX,
        right: frameMarginX,
        textAlign: 'center',
        opacity: titleOpacity,
      }}>
        <div style={{
          fontSize: 28,
          fontWeight: 'bold',
          color: '#222',
          fontFamily: 'Merriweather',
          letterSpacing: 0.5,
        }}>
          Netflix Revenue &amp; Content Budget
        </div>
        {/* Legend */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          marginTop: 8,
          fontSize: 13,
          color: '#444',
          fontFamily: 'Inter',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="32" height="12">
              <line x1="0" y1="6" x2="32" y2="6" stroke="#333" strokeWidth="2" strokeDasharray="4,3" />
            </svg>
            <span style={{ fontSize: 12 }}>kpi:NFLX:13:content budget</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 14, height: 14, background: '#E50914', borderRadius: 2 }} />
            <span style={{ fontSize: 12 }}>Rev</span>
          </div>
        </div>
      </div>

      {/* SVG Chart Area */}
      <svg
        width={width}
        height={height}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {/* Gridlines and Y-axis ticks */}
        {yTicks.map((tick) => {
          const y = frameMarginY + paddingTop + chartHeight - (tick / maxVal) * chartHeight;
          return (
            <g key={tick}>
              <line
                x1={frameMarginX + paddingLeft}
                y1={y}
                x2={frameMarginX + paddingLeft + chartWidth}
                y2={y}
                stroke="#ddd"
                strokeWidth={1}
              />
              <text
                x={frameMarginX + paddingLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize={13}
                fill="#666"
                fontFamily="Inter"
              >
                {tick === 0 ? '$0' : `${tick}b`}
              </text>
            </g>
          );
        })}

        {/* X-axis baseline */}
        <line
          x1={frameMarginX + paddingLeft}
          y1={frameMarginY + paddingTop + chartHeight}
          x2={frameMarginX + paddingLeft + chartWidth}
          y2={frameMarginY + paddingTop + chartHeight}
          stroke="#999"
          strokeWidth={1}
        />

        {/* Bars */}
        {fullBars.map((bar, i) => {
          const progress = Math.min(1, Math.max(0, barsRevealed - i));
          const barH = bar.frac * chartHeight * progress;
          const x = frameMarginX + paddingLeft + i * barWidth + barGap / 2;
          const y = frameMarginY + paddingTop + chartHeight - barH;

          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={barActualWidth}
              height={barH}
              fill="#E50914"
            />
          );
        })}

        {/* Dashed content budget line — independent values on Y-axis */}
        {(() => {
          if (lineProgress <= 0 || budgetPoints.length < 2) return null;
          return (
            <g>
              <defs>
                <clipPath id="lineClip">
                  <rect x={budgetStartX} y={0} width={lineProgress * budgetLineWidth} height={height} />
                </clipPath>
              </defs>
              <path
                d={dashPath}
                fill="none"
                stroke="#222"
                strokeWidth={2}
                strokeDasharray="6,4"
                clipPath="url(#lineClip)"
              />
            </g>
          );
        })()}

        {/* X-axis labels - show only labeled bars */}
        {fullBars.map((bar, i) => {
          if (!bar.label) return null;
          const x = frameMarginX + paddingLeft + i * barWidth + barWidth / 2;
          const y = frameMarginY + paddingTop + chartHeight + 8;
          const progress = Math.min(1, Math.max(0, barsRevealed - i));
          if (progress < 0.5) return null;
          return (
            <text
              key={`lbl-${i}`}
              x={x}
              y={y}
              textAnchor="end"
              fontSize={9}
              fill="#555"
              fontFamily="Inter"
              transform={`rotate(-90, ${x}, ${y})`}
            >
              {bar.label}
            </text>
          );
        })}

        {/* Badge labels — positioned at budget Y values, not bar tops */}
        {budgetData.map((bd, bi) => {
          const idx = barLabelToIndex[bd.barLabel];
          if (idx === undefined) return null;
          if (frame < 50) return null;
          const progress = Math.min(1, Math.max(0, barsRevealed - idx));
          if (progress < 0.9) return null;

          const bx = frameMarginX + paddingLeft + idx * barWidth + barWidth / 2;
          const by = frameMarginY + paddingTop + chartHeight - (bd.valueBillions / maxVal) * chartHeight - 6;

          const badgeW = bd.badge.length * 7.5 + 10;
          const badgeH = 18;
          const badgeX = bx - badgeW / 2;
          const badgeY = by - badgeH;

          const badgeOpacity = interpolate(progress, [0.9, 1.0], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return (
            <g key={`badge-${bi}`} opacity={badgeOpacity}>
              <rect
                x={badgeX}
                y={badgeY}
                width={badgeW}
                height={badgeH}
                rx={4}
                ry={4}
                fill="#1a1a1a"
              />
              <text
                x={bx}
                y={badgeY + 13}
                textAnchor="middle"
                fontSize={10}
                fill="white"
                fontFamily="Inter"
                fontWeight="bold"
              >
                {bd.badge}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Powered by QUALTRIM */}
      <div style={{
        position: 'absolute',
        bottom: 14,
        right: 30,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        opacity: titleOpacity,
      }}>
        <span style={{ fontSize: 12, color: '#888', fontFamily: 'Inter' }}>Powered by</span>
        <svg width="20" height="18" viewBox="0 0 20 18">
          <rect x="0" y="12" width="4" height="6" fill="#222" />
          <rect x="5" y="8" width="4" height="10" fill="#222" />
          <rect x="10" y="4" width="4" height="14" fill="#222" />
          <rect x="15" y="0" width="4" height="18" fill="#222" />
        </svg>
        <span style={{
          fontSize: 18,
          fontWeight: 'bold',
          color: '#222',
          fontFamily: 'Inter',
          letterSpacing: 1,
        }}>QUALTRIM</span>
      </div>
    </AbsoluteFill>
  );
}


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } = window.Remotion;

// ACT 1 (0–20): Scene fades in, Chrome window slides up
// ACT 2 (20–70): Metric numbers count up, area chart draws
// ACT 3 (50–110): Table rows stagger in, donut chart draws
// ACT 4 (110–150): Everything settles, ambient breathing

export default function TemplateScene_ec0de979() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Scene entrance
  const sceneOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const windowSlide = interpolate(frame, [0, 25], [30, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1)
  });

  // Metric counting
  const countProgress = interpolate(frame, [20, 70], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  const users = Math.floor(countProgress * 24531).toLocaleString();
  const sessions = Math.floor(countProgress * 31847).toLocaleString();
  const bounceRate = (countProgress * 42.6).toFixed(1);
  const sessionDurMin = Math.floor(countProgress * 3);
  const sessionDurSec = Math.floor(countProgress * 24);

  // Chart line progress
  const chartProgress = interpolate(frame, [30, 90], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  // Donut progress
  const donutProgress = interpolate(frame, [60, 100], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  // Table row stagger
  const getRowOpacity = (i) => interpolate(frame, [50 + i * 12, 70 + i * 12], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic)
  });
  const getRowY = (i) => interpolate(frame, [50 + i * 12, 70 + i * 12], [12, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic)
  });

  // Ambient float
  const ambientFloat = Math.sin(frame / 60 * Math.PI) * 1.5;

  // Chart data points
  const chartPoints = [
    { x: 0, y: 5200 }, { x: 1, y: 3800 }, { x: 2, y: 6100 },
    { x: 3, y: 4500 }, { x: 4, y: 7200 }, { x: 5, y: 5800 }, { x: 6, y: 6800 }
  ];

  const chartW = 820;
  const chartH = 120;
  const chartPadL = 50;
  const chartPadB = 20;
  const yMax = 8000;

  const toSvgX = (i) => chartPadL + (i / 6) * (chartW - chartPadL - 10);
  const toSvgY = (v) => chartH - chartPadB - (v / yMax) * (chartH - chartPadB - 10);

  // Build smooth path up to chartProgress
  function buildPath(progress) {
    const totalSegs = chartPoints.length - 1;
    const currentSeg = progress * totalSegs;
    const segIdx = Math.min(Math.floor(currentSeg), totalSegs - 1);
    const segProg = currentSeg - segIdx;

    const visiblePoints = chartPoints.slice(0, segIdx + 1);
    const nextPt = chartPoints[segIdx + 1];
    if (nextPt) {
      const interpX = toSvgX(segIdx) + (toSvgX(segIdx + 1) - toSvgX(segIdx)) * segProg;
      const interpY = toSvgY(chartPoints[segIdx].y) + (toSvgY(nextPt.y) - toSvgY(chartPoints[segIdx].y)) * segProg;
      visiblePoints.push({ x: segIdx + segProg, y: chartPoints[segIdx].y + (nextPt.y - chartPoints[segIdx].y) * segProg, svgX: interpX, svgY: interpY });
    }

    let d = '';
    const pts = visiblePoints.map((p, i) => ({
      sx: p.svgX !== undefined ? p.svgX : toSvgX(i),
      sy: p.svgY !== undefined ? p.svgY : toSvgY(p.y)
    }));

    if (pts.length < 2) return { line: '', area: '' };

    d = `M ${pts[0].sx} ${pts[0].sy}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const c1x = prev.sx + (curr.sx - prev.sx) * 0.5;
      const c2x = curr.sx - (curr.sx - prev.sx) * 0.5;
      d += ` C ${c1x} ${prev.sy}, ${c2x} ${curr.sy}, ${curr.sx} ${curr.sy}`;
    }

    const lastPt = pts[pts.length - 1];
    const firstPt = pts[0];
    const area = d + ` L ${lastPt.sx} ${chartH - chartPadB} L ${firstPt.sx} ${chartH - chartPadB} Z`;

    return { line: d, area };
  }

  const { line: linePath, area: areaPath } = buildPath(chartProgress);

  // Donut chart
  const donutData = [
    { label: 'Organic', pct: 0.45, color: '#1a73e8' },
    { label: 'Direct', pct: 0.28, color: '#34a853' },
    { label: 'Referral', pct: 0.18, color: '#fa7b17' },
    { label: 'Social', pct: 0.09, color: '#9334e6' },
  ];

  const donutR = 52;
  const donutCx = 80;
  const donutCy = 80;
  const donutStroke = 22;
  const circumference = 2 * Math.PI * donutR;

  function donutArc(startPct, endPct, color, key) {
    const visibleEnd = Math.min(endPct, startPct + (endPct - startPct) * donutProgress);
    const dashLen = (visibleEnd - startPct) * circumference;
    const offset = circumference * (1 - startPct);
    return (
      <circle
        key={key}
        cx={donutCx} cy={donutCy} r={donutR}
        fill="none"
        stroke={color}
        strokeWidth={donutStroke}
        strokeDasharray={`${dashLen} ${circumference}`}
        strokeDashoffset={-offset + circumference}
        strokeLinecap="butt"
        transform={`rotate(-90 ${donutCx} ${donutCy})`}
      />
    );
  }

  let cumPct = 0;
  const donutArcs = donutData.map((d, i) => {
    const arc = donutArc(cumPct, cumPct + d.pct, d.color, i);
    cumPct += d.pct;
    return arc;
  });

  const browserW = width * 0.9;
  const browserH = height * 0.88;
  const browserX = (width - browserW) / 2;
  const browserY = (height - browserH) / 2;

  const tabBarH = 38;
  const addressBarH = 34;
  const contentTop = tabBarH + addressBarH;
  const sidebarW = 200;

  const scale = browserW / 1200;
  const s = (v) => Math.round(v * scale);

  return (
    <AbsoluteFill style={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Inter'
    }}>
      {/* Decorative background orbs */}
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(26,115,232,0.15) 0%, transparent 70%)', top: '10%', left: '5%', filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(52,168,83,0.1) 0%, transparent 70%)', bottom: '15%', right: '8%', filter: 'blur(40px)' }} />

      {/* Chrome Browser Window */}
      <div style={{
        position: 'absolute',
        left: browserX,
        top: browserY + windowSlide + ambientFloat,
        width: browserW,
        height: browserH,
        opacity: sceneOpacity,
        borderRadius: 12,
        overflow: 'hidden',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 8px 24px rgba(0,0,0,0.4)',
      }}>

        {/* Tab Bar */}
        <div style={{
          height: tabBarH,
          background: '#2d2d2d',
          display: 'flex',
          alignItems: 'flex-end',
          paddingLeft: 80,
          paddingRight: 16,
          gap: 2,
        }}>
          {/* Traffic lights */}
          <div style={{ position: 'absolute', left: 16, top: 0, height: tabBarH, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f57' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#febc2e' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#28c840' }} />
          </div>

          {/* Active tab */}
          <div style={{
            height: 30,
            background: '#f8f9fa',
            borderRadius: '8px 8px 0 0',
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 12,
            paddingRight: 24,
            gap: 6,
            minWidth: 180,
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="#f57c00"/>
              <path d="M12 6l-4 8h8z" fill="#ff9800"/>
            </svg>
            <span style={{ fontSize: 12, color: '#333', fontWeight: 500, whiteSpace: 'nowrap' }}>Google Analytics</span>
          </div>

          {/* Inactive tab */}
          <div style={{
            height: 28,
            background: '#3a3a3a',
            borderRadius: '8px 8px 0 0',
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 12,
            paddingRight: 24,
            gap: 6,
            minWidth: 160,
          }}>
            <span style={{ fontSize: 11, color: '#999', whiteSpace: 'nowrap' }}>Dashboard - Home</span>
          </div>
        </div>

        {/* Address Bar */}
        <div style={{
          height: addressBarH,
          background: '#1f1f1f',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingLeft: 80,
          paddingRight: 80,
          gap: 12,
        }}>
          {/* Nav buttons */}
          <div style={{ position: 'absolute', left: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#888"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
            </div>
            <div style={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.4 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#888"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>
            </div>
            <div style={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#888"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
            </div>
          </div>

          {/* URL bar */}
          <div style={{
            flex: 1,
            maxWidth: 500,
            height: 24,
            background: '#3c3c3c',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 10,
            paddingRight: 10,
            gap: 6,
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#aaa"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
            <span style={{ fontSize: 11, color: '#ddd', letterSpacing: 0.2 }}>analytics.google.com</span>
          </div>
        </div>

        {/* Browser Content */}
        <div style={{
          position: 'absolute',
          top: contentTop,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          background: '#f8f9fa',
          overflow: 'hidden',
        }}>

          {/* Left Sidebar */}
          <div style={{
            width: sidebarW,
            background: '#1a1a2e',
            display: 'flex',
            flexDirection: 'column',
            padding: '16px 0',
            flexShrink: 0,
          }}>
            {/* GA Logo */}
            <div style={{ padding: '0 16px 20px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 8 }}>
              <svg width="24" height="24" viewBox="0 0 24 24">
                <rect width="24" height="24" rx="4" fill="#f57c00"/>
                <path d="M12 4l-6 10h12z" fill="#ff9800"/>
                <circle cx="12" cy="16" r="3" fill="#fff"/>
              </svg>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#fff', letterSpacing: 0.3 }}>Analytics</span>
            </div>

            {/* Date filter */}
            <div style={{ margin: '8px 12px 16px', background: 'rgba(255,255,255,0.1)', borderRadius: 20, padding: '4px 10px', display: 'flex', alignItems: 'center', gap: 4 }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="#aaa"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>
              <span style={{ fontSize: 10, color: '#aaa' }}>Last 7 days</span>
            </div>

            {/* Nav items */}
            {[
              { label: 'Home', icon: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z', active: true },
              { label: 'Reports', icon: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z', active: false },
              { label: 'Explore', icon: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z', active: false },
              { label: 'Advertising', icon: 'M21 3L3 10.53v.98l6.84 2.65L12.48 21h.98L21 3z', active: false },
              { label: 'Admin', icon: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z', active: false },
            ].map((item) => (
              <div key={item.label} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 16px',
                background: item.active ? 'rgba(26,115,232,0.2)' : 'transparent',
                borderLeft: item.active ? '3px solid #1a73e8' : '3px solid transparent',
                cursor: 'pointer',
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill={item.active ? '#1a73e8' : '#8a8a9a'}>
                  <path d={item.icon}/>
                </svg>
                <span style={{ fontSize: 12, color: item.active ? '#fff' : '#8a8a9a', fontWeight: item.active ? 600 : 400 }}>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Main Content */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '16px 20px', gap: 12 }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <span style={{ fontSize: s(22), fontWeight: 700, color: '#202124' }}>Home</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{
                  padding: '6px 14px', background: '#fff', border: '1px solid #dadce0',
                  borderRadius: 20, fontSize: s(11), color: '#3c4043', display: 'flex', alignItems: 'center', gap: 4
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#5f6368"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
                  Jul 4 – Jul 10, 2024 ▾
                </div>
                <div style={{
                  padding: '6px 14px', background: '#1a73e8',
                  borderRadius: 20, fontSize: s(11), color: '#fff', fontWeight: 500
                }}>Share</div>
              </div>
            </div>

            {/* KPI Cards Row */}
            <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
              {[
                { label: 'Users', value: users, change: '+12.3%', up: true },
                { label: 'Sessions', value: sessions, change: '+8.7%', up: true },
                { label: 'Bounce Rate', value: bounceRate + '%', change: '-3.2%', up: false },
                { label: 'Avg. Session Duration', value: `${sessionDurMin}m ${sessionDurSec}s`, change: '+5.1%', up: true },
              ].map((metric, i) => (
                <div key={metric.label} style={{
                  flex: 1,
                  background: '#fff',
                  borderRadius: 10,
                  padding: '12px 14px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  border: '1px solid #e8eaed',
                  opacity: interpolate(frame, [20 + i * 5, 35 + i * 5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                  transform: `translateY(${interpolate(frame, [20 + i * 5, 35 + i * 5], [10, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px)`,
                }}>
                  <div style={{ fontSize: s(10), color: '#5f6368', marginBottom: 4, fontWeight: 500 }}>{metric.label}</div>
                  <div style={{ fontSize: s(22), fontWeight: 700, color: '#202124', letterSpacing: -0.5 }}>{metric.value}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 3 }}>
                    <span style={{ fontSize: s(10), color: metric.up ? '#34a853' : '#ea4335', fontWeight: 600 }}>
                      {metric.up ? '▲' : '▼'} {metric.change}
                    </span>
                    <span style={{ fontSize: s(9), color: '#9aa0a6' }}>vs previous period</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Area Chart Card */}
            <div style={{
              background: '#fff',
              borderRadius: 10,
              padding: '14px 16px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
              border: '1px solid #e8eaed',
              flexShrink: 0,
              opacity: interpolate(frame, [25, 40], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: s(13), fontWeight: 600, color: '#202124' }}>Users over time</span>
                <div style={{ padding: '3px 10px', border: '1px solid #dadce0', borderRadius: 16, fontSize: s(10), color: '#5f6368' }}>Users ▾</div>
              </div>

              <svg width="100%" viewBox={`0 0 ${chartW} ${chartH + 30}`} style={{ overflow: 'visible' }}>
                {/* Y-axis labels */}
                {[0, 2000, 4000, 6000, 8000].map((v) => {
                  const y = toSvgY(v);
                  return (
                    <g key={v}>
                      <line x1={chartPadL} y1={y} x2={chartW - 10} y2={y} stroke="#f1f3f4" strokeWidth="1"/>
                      <text x={chartPadL - 6} y={y + 4} textAnchor="end" fontSize="11" fill="#9aa0a6">{v === 0 ? '0' : v >= 1000 ? (v/1000) + 'k' : v}</text>
                    </g>
                  );
                })}

                {/* X-axis labels */}
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
                  <text key={d} x={toSvgX(i)} y={chartH + 14} textAnchor="middle" fontSize="11" fill="#9aa0a6">{d}</text>
                ))}

                {/* Area fill */}
                {areaPath && (
                  <path d={areaPath} fill="rgba(26,115,232,0.08)" />
                )}

                {/* Line */}
                {linePath && (
                  <path d={linePath} fill="none" stroke="#1a73e8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    style={{ filter: 'drop-shadow(0 0 4px rgba(26,115,232,0.4))' }} />
                )}

                {/* Tip dot */}
                {chartProgress > 0.05 && (() => {
                  const totalSegs = chartPoints.length - 1;
                  const currentSeg = chartProgress * totalSegs;
                  const segIdx = Math.min(Math.floor(currentSeg), totalSegs - 1);
                  const segProg = currentSeg - segIdx;
                  const nextPt = chartPoints[Math.min(segIdx + 1, chartPoints.length - 1)];
                  const tipX = toSvgX(segIdx) + (toSvgX(Math.min(segIdx + 1, 6)) - toSvgX(segIdx)) * segProg;
                  const tipY = toSvgY(chartPoints[segIdx].y) + (toSvgY(nextPt.y) - toSvgY(chartPoints[segIdx].y)) * segProg;
                  return (
                    <g>
                      <circle cx={tipX} cy={tipY} r="6" fill="rgba(26,115,232,0.2)" />
                      <circle cx={tipX} cy={tipY} r="3.5" fill="#1a73e8" stroke="#fff" strokeWidth="1.5" />
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Bottom Row */}
            <div style={{ display: 'flex', gap: 10, flex: 1, minHeight: 0 }}>

              {/* Top Pages Table */}
              <div style={{
                flex: 1.4,
                background: '#fff',
                borderRadius: 10,
                padding: '12px 14px',
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                border: '1px solid #e8eaed',
                overflow: 'hidden',
                opacity: interpolate(frame, [45, 60], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
              }}>
                <div style={{ fontSize: s(13), fontWeight: 600, color: '#202124', marginBottom: 10 }}>Top pages</div>
                {/* Header */}
                <div style={{ display: 'flex', padding: '4px 0', borderBottom: '1px solid #e8eaed', marginBottom: 4 }}>
                  <span style={{ flex: 2, fontSize: s(10), color: '#5f6368', fontWeight: 600 }}>Page</span>
                  <span style={{ flex: 1, fontSize: s(10), color: '#5f6368', fontWeight: 600, textAlign: 'right' }}>Views</span>
                  <span style={{ flex: 1, fontSize: s(10), color: '#5f6368', fontWeight: 600, textAlign: 'right' }}>Bounce Rate</span>
                </div>
                {[
                  { page: '/home', views: '8,234', bounce: '38.2%' },
                  { page: '/products', views: '4,521', bounce: '44.1%' },
                  { page: '/blog', views: '3,847', bounce: '51.7%' },
                  { page: '/contact', views: '1,203', bounce: '29.8%' },
                ].map((row, i) => (
                  <div key={row.page} style={{
                    display: 'flex', padding: '6px 0',
                    borderBottom: i < 3 ? '1px solid #f1f3f4' : 'none',
                    opacity: getRowOpacity(i),
                    transform: `translateY(${getRowY(i)}px)`,
                  }}>
                    <span style={{ flex: 2, fontSize: s(11), color: '#1a73e8', fontWeight: 500 }}>{row.page}</span>
                    <span style={{ flex: 1, fontSize: s(11), color: '#202124', textAlign: 'right' }}>{row.views}</span>
                    <span style={{ flex: 1, fontSize: s(11), color: '#5f6368', textAlign: 'right' }}>{row.bounce}</span>
                  </div>
                ))}
              </div>

              {/* Traffic Sources Donut */}
              <div style={{
                flex: 1,
                background: '#fff',
                borderRadius: 10,
                padding: '12px 14px',
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                border: '1px solid #e8eaed',
                display: 'flex',
                flexDirection: 'column',
                opacity: interpolate(frame, [55, 70], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
              }}>
                <div style={{ fontSize: s(13), fontWeight: 600, color: '#202124', marginBottom: 8 }}>Traffic sources</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                  <svg width="160" height="160" viewBox="0 0 160 160" style={{ flexShrink: 0 }}>
                    {/* Background ring */}
                    <circle cx={donutCx} cy={donutCy} r={donutR} fill="none" stroke="#f1f3f4" strokeWidth={donutStroke} />
                    {donutArcs}
                    {/* Center text */}
                    <text x={donutCx} y={donutCy - 6} textAnchor="middle" fontSize="14" fontWeight="700" fill="#202124">Traffic</text>
                    <text x={donutCx} y={donutCy + 12} textAnchor="middle" fontSize="10" fill="#9aa0a6">Sources</text>
                  </svg>

                  {/* Legend */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                    {donutData.map((d) => (
                      <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                        <span style={{ fontSize: s(10), color: '#5f6368', flex: 1 }}>{d.label}</span>
                        <span style={{ fontSize: s(10), fontWeight: 600, color: '#202124' }}>{Math.round(d.pct * 100)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const durationInFrames_mmjv07g7 = 150;
export const durationInFrames = durationInFrames_mmjv07g7;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } = window.Remotion;

export const durationInFrames_bg = 150;
export const durationInFrames = durationInFrames_bg;

const codeLines = [
  {
    lineNum: 1,
    parts: [
      { text: '.glass-card{', color: '#f8a5a5' },
    ],
    indent: 0,
  },
  {
    lineNum: 2,
    parts: [
      { text: 'background', color: '#61afef' },
      { text: ':', color: '#ffffff' },
      { text: 'rgba(255,255,255, 0.35);', color: '#56b6c2' },
    ],
    indent: 1,
  },
  {
    lineNum: 3,
    parts: [
      { text: 'backdrop-filter', color: '#61afef' },
      { text: ':', color: '#ffffff' },
      { text: 'blur(20px);', color: '#56b6c2' },
    ],
    indent: 1,
  },
  {
    lineNum: 4,
    parts: [
      { text: 'border', color: '#61afef' },
      { text: ':', color: '#ffffff' },
      { text: '1px solid rgba(255,255,255, 0.5);', color: '#56b6c2' },
    ],
    indent: 1,
  },
  {
    lineNum: 5,
    parts: [
      { text: 'box-shadow', color: '#61afef' },
      { text: ':', color: '#ffffff' },
      { text: '0 8px 32px rgba(0,0,0,0.15);', color: '#56b6c2' },
    ],
    indent: 1,
  },
  {
    lineNum: 6,
    parts: [
      { text: '}', color: '#f8a5a5' },
    ],
    indent: 0,
  },
];

export default function BackgroundScene() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const fps = 30;

  // Orb drift animations
  const orb1X = interpolate(frame, [0, 150], [0, 18], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const orb1Y = interpolate(frame, [0, 150], [0, 12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });

  const orb2X = interpolate(frame, [0, 150], [0, -15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const orb2Y = interpolate(frame, [0, 150], [0, -10], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });

  const orb3X = interpolate(frame, [0, 150], [0, 10], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const orb3Y = interpolate(frame, [0, 150], [0, -14], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });

  // Card slide-up + fade-in spring
  const cardProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 80, mass: 1 },
    durationInFrames: 40,
  });

  const cardY = interpolate(cardProgress, [0, 1], [60, 0]);
  const cardOpacity = interpolate(cardProgress, [0, 1], [0, 1]);

  // Line stagger opacity springs
  const lineOpacities = codeLines.map((_, i) => {
    const startFrame = 20 + i * 15;
    return spring({
      frame: Math.max(0, frame - startFrame),
      fps,
      config: { damping: 20, stiffness: 100, mass: 0.8 },
      durationInFrames: 20,
    });
  });

  // Grid pattern
  const gridSize = 40;
  const gridLines = [];
  for (let x = 0; x < width; x += gridSize) {
    gridLines.push(
      <line key={`v${x}`} x1={x} y1={0} x2={x} y2={height} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
    );
  }
  for (let y = 0; y < height; y += gridSize) {
    gridLines.push(
      <line key={`h${y}`} x1={0} y1={y} x2={width} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
    );
  }

  const cardWidth = 1000;
  const cardHeight = 490;
  const cardLeft = (width - cardWidth) / 2;
  const cardTop = (height - cardHeight) / 2;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)',
        overflow: 'hidden',
        fontFamily: 'Fira Code',
      }}
    >
      {/* Grid overlay */}
      <svg
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        width={width}
        height={height}
      >
        {gridLines}
      </svg>

      {/* Orb 1 - top-left purple/violet */}
      <div
        style={{
          position: 'absolute',
          top: -100,
          left: -150,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(120,60,180,0.55) 0%, rgba(80,30,140,0.2) 60%, transparent 100%)',
          filter: 'blur(80px)',
          opacity: 0.4,
          transform: `translate(${orb1X}px, ${orb1Y}px)`,
        }}
      />

      {/* Orb 2 - bottom-right dark teal/slate */}
      <div
        style={{
          position: 'absolute',
          bottom: -200,
          right: -200,
          width: 700,
          height: 700,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(30,80,100,0.6) 0%, rgba(20,60,80,0.25) 60%, transparent 100%)',
          filter: 'blur(90px)',
          opacity: 0.35,
          transform: `translate(${orb2X}px, ${orb2Y}px)`,
        }}
      />

      {/* Orb 3 - bottom-center muted rose/dark pink */}
      <div
        style={{
          position: 'absolute',
          bottom: -150,
          left: '50%',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(140,50,80,0.55) 0%, rgba(100,30,60,0.2) 60%, transparent 100%)',
          filter: 'blur(80px)',
          opacity: 0.3,
          transform: `translateX(-50%) translate(${orb3X}px, ${orb3Y}px)`,
        }}
      />

      {/* Glass Card */}
      <div
        style={{
          position: 'absolute',
          left: cardLeft,
          top: cardTop,
          width: cardWidth,
          height: cardHeight,
          background: 'rgba(255,255,255,0.12)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.25)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.2)',
          borderRadius: 18,
          opacity: cardOpacity,
          transform: `translateY(${cardY}px)`,
          overflow: 'hidden',
        }}
      >
        {/* Card Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '18px 24px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            gap: 8,
          }}
        >
          {/* Traffic light dots */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#ff5f57', flexShrink: 0 }} />
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#febc2e', flexShrink: 0 }} />
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#28c840', flexShrink: 0 }} />
          </div>
          {/* Filename */}
          <span
            style={{
              marginLeft: 16,
              fontFamily: "'Courier New', Courier, monospace",
              fontSize: 30,
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '0.02em',
            }}
          >
            glass.css
          </span>
        </div>

        {/* Code Content */}
        <div
          style={{
            padding: '28px 0 28px 0',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {codeLines.map((line, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                height: 60,
                opacity: lineOpacities[i],
                paddingLeft: 0,
              }}
            >
              {/* Line number */}
              <span
                style={{
                  width: 60,
                  textAlign: 'right',
                  paddingRight: 24,
                  fontFamily: "'Courier New', Courier, monospace",
                  fontSize: 34,
                  color: 'rgba(255,255,255,0.3)',
                  userSelect: 'none',
                  flexShrink: 0,
                }}
              >
                {line.lineNum}
              </span>
              {/* Code parts */}
              <span
                style={{
                  fontFamily: "'Courier New', Courier, monospace",
                  fontSize: 34,
                  paddingLeft: line.indent * 48,
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'nowrap',
                }}
              >
                {line.parts.map((part, j) => (
                  <span key={j} style={{ color: part.color, whiteSpace: 'pre' }}>
                    {part.text}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } = window.Remotion;

export const durationInFrames_mm02hdde = 360;
export const durationInFrames = durationInFrames_mm02hdde;

export default function TemplateScene_a7bcb651() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Interpolate gradient center positions
  const cx1 = interpolate(frame, [0, 360], [20, 80], { extrapolateRight: 'clamp' });
  const cy1 = interpolate(frame, [0, 360], [20, 80], { extrapolateRight: 'clamp' });
  const cx2 = interpolate(frame, [0, 360], [80, 20], { extrapolateRight: 'clamp' });
  const cy2 = interpolate(frame, [0, 360], [80, 20], { extrapolateRight: 'clamp' });

  // Opacity of top layer (gradient 1) fades from 1 → 0 over full 12 seconds (360 frames)
  const topLayerOpacity = interpolate(frame, [0, 360], [1, 0], { extrapolateRight: 'clamp' });

  const gradient1 = `radial-gradient(circle at ${cx1}% ${cy1}%, #FDB813 0%, #78C0E0 60%)`;
  const gradient2 = `radial-gradient(circle at ${cx2}% ${cy2}%, #F5576C 0%, #2F2044 100%)`;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* Bottom layer: Gradient 2 — always visible */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: gradient2,
        }}
      />
      {/* Top layer: Gradient 1 — fades out over 90 frames */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: gradient1,
          opacity: topLayerOpacity,
        }}
      />
    </AbsoluteFill>
  );
}

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } = window.Remotion;

export const durationInFrames_track1_scene1 = 870;
export const durationInFrames = durationInFrames_track1_scene1;

// ── Typewriter helper ──────────────────────────────────────────────────────
const typeAt = (text, frame, startFrame, cps = 18) => {
  const chars = Math.floor((frame - startFrame) * (cps / 30));
  return text.slice(0, Math.max(0, chars));
};

// ── SVG Icons ──────────────────────────────────────────────────────────────
const HamburgerIcon = ({ size = 20, color = '#9aa0a6' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="6" width="18" height="2" rx="1" fill={color} />
    <rect x="3" y="11" width="18" height="2" rx="1" fill={color} />
    <rect x="3" y="16" width="18" height="2" rx="1" fill={color} />
  </svg>
);
const StarIcon = ({ size = 16, color = '#5f6368' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
  </svg>
);
const ComposeIcon = ({ size = 18, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" fill={color} />
    <path d="M20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill={color} />
  </svg>
);
const SendIcon_ab9b9103 = ({ size = 18, color = '#e8eaed' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill={color} />
  </svg>
);
const AttachIcon = ({ size = 18, color = '#e8eaed' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6h-1.5v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5z" fill={color} />
  </svg>
);
const CloseIcon = ({ size = 20, color = '#e8eaed' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const MoreVertIcon = ({ size = 20, color = '#e8eaed' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
  </svg>
);
const ChevronDown = ({ size = 16, color = '#9aa0a6' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <polyline points="6,9 12,15 18,9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const MicIcon = ({ size = 20, color = '#9aa0a6' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="9" y="2" width="6" height="12" rx="3" fill={color} />
    <path d="M5 10a7 7 0 0 0 14 0" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
    <line x1="12" y1="20" x2="12" y2="23" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <line x1="10" y1="23" x2="14" y2="23" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const SparkleIcon = ({ size = 20, color = '#e8eaed' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12 2l1.5 5.5H19l-4.5 3.3 1.7 5.2L12 13 7.8 16l1.7-5.2L5 7.5h5.5z" />
  </svg>
);
const InboxTabIcon = ({ size = 22, color = '#8ab4f8' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 12h-4a3 3 0 0 1-6 0H5V5h14v10z" fill={color} />
  </svg>
);
const ChatTabIcon = ({ size = 22, color = '#9aa0a6' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" fill={color} />
  </svg>
);
const VideoTabIcon = ({ size = 22, color = '#9aa0a6' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="2" y="5" width="14" height="14" rx="2" fill={color} />
    <polygon points="22,8 16,12 22,16" fill={color} />
  </svg>
);

const Avatar_ab9b9103 = ({ letter, bg, size = 40 }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%', backgroundColor: bg,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontWeight: '700', fontSize: size * 0.42, flexShrink: 0,
  }}>{letter}</div>
);

const PersonIcon = ({ size = 40 }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%', backgroundColor: '#3c4043',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
      <circle cx="12" cy="9" r="5" fill="#9aa0a6" />
      <ellipse cx="12" cy="21" rx="9" ry="6" fill="#9aa0a6" />
    </svg>
  </div>
);

// Email list
const emails = [
  { from: 'Joe from Supademo', subject: "You're in! (1/7)", preview: 'Welcome to Supademo — the fastest an…', time: '2:49 PM', type: 'person', unread: true },
  { from: 'Bazaar', subject: '🎉 New signup #8024: change your', preview: 'New Bazaar User Signup! Name: cha…', time: '11:02 AM', letter: 'B', avatarColor: '#F9AB00', unread: false },
  { from: 'Bazaar', subject: '🎉 New signup #8023: Muhammad U…', preview: 'New Bazaar User Signup! Name: Mu…', time: '10:45 AM', letter: 'B', avatarColor: '#F9AB00', unread: false },
  { from: 'Bazaar', subject: '🎉 New signup #8022: biliJou', preview: 'New Bazaar User Signup! Name: biliJ…', time: '9:53 AM', letter: 'B', avatarColor: '#F9AB00', unread: false },
  { from: 'Bazaar', subject: '🎉 New signup #8021: Henri Mazreku', preview: 'New Bazaar User Signup! Name: Hen…', time: '8:20 AM', letter: 'B', avatarColor: '#F9AB00', unread: false },
  { from: 'Bazaar', subject: '🎉 New signup #8020: Alessio Monte…', preview: 'New Bazaar User Signup! Name: Ale…', time: '6:31 AM', letter: 'B', avatarColor: '#F9AB00', unread: false },
  { from: 'Bazaar', subject: '🎉 New signup #8019:', preview: 'New Bazaar User Signup!', time: '6:13 AM', letter: 'B', avatarColor: '#F9AB00', unread: false },
  { from: 'GitHub', subject: 'Your weekly digest is ready', preview: 'Here are the trending repos this week…', time: 'Yesterday', letter: 'G', avatarColor: '#24292e', unread: false },
  { from: 'Notion', subject: 'You have 3 unread comments', preview: "Someone left a comment on 'Q4 Roadmap'…", time: 'Yesterday', letter: 'N', avatarColor: '#000', unread: false },
  { from: 'Linear', subject: 'Issue #420 has been resolved 🎉', preview: 'Nice. Someone finally fixed that bug…', time: 'Mon', letter: 'L', avatarColor: '#5E6AD2', unread: false },
];

const GmailScene = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Phase 1 (0–100): inbox visible, scroll down
  // Phase 2 (100–160): zoom into compose button
  // Phase 3 (155–210): tap ripple, zoom back out, compose slides up
  // Phase 4 (210–480): typewriter

  // Phone spring entrance
  const entranceSpring = spring({ frame, fps: 30, config: { damping: 14, stiffness: 100 } });
  const basePhoneScale = interpolate(entranceSpring, [0, 1], [0.75, 1]);

  // Email list scroll
  const scrollY = interpolate(frame, [15, 100], [0, -280], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Zoom into compose FAB (bottom-right corner of phone)
  // Phone is 340×720. Compose FAB is at bottom:70, right:12 → centre of FAB ≈ (328-63, 720-70-21) = (265, 629) relative to phone top-left
  // To bring bottom-right into view we translate the phone UP and LEFT (negative X, negative Y in translate)
  const zoomInScale = interpolate(frame, [105, 150], [1, 3.5], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const zoomInPanX = interpolate(frame, [105, 150], [0, -85], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const zoomInPanY = interpolate(frame, [105, 150], [0, -155], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Tap ripple at frame 158
  const tapProgress = interpolate(frame, [158, 178], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const showTap = frame >= 155 && frame < 180;

  // Zoom back out after tap (briefly, to show compose sliding up)
  const zoomOutScale = interpolate(frame, [168, 205], [3.5, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const zoomOutPanX = interpolate(frame, [168, 205], [-85, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const zoomOutPanY = interpolate(frame, [168, 205], [-155, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Zoom back in to fill screen when compose is ready and typing starts
  // Pan toward top of compose screen (slightly up) so the To/Subject fields are centered
  const composeZoomInScale = interpolate(frame, [215, 245], [1, 3.5], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const composeZoomInPanX = interpolate(frame, [215, 245], [0, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const composeZoomInPanY = interpolate(frame, [215, 245], [0, 130], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  const phoneScale =
    frame < 105 ? basePhoneScale :
    frame < 168 ? zoomInScale :
    frame < 215 ? zoomOutScale :
    composeZoomInScale;
  const phonePanX =
    frame < 105 ? 0 :
    frame < 168 ? zoomInPanX :
    frame < 215 ? zoomOutPanX :
    composeZoomInPanX;
  const phonePanY =
    frame < 105 ? 0 :
    frame < 168 ? zoomInPanY :
    frame < 215 ? zoomOutPanY :
    composeZoomInPanY;

  // Compose screen slides up
  const composeSlide = interpolate(frame, [178, 215], [100, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 0.85, 0.25, 1),
  });
  const showCompose = frame >= 178;

  // Typewriter content
  const toText = 'investors@sequoia.com';
  const subjectText = 'Re: Bazaar just hit 8,024 users (send help)';
  const bodyText = 'Hi Team,\n\nQuick update: Bazaar just crossed 8,024 signups and I am not okay.\n\nWe gained 312 users today alone. I set up a "New Signup" email alert to feel good about it, and now my inbox is a warzone. My laptop fan sounds like a jet engine. My phone buzzes so much my desk has moved 3 inches to the left.\n\nI tried to read every welcome email. I got to #47 before my eyes glazed over and I accidentally replied "congrats!!" to my dentist appointment reminder.\n\nPlease send help.';

  const toTyped = typeAt(toText, frame, 220, 22);
  const subjectTyped = typeAt(subjectText, frame, 272, 24);
  const bodyTyped = typeAt(bodyText, frame, 345, 30);

  // Body scroll — kicks in when "Mr. Whiskers — my cat" appears (~frame 463)
  // "Hi Boss,\n\nI owe you a massive apology. While composing an important strategy email, I accidentally CC'd Mr. Whiskers" ≈ 118 chars → frame 345 + 118 = 463
  const bodyScrollY = interpolate(frame, [460, 510], [0, -60], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Phone slide up at frame 470 — slides up 300px
  const phoneSlideUp1 = interpolate(frame, [470, 510], [0, -300], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  // Phone slide up at frame 700 — slides up another 300px
  const phoneSlideUp2 = interpolate(frame, [700, 740], [0, -300], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const phoneSlideUp = phoneSlideUp1 + phoneSlideUp2;

  const blink = Math.floor(frame / 14) % 2 === 0;
  const cursorTo = frame >= 220 && frame < 269 && blink;
  const cursorSubject = frame >= 272 && frame < 342 && blink;
  const cursorBody = frame >= 345 && frame < 836 && blink;

  const Cursor = () => <span style={{ color: '#1a73e8', fontWeight: '300', opacity: 1 }}>|</span>;

  // Keyboard rows
  const kbRow1 = ['Q','W','E','R','T','Y','U','I','O','P'];
  const kbRow2 = ['A','S','D','F','G','H','J','K','L'];
  const kbRow3 = ['Z','X','C','V','B','N','M'];
  const showKeyboard = frame >= 218;
  const kbOpacity = interpolate(frame, [218, 232], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Badge spring
  const badgeSpring = spring({ frame: frame - 3, fps: 30, config: { damping: 10, stiffness: 180 } });

  return (
    <AbsoluteFill style={{ background: 'linear-gradient(135deg, #e8f0fe 0%, #fce8e6 50%, #e6f4ea 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* iPhone Frame */}
      <div style={{
        position: 'absolute',
        left: (width - 340) / 2,
        top: (height - 720) / 2 + phoneSlideUp,
        width: 340, height: 720,
        transform: `scale(${phoneScale}) translate(${phonePanX}px, ${phonePanY}px)`,
        transformOrigin: 'center center',
      }}>
        {/* Bezel */}
        <div style={{
          position: 'absolute', width: '100%', height: '100%',
          backgroundColor: '#111', borderRadius: 52,
          boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.1), 0 0 0 3px #1a1a1a',
          padding: 8,
        }}>
          {/* Dynamic Island */}
          <div style={{
            position: 'absolute', top: 16, left: '50%',
            transform: 'translateX(-50%)',
            width: 110, height: 26, backgroundColor: '#000', borderRadius: 14, zIndex: 50,
          }} />

          {/* Screen */}
          <div style={{
            width: '100%', height: '100%', backgroundColor: '#121212',
            borderRadius: 44, overflow: 'hidden', position: 'relative',
          }}>

            {/* STATUS BAR */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 50, zIndex: 40,
              display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
              padding: '0 20px 6px', color: '#fff', fontSize: 12, fontWeight: '600',
            }}>
              <span>2:54</span>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <svg width="15" height="11" viewBox="0 0 15 11">
                  <rect x="0" y="7" width="2.5" height="4" rx="0.5" fill="white"/>
                  <rect x="3.2" y="5" width="2.5" height="6" rx="0.5" fill="white"/>
                  <rect x="6.4" y="3" width="2.5" height="8" rx="0.5" fill="white"/>
                  <rect x="9.6" y="1" width="2.5" height="10" rx="0.5" fill="white"/>
                  <rect x="12.8" y="0" width="2.2" height="11" rx="0.5" fill="white" opacity="0.3"/>
                </svg>
                <span style={{ fontSize: 11, fontWeight: '700' }}>5G</span>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ width: 22, height: 11, border: '1.5px solid white', borderRadius: 3, display: 'flex', alignItems: 'center', padding: '0 1px' }}>
                    <div style={{ width: '65%', height: 6, backgroundColor: 'white', borderRadius: 1 }} />
                  </div>
                </div>
              </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* INBOX SCREEN                                                */}
            {/* ═══════════════════════════════════════════════════════════ */}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 50 }} />

              {/* Search bar */}
              <div style={{ padding: '6px 12px 4px' }}>
                <div style={{
                  backgroundColor: '#2d2d2d', borderRadius: 28,
                  display: 'flex', alignItems: 'center', padding: '9px 14px', gap: 10,
                }}>
                  <HamburgerIcon size={18} color="#9aa0a6" />
                  <span style={{ flex: 1, color: '#9aa0a6', fontSize: 14 }}>Search in mail</span>
                  <div style={{
                    width: 33, height: 33, borderRadius: '50%', backgroundColor: '#5f6368',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                  }}>
                    <svg width="33" height="33" viewBox="0 0 33 33">
                      <circle cx="16.5" cy="13" r="6.5" fill="#9aa0a6" />
                      <ellipse cx="16.5" cy="28" rx="11" ry="7" fill="#9aa0a6" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* All inboxes */}
              <div style={{ padding: '4px 16px 6px', color: '#aaa', fontSize: 12 }}>All inboxes</div>

              {/* Email list (scrollable via transform) */}
              <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                <div style={{ transform: `translateY(${scrollY}px)` }}>
                  {emails.map((email, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center',
                      padding: '10px 12px', borderBottom: '1px solid #222', gap: 10,
                    }}>
                      {email.type === 'person'
                        ? <PersonIcon size={38} />
                        : <Avatar_ab9b9103 letter={email.letter} bg={email.avatarColor} size={38} />
                      }
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 1 }}>
                          <span style={{ fontSize: 13, fontWeight: email.unread ? '700' : '400', color: email.unread ? '#e8eaed' : '#9aa0a6' }}>
                            {email.from}
                          </span>
                          <span style={{ fontSize: 10, color: '#9aa0a6', flexShrink: 0, marginLeft: 4 }}>{email.time}</span>
                        </div>
                        <div style={{ fontSize: 12, fontWeight: email.unread ? '600' : '400', color: email.unread ? '#e8eaed' : '#9aa0a6', marginBottom: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                          {email.subject}
                        </div>
                        <div style={{ fontSize: 11, color: '#5f6368', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                          {email.preview}
                        </div>
                      </div>
                      <StarIcon size={15} color="#5f6368" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Compose FAB */}
              <div style={{
                position: 'absolute', bottom: 70, right: 12,
                backgroundColor: '#1a73e8', borderRadius: 22,
                width: 126, height: 42,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                boxShadow: '0 4px 18px rgba(26,115,232,0.55)', zIndex: 10,
              }}>
                <ComposeIcon size={17} color="#fff" />
                <span style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>Compose</span>
                {showTap && (
                  <div style={{
                    position: 'absolute',
                    width: 126 + tapProgress * 44,
                    height: 42 + tapProgress * 44,
                    borderRadius: 50,
                    border: `2px solid rgba(255,255,255,${0.9 - tapProgress * 0.9})`,
                    pointerEvents: 'none',
                  }} />
                )}
              </div>

              {/* Finger pointer — sits just above the compose FAB */}
              {frame >= 145 && frame < 185 && (
                <div style={{
                  position: 'absolute', bottom: 58, right: 30, fontSize: 22, zIndex: 20,
                  opacity: interpolate(frame, [145, 158, 175, 185], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                  transform: `scale(${frame >= 158 && frame < 170 ? 0.82 : 1})`,
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
                }}>👆</div>
              )}

              {/* Bottom Tab Bar */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: 64,
                backgroundColor: '#1e1e1e', borderTop: '1px solid #2a2a2a',
                display: 'flex', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 8,
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    backgroundColor: '#174ea6', borderRadius: 16, padding: '5px 11px',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}>
                    <InboxTabIcon size={17} color="#8ab4f8" />
                    <div style={{
                      backgroundColor: '#ea4335', borderRadius: 9, padding: '0 4px',
                      fontSize: 9, color: '#fff', fontWeight: '700',
                      transform: `scale(${Math.min(badgeSpring, 1)})`,
                    }}>99+</div>
                  </div>
                </div>
                <ChatTabIcon size={22} color="#9aa0a6" />
                <VideoTabIcon size={22} color="#9aa0a6" />
              </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* COMPOSE SCREEN                                              */}
            {/* ═══════════════════════════════════════════════════════════ */}
            {showCompose && (
              <div style={{
                position: 'absolute', inset: 0,
                backgroundColor: '#1e1e1e',
                transform: `translateY(${composeSlide}%)`,
                display: 'flex', flexDirection: 'column', zIndex: 30,
              }}>
                {/* Header */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '52px 16px 12px', borderBottom: '1px solid #333',
                }}>
                  <CloseIcon size={20} color="#e8eaed" />
                  <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
                    <SparkleIcon size={19} color="#e8eaed" />
                    <AttachIcon size={19} color="#e8eaed" />
                    <SendIcon_ab9b9103 size={19} color="#e8eaed" />
                    <MoreVertIcon size={19} color="#e8eaed" />
                  </div>
                </div>

                {/* To field */}
                <div style={{ display: 'flex', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid #2a2a2a' }}>
                  <span style={{ color: '#9aa0a6', fontSize: 14, width: 38 }}>To</span>
                  <span style={{ flex: 1, color: '#e8eaed', fontSize: 14, minHeight: 20 }}>
                    {toTyped}{cursorTo ? <Cursor /> : null}
                  </span>
                  <ChevronDown size={15} color="#9aa0a6" />
                </div>

                {/* From field */}
                <div style={{ display: 'flex', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid #2a2a2a' }}>
                  <span style={{ color: '#9aa0a6', fontSize: 14, width: 38 }}>From</span>
                  <span style={{ flex: 1, color: '#e8eaed', fontSize: 14 }}>jack@bazaar.it</span>
                  <ChevronDown size={15} color="#9aa0a6" />
                </div>

                {/* Subject field */}
                <div style={{ padding: '10px 16px', borderBottom: '1px solid #2a2a2a', minHeight: 38 }}>
                  {frame < 272
                    ? <span style={{ color: '#5f6368', fontSize: 14 }}>Subject</span>
                    : <span style={{ color: '#e8eaed', fontSize: 14 }}>{subjectTyped}{cursorSubject ? <Cursor /> : null}</span>
                  }
                </div>

                {/* Body */}
                <div style={{
                  flex: 1, padding: '12px 16px',
                  fontSize: 13, lineHeight: 1.6,
                  overflowY: 'hidden', position: 'relative',
                  color: frame >= 345 ? '#e8eaed' : '#5f6368',
                }}>
                  <div style={{ transform: `translateY(${bodyScrollY}px)`, whiteSpace: 'pre-wrap' }}>
                    {frame < 345 ? 'Compose email' : <>{bodyTyped}{cursorBody ? <Cursor /> : null}</>}
                  </div>
                </div>

                {/* Keyboard stub */}
                {showKeyboard && (
                  <div style={{
                    backgroundColor: '#2a2a2a', padding: '6px 8px 10px',
                    opacity: kbOpacity,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      {kbRow1.map(k => (
                        <div key={k} style={{
                          backgroundColor: '#3c3c3e', borderRadius: 5, width: 28, height: 34,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff', fontSize: 12, fontWeight: '500',
                          boxShadow: '0 2px 0 #1a1a1a',
                        }}>{k}</div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginBottom: 5 }}>
                      {kbRow2.map(k => (
                        <div key={k} style={{
                          backgroundColor: '#3c3c3e', borderRadius: 5, width: 28, height: 34,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff', fontSize: 12, fontWeight: '500',
                          boxShadow: '0 2px 0 #1a1a1a',
                        }}>{k}</div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 4, alignItems: 'center' }}>
                      <div style={{ backgroundColor: '#555', borderRadius: 5, width: 38, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 0 #1a1a1a' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><polyline points="7,17 2,12 7,7" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"/><line x1="2" y1="12" x2="22" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>
                      </div>
                      {kbRow3.map(k => (
                        <div key={k} style={{
                          backgroundColor: '#3c3c3e', borderRadius: 5, width: 28, height: 34,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff', fontSize: 12, fontWeight: '500',
                          boxShadow: '0 2px 0 #1a1a1a',
                        }}>{k}</div>
                      ))}
                      <div style={{ backgroundColor: '#555', borderRadius: 5, width: 38, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 0 #1a1a1a' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M5 12h14M12 5l7 7-7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"/></svg>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 5 }}>
                      <div style={{ backgroundColor: '#555', borderRadius: 5, width: 52, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, boxShadow: '0 2px 0 #1a1a1a' }}>123</div>
                      <div style={{ flex: 1, backgroundColor: '#3c3c3e', borderRadius: 5, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, boxShadow: '0 2px 0 #1a1a1a' }}>space</div>
                      <div style={{ backgroundColor: '#3c3c3e', borderRadius: 5, width: 38, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 0 #1a1a1a' }}>
                        <MicIcon size={16} color="#fff" />
                      </div>
                      <div style={{ backgroundColor: '#555', borderRadius: 5, width: 52, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, boxShadow: '0 2px 0 #1a1a1a' }}>return</div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export default GmailScene;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } = window.Remotion;

export const durationInFrames_PlaylistScene = 270; // ~9s @30fps

/* ---- Spotify TagChip (from New Scene) ---- */
function SpotifyTagChip({ progress, opacity = 1, clickProgress = 0 }) {
  const lerp = (a, b, t) => a + (b - a) * t;
  const w = lerp(44, 220, progress);
  const h = lerp(44, 40, progress);
  const r = lerp(22, 20, progress);
  const overlayOpacity = 1 - Math.min(1, progress * 1.15);
  const contentOpacity = Math.min(1, Math.max(0, (progress - 0.15) / 0.85));
  const borderAlpha = Math.max(0, (progress - 0.35) / 0.65);
  const padX = lerp(0, 14, progress);
  const iconSize = lerp(0, 26, progress);
  const clickScale = lerp(1, 0.95, clickProgress);
  const clickBrightness = lerp(1, 0.9, clickProgress);

  return (
    <div style={{
      width: w, height: h, borderRadius: r, backgroundColor: '#fff',
      border: `1px solid rgba(0,0,0,${0.08 * borderAlpha})`,
      boxShadow: borderAlpha > 0.6 ? '0 1px 0 rgba(0,0,0,0.02)' : 'none',
      overflow: 'hidden', position: 'relative', opacity,
      transform: `scale(${clickScale})`, filter: `brightness(${clickBrightness})`,
    }}>
      {/* initial solid circle */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: r, backgroundColor: '#1DB954',
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: overlayOpacity,
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
        </svg>
      </div>
      {/* final pill */}
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
        opacity: contentOpacity, paddingLeft: padX, paddingRight: padX, gap: 10, justifyContent: 'center',
      }}>
        <div style={{
          width: iconSize, height: iconSize, borderRadius: '50%', backgroundColor: '#1DB954',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <svg width={iconSize * 0.6} height={iconSize * 0.6} viewBox="0 0 24 24" fill="white">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
          </svg>
        </div>
        <span style={{ fontSize: 20, fontWeight: 600, color: '#1DB954', lineHeight: 1 }}>Use Spotify</span>
        <span style={{ fontSize: 20, fontWeight: 600, color: '#1DB954', lineHeight: 1 }}>×</span>
      </div>
    </div>
  );
}

export default function PlaylistScene() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // --- Phone canvas (mobile viewport) ---
  const PHONE_W = 390;
  const PHONE_H = 844;
  const HEADER_H = 56;
  const COMPOSER_H = 70;

  // Fit phone to stage
  const baseScale = Math.min((width * 0.55) / PHONE_W, (height * 0.9) / PHONE_H);

  // --- Camera: start on bubble-only look, then reveal phone ---
  const HOLD_END = 45; // ~1.5s hold on the bubble "only"
  const ZOOM_END = 75; // finish reveal ~2.5s
  const ZOOM_IN_SCALE = 2.6; // tighter so no phone chrome leaks in the first frames

  // Position bubble at the top of the chat area (matching the reference image)
  // Chat viewport starts at 50 + HEADER_H + 8 = 114, bubble margin-top is 20px inside that
  const bubbleTop = 50 + HEADER_H + 8 + 20; // actual render position of bubble top
  const bubbleHeight = 76;
  const bubbleCenterY = bubbleTop + bubbleHeight / 2;

  // --- END-OF-SCENE: zoom into input area + Spotify button ---
  // Response finishes typing around frame ~107 (75 + 380/12)
  const INPUT_ZOOM_START = 110; // quick pause after response finishes
  const INPUT_ZOOM_END = INPUT_ZOOM_START + 20; // 130
  const INPUT_ZOOM_SCALE = 3.2;
  const inputCenterY = PHONE_H - COMPOSER_H / 2 - 12;

  // Spotify tag timings
  const SPOTIFY_APPEAR = INPUT_ZOOM_END + 3; // 133
  const SPOTIFY_MORPH_START = SPOTIFY_APPEAR + 8; // 141
  const SPOTIFY_MORPH_END = SPOTIFY_MORPH_START + 15; // 156

  // Click animation
  const CLICK_START = 158;
  const CLICK_PEAK = CLICK_START + 6; // 164
  const CLICK_END = CLICK_PEAK + 6; // 170

  // Multi-phase camera: zoom in on bubble → reveal phone → hold → zoom into input
  let camScale;
  let camTranslateY;

  if (frame < HOLD_END) {
    camScale = ZOOM_IN_SCALE;
    camTranslateY = PHONE_H / 2 - bubbleCenterY;
  } else if (frame < ZOOM_END) {
    camScale = interpolate(frame, [HOLD_END, ZOOM_END], [ZOOM_IN_SCALE, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
    camTranslateY = interpolate(frame, [HOLD_END, ZOOM_END], [PHONE_H / 2 - bubbleCenterY, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  } else if (frame < INPUT_ZOOM_START) {
    camScale = 1;
    camTranslateY = 0;
  } else if (frame < INPUT_ZOOM_END) {
    camScale = interpolate(frame, [INPUT_ZOOM_START, INPUT_ZOOM_END], [1, INPUT_ZOOM_SCALE],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
    camTranslateY = interpolate(frame, [INPUT_ZOOM_START, INPUT_ZOOM_END], [0, PHONE_H / 2 - inputCenterY],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  } else {
    camScale = INPUT_ZOOM_SCALE;
    camTranslateY = PHONE_H / 2 - inputCenterY;
  }

  // Spotify tag animations
  const spotifyTagOpacity = interpolate(frame, [SPOTIFY_APPEAR, SPOTIFY_APPEAR + 10], [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const spotifyTagProgress = interpolate(frame, [SPOTIFY_MORPH_START, SPOTIFY_MORPH_END], [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });

  let clickProgress = 0;
  if (frame >= CLICK_START && frame <= CLICK_PEAK) {
    clickProgress = interpolate(frame, [CLICK_START, CLICK_PEAK], [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  } else if (frame > CLICK_PEAK && frame <= CLICK_END) {
    clickProgress = interpolate(frame, [CLICK_PEAK, CLICK_END], [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  }

  // Hide phone chrome until we finish zooming out (so it looks like a lone bubble)
  const chromeOpacity = interpolate(
    frame,
    [ZOOM_END - 6, ZOOM_END + 4],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) }
  );

  // Subtle bubble pop at start
  const bubbleScale = interpolate(frame, [0, 15, 30], [0.85, 1.04, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const bubbleOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // --- User bubble typewriter (letter-by-letter, fast) ---
  const userText = "I need a playlist for my party tonight";
  const USER_TYPE_SPEED = 1.2; // frames per character — fast
  const userTypedChars = Math.min(userText.length, Math.max(0, Math.floor(frame / USER_TYPE_SPEED)));
  const userShowing = userText.substring(0, userTypedChars);
  const userCursorOn = userTypedChars < userText.length
    ? (Math.floor(frame / 8) % 2 === 0 ? 1 : 0)
    : 0;

  // --- Streaming reply starts when iPhone frame fades in (ZOOM_END) ---
  const TYPE_START = ZOOM_END;
  const CHARS_PER_FRAME = 12;

  const responseText = [
    "Here's a tight, latin-forward party set. 🎶",
    "",
    "1. Este Amor Es Nuestro — Fraire",
    "2. Ova — Chief Obi",
    "3. Focus Dance — Itz StanZZi",
    "4. Essa Vida — Lissa Subira",
    "5. A Chegada — Os Fugitivos",
    "6. A História do Lado de Cá — Sued Nunes",
    "7. Hoy Boy — Soundfine, Jannie",
    "8. Lo Mejor de Mi Vida — Rey Falco",
    "9. Come Back to Me — Gallon, Sym",
    "10. Naturally — J.Yun",
    "",
    "Want a different vibe (house/afrobeats/throwbacks/clean)? Say the word."
  ].join("\n");

  const totalChars = responseText.length;
  const typedChars = Math.max(0, Math.min(totalChars, Math.floor((frame - TYPE_START) * CHARS_PER_FRAME)));
  const showing = responseText.substring(0, typedChars);

  // Remove scroll behavior - keep content at top (0 scroll offset)
  const contentScroll = 0;

  const cursorOpacity =
    frame >= TYPE_START && typedChars < totalChars
      ? (Math.floor((frame - TYPE_START) / 10) % 2 === 0 ? 1 : 0)
      : 0;

  // iPhone frame dimensions
  const FRAME_BEZEL = 12;
  const FRAME_RADIUS = 56;
  const FRAME_W = PHONE_W + FRAME_BEZEL * 2;
  const FRAME_H = PHONE_H + FRAME_BEZEL * 2;
  const frameScale = Math.min((width * 0.5) / FRAME_W, (height * 0.88) / FRAME_H);

  // iPhone frame visibility — hidden at start, fades in with the chrome
  const frameOpacity = chromeOpacity; // reuses same 0→1 ramp around ZOOM_END
  const frameBezel = FRAME_BEZEL * chromeOpacity; // bezel shrinks from 0 to 12
  const frameBorderRadius = interpolate(chromeOpacity, [0, 1], [44, FRAME_RADIUS], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // SEAMLESS COLOR BLENDING: all surfaces use the same color at start (#f7f7f8)
  // so no edges/seams are visible when zoomed in at 2.6x. As chromeOpacity goes 0→1,
  // the outer background transitions to its final styled gradient.
  const co = chromeOpacity; // shorthand
  const outerR1 = Math.round(247 + (232 - 247) * co);
  const outerG1 = Math.round(247 + (236 - 247) * co);
  const outerB1 = Math.round(248 + (241 - 248) * co);
  const outerR2 = Math.round(247 + (209 - 247) * co);
  const outerG2 = Math.round(247 + (213 - 247) * co);
  const outerB2 = Math.round(248 + (219 - 248) * co);
  const outerR3 = Math.round(247 + (196 - 247) * co);
  const outerG3 = Math.round(247 + (201 - 247) * co);
  const outerB3 = Math.round(248 + (208 - 248) * co);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(145deg, rgb(${outerR1},${outerG1},${outerB1}) 0%, rgb(${outerR2},${outerG2},${outerB2}) 40%, rgb(${outerR3},${outerG3},${outerB3}) 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* iPhone Device Frame — camera transform on the WHOLE phone (proportional scaling) */}
      <div
        style={{
          width: PHONE_W + frameBezel * 2,
          height: PHONE_H + frameBezel * 2,
          transform: `scale(${frameScale * camScale}) translateY(${camTranslateY}px)`,
          transformOrigin: '50% 50%',
          position: 'relative',
          borderRadius: frameBorderRadius,
          background: frameOpacity > 0.01
            ? `linear-gradient(145deg, rgba(26,26,31,${frameOpacity}) 0%, rgba(42,42,48,${frameOpacity}) 50%, rgba(26,26,31,${frameOpacity}) 100%)`
            : 'transparent',
          boxShadow: frameOpacity > 0.01
            ? `0 40px 100px rgba(0,0,0,${0.35 * frameOpacity}), 0 10px 30px rgba(0,0,0,${0.2 * frameOpacity}), inset 0 1px 0 rgba(255,255,255,${0.08 * frameOpacity}), inset 0 -1px 0 rgba(0,0,0,${0.3 * frameOpacity})`
            : 'none',
          padding: frameBezel,
        }}
      >
        {/* Side button - power */}
        <div style={{ position: 'absolute', right: -2.5, top: 180, width: 3, height: 80, background: 'linear-gradient(180deg, #2a2a30, #1a1a1f)', borderRadius: '0 2px 2px 0', opacity: frameOpacity }} />
        {/* Side buttons - volume */}
        <div style={{ position: 'absolute', left: -2.5, top: 170, width: 3, height: 36, background: 'linear-gradient(180deg, #2a2a30, #1a1a1f)', borderRadius: '2px 0 0 2px', opacity: frameOpacity }} />
        <div style={{ position: 'absolute', left: -2.5, top: 220, width: 3, height: 36, background: 'linear-gradient(180deg, #2a2a30, #1a1a1f)', borderRadius: '2px 0 0 2px', opacity: frameOpacity }} />

        {/* Phone screen area */}
        <div
          style={{
            width: PHONE_W,
            height: PHONE_H,
            position: 'relative',
            borderRadius: 44,
            background: '#f7f7f8',
            overflow: chromeOpacity > 0.5 ? 'hidden' : 'visible',
          }}
        >
          {/* Dynamic Island — fades in with frame */}
          <div style={{
            position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)',
            width: 126, height: 36, background: '#000', borderRadius: 20, zIndex: 100,
            opacity: frameOpacity,
          }}>
            <div style={{
              position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)',
              width: 12, height: 12, borderRadius: '50%',
              background: 'radial-gradient(circle at 40% 40%, #2a3a5c, #0a0a12)',
              boxShadow: 'inset 0 0 2px rgba(255,255,255,0.15)',
            }} />
          </div>

          {/* Phone content (no inner zoom — camera scales the whole phone) */}
          <div
            style={{
              position: 'absolute', inset: 0,
            }}
          >
            {/* Status spacer (below dynamic island) */}
            <div style={{ height: 50 }}>
              {/* iOS Status Bar: time, signal, wifi, battery */}
              <div style={{
                position: 'absolute', top: 12, left: 0, right: 0, height: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0 28px', opacity: chromeOpacity, zIndex: 99,
              }}>
                {/* Time */}
                <span style={{ fontSize: 15, fontWeight: 600, color: '#111', letterSpacing: 0.2 }}>9:41</span>
                {/* Right icons: signal, wifi, battery */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  {/* Signal bars */}
                  <svg width="16" height="12" viewBox="0 0 16 12">
                    <rect x="0" y="8" width="3" height="4" rx="0.5" fill="#111"/>
                    <rect x="4" y="5" width="3" height="7" rx="0.5" fill="#111"/>
                    <rect x="8" y="2" width="3" height="10" rx="0.5" fill="#111"/>
                    <rect x="12" y="0" width="3" height="12" rx="0.5" fill="#111"/>
                  </svg>
                  {/* WiFi */}
                  <svg width="15" height="12" viewBox="0 0 15 12">
                    <path d="M7.5 10.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4" fill="#111" transform="translate(0,-1.5)"/>
                    <path d="M4.5 9c1.6-1.6 4.4-1.6 6 0" stroke="#111" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
                    <path d="M2 6.5c3-3 8-3 11 0" stroke="#111" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
                    <path d="M0 4c4.1-4 10.9-4 15 0" stroke="#111" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
                  </svg>
                  {/* Battery */}
                  <svg width="25" height="12" viewBox="0 0 25 12">
                    <rect x="0" y="1" width="21" height="10" rx="2" stroke="#111" strokeWidth="1" fill="none"/>
                    <rect x="1.5" y="2.5" width="18" height="7" rx="1" fill="#111"/>
                    <rect x="22" y="3.5" width="2" height="5" rx="1" fill="#111" opacity="0.4"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Header — transparent bg, no ChatGPT 5 label, keep side icons */}
            <div
              style={{
                height: HEADER_H, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0 16px', background: 'transparent', opacity: chromeOpacity,
              }}
            >
              <div style={{ width: 18, height: 18, display: 'grid', rowGap: 3 }}>
                <div style={{ height: 2, background: '#111', borderRadius: 1 }} />
                <div style={{ height: 2, background: '#111', borderRadius: 1 }} />
                <div style={{ height: 2, background: '#111', borderRadius: 1 }} />
              </div>
              <div />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div style={{ display: 'flex', gap: 2 }}>
                  <div style={{ width: 3, height: 3, background: '#111', borderRadius: '50%' }} />
                  <div style={{ width: 3, height: 3, background: '#111', borderRadius: '50%' }} />
                  <div style={{ width: 3, height: 3, background: '#111', borderRadius: '50%' }} />
                </div>
              </div>
            </div>

            {/* Chat viewport — no clipping while zoomed so bubble isn't cut off */}
            <div
              style={{
                position: 'absolute', top: 50 + HEADER_H + 8, left: 12, right: 12,
                bottom: COMPOSER_H + 8, overflow: chromeOpacity > 0.5 ? 'hidden' : 'visible',
              }}
            >
              <div style={{ position: 'absolute', left: 0, right: 0, top: contentScroll }}>
                {/* User bubble */}
                <div
                  style={{
                    alignSelf: 'center', background: '#f1f2f4', color: '#111',
                    maxWidth: PHONE_W - 80, padding: '14px 18px', borderRadius: 24,
                    margin: '20px auto 24px auto', boxShadow: '0 1px 1.5px rgba(0,0,0,0.06)',
                    transform: `scale(${bubbleScale})`, opacity: bubbleOpacity,
                    fontSize: 22, lineHeight: 1.35,
                  }}
                >
                  {userShowing}<span style={{ opacity: userCursorOn, fontWeight: 300 }}>|</span>
                </div>

                {/* Assistant message — hidden until phone frame fades in */}
                {chromeOpacity > 0.5 && (
                <div
                  style={{
                    background: '#fff', border: '1px solid #ececec', borderRadius: 14,
                    padding: '16px 18px', margin: '0 0 18px 0', color: '#111',
                    fontSize: 16, lineHeight: 1.5, whiteSpace: 'pre-wrap', minHeight: 'auto',
                    opacity: interpolate(chromeOpacity, [0.5, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                  }}
                >
                  {showing}
                  <span style={{ opacity: cursorOpacity }}>|</span>
                </div>
                )}
              </div>
            </div>

            {/* Spotify TagChip — appears above composer during input zoom */}
            {frame >= SPOTIFY_APPEAR && (
              <div style={{
                position: 'absolute', left: '50%', bottom: COMPOSER_H + 20,
                transform: 'translateX(-50%)', zIndex: 10,
              }}>
                <SpotifyTagChip
                  progress={spotifyTagProgress}
                  opacity={spotifyTagOpacity}
                  clickProgress={clickProgress}
                />
              </div>
            )}

            {/* Composer */}
            <div
              style={{
                position: 'absolute', left: 12, right: 12, bottom: 12,
                height: COMPOSER_H - 12, display: 'flex', alignItems: 'center',
                gap: 10, opacity: chromeOpacity,
              }}
            >
              <div
                style={{
                  width: 42, height: 42, borderRadius: '50%', background: '#efefef',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}
              >
                <div style={{ width: 22, height: 22, position: 'relative' }}>
                  <div style={{ position: 'absolute', width: '100%', height: 2, background: '#666', top: '50%', transform: 'translateY(-50%)', borderRadius: 2 }} />
                  <div style={{ position: 'absolute', width: 2, height: '100%', background: '#666', left: '50%', transform: 'translateX(-50%)', borderRadius: 2 }} />
                </div>
              </div>
              <div
                style={{
                  flex: 1, height: 42, background: '#efefef', borderRadius: 24,
                  color: '#777', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 16,
                }}
              >
                Ask anything
              </div>
              <div
                style={{
                  width: 42, height: 42, borderRadius: '50%', background: '#111',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ transform: 'translateY(-1px)' }}>
                  <path d="M12 4L12 20M12 4L6 10M12 4L18 10" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            {/* iOS home indicator */}
            <div
              style={{
                position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)',
                width: 120, height: 4, borderRadius: 3, background: '#111', opacity: 0.2 * chromeOpacity,
              }}
            />
          </div>{/* end inner camera zoom */}
        </div>{/* end phone screen */}
      </div>{/* end iPhone frame */}
    </AbsoluteFill>
  );
}


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } = window.Remotion;

export const durationInFrames_GoogleMapsMobile = 160;
export const durationInFrames = durationInFrames_GoogleMapsMobile;

const GoogleMapsMobile = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Phone dimensions and positioning - centered
  const phoneWidth = 340;
  const phoneHeight = 720;
  const phoneX = (width - phoneWidth) / 2;
  const phoneY = (height - phoneHeight) / 2;

  const phoneOpacity = 1;

  // === PHASE 1: No map drag - static map ===
  const mapPanX = 0;
  const mapPanY = 0;

  // === PHASE 2: Tap "Restaurants" chip (frame 30) ===
  const chipScale = interpolate(frame, [30, 33, 36], [1, 0.92, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  // === PHASE 3: Restaurant pins appear (frame 36-48) ===
  const pinsOpacity = interpolate(frame, [36, 48], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  // Filter row appears with pins
  const filterRowOpacity = interpolate(frame, [36, 48], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  // Map zooms out 15% when restaurants appear
  const mapScale = interpolate(frame, [36, 58], [1, 0.85], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  // Restaurant list slides up to 60% screen height
  const listSlideUp = interpolate(frame, [40, 62], [720 * 0.6, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });
  const showRestaurantList = frame >= 36;

  // Search bar text changes to "Restaurants"
  const showRestaurantSearch = frame >= 36;

  // === PHASE 4: Tap "The Coconut Nut" in the LIST (frame 75) ===
  const pinTapScale = interpolate(frame, [75, 77, 80], [1, 1.3, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  // Highlight the list item on tap
  const listItemHighlight = interpolate(frame, [73, 77, 82], [0, 0.12, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  // === PHASE 5: Restaurant list expands from 60% to 90% height (frame 95-118) ===
  const fullDetailProgress = interpolate(frame, [95, 118], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });
  // Map shrinks as list takes over - stops at 10% so map peeks above 90% list
  const mapHeightPercent = interpolate(frame, [95, 118], [100, 10], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });
  // List height goes from 60% to 90% of phone height (720 - 72 top gap - 56 bottom nav = 592)
  const listHeight = interpolate(frame, [95, 118], [720 * 0.6, 592], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  // ── Background gradient (merged from Phone Background scene) ──
  const bgAngle = interpolate(frame, [0, 160], [130, 150], { extrapolateRight: 'clamp' });
  const gradientBg = `linear-gradient(${bgAngle}deg, #87CEEB, #4A90D9, #60A5FA)`;

  return (
    <AbsoluteFill style={{ background: gradientBg }}>
      {/* Phone mockup */}
      <div
        style={{
          position: 'absolute',
          left: phoneX,
          top: phoneY,
          width: phoneWidth,
          height: phoneHeight,
          backgroundColor: '#a8d5a2',
          borderRadius: 36,
          border: '8px solid #1a1a1a',
          overflow: 'hidden',
          opacity: phoneOpacity,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}
      >
        {/* Status bar with Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            paddingTop: 8,
            backgroundColor: 'transparent',
            zIndex: 100
          }}
        >
          <span style={{ fontSize: 14, fontWeight: '600', color: '#000' }}>9:41</span>
          {/* Dynamic Island */}
          <div
            style={{
              width: 120,
              height: 30,
              backgroundColor: '#000',
              borderRadius: 20,
            }}
          />
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <svg width="16" height="12" viewBox="0 0 16 12"><rect x="0" y="8" width="3" height="4" rx="0.5" fill="#000"/><rect x="4" y="5" width="3" height="7" rx="0.5" fill="#000"/><rect x="8" y="2" width="3" height="10" rx="0.5" fill="#000"/><rect x="12" y="0" width="3" height="12" rx="0.5" fill="#000"/></svg>
            <svg width="22" height="12" viewBox="0 0 22 12"><rect x="0" y="1" width="18" height="10" rx="2" stroke="#000" strokeWidth="1" fill="none"/><rect x="19" y="3.5" width="2" height="5" rx="1" fill="#000"/><rect x="1.5" y="2.5" width="12" height="7" rx="1" fill="#34C759"/></svg>
          </div>
        </div>

        {/* Search bar - modern Google Maps style */}
        <div
          style={{
            position: 'absolute',
            top: 56,
            left: 12,
            right: 12,
            height: 48,
            backgroundColor: '#fff',
            borderRadius: 28,
            display: 'flex',
            alignItems: 'center',
            padding: '0 12px',
            gap: 8,
            zIndex: 90,
            boxShadow: '0 1px 4px rgba(0,0,0,0.15)'
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#EA4335"/><path d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84l.03.05C8.07 17.07 12 22 12 22l4.56-8.11C17.5 12.37 18 10.74 18 9c.01-3.87-2.68-7-6-7z" fill="#4285F4"/><circle cx="12" cy="9" r="3" fill="#fff"/></svg>
          <div style={{ flex: 1, fontSize: 16, color: showRestaurantSearch ? '#202124' : '#5f6368' }}>{showRestaurantSearch ? 'Restaurants' : 'Search here'}</div>
          <svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" fill="#000"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" fill="#000"/></svg>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              overflow: 'hidden',
              border: '2px solid #e0e0e0',
            }}
          >
            <img
              src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771313665793-79159412-nanobanana_Closeup_portrait_photo_of_a_young_woman.jpg"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>

        {/* Filter chips - modern Google Maps (Restaurants, Hotels, Attractions) - hide when filter row shows */}
        <div
          style={{
            position: 'absolute',
            top: 112,
            left: 12,
            right: 12,
            display: 'flex',
            gap: 8,
            zIndex: 80,
            overflowX: 'auto',
            opacity: frame >= 36 ? 0 : 1,
            pointerEvents: frame >= 36 ? 'none' : 'auto'
          }}
        >
          <div
            style={{
              padding: '8px 14px',
              backgroundColor: '#fff',
              border: '1px solid #dadce0',
              borderRadius: 20,
              fontSize: 13,
              color: '#3c4043',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transform: `scale(${chipScale})`
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" fill="#000"/></svg> Restaurants
          </div>
          <div
            style={{
              padding: '8px 14px',
              backgroundColor: '#fff',
              border: '1px solid #dadce0',
              borderRadius: 20,
              fontSize: 13,
              color: '#3c4043',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24"><path d="M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z" fill="#000"/></svg> Hotels
          </div>
          <div
            style={{
              padding: '8px 14px',
              backgroundColor: '#fff',
              border: '1px solid #dadce0',
              borderRadius: 20,
              fontSize: 13,
              color: '#3c4043',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="#000"/></svg> Attractions
          </div>
        </div>

        {/* Map container - FULL SCREEN behind all UI */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            overflow: 'hidden',
            zIndex: 0
          }}
        >
          {/* Map using background-image approach - large bleed to survive zoom-out + pan */}
          <div
            style={{
              position: 'absolute',
              top: -100,
              left: -100,
              right: -100,
              bottom: -100,
              backgroundImage: `url(https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/a44d213d-a8d2-42f9-877a-f230d1a3e1a1/images/1771313074019-4e553b36-ca06-47cb-9cfc-629a61ca2ed8.png)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              transform: `translate(${mapPanX}px, ${mapPanY}px) scale(${mapScale})`,
              transformOrigin: 'center center',
            }}
          />

          {/* Layers button - positioned below filter chips/Attractions */}
          <div
            style={{
              position: 'absolute',
              top: 168,
              right: 12,
              width: 40,
              height: 40,
              backgroundColor: '#fff',
              borderRadius: 20,
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: mapHeightPercent / 100
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#5f6368" d="M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z" />
            </svg>
          </div>

          {/* Direction button */}
          <div
            style={{
              position: 'absolute',
              bottom: 80,
              right: 12,
              width: 56,
              height: 56,
              backgroundColor: '#4285F4',
              borderRadius: 28,
              boxShadow: '0 4px 12px rgba(66,133,244,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: mapHeightPercent / 100
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24">
              <path fill="#fff" d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" />
            </svg>
          </div>

          {/* Restaurant pins - appear after chip tap (Phase 3) */}
          {pinsOpacity > 0 && (
            <>
              {/* 3B Bar - 4.2 */}
              <div style={{ position: 'absolute', left: 100, top: 180, opacity: pinsOpacity }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#E8453C', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" fill="#fff"/></svg>
                  </div>
                  <div style={{ backgroundColor: '#fff', padding: '3px 8px', borderRadius: 8, fontSize: 11, fontWeight: 700, color: '#202124', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', marginLeft: -4 }}>4.2</div>
                </div>
              </div>

              {/* DaRosa - 4.8 */}
              <div style={{ position: 'absolute', left: 200, top: 220, opacity: pinsOpacity }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#E8453C', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" fill="#fff"/></svg>
                  </div>
                  <div style={{ backgroundColor: '#fff', padding: '3px 8px', borderRadius: 8, fontSize: 11, fontWeight: 700, color: '#202124', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', marginLeft: -4 }}>4.8</div>
                </div>
              </div>

              {/* The Coconut Nut - 4.6 (main target) */}
              <div style={{ position: 'absolute', left: 140, top: 300, opacity: pinsOpacity, transform: `scale(${pinTapScale})`, transformOrigin: 'center bottom' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#E8453C', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.4)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" fill="#fff"/></svg>
                  </div>
                  <div style={{ backgroundColor: '#fff', padding: '3px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, color: '#202124', boxShadow: '0 1px 4px rgba(0,0,0,0.25)', marginLeft: -4 }}>4.6</div>
                </div>
                <div style={{ fontSize: 9, color: '#202124', backgroundColor: 'rgba(255,255,255,0.9)', padding: '1px 4px', borderRadius: 4, marginTop: 2, textAlign: 'center', fontWeight: 500 }}>The Coconut Nut</div>
              </div>

              {/* LALO SUGBAHAN - 5.0 */}
              <div style={{ position: 'absolute', left: 60, top: 260, opacity: pinsOpacity }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#E8453C', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" fill="#fff"/></svg>
                  </div>
                  <div style={{ backgroundColor: '#fff', padding: '3px 8px', borderRadius: 8, fontSize: 11, fontWeight: 700, color: '#202124', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', marginLeft: -4 }}>5.0</div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom sheet - Santa Monica before restaurants, then restaurant list */}
        {frame < 36 && (
          <div
            style={{
              position: 'absolute',
              bottom: 56,
              left: 0,
              right: 0,
              backgroundColor: '#fff',
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              padding: '8px 16px 12px',
              boxShadow: '0 -2px 8px rgba(0,0,0,0.08)',
              zIndex: 90
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
              <div style={{ width: 36, height: 4, backgroundColor: '#dadce0', borderRadius: 2 }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 18, fontWeight: '600', color: '#202124' }}>Santa Monica (Sapao)</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#5f6368' }}>
                <svg width="18" height="18" viewBox="0 0 24 24"><path d="M12.5 6a5.5 5.5 0 015.37 6.8A4 4 0 0118 20H7a5 5 0 01-.83-9.93A5.5 5.5 0 0112.5 6z" fill="#f9a825"/></svg> 28°
              </div>
            </div>
          </div>
        )}

        {/* Restaurant list - slides up to 60%, then expands to full when Coconut Nut is tapped */}
        {showRestaurantList && (
          <div
            style={{
              position: 'absolute',
              bottom: 56,
              left: 0,
              right: 0,
              height: listHeight,
              backgroundColor: '#fff',
              borderTopLeftRadius: fullDetailProgress < 1 ? 16 : 0,
              borderTopRightRadius: fullDetailProgress < 1 ? 16 : 0,
              boxShadow: '0 -4px 16px rgba(0,0,0,0.12)',
              zIndex: 90,
              transform: `translateY(${listSlideUp}px)`,
              overflow: 'hidden'
            }}
          >
            {/* Drag handle */}
            <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0 4px' }}>
              <div style={{ width: 36, height: 4, backgroundColor: '#dadce0', borderRadius: 2 }} />
            </div>

            {/* Header */}
            <div style={{ padding: '4px 16px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 18, fontWeight: '600', color: '#202124' }}>Restaurants</div>
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" fill="#5f6368"/></svg>
            </div>

            {/* Filter chips row */}
            <div style={{ display: 'flex', gap: 8, padding: '0 16px 10px', alignItems: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" fill="#666"/></svg>
              <div style={{ padding: '5px 12px', backgroundColor: '#f1f3f4', borderRadius: 16, fontSize: 12, whiteSpace: 'nowrap' }}>Sort by ▾</div>
              <div style={{ padding: '5px 12px', backgroundColor: '#f1f3f4', borderRadius: 16, fontSize: 12, whiteSpace: 'nowrap' }}>Open now</div>
              <div style={{ padding: '5px 12px', backgroundColor: '#f1f3f4', borderRadius: 16, fontSize: 12, whiteSpace: 'nowrap' }}>Price ▾</div>
              <div style={{ padding: '5px 12px', backgroundColor: '#f1f3f4', borderRadius: 16, fontSize: 12, whiteSpace: 'nowrap' }}>Top rated</div>
            </div>

            {/* Restaurant 1: The Coconut Nut - highlights on tap */}
            <div style={{ padding: '8px 16px', borderTop: '1px solid #e8eaed', backgroundColor: `rgba(66,133,244,${listItemHighlight})` }}>
              <div style={{ fontSize: 15, fontWeight: '600', color: '#202124', marginBottom: 2 }}>The Coconut Nut</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#5f6368', marginBottom: 2 }}>
                <span style={{ fontWeight: '600', color: '#202124' }}>4.6</span>
                <span style={{ color: '#FBBC04' }}>★</span>
                <span>(133)</span>
                <span>·</span>
                <span>₱1–500</span>
                <span>·</span>
                <span>Restaurant</span>
              </div>
              <div style={{ fontSize: 11, color: '#0F9D58', fontWeight: '500' }}>Open · Closes 8 PM · 15 m</div>
              {/* Photo row */}
              <div style={{ display: 'flex', gap: 4, marginTop: 6, height: 90 }}>
                <div style={{ flex: 1, borderRadius: 6, overflow: 'hidden' }}>
                  <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771308998394-b817b40e-nanobanana_Overhead_view_of_delicious_Italian_pizza.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover', aspectRatio: '1/1' }} />
                </div>
                <div style={{ flex: 1, borderRadius: 6, overflow: 'hidden' }}>
                  <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771313906643-5621b3b5-nanobanana_Overhead_view_of_a_tropical_Filipino_coc.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover', aspectRatio: '1/1' }} />
                </div>
                <div style={{ flex: 1, borderRadius: 6, overflow: 'hidden' }}>
                  <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771313920165-18db0043-nanobanana_Closeup_of_a_fresh_grilled_seafood_plat.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover', aspectRatio: '1/1' }} />
                </div>
              </div>
              {/* Review */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <div style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#4285F4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, color: '#fff', fontWeight: '700' }}>B</div>
                <div style={{ fontSize: 11, color: '#3c4043', fontStyle: 'italic' }}>"The meals were very good, fresh, and full of flavor."</div>
              </div>
            </div>

            {/* Restaurant 2: 3B Bar & Restaurant - full UI matching Coconut Nut style */}
            <div style={{ padding: '8px 16px', borderTop: '1px solid #e8eaed' }}>
              <div style={{ fontSize: 15, fontWeight: '600', color: '#202124', marginBottom: 2 }}>3B Bar & Restaurant</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#5f6368', marginBottom: 2 }}>
                <span style={{ fontWeight: '600', color: '#202124' }}>4.2</span>
                <span style={{ color: '#FBBC04' }}>★</span>
                <span>(100)</span>
                <span>·</span>
                <span>₱200–400</span>
                <span>·</span>
                <span>Family-friendly</span>
              </div>
              <div style={{ fontSize: 11, color: '#0F9D58', fontWeight: '500' }}>Open · Closes 10 PM · 230 m</div>
              {/* Photo row */}
              <div style={{ display: 'flex', gap: 4, marginTop: 6, height: 90 }}>
                <div style={{ flex: 1, borderRadius: 6, overflow: 'hidden' }}>
                  <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771317368167-e8852864-nanobanana_Overhead_view_of_a_Filipino_grilled_pork.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover', aspectRatio: '1/1' }} />
                </div>
                <div style={{ flex: 1, borderRadius: 6, overflow: 'hidden' }}>
                  <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771317381432-ebdd21fb-nanobanana_Overhead_view_of_colorful_tropical_cockt.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover', aspectRatio: '1/1' }} />
                </div>
                <div style={{ flex: 1, borderRadius: 6, overflow: 'hidden' }}>
                  <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771316723313-d35eb74b-nanobanana_Overhead_view_of_a_tropical_fruit_smooth.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover', aspectRatio: '1/1' }} />
                </div>
              </div>
              {/* Review */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <div style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#E8453C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, color: '#fff', fontWeight: '700' }}>M</div>
                <div style={{ fontSize: 11, color: '#3c4043', fontStyle: 'italic' }}>"Great vibes, amazing cocktails and live music every night!"</div>
              </div>
            </div>

            {/* Detail overlay - covers list content as panel expands to full height */}
          {fullDetailProgress > 0 && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: '#fff',
              overflow: 'hidden',
              overflowY: 'auto'
            }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px 8px' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 14L12 9L17 14" stroke="#000" strokeWidth="2" strokeLinecap="round" /></svg>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z" fill="#5f6368"/></svg>
                  <svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2" fill="#5f6368"/><circle cx="12" cy="12" r="2" fill="#5f6368"/><circle cx="12" cy="19" r="2" fill="#5f6368"/></svg>
                </div>
              </div>

              {/* Restaurant name & rating */}
              <div style={{ padding: '0 16px 8px' }}>
                <div style={{ fontSize: 20, fontWeight: '700', color: '#202124', marginBottom: 4 }}>The Coconut Nut</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: '600', color: '#202124' }}>4.6</span>
                  <div style={{ display: 'flex', gap: 1 }}>
                    {[...Array(5)].map((_, i) => (<span key={i} style={{ color: '#FBBC04', fontSize: 13 }}>★</span>))}
                  </div>
                  <span style={{ fontSize: 13, color: '#5F6368' }}>(133)</span>
                  <span style={{ fontSize: 13, color: '#5F6368' }}>·</span>
                  <span style={{ fontSize: 13, color: '#5F6368' }}>₱1–500</span>
                </div>
                <div style={{ fontSize: 13, color: '#5F6368' }}>Restaurant</div>
                <div style={{ fontSize: 13, color: '#0F9D58', fontWeight: '500', marginTop: 2 }}>Open · Closes 8 PM · 19 m</div>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8, padding: '8px 16px', overflowX: 'auto' }}>
                <div style={{ backgroundColor: '#1A73E8', color: '#fff', borderRadius: 20, padding: '8px 16px', fontSize: 13, fontWeight: '600', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                  <span>◆</span> Directions
                </div>
                <div style={{ backgroundColor: '#E8F0FE', color: '#1A73E8', borderRadius: 20, padding: '8px 16px', fontSize: 13, fontWeight: '600', whiteSpace: 'nowrap' }}>Start</div>
                <div style={{ backgroundColor: '#E8F0FE', color: '#1A73E8', borderRadius: 20, padding: '8px 16px', fontSize: 13, fontWeight: '600', whiteSpace: 'nowrap' }}>Call</div>
                <div style={{ backgroundColor: '#E8F0FE', color: '#1A73E8', borderRadius: 20, padding: '8px 16px', fontSize: 13, fontWeight: '600', whiteSpace: 'nowrap' }}>Save</div>
              </div>

              {/* Photo grid */}
              <div style={{ display: 'flex', gap: 4, padding: '8px 16px', height: 180 }}>
                <div style={{ flex: 2, borderRadius: 8, overflow: 'hidden' }}>
                  <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771308998394-b817b40e-nanobanana_Overhead_view_of_delicious_Italian_pizza.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ flex: 1, borderRadius: 8, overflow: 'hidden' }}>
                    <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771313906643-5621b3b5-nanobanana_Overhead_view_of_a_tropical_Filipino_coc.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ flex: 1, borderRadius: 8, overflow: 'hidden' }}>
                    <img src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/assets/13def6e3-d5ed-447a-b01f-c8b3bdd85702/image/1771313920165-18db0043-nanobanana_Closeup_of_a_fresh_grilled_seafood_plat.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', borderBottom: '1px solid #E8EAED', padding: '0 16px' }}>
                {['Overview', 'Menu', 'Reviews', 'Photos'].map((tab, i) => (
                  <div key={tab} style={{ padding: '10px 12px', fontSize: 13, fontWeight: i === 0 ? '600' : '400', color: i === 0 ? '#1A73E8' : '#5F6368', borderBottom: i === 0 ? '2px solid #1A73E8' : 'none', whiteSpace: 'nowrap' }}>{tab}</div>
                ))}
              </div>

              {/* Overview section */}
              <div style={{ padding: '0 0 20px', overflowY: 'auto', flex: 1 }}>
                {/* Related to your search */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #E8EAED' }}>
                  <div style={{ fontSize: 13, color: '#5F6368', marginBottom: 6, fontWeight: '500' }}>Related to your search</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#8D6E63', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff', fontWeight: '700' }}>B</div>
                    <div style={{ flex: 1, fontSize: 12, color: '#3C4043', lineHeight: '1.4' }}>The meals were very good, fresh, and full of flavor.</div>
                    <svg width="16" height="16" viewBox="0 0 24 24"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" fill="#5f6368"/></svg>
                  </div>
                </div>

                {/* Hours */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #E8EAED' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" style={{ marginTop: 2, flexShrink: 0 }}><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" fill="#5f6368"/></svg>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 13, color: '#0F9D58', fontWeight: '500' }}>Open</span>
                        <span style={{ fontSize: 13, color: '#3C4043' }}>· Closes 8 PM</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" style={{ marginLeft: 'auto' }}><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" fill="#5f6368"/></svg>
                      </div>
                      <div style={{ fontSize: 12, color: '#EA8600', marginTop: 4 }}>Lunar New Year might affect opening hours</div>
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #E8EAED' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" style={{ marginTop: 2, flexShrink: 0 }}><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#5f6368"/></svg>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, color: '#3C4043', lineHeight: '1.4' }}>Siargao Circumferential Rd, Santa Monica (Sapao), Surigao del Norte, Philippines</div>
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #E8EAED' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="#5f6368"/></svg>
                    <div style={{ fontSize: 13, color: '#3C4043' }}>+63 908 481 8973</div>
                  </div>
                </div>

                {/* Popular times */}
                <div style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <svg width="18" height="18" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 6 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" fill="#5f6368"/></svg>
                      <span style={{ fontSize: 14, fontWeight: '500', color: '#3C4043' }}>Popular times:</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ backgroundColor: '#f1f3f4', borderRadius: 16, padding: '4px 12px', fontSize: 12, color: '#3C4043' }}>Tuesday</div>
                    </div>
                  </div>
                  <div style={{ marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: '#1A73E8', fontWeight: '500' }}>3 PM</span>
                    <span style={{ fontSize: 13, color: '#3C4043' }}>: Usually not too busy</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#5F6368', marginBottom: 8 }}>No wait</div>
                  {/* Bar chart */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 50 }}>
                    {[20, 25, 30, 28, 32, 35, 30, 28, 25, 35, 55, 70, 80, 45, 30, 20].map((h, i) => (
                      <div key={i} style={{
                        flex: 1,
                        height: `${h}%`,
                        backgroundColor: i === 8 ? '#5f6368' : '#dadce0',
                        borderRadius: 2,
                        position: 'relative'
                      }}>
                        {i === 8 && <div style={{ position: 'absolute', top: -4, left: '50%', transform: 'translateX(-50%)', width: 6, height: 6, borderRadius: 3, backgroundColor: '#3C4043' }} />}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                    <span style={{ fontSize: 10, color: '#5F6368' }}>9a</span>
                    <span style={{ fontSize: 10, color: '#5F6368' }}>12p</span>
                    <span style={{ fontSize: 10, color: '#5F6368' }}>3p</span>
                    <span style={{ fontSize: 10, color: '#5F6368' }}>6p</span>
                    <span style={{ fontSize: 10, color: '#5F6368' }}>9p</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          </div>
        )}

        {/* Full detail panel removed - now integrated into restaurant list */}

        {/* Bottom navigation - modern 3 tabs */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 56,
            backgroundColor: '#fff',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            borderTop: '1px solid #e8eaed',
            zIndex: 96
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <div style={{ backgroundColor: '#c2e7ff', borderRadius: 12, padding: '4px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#1a73e8"/></svg>
            </div>
            <div style={{ fontSize: 10, color: '#1a73e8', fontWeight: '600' }}>Explore</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <svg width="20" height="20" viewBox="0 0 24 24"><path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" fill="#5f6368"/></svg>
            <div style={{ fontSize: 10, color: '#5f6368' }}>You</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" fill="#5f6368"/></svg>
            <div style={{ fontSize: 10, color: '#5f6368' }}>Contribute</div>
          </div>
        </div>
      </div>

      {/* Cursors removed - no white dots */}
    </AbsoluteFill>
  );
};

export default GoogleMapsMobile;



const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } = window.Remotion;

const CHEVRON = "\u203A\u203A";
const TEXT = "AXIOM, INC.";
const FONT_SIZE = 72;
const CHAR_WIDTH = FONT_SIZE * 1.1;
const ROW_HEIGHT = FONT_SIZE * 1.25;
const COLS_PER_ROW = Math.ceil(1920 / CHAR_WIDTH) + 4;
const NUM_ROWS = Math.ceil(1080 / ROW_HEIGHT);
const CENTER_ROW = Math.floor(NUM_ROWS / 2);

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*(){}[]<>?/\\|~`+=_-.:;\"'";

function seededRandom(seed) {
  let x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

function getScrambleChar(frame, col, row) {
  const seed = frame * 1000 + col * 100 + row * 10;
  const idx = Math.floor(seededRandom(seed) * SCRAMBLE_CHARS.length);
  return SCRAMBLE_CHARS[idx];
}

const textChars_mlqc4jtx = [];
for (let i = 0; i < TEXT.length; i++) {
  textChars_mlqc4jtx.push(TEXT[i]);
}

export const durationInFrames_mlqc4jtx = 240;

export default function TemplateScene_38c910b6() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const totalTextWidth = TEXT.length * CHAR_WIDTH;
  const startCol = Math.floor((COLS_PER_ROW - TEXT.length) / 2);

  const rowSpeeds = [];
  for (let r = 0; r < NUM_ROWS; r++) {
    const distFromCenter = Math.abs(r - CENTER_ROW);
    const baseSpeed = 1.5 + seededRandom(r * 77) * 2.5;
    const direction = r % 2 === 0 ? 1 : 0.7;
    rowSpeeds.push(baseSpeed * direction);
  }

  // Shimmer: a diagonal band that sweeps across the grid continuously
  // 90-frame cycle (~3s), sweeps from bottom-left to top-right
  const shimmerCycle = 75;
  const shimmerPhase = (frame % shimmerCycle) / shimmerCycle; // 0→1
  // The band position moves diagonally: combine x and y into a single axis
  // Range: -0.3 to 1.3 so it fully enters and exits the screen
  const shimmerPos = shimmerPhase * 1.6 - 0.3;
  const shimmerWidth = 0.18; // width of the bright band (as fraction of diagonal)

  // Second shimmer — offset and slightly different speed for richness
  const shimmerCycle2 = 110;
  const shimmerPhase2 = (frame % shimmerCycle2) / shimmerCycle2;
  const shimmerPos2 = shimmerPhase2 * 1.6 - 0.3;
  const shimmerWidth2 = 0.12;

  const rows = [];

  for (let r = 0; r < NUM_ROWS; r++) {
    const distFromCenter = Math.abs(r - CENTER_ROW);
    const maxDist = CENTER_ROW;
    const rowOpacity = interpolate(distFromCenter, [0, maxDist], [1.0, 0.35], { extrapolateRight: 'clamp' });
    const speed = rowSpeeds[r];
    const scrollOffset = frame * speed;
    const isCenterRow = r === CENTER_ROW;
    const rowColor = r % 2 === 0 ? '#3A3A3A' : '#404040';
    const rowBaseR = r % 2 === 0 ? 58 : 64; // base RGB values for #3A3A3A / #404040

    const cells = [];

    for (let c = 0; c < COLS_PER_ROW; c++) {
      const isTextCell = isCenterRow && c >= startCol && c < startCol + TEXT.length;
      const textIdx = c - startCol;

      let displayChar = CHEVRON;
      let charColor = rowColor;
      let charGlow = 'none';
      let charOpacity = rowOpacity;
      let isResolvedText = false;

      if (isTextCell) {
        const morphStartFrame = 30 + textIdx * 3.5;
        const morphEndFrame = morphStartFrame + 12;

        if (frame < 30) {
          displayChar = CHEVRON;
          charColor = rowColor;
        } else if (frame < morphEndFrame) {
          const scrambleProgress = interpolate(frame, [morphStartFrame, morphEndFrame], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

          if (frame < morphStartFrame) {
            displayChar = CHEVRON;
            charColor = rowColor;
          } else if (scrambleProgress < 0.85) {
            const flickerRate = Math.floor(frame * 3 + textIdx * 7);
            displayChar = getScrambleChar(flickerRate, c, r);
            const brightness = interpolate(scrambleProgress, [0, 0.85], [0.5, 0.9], { extrapolateRight: 'clamp' });
            const gb = Math.floor(brightness * 224);
            charColor = `rgb(${gb}, ${gb}, ${gb})`;
          } else {
            displayChar = textChars_mlqc4jtx[textIdx];
            charColor = '#E0E0E0';
            charGlow = '0 0 8px rgba(224, 224, 224, 0.5)';
            isResolvedText = true;
          }
        } else {
          displayChar = textChars_mlqc4jtx[textIdx];
          charColor = '#E0E0E0';
          isResolvedText = true;

          const glowIntensity = interpolate(frame, [morphEndFrame, morphEndFrame + 20], [0.5, 0.8], { extrapolateRight: 'clamp' });
          charGlow = `0 0 ${10 * glowIntensity}px rgba(224, 224, 224, ${glowIntensity * 0.6}), 0 0 ${20 * glowIntensity}px rgba(200, 200, 220, ${glowIntensity * 0.3})`;
          charOpacity = 1.0;
        }
      }

      // --- SHIMMER CALCULATION ---
      // Normalized position of this cell (0→1 across diagonal)
      const normX = c / COLS_PER_ROW;
      const normY = r / NUM_ROWS;
      const diagPos = (normX + normY) * 0.5; // diagonal coordinate

      // Distance from shimmer band center
      const dist1 = Math.abs(diagPos - shimmerPos);
      const shimmer1 = dist1 < shimmerWidth ? (1.0 - dist1 / shimmerWidth) : 0;

      const dist2 = Math.abs(diagPos - shimmerPos2);
      const shimmer2 = dist2 < shimmerWidth2 ? (1.0 - dist2 / shimmerWidth2) : 0;

      const shimmerAmount = Math.min(shimmer1 + shimmer2 * 0.6, 1.0);

      // Apply shimmer to non-text chevrons: boost brightness
      if (!isResolvedText && shimmerAmount > 0) {
        const boost = shimmerAmount * 0.7; // max 70% brightness boost
        const boostedVal = Math.min(Math.floor(rowBaseR + boost * (200 - rowBaseR)), 200);
        charColor = `rgb(${boostedVal}, ${boostedVal}, ${boostedVal})`;
        if (shimmerAmount > 0.5) {
          const glowStr = shimmerAmount * 0.4;
          charGlow = `0 0 ${6 * shimmerAmount}px rgba(200, 200, 220, ${glowStr})`;
        }
      }

      // Apply shimmer to resolved text too — makes the title shimmer alive
      if (isResolvedText && shimmerAmount > 0.2) {
        const textShimmer = shimmerAmount * 0.5;
        const baseGlow = charGlow === 'none' ? '' : charGlow + ', ';
        charGlow = baseGlow + `0 0 ${12 * textShimmer}px rgba(255, 255, 255, ${textShimmer * 0.6}), 0 0 ${25 * textShimmer}px rgba(200, 200, 240, ${textShimmer * 0.3})`;
      }

      const xBase = c * CHAR_WIDTH;
      const textMorphDone = isTextCell && frame >= 30 + textIdx * 3.5 + 12;
      const textMorphing = isTextCell && frame >= 30;
      // Text cells gradually slow down as morph starts, then stop
      const slowFactor = textMorphing && !textMorphDone
        ? interpolate(frame, [30, 30 + textIdx * 3.5 + 12], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : textMorphDone ? 0 : 1;
      const xOffset = scrollOffset % (CHAR_WIDTH * 2) * slowFactor;

      cells.push(
        window.React.createElement('span', {
          key: `${r}-${c}`,
          style: {
            position: 'absolute',
            left: xBase + xOffset - CHAR_WIDTH * 2,
            top: 0,
            width: CHAR_WIDTH,
            height: ROW_HEIGHT,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: charColor,
            fontSize: FONT_SIZE,
            fontFamily: '"Courier New", Courier, monospace',
            fontWeight: '700',
            opacity: charOpacity,
            textShadow: charGlow,
            whiteSpace: 'nowrap',
            lineHeight: 1,
          }
        }, displayChar === ' ' ? '\u00A0' : displayChar)
      );
    }

    rows.push(
      window.React.createElement('div', {
        key: `row-${r}`,
        style: {
          position: 'absolute',
          top: r * ROW_HEIGHT,
          left: 0,
          width: width + CHAR_WIDTH * 6,
          height: ROW_HEIGHT,
          overflow: 'hidden',
        }
      }, cells)
    );
  }

  // Dark band behind text once morph begins (fades in)
  const bandOpacity = interpolate(frame, [25, 50], [0, 0.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const centerY = CENTER_ROW * ROW_HEIGHT;
  const bandEl = window.React.createElement('div', {
    key: 'band',
    style: {
      position: 'absolute',
      top: centerY - ROW_HEIGHT * 0.5,
      left: 0,
      width: '100%',
      height: ROW_HEIGHT * 2,
      background: `linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,${bandOpacity}) 25%, rgba(0,0,0,${bandOpacity}) 75%, rgba(0,0,0,0) 100%)`,
      pointerEvents: 'none',
      zIndex: 1,
    }
  });

  // Breathing glow pulse on resolved text
  const breathe = frame > 80 ? Math.sin((frame - 80) * 0.06) * 0.3 + 0.7 : 0;
  const glowOverlay = frame > 80 ? window.React.createElement('div', {
    key: 'glow',
    style: {
      position: 'absolute',
      top: centerY - ROW_HEIGHT * 0.2,
      left: '50%',
      transform: 'translateX(-50%)',
      width: TEXT.length * CHAR_WIDTH + 40,
      height: ROW_HEIGHT * 1.4,
      background: `radial-gradient(ellipse at center, rgba(200,200,220,${breathe * 0.08}) 0%, transparent 70%)`,
      pointerEvents: 'none',
      zIndex: 2,
    }
  }) : null;

  return window.React.createElement(AbsoluteFill, {
    style: {
      backgroundColor: '#000000',
      background: 'radial-gradient(ellipse at center, #0A0A0A 0%, #000000 100%)',
      overflow: 'hidden',
    }
  }, [...rows, bandEl, glowOverlay]);
}


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } = window.Remotion;

export const durationInFrames_PlaylistScene = 270; // ~9s @30fps

/* ---- Spotify TagChip (from New Scene) ---- */
function SpotifyTagChip_bee56fbb({ progress, opacity = 1, clickProgress = 0 }) {
  const lerp = (a, b, t) => a + (b - a) * t;
  const w = lerp(44, 220, progress);
  const h = lerp(44, 40, progress);
  const r = lerp(22, 20, progress);
  const overlayOpacity = 1 - Math.min(1, progress * 1.15);
  const contentOpacity = Math.min(1, Math.max(0, (progress - 0.15) / 0.85));
  const borderAlpha = Math.max(0, (progress - 0.35) / 0.65);
  const padX = lerp(0, 14, progress);
  const iconSize = lerp(0, 26, progress);
  const clickScale = lerp(1, 0.95, clickProgress);
  const clickBrightness = lerp(1, 0.9, clickProgress);

  return (
    <div style={{
      width: w, height: h, borderRadius: r, backgroundColor: '#fff',
      border: `1px solid rgba(0,0,0,${0.08 * borderAlpha})`,
      boxShadow: borderAlpha > 0.6 ? '0 1px 0 rgba(0,0,0,0.02)' : 'none',
      overflow: 'hidden', position: 'relative', opacity,
      transform: `scale(${clickScale})`, filter: `brightness(${clickBrightness})`,
    }}>
      {/* initial solid circle */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: r, backgroundColor: '#1DB954',
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: overlayOpacity,
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
        </svg>
      </div>
      {/* final pill */}
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
        opacity: contentOpacity, paddingLeft: padX, paddingRight: padX, gap: 10, justifyContent: 'center',
      }}>
        <div style={{
          width: iconSize, height: iconSize, borderRadius: '50%', backgroundColor: '#1DB954',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <svg width={iconSize * 0.6} height={iconSize * 0.6} viewBox="0 0 24 24" fill="white">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
          </svg>
        </div>
        <span style={{ fontSize: 20, fontWeight: 600, color: '#1DB954', lineHeight: 1 }}>Use Spotify</span>
        <span style={{ fontSize: 20, fontWeight: 600, color: '#1DB954', lineHeight: 1 }}>×</span>
      </div>
    </div>
  );
}

export default function PlaylistScene_bee56fbb() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // --- Phone canvas (mobile viewport) ---
  const PHONE_W = 390;
  const PHONE_H = 844;
  const HEADER_H = 56;
  const COMPOSER_H = 70;

  // Fit phone to stage
  const baseScale = Math.min((width * 0.55) / PHONE_W, (height * 0.9) / PHONE_H);

  // --- Camera: start on bubble-only look, then reveal phone ---
  const HOLD_END = 45; // ~1.5s hold on the bubble "only"
  const ZOOM_END = 75; // finish reveal ~2.5s
  const ZOOM_IN_SCALE = 2.6; // tighter so no phone chrome leaks in the first frames

  // Position bubble at the top of the chat area (matching the reference image)
  // Chat viewport starts at 50 + HEADER_H + 8 = 114, bubble margin-top is 20px inside that
  const bubbleTop = 50 + HEADER_H + 8 + 20; // actual render position of bubble top
  const bubbleHeight = 76;
  const bubbleCenterY = bubbleTop + bubbleHeight / 2;

  // --- END-OF-SCENE: zoom into input area + Spotify button ---
  // Response finishes typing around frame ~107 (75 + 380/12)
  const INPUT_ZOOM_START = 110; // quick pause after response finishes
  const INPUT_ZOOM_END = INPUT_ZOOM_START + 20; // 130
  const INPUT_ZOOM_SCALE = 3.2;
  const inputCenterY = PHONE_H - COMPOSER_H / 2 - 12;

  // Spotify tag timings
  const SPOTIFY_APPEAR = INPUT_ZOOM_END + 3; // 133
  const SPOTIFY_MORPH_START = SPOTIFY_APPEAR + 8; // 141
  const SPOTIFY_MORPH_END = SPOTIFY_MORPH_START + 15; // 156

  // Click animation
  const CLICK_START = 158;
  const CLICK_PEAK = CLICK_START + 6; // 164
  const CLICK_END = CLICK_PEAK + 6; // 170

  // Multi-phase camera: zoom in on bubble → reveal phone → hold → zoom into input
  let camScale;
  let camTranslateY;

  if (frame < HOLD_END) {
    camScale = ZOOM_IN_SCALE;
    camTranslateY = PHONE_H / 2 - bubbleCenterY;
  } else if (frame < ZOOM_END) {
    camScale = interpolate(frame, [HOLD_END, ZOOM_END], [ZOOM_IN_SCALE, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
    camTranslateY = interpolate(frame, [HOLD_END, ZOOM_END], [PHONE_H / 2 - bubbleCenterY, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  } else if (frame < INPUT_ZOOM_START) {
    camScale = 1;
    camTranslateY = 0;
  } else if (frame < INPUT_ZOOM_END) {
    camScale = interpolate(frame, [INPUT_ZOOM_START, INPUT_ZOOM_END], [1, INPUT_ZOOM_SCALE],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
    camTranslateY = interpolate(frame, [INPUT_ZOOM_START, INPUT_ZOOM_END], [0, PHONE_H / 2 - inputCenterY],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  } else {
    camScale = INPUT_ZOOM_SCALE;
    camTranslateY = PHONE_H / 2 - inputCenterY;
  }

  // Spotify tag animations
  const spotifyTagOpacity = interpolate(frame, [SPOTIFY_APPEAR, SPOTIFY_APPEAR + 10], [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const spotifyTagProgress = interpolate(frame, [SPOTIFY_MORPH_START, SPOTIFY_MORPH_END], [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });

  let clickProgress = 0;
  if (frame >= CLICK_START && frame <= CLICK_PEAK) {
    clickProgress = interpolate(frame, [CLICK_START, CLICK_PEAK], [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  } else if (frame > CLICK_PEAK && frame <= CLICK_END) {
    clickProgress = interpolate(frame, [CLICK_PEAK, CLICK_END], [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) });
  }

  // Hide phone chrome until we finish zooming out (so it looks like a lone bubble)
  const chromeOpacity = interpolate(
    frame,
    [ZOOM_END - 6, ZOOM_END + 4],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) }
  );

  // Subtle bubble pop at start
  const bubbleScale = interpolate(frame, [0, 15, 30], [0.85, 1.04, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const bubbleOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // --- User bubble typewriter (letter-by-letter, fast) ---
  const userText = "I need a playlist for my party tonight";
  const USER_TYPE_SPEED = 1.2; // frames per character — fast
  const userTypedChars = Math.min(userText.length, Math.max(0, Math.floor(frame / USER_TYPE_SPEED)));
  const userShowing = userText.substring(0, userTypedChars);
  const userCursorOn = userTypedChars < userText.length
    ? (Math.floor(frame / 8) % 2 === 0 ? 1 : 0)
    : 0;

  // --- Streaming reply starts when iPhone frame fades in (ZOOM_END) ---
  const TYPE_START = ZOOM_END;
  const CHARS_PER_FRAME = 12;

  const responseText = [
    "Here's a tight, latin-forward party set. 🎶",
    "",
    "1. Este Amor Es Nuestro — Fraire",
    "2. Ova — Chief Obi",
    "3. Focus Dance — Itz StanZZi",
    "4. Essa Vida — Lissa Subira",
    "5. A Chegada — Os Fugitivos",
    "6. A História do Lado de Cá — Sued Nunes",
    "7. Hoy Boy — Soundfine, Jannie",
    "8. Lo Mejor de Mi Vida — Rey Falco",
    "9. Come Back to Me — Gallon, Sym",
    "10. Naturally — J.Yun",
    "",
    "Want a different vibe (house/afrobeats/throwbacks/clean)? Say the word."
  ].join("\n");

  const totalChars = responseText.length;
  const typedChars = Math.max(0, Math.min(totalChars, Math.floor((frame - TYPE_START) * CHARS_PER_FRAME)));
  const showing = responseText.substring(0, typedChars);

  // Remove scroll behavior - keep content at top (0 scroll offset)
  const contentScroll = 0;

  const cursorOpacity =
    frame >= TYPE_START && typedChars < totalChars
      ? (Math.floor((frame - TYPE_START) / 10) % 2 === 0 ? 1 : 0)
      : 0;

  // iPhone frame dimensions
  const FRAME_BEZEL = 12;
  const FRAME_RADIUS = 56;
  const FRAME_W = PHONE_W + FRAME_BEZEL * 2;
  const FRAME_H = PHONE_H + FRAME_BEZEL * 2;
  const frameScale = Math.min((width * 0.5) / FRAME_W, (height * 0.88) / FRAME_H);

  // iPhone frame visibility — hidden at start, fades in with the chrome
  const frameOpacity = chromeOpacity; // reuses same 0→1 ramp around ZOOM_END
  const frameBezel = FRAME_BEZEL * chromeOpacity; // bezel shrinks from 0 to 12
  const frameBorderRadius = interpolate(chromeOpacity, [0, 1], [44, FRAME_RADIUS], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // SEAMLESS COLOR BLENDING: all surfaces use the same color at start (#f7f7f8)
  // so no edges/seams are visible when zoomed in at 2.6x. As chromeOpacity goes 0→1,
  // the outer background transitions to its final styled gradient.
  const co = chromeOpacity; // shorthand
  const outerR1 = Math.round(247 + (232 - 247) * co);
  const outerG1 = Math.round(247 + (236 - 247) * co);
  const outerB1 = Math.round(248 + (241 - 248) * co);
  const outerR2 = Math.round(247 + (209 - 247) * co);
  const outerG2 = Math.round(247 + (213 - 247) * co);
  const outerB2 = Math.round(248 + (219 - 248) * co);
  const outerR3 = Math.round(247 + (196 - 247) * co);
  const outerG3 = Math.round(247 + (201 - 247) * co);
  const outerB3 = Math.round(248 + (208 - 248) * co);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(145deg, rgb(${outerR1},${outerG1},${outerB1}) 0%, rgb(${outerR2},${outerG2},${outerB2}) 40%, rgb(${outerR3},${outerG3},${outerB3}) 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* iPhone Device Frame — camera transform on the WHOLE phone (proportional scaling) */}
      <div
        style={{
          width: PHONE_W + frameBezel * 2,
          height: PHONE_H + frameBezel * 2,
          transform: `scale(${frameScale * camScale}) translateY(${camTranslateY}px)`,
          transformOrigin: '50% 50%',
          position: 'relative',
          borderRadius: frameBorderRadius,
          background: frameOpacity > 0.01
            ? `linear-gradient(145deg, rgba(26,26,31,${frameOpacity}) 0%, rgba(42,42,48,${frameOpacity}) 50%, rgba(26,26,31,${frameOpacity}) 100%)`
            : 'transparent',
          boxShadow: frameOpacity > 0.01
            ? `0 40px 100px rgba(0,0,0,${0.35 * frameOpacity}), 0 10px 30px rgba(0,0,0,${0.2 * frameOpacity}), inset 0 1px 0 rgba(255,255,255,${0.08 * frameOpacity}), inset 0 -1px 0 rgba(0,0,0,${0.3 * frameOpacity})`
            : 'none',
          padding: frameBezel,
        }}
      >
        {/* Side button - power */}
        <div style={{ position: 'absolute', right: -2.5, top: 180, width: 3, height: 80, background: 'linear-gradient(180deg, #2a2a30, #1a1a1f)', borderRadius: '0 2px 2px 0', opacity: frameOpacity }} />
        {/* Side buttons - volume */}
        <div style={{ position: 'absolute', left: -2.5, top: 170, width: 3, height: 36, background: 'linear-gradient(180deg, #2a2a30, #1a1a1f)', borderRadius: '2px 0 0 2px', opacity: frameOpacity }} />
        <div style={{ position: 'absolute', left: -2.5, top: 220, width: 3, height: 36, background: 'linear-gradient(180deg, #2a2a30, #1a1a1f)', borderRadius: '2px 0 0 2px', opacity: frameOpacity }} />

        {/* Phone screen area */}
        <div
          style={{
            width: PHONE_W,
            height: PHONE_H,
            position: 'relative',
            borderRadius: 44,
            background: '#f7f7f8',
            overflow: chromeOpacity > 0.5 ? 'hidden' : 'visible',
          }}
        >
          {/* Dynamic Island — fades in with frame */}
          <div style={{
            position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)',
            width: 126, height: 36, background: '#000', borderRadius: 20, zIndex: 100,
            opacity: frameOpacity,
          }}>
            <div style={{
              position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)',
              width: 12, height: 12, borderRadius: '50%',
              background: 'radial-gradient(circle at 40% 40%, #2a3a5c, #0a0a12)',
              boxShadow: 'inset 0 0 2px rgba(255,255,255,0.15)',
            }} />
          </div>

          {/* Phone content (no inner zoom — camera scales the whole phone) */}
          <div
            style={{
              position: 'absolute', inset: 0,
            }}
          >
            {/* Status spacer (below dynamic island) */}
            <div style={{ height: 50 }}>
              {/* iOS Status Bar: time, signal, wifi, battery */}
              <div style={{
                position: 'absolute', top: 12, left: 0, right: 0, height: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0 28px', opacity: chromeOpacity, zIndex: 99,
              }}>
                {/* Time */}
                <span style={{ fontSize: 15, fontWeight: 600, color: '#111', letterSpacing: 0.2 }}>9:41</span>
                {/* Right icons: signal, wifi, battery */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  {/* Signal bars */}
                  <svg width="16" height="12" viewBox="0 0 16 12">
                    <rect x="0" y="8" width="3" height="4" rx="0.5" fill="#111"/>
                    <rect x="4" y="5" width="3" height="7" rx="0.5" fill="#111"/>
                    <rect x="8" y="2" width="3" height="10" rx="0.5" fill="#111"/>
                    <rect x="12" y="0" width="3" height="12" rx="0.5" fill="#111"/>
                  </svg>
                  {/* WiFi */}
                  <svg width="15" height="12" viewBox="0 0 15 12">
                    <path d="M7.5 10.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4" fill="#111" transform="translate(0,-1.5)"/>
                    <path d="M4.5 9c1.6-1.6 4.4-1.6 6 0" stroke="#111" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
                    <path d="M2 6.5c3-3 8-3 11 0" stroke="#111" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
                    <path d="M0 4c4.1-4 10.9-4 15 0" stroke="#111" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
                  </svg>
                  {/* Battery */}
                  <svg width="25" height="12" viewBox="0 0 25 12">
                    <rect x="0" y="1" width="21" height="10" rx="2" stroke="#111" strokeWidth="1" fill="none"/>
                    <rect x="1.5" y="2.5" width="18" height="7" rx="1" fill="#111"/>
                    <rect x="22" y="3.5" width="2" height="5" rx="1" fill="#111" opacity="0.4"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Header — transparent bg, no ChatGPT 5 label, keep side icons */}
            <div
              style={{
                height: HEADER_H, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0 16px', background: 'transparent', opacity: chromeOpacity,
              }}
            >
              <div style={{ width: 18, height: 18, display: 'grid', rowGap: 3 }}>
                <div style={{ height: 2, background: '#111', borderRadius: 1 }} />
                <div style={{ height: 2, background: '#111', borderRadius: 1 }} />
                <div style={{ height: 2, background: '#111', borderRadius: 1 }} />
              </div>
              <div />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div style={{ display: 'flex', gap: 2 }}>
                  <div style={{ width: 3, height: 3, background: '#111', borderRadius: '50%' }} />
                  <div style={{ width: 3, height: 3, background: '#111', borderRadius: '50%' }} />
                  <div style={{ width: 3, height: 3, background: '#111', borderRadius: '50%' }} />
                </div>
              </div>
            </div>

            {/* Chat viewport — no clipping while zoomed so bubble isn't cut off */}
            <div
              style={{
                position: 'absolute', top: 50 + HEADER_H + 8, left: 12, right: 12,
                bottom: COMPOSER_H + 8, overflow: chromeOpacity > 0.5 ? 'hidden' : 'visible',
              }}
            >
              <div style={{ position: 'absolute', left: 0, right: 0, top: contentScroll }}>
                {/* User bubble */}
                <div
                  style={{
                    alignSelf: 'center', background: '#f1f2f4', color: '#111',
                    maxWidth: PHONE_W - 80, padding: '14px 18px', borderRadius: 24,
                    margin: '20px auto 24px auto', boxShadow: '0 1px 1.5px rgba(0,0,0,0.06)',
                    transform: `scale(${bubbleScale})`, opacity: bubbleOpacity,
                    fontSize: 22, lineHeight: 1.35,
                  }}
                >
                  {userShowing}<span style={{ opacity: userCursorOn, fontWeight: 300 }}>|</span>
                </div>

                {/* Assistant message — hidden until phone frame fades in */}
                {chromeOpacity > 0.5 && (
                <div
                  style={{
                    background: '#fff', border: '1px solid #ececec', borderRadius: 14,
                    padding: '16px 18px', margin: '0 0 18px 0', color: '#111',
                    fontSize: 16, lineHeight: 1.5, whiteSpace: 'pre-wrap', minHeight: 'auto',
                    opacity: interpolate(chromeOpacity, [0.5, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                  }}
                >
                  {showing}
                  <span style={{ opacity: cursorOpacity }}>|</span>
                </div>
                )}
              </div>
            </div>

            {/* Spotify TagChip — appears above composer during input zoom */}
            {frame >= SPOTIFY_APPEAR && (
              <div style={{
                position: 'absolute', left: '50%', bottom: COMPOSER_H + 20,
                transform: 'translateX(-50%)', zIndex: 10,
              }}>
                <SpotifyTagChip_bee56fbb
                  progress={spotifyTagProgress}
                  opacity={spotifyTagOpacity}
                  clickProgress={clickProgress}
                />
              </div>
            )}

            {/* Composer */}
            <div
              style={{
                position: 'absolute', left: 12, right: 12, bottom: 12,
                height: COMPOSER_H - 12, display: 'flex', alignItems: 'center',
                gap: 10, opacity: chromeOpacity,
              }}
            >
              <div
                style={{
                  width: 42, height: 42, borderRadius: '50%', background: '#efefef',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}
              >
                <div style={{ width: 22, height: 22, position: 'relative' }}>
                  <div style={{ position: 'absolute', width: '100%', height: 2, background: '#666', top: '50%', transform: 'translateY(-50%)', borderRadius: 2 }} />
                  <div style={{ position: 'absolute', width: 2, height: '100%', background: '#666', left: '50%', transform: 'translateX(-50%)', borderRadius: 2 }} />
                </div>
              </div>
              <div
                style={{
                  flex: 1, height: 42, background: '#efefef', borderRadius: 24,
                  color: '#777', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 16,
                }}
              >
                Ask anything
              </div>
              <div
                style={{
                  width: 42, height: 42, borderRadius: '50%', background: '#111',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ transform: 'translateY(-1px)' }}>
                  <path d="M12 4L12 20M12 4L6 10M12 4L18 10" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            {/* iOS home indicator */}
            <div
              style={{
                position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)',
                width: 120, height: 4, borderRadius: 3, background: '#111', opacity: 0.2 * chromeOpacity,
              }}
            />
          </div>{/* end inner camera zoom */}
        </div>{/* end phone screen */}
      </div>{/* end iPhone frame */}
    </AbsoluteFill>
  );
}


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } =
  window.Remotion;

const script_mi3692ql = [{ frames: 97 }];

const totalFrames_mi3692ql = script_mi3692ql.reduce(
  (sum, s) => sum + s.frames,
  0
);

export default function TemplateScene_91051203() {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const textWords = ["Introducing", "Bazaar", "V4"];
  const delayBetweenWords = 6;
  const textAnimDuration = 20;
  // Last word finishes at frame ~32 (2 * 6 + 20)
  const allWordsInFrame = 32;

  const getWordAnimation = (wordIndex, baseOffset = 0) => {
    const startFrame = baseOffset + wordIndex * delayBetweenWords;
    const endFrame = startFrame + textAnimDuration;

    const revealOpacity = interpolate(frame, [startFrame, endFrame], [0, 0.73], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
    // After blur finishes, crisp lock-in: 0.73 → 1.0 over 10 frames
    const crispOpacity = interpolate(frame, [endFrame, endFrame + 10], [0.73, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0, 0.25, 1),
    });
    const opacity = frame < endFrame ? revealOpacity : crispOpacity;

    const translateX = interpolate(frame, [startFrame, endFrame], [25, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });

    const blur = interpolate(frame, [startFrame, endFrame], [8, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });

    return { opacity, translateX, blur };
  };

  // ── Continuous ambient motion — runs from frame 0, layered under the reveal ──
  // Slow horizontal drift across the screen, paired with a gentle vertical sine
  const t = frame / 97; // 0 → 1 over full duration
  const driftX = interpolate(frame, [0, 97], [-18, 18], { extrapolateRight: 'clamp' }); // slow pan left→right
  const floatY = Math.sin(t * Math.PI * 1.4) * 3; // ±3px, one gentle vertical arc

  // Opacity: rises from 0 at frame 0 to 1.0 by the time the last word lands,
  // then holds — no separate "settle" phase, it's all one continuous curve
  const groupOpacity = interpolate(frame, [0, allWordsInFrame + 10], [0, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Scale: one continuous scale-up over the full clip — grows as words animate in
  const breatheScale = interpolate(frame, [0, 97], [0.92, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  // ── Animated gradient position for V4 text (mirrors "Bazaar" effect in scene 2) ──
  const gradientPosition = interpolate(
    frame,
    [0, fps * 3],
    [-200, 200],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ── Light blue gradient background with subtle animation ──
  const bgAngle = interpolate(frame, [0, 75], [130, 150], { extrapolateRight: 'clamp' });
  const gradientBg = `linear-gradient(${bgAngle}deg, #87CEEB, #4A90D9, #60A5FA)`;

  return (
    <AbsoluteFill
      style={{
        background: gradientBg,
        fontFamily: "Inter",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(calc(-50% + ${driftX}px), calc(-50% + ${floatY}px)) scale(${breatheScale})`,
          opacity: groupOpacity,
          fontSize: width * 0.06,
          fontWeight: "700",
          textAlign: "center",
          lineHeight: 1.3,
          letterSpacing: "-1px",
          display: "flex",
          flexWrap: "nowrap",
          gap: `${width * 0.015}px`,
          whiteSpace: "nowrap",
        }}
      >
        {textWords.map((word, index) => {
          const { opacity, translateX, blur } = getWordAnimation(index, 0);
          const isV4 = index === 2;

          return (
            <span
              key={index}
              style={{
                opacity,
                transform: `translateX(${translateX}px)`,
                filter: `blur(${blur}px)`,
                display: "inline-block",
                position: "relative",
                textShadow: isV4 ? "none" : "0 2px 24px rgba(255,255,255,0.5)",
              }}
            >
              {/* Base layer — white for regular words, transparent placeholder for V4 */}
              <span
                style={{
                  color: isV4 ? "transparent" : "#ffffff",
                  WebkitTextFillColor: isV4 ? "transparent" : undefined,
                  fontWeight: isV4 ? 900 : undefined,
                  userSelect: "none",
                }}
              >
                {word}
              </span>

              {/* Animated gradient overlay — only for V4 */}
              {isV4 && (
                <span
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    fontWeight: 900,
                    background: `linear-gradient(90deg, #ff5f6d 0%, #ffc371 25%, #a18cd1 50%, #fbc2eb 75%, #ff5f6d 100%)`,
                    backgroundPosition: `${gradientPosition}px 0`,
                    backgroundSize: "400px 100%",
                    backgroundRepeat: "repeat-x",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {word}
                </span>
              )}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}












export const durationInFrames_mi3692ql = totalFrames_mi3692ql;
export const durationInFrames = durationInFrames_mi3692ql;


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } = window.Remotion;

const CHEVRON_26f4d5ea = "\u203A\u203A";
const TEXT_26f4d5ea = "AXIOM, INC.";
const FONT_SIZE_26f4d5ea = 72;
const CHAR_WIDTH_26f4d5ea = FONT_SIZE_26f4d5ea * 1.1;
const ROW_HEIGHT_26f4d5ea = FONT_SIZE_26f4d5ea * 1.25;
const COLS_PER_ROW_26f4d5ea = Math.ceil(1920 / CHAR_WIDTH_26f4d5ea) + 4;
const NUM_ROWS_26f4d5ea = Math.ceil(1080 / ROW_HEIGHT_26f4d5ea);
const CENTER_ROW_26f4d5ea = Math.floor(NUM_ROWS_26f4d5ea / 2);

const SCRAMBLE_CHARS_26f4d5ea = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*(){}[]<>?/\\|~`+=_-.:;\"'";

function seededRandom(seed) {
  let x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

function getScrambleChar(frame, col, row) {
  const seed = frame * 1000 + col * 100 + row * 10;
  const idx = Math.floor(seededRandom(seed) * SCRAMBLE_CHARS_26f4d5ea.length);
  return SCRAMBLE_CHARS_26f4d5ea[idx];
}

const textChars_mlqc4jtx = [];
for (let i = 0; i < TEXT_26f4d5ea.length; i++) {
  textChars_mlqc4jtx.push(TEXT_26f4d5ea[i]);
}

export const durationInFrames_mlqc4jtx = 240;

export default function TemplateScene_26f4d5ea() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const totalTextWidth = TEXT_26f4d5ea.length * CHAR_WIDTH_26f4d5ea;
  const startCol = Math.floor((COLS_PER_ROW_26f4d5ea - TEXT_26f4d5ea.length) / 2);

  const rowSpeeds = [];
  for (let r = 0; r < NUM_ROWS_26f4d5ea; r++) {
    const distFromCenter = Math.abs(r - CENTER_ROW_26f4d5ea);
    const baseSpeed = 1.5 + seededRandom(r * 77) * 2.5;
    const direction = r % 2 === 0 ? 1 : 0.7;
    rowSpeeds.push(baseSpeed * direction);
  }

  // Shimmer: a diagonal band that sweeps across the grid continuously
  // 90-frame cycle (~3s), sweeps from bottom-left to top-right
  const shimmerCycle = 75;
  const shimmerPhase = (frame % shimmerCycle) / shimmerCycle; // 0→1
  // The band position moves diagonally: combine x and y into a single axis
  // Range: -0.3 to 1.3 so it fully enters and exits the screen
  const shimmerPos = shimmerPhase * 1.6 - 0.3;
  const shimmerWidth = 0.18; // width of the bright band (as fraction of diagonal)

  // Second shimmer — offset and slightly different speed for richness
  const shimmerCycle2 = 110;
  const shimmerPhase2 = (frame % shimmerCycle2) / shimmerCycle2;
  const shimmerPos2 = shimmerPhase2 * 1.6 - 0.3;
  const shimmerWidth2 = 0.12;

  const rows = [];

  for (let r = 0; r < NUM_ROWS_26f4d5ea; r++) {
    const distFromCenter = Math.abs(r - CENTER_ROW_26f4d5ea);
    const maxDist = CENTER_ROW_26f4d5ea;
    const rowOpacity = interpolate(distFromCenter, [0, maxDist], [1.0, 0.35], { extrapolateRight: 'clamp' });
    const speed = rowSpeeds[r];
    const scrollOffset = frame * speed;
    const isCenterRow = r === CENTER_ROW_26f4d5ea;
    const rowColor = r % 2 === 0 ? '#3A3A3A' : '#404040';
    const rowBaseR = r % 2 === 0 ? 58 : 64; // base RGB values for #3A3A3A / #404040

    const cells = [];

    for (let c = 0; c < COLS_PER_ROW_26f4d5ea; c++) {
      const isTextCell = isCenterRow && c >= startCol && c < startCol + TEXT_26f4d5ea.length;
      const textIdx = c - startCol;

      let displayChar = CHEVRON_26f4d5ea;
      let charColor = rowColor;
      let charGlow = 'none';
      let charOpacity = rowOpacity;
      let isResolvedText = false;

      if (isTextCell) {
        const morphStartFrame = 30 + textIdx * 3.5;
        const morphEndFrame = morphStartFrame + 12;

        if (frame < 30) {
          displayChar = CHEVRON_26f4d5ea;
          charColor = rowColor;
        } else if (frame < morphEndFrame) {
          const scrambleProgress = interpolate(frame, [morphStartFrame, morphEndFrame], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

          if (frame < morphStartFrame) {
            displayChar = CHEVRON_26f4d5ea;
            charColor = rowColor;
          } else if (scrambleProgress < 0.85) {
            const flickerRate = Math.floor(frame * 3 + textIdx * 7);
            displayChar = getScrambleChar(flickerRate, c, r);
            const brightness = interpolate(scrambleProgress, [0, 0.85], [0.5, 0.9], { extrapolateRight: 'clamp' });
            const gb = Math.floor(brightness * 224);
            charColor = `rgb(${gb}, ${gb}, ${gb})`;
          } else {
            displayChar = textChars_mlqc4jtx[textIdx];
            charColor = '#E0E0E0';
            charGlow = '0 0 8px rgba(224, 224, 224, 0.5)';
            isResolvedText = true;
          }
        } else {
          displayChar = textChars_mlqc4jtx[textIdx];
          charColor = '#E0E0E0';
          isResolvedText = true;

          const glowIntensity = interpolate(frame, [morphEndFrame, morphEndFrame + 20], [0.5, 0.8], { extrapolateRight: 'clamp' });
          charGlow = `0 0 ${10 * glowIntensity}px rgba(224, 224, 224, ${glowIntensity * 0.6}), 0 0 ${20 * glowIntensity}px rgba(200, 200, 220, ${glowIntensity * 0.3})`;
          charOpacity = 1.0;
        }
      }

      // --- SHIMMER CALCULATION ---
      // Normalized position of this cell (0→1 across diagonal)
      const normX = c / COLS_PER_ROW_26f4d5ea;
      const normY = r / NUM_ROWS_26f4d5ea;
      const diagPos = (normX + normY) * 0.5; // diagonal coordinate

      // Distance from shimmer band center
      const dist1 = Math.abs(diagPos - shimmerPos);
      const shimmer1 = dist1 < shimmerWidth ? (1.0 - dist1 / shimmerWidth) : 0;

      const dist2 = Math.abs(diagPos - shimmerPos2);
      const shimmer2 = dist2 < shimmerWidth2 ? (1.0 - dist2 / shimmerWidth2) : 0;

      const shimmerAmount = Math.min(shimmer1 + shimmer2 * 0.6, 1.0);

      // Apply shimmer to non-text chevrons: boost brightness
      if (!isResolvedText && shimmerAmount > 0) {
        const boost = shimmerAmount * 0.7; // max 70% brightness boost
        const boostedVal = Math.min(Math.floor(rowBaseR + boost * (200 - rowBaseR)), 200);
        charColor = `rgb(${boostedVal}, ${boostedVal}, ${boostedVal})`;
        if (shimmerAmount > 0.5) {
          const glowStr = shimmerAmount * 0.4;
          charGlow = `0 0 ${6 * shimmerAmount}px rgba(200, 200, 220, ${glowStr})`;
        }
      }

      // Apply shimmer to resolved text too — makes the title shimmer alive
      if (isResolvedText && shimmerAmount > 0.2) {
        const textShimmer = shimmerAmount * 0.5;
        const baseGlow = charGlow === 'none' ? '' : charGlow + ', ';
        charGlow = baseGlow + `0 0 ${12 * textShimmer}px rgba(255, 255, 255, ${textShimmer * 0.6}), 0 0 ${25 * textShimmer}px rgba(200, 200, 240, ${textShimmer * 0.3})`;
      }

      const xBase = c * CHAR_WIDTH_26f4d5ea;
      const textMorphDone = isTextCell && frame >= 30 + textIdx * 3.5 + 12;
      const textMorphing = isTextCell && frame >= 30;
      // Text cells gradually slow down as morph starts, then stop
      const slowFactor = textMorphing && !textMorphDone
        ? interpolate(frame, [30, 30 + textIdx * 3.5 + 12], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : textMorphDone ? 0 : 1;
      const xOffset = scrollOffset % (CHAR_WIDTH_26f4d5ea * 2) * slowFactor;

      cells.push(
        window.React.createElement('span', {
          key: `${r}-${c}`,
          style: {
            position: 'absolute',
            left: xBase + xOffset - CHAR_WIDTH_26f4d5ea * 2,
            top: 0,
            width: CHAR_WIDTH_26f4d5ea,
            height: ROW_HEIGHT_26f4d5ea,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: charColor,
            fontSize: FONT_SIZE_26f4d5ea,
            fontFamily: '"Courier New", Courier, monospace',
            fontWeight: '700',
            opacity: charOpacity,
            textShadow: charGlow,
            whiteSpace: 'nowrap',
            lineHeight: 1,
          }
        }, displayChar === ' ' ? '\u00A0' : displayChar)
      );
    }

    rows.push(
      window.React.createElement('div', {
        key: `row-${r}`,
        style: {
          position: 'absolute',
          top: r * ROW_HEIGHT_26f4d5ea,
          left: 0,
          width: width + CHAR_WIDTH_26f4d5ea * 6,
          height: ROW_HEIGHT_26f4d5ea,
          overflow: 'hidden',
        }
      }, cells)
    );
  }

  // Dark band behind text once morph begins (fades in)
  const bandOpacity = interpolate(frame, [25, 50], [0, 0.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const centerY = CENTER_ROW_26f4d5ea * ROW_HEIGHT_26f4d5ea;
  const bandEl = window.React.createElement('div', {
    key: 'band',
    style: {
      position: 'absolute',
      top: centerY - ROW_HEIGHT_26f4d5ea * 0.5,
      left: 0,
      width: '100%',
      height: ROW_HEIGHT_26f4d5ea * 2,
      background: `linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,${bandOpacity}) 25%, rgba(0,0,0,${bandOpacity}) 75%, rgba(0,0,0,0) 100%)`,
      pointerEvents: 'none',
      zIndex: 1,
    }
  });

  // Breathing glow pulse on resolved text
  const breathe = frame > 80 ? Math.sin((frame - 80) * 0.06) * 0.3 + 0.7 : 0;
  const glowOverlay = frame > 80 ? window.React.createElement('div', {
    key: 'glow',
    style: {
      position: 'absolute',
      top: centerY - ROW_HEIGHT_26f4d5ea * 0.2,
      left: '50%',
      transform: 'translateX(-50%)',
      width: TEXT_26f4d5ea.length * CHAR_WIDTH_26f4d5ea + 40,
      height: ROW_HEIGHT_26f4d5ea * 1.4,
      background: `radial-gradient(ellipse at center, rgba(200,200,220,${breathe * 0.08}) 0%, transparent 70%)`,
      pointerEvents: 'none',
      zIndex: 2,
    }
  }) : null;

  return window.React.createElement(AbsoluteFill, {
    style: {
      backgroundColor: '#000000',
      background: 'radial-gradient(ellipse at center, #0A0A0A 0%, #000000 100%)',
      overflow: 'hidden',
    }
  }, [...rows, bandEl, glowOverlay]);
}


const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } = window.Remotion;

export const durationInFrames_background = 60;
export const durationInFrames = durationInFrames_background;

export const BackgroundComponent_background = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const numRows = 13;
  const padding = 60;
  const availH = height - padding * 2;
  const rowGap = Math.floor(availH / numRows * 0.18);
  const squareSize = Math.floor((availH - (numRows - 1) * rowGap) / numRows);
  const squareGap = Math.floor(squareSize * 0.4);
  const colHeight = numRows * squareSize + (numRows - 1) * rowGap;
  const startY = (height - colHeight) / 2;

  const leftColW = 4 * squareSize + 3 * squareGap;
  const centerColW = 3 * squareSize + 2 * squareGap;
  const rightColW = 3 * squareSize + 2 * squareGap;
  const bracketW = Math.floor(squareSize * 1.2);
  const usedByColumns = leftColW + centerColW + rightColW + bracketW * 2;
  const labelW = Math.floor((width - padding * 2 - usedByColumns) / 2);

  const totalW = bracketW + leftColW + labelW + centerColW + bracketW + labelW + rightColW;
  const startX = (width - totalW) / 2;

  const leftColX = startX + bracketW;
  const label1X = leftColX + leftColW;
  const centerColX = label1X + labelW;
  const label2X = centerColX + centerColW + bracketW;
  const rightColX = label2X + labelW;

  const fontSize = Math.max(16, Math.floor(squareSize * 0.55));
  const arrowFontSize = Math.max(16, Math.floor(squareSize * 0.6));

  // Deterministic pseudo-random: returns 0-1 from seed
  const hash = (seed) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  const rowY = (ri) => startY + ri * (squareSize + rowGap) + squareSize / 2;

  // ══════════════════════════════════════════════════════════
  // TIMING WITH CLEAR PAUSES BETWEEN COLUMNS (60 frames / 2s):
  //   Left fills:          frames 0 → 14
  //   ── pause ──          frames 14 → 20
  //   Compression particles: frames 12 → 36 (scattered)
  //   Center fills:        frames 26 → 40
  //   ── pause ──          frames 40 → 46
  //   Query particles:     frames 36 → 56 (scattered)
  //   Right fills:         frames 48 → 60
  // ══════════════════════════════════════════════════════════

  const getRowFillLeft = (ri) => {
    const delay = ri * 1.0;
    return interpolate(frame, [delay, delay + 10], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
    });
  };

  const getRowFillCenter = (ri) => {
    const delay = 26 + ri * 0.9;
    return interpolate(frame, [delay, delay + 10], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
    });
  };

  const getRowFillRight = (ri) => {
    const delay = 48 + ri * 0.8;
    return interpolate(frame, [delay, delay + 8], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
    });
  };

  // ═══ COMPRESSION PARTICLES: Left → Center ═══
  // Each has UNIQUE delay, speed, row, wobble, size, easing.
  // Launch order is scattered — NOT top-to-bottom wave.
  const compressionParticles = [];
  for (let i = 0; i < 10; i++) {
    const h1 = hash(i * 3 + 7);
    const h2 = hash(i * 5 + 13);
    const h3 = hash(i * 7 + 23);
    const h4 = hash(i * 11 + 31);
    const h5 = hash(i * 13 + 41);
    const h6 = hash(i * 17 + 53);

    const launchFrame = 12 + h1 * 16;
    const travelDuration = 10 + h2 * 10;
    const srcRow = Math.floor(h3 * numRows);
    const tgtRow = Math.min(numRows - 1, Math.max(0, srcRow + Math.floor((h4 - 0.5) * 4)));

    const progress = interpolate(frame, [launchFrame, launchFrame + travelDuration], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
      easing: Easing.bezier(0.3 + h6 * 0.2, 0.0, 0.15 + h6 * 0.2, 1)
    });
    if (progress <= 0 || progress >= 1) continue;

    const srcX = leftColX + leftColW + 8;
    const dstX = centerColX - 8;
    const x = interpolate(progress, [0, 1], [srcX, dstX], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const yLin = interpolate(progress, [0, 1], [rowY(srcRow), rowY(tgtRow)], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const wobbleAmp = (h4 - 0.5) * squareSize * 1.5;
    const y = yLin + Math.sin(progress * Math.PI * (0.8 + h5 * 0.4)) * wobbleAmp;

    const opacity = interpolate(progress, [0, 0.08 + h5 * 0.12, 0.7 + h6 * 0.15, 0.95, 1], [0, 0.85, 1, 0.5, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const baseSize = 0.7 + h5 * 0.6;
    const size = baseSize * interpolate(progress, [0, 0.5, 1], [1, 0.9, 0.65], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const borderRadius = interpolate(progress, [0, 1], [15, 35], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    compressionParticles.push({ x, y, opacity, size, borderRadius, progress });
  }

  // ═══ QUERY PARTICLES: Center → Right ═══
  // Same: each totally independent.
  const queryParticles = [];
  for (let i = 0; i < 10; i++) {
    const h1 = hash(i * 3 + 101);
    const h2 = hash(i * 5 + 107);
    const h3 = hash(i * 7 + 113);
    const h4 = hash(i * 11 + 127);
    const h5 = hash(i * 13 + 137);
    const h6 = hash(i * 17 + 149);

    const launchFrame = 36 + h1 * 16;
    const travelDuration = 8 + h2 * 10;
    const srcRow = Math.floor(h3 * numRows);
    const tgtRow = Math.min(numRows - 1, Math.max(0, srcRow + Math.floor((h4 - 0.5) * 5)));

    const progress = interpolate(frame, [launchFrame, launchFrame + travelDuration], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
      easing: Easing.bezier(0.25 + h6 * 0.2, 0.0, 0.2 + h6 * 0.15, 1)
    });
    if (progress <= 0 || progress >= 1) continue;

    const srcX = centerColX + centerColW + bracketW + 8;
    const dstX = rightColX - 8;
    const x = interpolate(progress, [0, 1], [srcX, dstX], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const yLin = interpolate(progress, [0, 1], [rowY(srcRow), rowY(tgtRow)], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const wobbleAmp = (h4 - 0.5) * squareSize * 1.8;
    const y = yLin + Math.sin(progress * Math.PI * (0.8 + h5 * 0.5)) * wobbleAmp;

    const opacity = interpolate(progress, [0, 0.06 + h5 * 0.1, 0.65 + h6 * 0.2, 0.93, 1], [0, 0.8, 1, 0.45, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const baseSize = 0.65 + h5 * 0.7;
    const size = baseSize * interpolate(progress, [0, 0.5, 1], [0.7, 0.95, 1.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const borderRadius = interpolate(progress, [0, 0.5, 1], [20, 38, 50], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    queryParticles.push({ x, y, opacity, size, borderRadius, progress });
  }

  const rows = Array.from({ length: numRows }, (_, i) => i);
  const dotSize = Math.max(10, Math.floor(squareSize * 0.38));

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a1a1a' }}>
      {/* LEFT BRACKET */}
      <svg style={{ position: 'absolute', left: startX, top: startY - 10, width: bracketW, height: colHeight + 20 }}>
        <path
          d={`M ${bracketW - 5} 0 L 5 0 L 5 ${colHeight + 20} L ${bracketW - 5} ${colHeight + 20}`}
          stroke="#666"
          strokeWidth="2"
          fill="none"
          strokeDasharray="4,4"
        />
      </svg>

      {/* LEFT COLUMN */}
      <div style={{ position: 'absolute', left: leftColX, top: startY }}>
        {rows.map((ri) => {
          const fill = getRowFillLeft(ri);
          return (
            <div key={ri} style={{ display: 'flex', gap: squareGap, marginBottom: ri < numRows - 1 ? rowGap : 0 }}>
              {[0, 1, 2].map((ci) => (
                <div key={ci} style={{
                  width: squareSize,
                  height: squareSize,
                  border: '2px solid #666',
                  backgroundColor: 'transparent',
                  opacity: 0.4 + fill * 0.6
                }} />
              ))}
              <div style={{
                width: squareSize,
                height: squareSize,
                backgroundColor: `rgba(255,255,255,${0.15 + fill * 0.85})`,
                boxShadow: fill > 0.8 ? `0 0 ${squareSize * 0.4}px rgba(255,255,255,${(fill - 0.8) * 2})` : 'none'
              }} />
            </div>
          );
        })}
      </div>

      {/* LABEL 1 */}
      <div style={{
        position: 'absolute',
        left: label1X,
        top: 0,
        width: labelW,
        height: height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ fontFamily: 'Fira Code', fontSize: arrowFontSize, color: '#888', letterSpacing: 2, marginBottom: 8 }}>
          {'>>>>>>>'}
        </div>
        <div style={{ fontFamily: 'Fira Code', fontSize: fontSize, color: '#888', textAlign: 'center', lineHeight: 1.4, marginBottom: 8 }}>
          <div>AVERAGE 37x</div>
          <div>COMPRESSION</div>
        </div>
        <div style={{ fontFamily: 'Fira Code', fontSize: arrowFontSize, color: '#888', letterSpacing: 2 }}>
          {'>>>>>>>'}
        </div>
      </div>

      {/* CENTER COLUMN */}
      <div style={{ position: 'absolute', left: centerColX, top: startY }}>
        {rows.map((ri) => {
          const fill = getRowFillCenter(ri);
          return (
            <div key={ri} style={{ display: 'flex', gap: squareGap, marginBottom: ri < numRows - 1 ? rowGap : 0 }}>
              {[0, 1, 2].map((ci) => (
                <div key={ci} style={{
                  width: squareSize,
                  height: squareSize,
                  backgroundColor: `rgba(255,255,255,${0.08 + fill * 0.92})`
                }} />
              ))}
            </div>
          );
        })}
      </div>

      {/* CENTER BRACKET (right side) */}
      <svg style={{ position: 'absolute', left: centerColX + centerColW + 5, top: startY - 10, width: bracketW, height: colHeight + 20 }}>
        <path
          d={`M 5 0 L ${bracketW - 5} 0 L ${bracketW - 5} ${colHeight + 20} L 5 ${colHeight + 20}`}
          stroke="#666"
          strokeWidth="2"
          fill="none"
          strokeDasharray="4,4"
        />
      </svg>

      {/* LABEL 2 */}
      <div style={{
        position: 'absolute',
        left: label2X,
        top: 0,
        width: labelW,
        height: height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ fontFamily: 'Fira Code', fontSize: arrowFontSize, color: '#888', letterSpacing: 4, marginBottom: 8 }}>
          {'++++++++'}
        </div>
        <div style={{ fontFamily: 'Fira Code', fontSize: fontSize, color: '#888', textAlign: 'center', lineHeight: 1.4, marginBottom: 8 }}>
          <div>SCALABLE</div>
          <div>QUERYING</div>
        </div>
        <div style={{ fontFamily: 'Fira Code', fontSize: arrowFontSize, color: '#888', letterSpacing: 4 }}>
          {'++++++++'}
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div style={{ position: 'absolute', left: rightColX, top: startY }}>
        {rows.map((ri) => {
          const fill = getRowFillRight(ri);
          return (
            <div key={ri} style={{ display: 'flex', gap: squareGap, marginBottom: ri < numRows - 1 ? rowGap : 0 }}>
              {[0, 1, 2].map((ci) => (
                <div key={ci} style={{
                  width: squareSize,
                  height: squareSize,
                  borderRadius: '50%',
                  backgroundColor: `rgba(255,255,255,${0.08 + fill * 0.92})`
                }} />
              ))}
            </div>
          );
        })}
      </div>

      {/* ── COMPRESSION PARTICLES: Left → Center ── */}
      {compressionParticles.map((p, i) => {
        const s = dotSize * p.size;
        return (
          <div key={`cp-${i}`} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none' }}>
            <div style={{
              position: 'absolute',
              left: p.x - s * 0.5 / 2 - 6,
              top: p.y - s * 0.5 / 2,
              width: s * 0.5,
              height: s * 0.5,
              borderRadius: `${p.borderRadius}%`,
              backgroundColor: '#fff',
              opacity: p.opacity * 0.2,
            }} />
            <div style={{
              position: 'absolute',
              left: p.x - s / 2,
              top: p.y - s / 2,
              width: s,
              height: s,
              borderRadius: `${p.borderRadius}%`,
              backgroundColor: '#fff',
              opacity: p.opacity,
              boxShadow: `0 0 ${s * 1.4}px rgba(255,255,255,${p.opacity * 0.45}), 0 0 ${s * 0.5}px rgba(255,255,255,${p.opacity * 0.7})`
            }} />
          </div>
        );
      })}

      {/* ── QUERY PARTICLES: Center → Right ── */}
      {queryParticles.map((p, i) => {
        const s = dotSize * p.size;
        return (
          <div key={`qp-${i}`} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none' }}>
            <div style={{
              position: 'absolute',
              left: p.x - s * 0.5 / 2 - 6,
              top: p.y - s * 0.5 / 2,
              width: s * 0.5,
              height: s * 0.5,
              borderRadius: `${p.borderRadius}%`,
              backgroundColor: '#fff',
              opacity: p.opacity * 0.2,
            }} />
            <div style={{
              position: 'absolute',
              left: p.x - s / 2,
              top: p.y - s / 2,
              width: s,
              height: s,
              borderRadius: `${p.borderRadius}%`,
              backgroundColor: '#fff',
              opacity: p.opacity,
              boxShadow: `0 0 ${s * 1.4}px rgba(255,255,255,${p.opacity * 0.45}), 0 0 ${s * 0.5}px rgba(255,255,255,${p.opacity * 0.7})`
            }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export default BackgroundComponent_background;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } = window.Remotion;

export const durationInFrames_StarlinkSpeedTest = 60;
export const durationInFrames = durationInFrames_StarlinkSpeedTest;

const StarlinkSpeedTest = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // iPhone dimensions - 80% of canvas height
  const phoneHeight = height * 0.8;
  const phoneWidth = phoneHeight * 0.49;
  const phoneX = (width - phoneWidth) / 2;
  const phoneY = (height - phoneHeight) / 2;
  const screenInsetTop = 50;
  const screenInsetBottom = 30;
  const screenInsetSide = 12;
  const screenWidth = phoneWidth - screenInsetSide * 2;
  const screenHeight = phoneHeight - screenInsetTop - screenInsetBottom;
  const cornerRadius = 48;
  const screenCornerRadius = 40;

  // All content is laid out relative to screen dimensions (portrait mobile)
  const sw = screenWidth;
  const sh = screenHeight;
  const cx = sw / 2; // center x of screen

  // Satellite arc - proportional to phone screen
  const arcTopY = sh * 0.12;
  const arcW = sw * 0.95;
  const dishY = sh * 0.48;

  const satelliteProgress = interpolate(frame, [0, 60], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  const getSatellitePos = (progress) => {
    const p0x = cx - arcW / 2;
    const p0y = arcTopY + sh * 0.08;
    const p1x = cx;
    const p1y = arcTopY - sh * 0.1;
    const p2x = cx + arcW / 2;
    const p2y = arcTopY + sh * 0.08;
    const t = progress;
    return {
      x: (1-t)*(1-t)*p0x + 2*(1-t)*t*p1x + t*t*p2x,
      y: (1-t)*(1-t)*p0y + 2*(1-t)*t*p1y + t*t*p2y,
    };
  };

  const satPos = getSatellitePos(satelliteProgress);

  // Beam animations (slow, gentle pulse)
  const beamPulse = Math.sin(frame * 0.15) * 0.3 + 0.7;
  const beamGlowIntensity = Math.sin(frame * 0.2) * 0.2 + 0.8;
  const megaPulse = Math.sin(frame * 0.08) * 0.15 + 0.85;

  // Number count-ups
  const downloadValue = Math.floor(interpolate(frame, [0, 50], [0, 242], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0, 0.3, 1)
  }));
  const uploadValue = Math.floor(interpolate(frame, [0, 50], [0, 20], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0, 0.3, 1)
  }));
  const latencyValue = Math.floor(interpolate(frame, [0, 50], [0, 28], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0, 0.3, 1)
  }));

  const textOpacity = 1;
  const letterSpacing = 0.3;

  // Dish ring animations
  const rings = [0, 1, 2, 3, 4].map(i => {
    const ringStart = i * 15;
    const ringProgress = interpolate(frame, [ringStart, ringStart + 45], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
    });
    const ringOpacity = interpolate(frame, [ringStart, ringStart + 45], [0.6, 0], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
    });
    return { progress: ringProgress, opacity: ringOpacity };
  });

  // Beam particles
  const particles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => {
    const speed = 40;
    const particleProgress = ((frame * 0.5 + i * (speed / 10)) % speed) / speed;
    const size = 2 + Math.sin(frame * 0.3 + i) * 1.5;
    return { progress: particleProgress, size };
  });

  // Background stars relative to screen
  const stars = Array.from({ length: 25 }, (_, i) => ({
    x: (i * 53 + 20) % sw,
    y: (i * 79 + 10) % (sh * 0.55),
    opacity: Math.sin(frame * 0.05 + i) * 0.1 + 0.15
  }));

  // ── Light blue gradient background behind the phone ──
  const bgAngle = interpolate(frame, [0, 75], [130, 150], { extrapolateRight: 'clamp' });
  const outerBg = `linear-gradient(${bgAngle}deg, #87CEEB, #4A90D9, #60A5FA)`;

  // Font sizes proportional to screen width
  const headerFontSize = sw * 0.055;
  const starlinkFontSize = sw * 0.052;
  const statFontSize = sw * 0.16;
  const statLabelSize = sw * 0.038;
  const buttonFontSize = sw * 0.045;
  const advancedFontSize = sw * 0.04;
  const statGap = sw * 0.08;

  return (
    <AbsoluteFill style={{ background: outerBg }}>
      {/* iPhone container */}
      <div style={{
        position: 'absolute', left: phoneX, top: phoneY,
        width: phoneWidth, height: phoneHeight,
        backgroundColor: '#000000', borderRadius: cornerRadius,
        overflow: 'hidden',
      }}>
        {/* Phone screen content area */}
        <div style={{
          position: 'absolute', left: screenInsetSide, top: screenInsetTop,
          width: screenWidth, height: screenHeight,
          borderRadius: screenCornerRadius - 6, overflow: 'hidden',
          background: '#000000',
        }}>
          {/* === MOBILE-NATIVE CONTENT (all coords relative to screenWidth/screenHeight) === */}

          {/* Background stars */}
          {stars.map((star, i) => (
            <div key={`star-${i}`} style={{
              position: 'absolute', left: star.x, top: star.y,
              width: 2, height: 2, borderRadius: '50%',
              backgroundColor: '#FFFFFF', opacity: star.opacity,
              boxShadow: '0 0 2px rgba(255,255,255,0.5)'
            }} />
          ))}

          {/* Header - "Speed test" */}
          <div style={{
            position: 'absolute', top: sh * 0.03, left: 0, right: 0,
            textAlign: 'center', fontSize: headerFontSize, fontWeight: 500,
            color: '#FFFFFF', fontFamily: 'Inter'
          }}>
            Speed test
          </div>

          {/* SVG for arc, beam, satellite, dish */}
          <svg width={sw} height={sh * 0.56} style={{ position: 'absolute', top: sh * 0.08, left: 0 }}>
            <defs>
              <radialGradient id="satelliteGlow">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="beamGlow">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="beamLinear" x1={satPos.x} y1={satPos.y - sh * 0.08} x2={cx} y2={dishY - sh * 0.08} gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.3" />
              </linearGradient>
            </defs>

            {/* Dashed arc path */}
            <path
              d={`M ${cx - arcW / 2} ${arcTopY + sh * 0.08 - sh * 0.08} Q ${cx} ${arcTopY - sh * 0.1 - sh * 0.08} ${cx + arcW / 2} ${arcTopY + sh * 0.08 - sh * 0.08}`}
              fill="none" stroke="#FFFFFF" strokeWidth="1.5"
              strokeDasharray="10 7" opacity="0.35"
            />

            {/* Beam glow layers */}
            <line x1={satPos.x} y1={satPos.y - sh * 0.08} x2={cx} y2={dishY - sh * 0.08}
              stroke="url(#beamGlow)" strokeWidth="50" opacity={beamGlowIntensity * 0.15} />
            <line x1={satPos.x} y1={satPos.y - sh * 0.08} x2={cx} y2={dishY - sh * 0.08}
              stroke="url(#beamGlow)" strokeWidth="25" opacity={beamPulse * 0.3} />
            <line x1={satPos.x} y1={satPos.y - sh * 0.08} x2={cx} y2={dishY - sh * 0.08}
              stroke="url(#beamGlow)" strokeWidth="10" opacity={beamPulse * 0.6} />
            <line x1={satPos.x} y1={satPos.y - sh * 0.08} x2={cx} y2={dishY - sh * 0.08}
              stroke="url(#beamLinear)" strokeWidth="3" opacity={beamPulse * 0.95} />
            <line x1={satPos.x} y1={satPos.y - sh * 0.08} x2={cx} y2={dishY - sh * 0.08}
              stroke="url(#beamLinear)" strokeWidth="1.5" opacity="1" />

            {/* Beam particles */}
            {particles.map((p, i) => {
              const px = satPos.x + (cx - satPos.x) * p.progress;
              const py = (satPos.y - sh * 0.08) + ((dishY - sh * 0.08) - (satPos.y - sh * 0.08)) * p.progress;
              const particleOpacity = 0.9 * (1 - p.progress * 0.7);
              return (
                <g key={`particle-${i}`}>
                  <circle cx={px} cy={py} r={p.size * 2.5} fill="url(#satelliteGlow)" opacity={particleOpacity * 0.4} />
                  <circle cx={px} cy={py} r={p.size} fill="#FFFFFF" opacity={particleOpacity} />
                </g>
              );
            })}

            {/* Satellite glow */}
            <circle cx={satPos.x} cy={satPos.y - sh * 0.08} r={70 * megaPulse} fill="url(#satelliteGlow)" opacity={0.15 * beamGlowIntensity} />
            <circle cx={satPos.x} cy={satPos.y - sh * 0.08} r={45 * megaPulse} fill="url(#satelliteGlow)" opacity={0.25 * beamGlowIntensity} />
            <circle cx={satPos.x} cy={satPos.y - sh * 0.08} r={25 * beamPulse} fill="url(#satelliteGlow)" opacity={0.45 * beamPulse} />
            <circle cx={satPos.x} cy={satPos.y - sh * 0.08} r="12" fill="url(#satelliteGlow)" opacity="0.8" />
            <circle cx={satPos.x} cy={satPos.y - sh * 0.08} r="6" fill="#FFFFFF" opacity="1" />
            <circle cx={satPos.x} cy={satPos.y - sh * 0.08} r="3" fill="#FFFFFF" opacity="1" />

            {/* Dish rings - animated */}
            {rings.map((ring, i) => {
              const baseRadius = sw * 0.12;
              const radiusX = baseRadius + ring.progress * sw * 0.25;
              const radiusY = radiusX * 0.3;
              return (
                <ellipse key={`ring-${i}`} cx={cx} cy={dishY - sh * 0.08}
                  rx={radiusX} ry={radiusY} fill="none" stroke="#FFFFFF"
                  strokeWidth="1.5" opacity={ring.opacity} />
              );
            })}

            {/* Dish impact glow */}
            <circle cx={cx} cy={dishY - sh * 0.08} r={sw * 0.15} fill="url(#beamGlow)" opacity={beamPulse * 0.25} />
            <circle cx={cx} cy={dishY - sh * 0.08} r={sw * 0.08} fill="url(#satelliteGlow)" opacity={beamPulse * 0.4} />

            {/* Dish concentric rings */}
            {[0.2, 0.16, 0.12, 0.085, 0.06, 0.035].map((r, i) => (
              <ellipse key={`dish-ring-${i}`} cx={cx} cy={dishY - sh * 0.08}
                rx={sw * r} ry={sw * r * 0.3} fill="none"
                stroke={i < 2 ? '#444444' : '#666666'}
                strokeWidth={i < 2 ? 1 : 1.5} opacity={0.3 + i * 0.08} />
            ))}
            <circle cx={cx} cy={dishY - sh * 0.08} r="4" fill="#FFFFFF" opacity={beamPulse * 0.9} />
            <circle cx={cx} cy={dishY - sh * 0.08} r="2" fill="#FFFFFF" opacity="1" />
          </svg>

          {/* STARLINK text */}
          <div style={{
            position: 'absolute', top: sh * 0.58, left: 0, right: 0,
            textAlign: 'center', fontSize: starlinkFontSize, fontWeight: 500,
            color: '#FFFFFF', letterSpacing: `${letterSpacing}em`,
            fontFamily: 'Inter',
            opacity: textOpacity
          }}>
            STARLINK
          </div>

          {/* Stats container */}
          <div style={{
            position: 'absolute', top: sh * 0.64, left: 0, right: 0,
            display: 'flex', justifyContent: 'center', gap: statGap,
          }}>
            {/* Download */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: statFontSize, fontWeight: 900, color: '#FFFFFF',
                fontFamily: 'Inter',
                lineHeight: 1
              }}>{downloadValue}</div>
              <div style={{
                fontSize: statLabelSize, color: '#999999', marginTop: 4,
                fontFamily: 'Inter'
              }}>↓ Mbps</div>
            </div>
            {/* Upload */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: statFontSize, fontWeight: 900, color: '#FFFFFF',
                fontFamily: 'Inter',
                lineHeight: 1
              }}>{uploadValue}</div>
              <div style={{
                fontSize: statLabelSize, color: '#999999', marginTop: 4,
                fontFamily: 'Inter'
              }}>↑ Mbps</div>
            </div>
            {/* Latency */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: statFontSize, fontWeight: 900, color: '#FFFFFF',
                fontFamily: 'Inter',
                lineHeight: 1
              }}>{latencyValue}</div>
              <div style={{
                fontSize: statLabelSize, color: '#999999', marginTop: 4,
                fontFamily: 'Inter'
              }}>🕐 ms</div>
            </div>
          </div>

          {/* Run again button */}
          <div style={{
            position: 'absolute', bottom: sh * 0.12, left: sw * 0.08, right: sw * 0.08,
            height: sh * 0.055, backgroundColor: '#1a1a1a', borderRadius: sh * 0.03,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            border: '1px solid #333333'
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" fill="#FFFFFF" />
            </svg>
            <span style={{
              fontSize: buttonFontSize, fontWeight: 500, color: '#FFFFFF',
              fontFamily: 'Inter'
            }}>Run again</span>
          </div>

          {/* Advanced text */}
          <div style={{
            position: 'absolute', bottom: sh * 0.04, left: 0, right: 0,
            textAlign: 'center', fontSize: advancedFontSize, color: '#888888',
            fontFamily: 'Inter', fontWeight: 400,
            opacity: textOpacity * 0.8
          }}>
            Advanced
            <div style={{ fontSize: advancedFontSize * 0.8, marginTop: 2, color: '#666666' }}>⌄</div>
          </div>

        </div>{/* end screen area */}

        {/* iPhone frame bezel */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: cornerRadius,
          border: '3px solid #2a2a2a',
          boxShadow: 'inset 0 0 0 2px #1a1a1a, 0 0 60px rgba(0,0,0,0.8), 0 20px 60px rgba(0,0,0,0.5)',
          pointerEvents: 'none' as const,
        }} />

        {/* Dynamic Island */}
        <div style={{
          position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)',
          width: 130, height: 36, backgroundColor: '#000000', borderRadius: 20,
          zIndex: 10, boxShadow: '0 0 0 2px #1a1a1a',
        }} />

        {/* Status bar - time */}
        <div style={{
          position: 'absolute', top: 22, left: screenInsetSide + 20,
          fontSize: 15, fontWeight: 600, color: '#FFFFFF',
          fontFamily: 'Inter, SF Pro Display', zIndex: 10,
        }}>9:41</div>

        {/* Status bar - icons */}
        <div style={{
          position: 'absolute', top: 22, right: screenInsetSide + 20,
          display: 'flex', alignItems: 'center', gap: 6, zIndex: 10,
        }}>
          <svg width="18" height="12" viewBox="0 0 18 12">
            <rect x="0" y="8" width="3" height="4" rx="0.5" fill="#FFFFFF" />
            <rect x="5" y="5" width="3" height="7" rx="0.5" fill="#FFFFFF" />
            <rect x="10" y="2" width="3" height="10" rx="0.5" fill="#FFFFFF" />
            <rect x="15" y="0" width="3" height="12" rx="0.5" fill="#FFFFFF" />
          </svg>
          <svg width="16" height="12" viewBox="0 0 16 12">
            <path d="M8 10.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" fill="#FFFFFF" transform="translate(0,-2)" />
            <path d="M4.5 8.5C5.5 7 6.7 6.2 8 6.2s2.5.8 3.5 2.3" stroke="#FFFFFF" strokeWidth="1.5" fill="none" strokeLinecap="round" transform="translate(0,-2)" />
            <path d="M1.5 5.5C3.5 3 5.5 1.8 8 1.8s4.5 1.2 6.5 3.7" stroke="#FFFFFF" strokeWidth="1.5" fill="none" strokeLinecap="round" transform="translate(0,-2)" />
          </svg>
          <svg width="28" height="13" viewBox="0 0 28 13">
            <rect x="0" y="0" width="24" height="12" rx="3" stroke="#FFFFFF" strokeWidth="1" fill="none" opacity="0.4" />
            <rect x="2" y="2" width="19" height="8" rx="1.5" fill="#FFFFFF" />
            <rect x="25" y="3.5" width="2.5" height="5" rx="1" fill="#FFFFFF" opacity="0.4" />
          </svg>
        </div>

        {/* Home indicator */}
        <div style={{
          position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)',
          width: 140, height: 5, backgroundColor: '#FFFFFF', borderRadius: 3, opacity: 0.6,
        }} />

      </div>{/* end phone container */}
    </AbsoluteFill>
  );
};

export default StarlinkSpeedTest;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Img, Easing } = window.Remotion;

export const durationInFrames_macOSDock = 150;
export const durationInFrames = durationInFrames_macOSDock;

const MacOSDock = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Cursor position animation (smooth left to right, chained 2-point interpolations)
  const ease = Easing.bezier(0.42, 0, 0.58, 1);
  const cursorX = frame < 30
    ? interpolate(frame, [0, 30], [width / 2 - 375, width / 2 - 210], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease })
    : frame < 50
      ? interpolate(frame, [30, 50], [width / 2 - 210, width / 2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease })
      : frame < 110
        ? interpolate(frame, [50, 110], [width / 2, width / 2 + 210], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease })
        : interpolate(frame, [110, 140], [width / 2 + 210, width / 2 + 375], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

  const cursorY = height / 2;

  // Icon positions (centered dock)
  const dockCenterX = width / 2;
  const dockCenterY = height / 2;
  const iconGap = 210;
  const finderX = dockCenterX - iconGap;
  const messagesX = dockCenterX;
  const safariX = dockCenterX + iconGap;
  const iconY = dockCenterY;

  // === Icon 1 (Finder): scale up at frame 10, down at frame 36 ===
  const finderUp = spring({
    frame: frame - 10,
    fps: 30,
    config: { damping: 12, stiffness: 180, mass: 0.8 }
  });
  const finderDown = spring({
    frame: frame - 36,
    fps: 30,
    config: { damping: 12, stiffness: 180, mass: 0.8 }
  });
  const finderScale = frame < 10
    ? 1.0
    : frame < 36
      ? 1.0 + finderUp * 0.45
      : 1.45 - finderDown * 0.45;

  // === Icon 2 (Messages): scale up at frame 38, down at frame 73 ===
  const messagesUp = spring({
    frame: frame - 38,
    fps: 30,
    config: { damping: 12, stiffness: 180, mass: 0.8 }
  });
  const messagesDown = spring({
    frame: frame - 73,
    fps: 30,
    config: { damping: 12, stiffness: 180, mass: 0.8 }
  });
  const messagesScale = frame < 38
    ? 1.0
    : frame < 73
      ? 1.0 + messagesUp * 0.45
      : 1.45 - messagesDown * 0.45;

  // === Icon 3 (Safari): scale up at frame 74, down at frame 121 ===
  const safariUp = spring({
    frame: frame - 74,
    fps: 30,
    config: { damping: 12, stiffness: 180, mass: 0.8 }
  });
  const safariDown = spring({
    frame: frame - 121,
    fps: 30,
    config: { damping: 12, stiffness: 180, mass: 0.8 }
  });
  const safariScale = frame < 74
    ? 1.0
    : frame < 121
      ? 1.0 + safariUp * 0.45
      : 1.45 - safariDown * 0.45;

  // Vertical shift (icons lift when magnified)
  const finderY = iconY - (finderScale - 1.0) * 125;
  const messagesY = iconY - (messagesScale - 1.0) * 125;
  const safariY = iconY - (safariScale - 1.0) * 125;

  // Dock width calculation
  const dockWidth = 750;
  const dockHeight = 225;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(${interpolate(frame, [0, 75], [130, 150], { extrapolateRight: 'clamp' })}deg, #87CEEB, #4A90D9, #60A5FA)` }}>
      {/* Dock reflection/shadow */}
      <div
        style={{
          position: 'absolute',
          left: dockCenterX - dockWidth / 2,
          top: dockCenterY + dockHeight / 2 + 5,
          width: dockWidth,
          height: 75,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.15), transparent)',
          borderRadius: '50%',
          filter: 'blur(30px)',
          opacity: 0.6
        }}
      />

      {/* Dock container */}
      <div
        style={{
          position: 'absolute',
          left: dockCenterX - dockWidth / 2,
          top: dockCenterY - dockHeight / 2,
          width: dockWidth,
          height: dockHeight,
          backgroundColor: 'rgba(30, 30, 30, 0.65)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: 50,
          border: '2px solid rgba(255, 255, 255, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 50,
          boxShadow: '0 20px 80px rgba(0, 0, 0, 0.3)'
        }}
      >
        {/* Finder Icon */}
        <div
          style={{
            position: 'absolute',
            left: finderX - dockCenterX + dockWidth / 2,
            top: '50%',
            transform: `translate(-50%, calc(-50% + ${iconY - finderY}px)) scale(${finderScale})`,
            transformOrigin: 'center bottom',
            transition: 'transform 0.1s ease-out'
          }}
        >
          <Img
            src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/d7af8d4b-bb2e-4567-b955-991087f92edf/images/1771250146456-2a876894-171b-4c7b-a6bf-e7bdb95ec09f.webp"
            style={{
              width: 160,
              height: 160,
              borderRadius: 30,
              boxShadow: '0 10px 30px rgba(0,0,0,0.25)'
            }}
          />
        </div>

        {/* Messages Icon */}
        <div
          style={{
            position: 'absolute',
            left: messagesX - dockCenterX + dockWidth / 2,
            top: '50%',
            transform: `translate(-50%, calc(-50% + ${iconY - messagesY}px)) scale(${messagesScale})`,
            transformOrigin: 'center bottom',
            transition: 'transform 0.1s ease-out'
          }}
        >
          <Img
            src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/d7af8d4b-bb2e-4567-b955-991087f92edf/images/1771250127303-31533c25-dacf-4205-b878-350640f4b27a.webp"
            style={{
              width: 160,
              height: 160,
              borderRadius: 30,
              boxShadow: '0 10px 30px rgba(0,0,0,0.25)'
            }}
          />
        </div>

        {/* Safari Icon */}
        <div
          style={{
            position: 'absolute',
            left: safariX - dockCenterX + dockWidth / 2,
            top: '50%',
            transform: `translate(-50%, calc(-50% + ${iconY - safariY}px)) scale(${safariScale})`,
            transformOrigin: 'center bottom',
            transition: 'transform 0.1s ease-out'
          }}
        >
          <Img
            src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/d7af8d4b-bb2e-4567-b955-991087f92edf/images/1771250123217-fdb6b9f8-58fd-42f9-8ca9-7c3da1fd5f76.png"
            style={{
              width: 160,
              height: 160,
              borderRadius: 30,
              boxShadow: '0 10px 30px rgba(0,0,0,0.25)'
            }}
          />
        </div>
      </div>

      {/* macOS Cursor */}
      <svg
        width="50"
        height="50"
        viewBox="0 0 20 20"
        style={{
          position: 'absolute',
          left: cursorX,
          top: cursorY,
          pointerEvents: 'none',
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))'
        }}
      >
        <path
          d="M0 0 L0 16 L5 12 L8 18 L10 17 L7 11 L13 11 Z"
          fill="white"
          stroke="black"
          strokeWidth="0.5"
        />
      </svg>
    </AbsoluteFill>
  );
};

export default MacOSDock;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Img, Easing } = window.Remotion;

export const durationInFrames_chatInterfaceAnimation = 220;
export const durationInFrames = durationInFrames_chatInterfaceAnimation;

export const ChatInterfaceAnimation = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // Panel eases in (0-18) — very smooth, no overshoot
  const panelScale = spring({
    frame,
    fps,
    config: { stiffness: 40, damping: 26 }
  });

  // Image URLs
  const imageUrls = [
    "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/5f63bac5-fcf3-4c68-9d93-b7b4e6a411b6/images/1771123870526-737867ec-6623-4a03-ae1d-4b4cd5f481c7.png",
    "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/5f63bac5-fcf3-4c68-9d93-b7b4e6a411b6/images/1771123296209-04083fb4-bbcc-43e9-abc8-1e16618671f2.png",
    "https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/projects/5f63bac5-fcf3-4c68-9d93-b7b4e6a411b6/images/1771122441260-bc400dcf-d406-4cbd-9f8c-64316dc15eae.png"
  ];

  // --- TIMELINE (220 frames / 7.3s @ 30fps) ---
  // 0-12:     Panel appears (smooth ease)
  // 14-30:    Cursor drags all 3 images together from bottom-right (slower)
  // 26-34:    Images cross-fade from cursor into input box
  // 48-65:    Camera zooms into input area
  // 50-82:    Typing "Create from prompts" letter by letter
  // 82-108:   PAUSE — message sits, cursor blinks (~0.9s)
  // 108:      Send flash
  // 113:      Message appears in chat
  // 98-120:   Camera pans up to conversation (starts 15 frames earlier)
  // 145-165:  Typing indicator dots
  // 165+:     Agent response appears word-by-word (smoother, 4 frames per word)
  // 175-220:  HOLD on response — no zoom out

  // All 3 images appear together — smooth crossfade from cursor to input box
  // Start fading in at frame 26 (overlaps with cursor fade-out) for seamless handoff
  const imagesOpacity = interpolate(frame, [26, 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1)
  });
  const imagesTranslateY = interpolate(frame, [26, 34], [8, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1)
  });

  // Single cursor drags all 3 images from bottom-right (slower drag: 14-30)
  const cursorX = interpolate(frame, [14, 30], [width + 100, width / 2 - 200], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });
  const cursorY = interpolate(frame, [14, 30], [height + 100, height / 2 + 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  // Input box highlight during drag/typing (faster opening)
  const inputHighlight = interpolate(frame, [14, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  // Camera zoom into input area (48-65)
  const cameraZoom1 = interpolate(frame, [48, 65], [1, 1.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });
  const cameraPanY1 = interpolate(frame, [48, 65], [0, -220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  // Typing animation (50-82) — letter by letter with individual fade/slide
  const typingText = "Create from prompts";
  const typingProgress = interpolate(frame, [50, 82], [0, typingText.length], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  const visibleLetterCount = Math.floor(typingProgress);
  const cursorBlink = Math.floor(frame / 4) % 2 === 0 && frame >= 50 && frame < 113;

  // Per-letter animation: each letter gets 3 frames to fade/slide in
  const getLetterStyle = (letterIndex) => {
    const letterAppearFrame = 50 + (letterIndex / typingText.length) * 32;
    const letterAge = frame - letterAppearFrame;
    const letterOpacity = interpolate(letterAge, [0, 3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const letterY = interpolate(letterAge, [0, 3], [6, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return {
      display: 'inline-block',
      opacity: letterOpacity,
      transform: `translateY(${letterY}px)`,
      transition: 'none'
    };
  };

  // === PAUSE after typing (82-108) — message sits in input, cursor blinks ===

  // Send button flash (108) — subtle
  const sendFlash = spring({
    frame: frame - 108,
    fps,
    config: { stiffness: 40, damping: 26 }
  });

  // Message appears in chat (113) — smooth ease, almost no bounce
  const messageAppear = spring({
    frame: frame - 113,
    fps,
    config: { stiffness: 35, damping: 24 }
  });

  // Camera pan up to conversation (98-120) — starts at send, 15 frames earlier
  const cameraZoom2 = interpolate(frame, [98, 120], [1.8, 1.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });
  const cameraPanY2 = interpolate(frame, [98, 120], [-220, 160], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  });

  // Typing indicator dots (145-165)
  const dot1Y = Math.sin((frame - 145) * 0.25) * 3;
  const dot2Y = Math.sin((frame - 145) * 0.25 + 1) * 3;
  const dot3Y = Math.sin((frame - 145) * 0.25 + 2) * 3;

  // Agent response (165+) — word-by-word slide-down/fade-in (smoother, slower)
  const agentWords = ['or', 'let', 'your', 'agent', 'do', 'it'];
  const getWordStyle = (wordIndex) => {
    const wordStartFrame = 165 + wordIndex * 4; // 4 frames apart per word (slower)
    const wordAge = frame - wordStartFrame;
    const wordOpacity = interpolate(wordAge, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
    const wordY = interpolate(wordAge, [0, 8], [-8, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
    const wordX = interpolate(wordAge, [0, 8], [-3, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
    return {
      display: 'inline-block',
      opacity: wordOpacity,
      transform: `translate(${wordX}px, ${wordY}px)`,
      marginRight: 5
    };
  };

  // === HOLD on agent response (175-260) — no scale out, just stay ===

  // Combine camera transforms — 2 phases, no pull-back
  let finalZoom = 1;
  let finalPanY = 0;
  if (frame < 98) {
    finalZoom = cameraZoom1;
    finalPanY = cameraPanY1;
  } else {
    finalZoom = cameraZoom2;
    finalPanY = cameraPanY2;
  }

  return (
    <AbsoluteFill>
      {/* Background layer */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at center, #FFFFFF 0%, #F5F5F7 100%)',
          overflow: 'hidden'
        }}
      >
        {/* Subtle grid lines */}
        <svg
          width={width}
          height={height}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            opacity: 0.03
          }}
        >
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#E0E0E0"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Floating particles */}
        {Array.from({ length: 30 }, (_, i) => ({
          id: i,
          x: Math.random() * 1920,
          startY: 1080 + Math.random() * 200,
          speed: 0.3 + Math.random() * 0.5,
          size: 2 + Math.random() * 3,
          delay: Math.random() * 180
        })).map((particle) => {
          const adjustedFrame = Math.max(0, frame - particle.delay);
          
          const yPosition = interpolate(
            adjustedFrame,
            [0, 220],
            [particle.startY, -100],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.4, 0, 0.2, 1)
            }
          );

          const opacity = interpolate(
            adjustedFrame,
            [0, 20, 200, 220],
            [0, 0.4, 0.4, 0],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp'
            }
          );

          return (
            <div
              key={particle.id}
              style={{
                position: 'absolute',
                left: particle.x,
                top: yPosition,
                width: particle.size,
                height: particle.size,
                borderRadius: '50%',
                backgroundColor: '#E0E0E0',
                opacity: opacity
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Camera container */}
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${finalZoom}) translateY(${finalPanY}px)`
      }}>
        {/* Chat panel */}
        <div style={{
          width: 640,
          height: 700,
          backgroundColor: 'white',
          borderRadius: 16,
          border: '1px solid #E5E7EB',
          boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'Inter',
          transform: `scale(${panelScale * 1.25})`,
          opacity: panelScale
        }}>
          {/* Header */}
          <div style={{
            height: 60,
            borderBottom: '1px solid #E5E7EB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px'
          }}>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#111827' }}>Chat</div>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: '#F3F4F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M12 4L4 12M4 4L12 12" stroke="#6B7280" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
          </div>

          {/* Chat area */}
          <div style={{
            flex: 1,
            padding: 24,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 16
          }}>
            {/* User message (appears after send) */}
            {frame >= 113 && (
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                transform: `scale(${messageAppear})`,
                opacity: messageAppear
              }}>
                <div style={{
                  maxWidth: '70%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12
                }}>
                  {/* Images row */}
                  <div style={{
                    display: 'flex',
                    gap: 8,
                    justifyContent: 'flex-end'
                  }}>
                    {imageUrls.map((url, i) => (
                      <div key={i} style={{
                        width: 100,
                        height: 75,
                        borderRadius: 8,
                        overflow: 'hidden',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                      }}>
                        <Img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ))}
                  </div>
                  {/* Text */}
                  <div style={{
                    backgroundColor: '#111111',
                    color: 'white',
                    padding: '12px 16px',
                    borderRadius: 12,
                    fontSize: 15,
                    textAlign: 'left'
                  }}>
                    Create from prompts
                  </div>
                </div>
              </div>
            )}

            {/* Typing indicator (145-165) — no icon */}
            {frame >= 145 && frame < 165 && (
              <div style={{
                display: 'flex',
                alignItems: 'center'
              }}>
                <div style={{
                  backgroundColor: '#F3F4F6',
                  padding: '12px 20px',
                  borderRadius: 12,
                  display: 'flex',
                  gap: 6
                }}>
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#9CA3AF',
                    transform: `translateY(${dot1Y}px)`
                  }} />
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#9CA3AF',
                    transform: `translateY(${dot2Y}px)`
                  }} />
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#9CA3AF',
                    transform: `translateY(${dot3Y}px)`
                  }} />
                </div>
              </div>
            )}

            {/* Agent response (165+) — word-by-word slide-down/fade-in, no icon */}
            {frame >= 165 && (
              <div style={{
                display: 'flex',
                alignItems: 'flex-start'
              }}>
                <div style={{
                  backgroundColor: '#F3F4F6',
                  padding: '14px 20px',
                  borderRadius: 12,
                  fontSize: 15,
                  color: '#111827'
                }}>
                  {agentWords.map((word, i) => (
                    <span key={i} style={{ ...getWordStyle(i), fontWeight: 600 }}>
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input area - wrapped container with border */}
          <div style={{
            borderTop: '1px solid #E5E7EB',
            padding: 16
          }}>
            <div style={{
              border: `2px solid ${inputHighlight > 0 && frame < 108 ? '#60A5FA' : '#E5E7EB'}`,
              borderRadius: 16,
              backgroundColor: 'white',
              boxShadow: inputHighlight > 0 && frame < 108 ? `0 0 0 3px rgba(96, 165, 250, ${inputHighlight * 0.2})` : 'none',
              overflow: 'visible'
            }}>
            {/* Text input content — fixed layout: images at top, text below */}
            <div style={{
              minHeight: frame >= 26 && frame < 108 ? 160 : 44,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}>
              {/* Images row (all appear together, only show before send) — always reserve space */}
              {frame >= 26 && frame < 108 && (
                <div style={{
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap',
                  minHeight: 90
                }}>
                  {/* Image 1 */}
                  {frame >= 26 && (
                    <div style={{
                      position: 'relative',
                      width: 120,
                      height: 90,
                      borderRadius: 10,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      transform: `translateY(${imagesTranslateY}px)`,
                      opacity: imagesOpacity
                    }}>
                      <Img src={imageUrls[0]} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                      <div style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        backgroundColor: '#F87171',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                      }}>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M7.5 2.5L2.5 7.5M2.5 2.5L7.5 7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      </div>
                    </div>
                  )}
                  {/* Image 2 */}
                  {frame >= 26 && (
                    <div style={{
                      position: 'relative',
                      width: 120,
                      height: 90,
                      borderRadius: 10,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      transform: `translateY(${imagesTranslateY}px)`,
                      opacity: imagesOpacity
                    }}>
                      <Img src={imageUrls[1]} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                      <div style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        backgroundColor: '#F87171',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                      }}>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M7.5 2.5L2.5 7.5M2.5 2.5L7.5 7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      </div>
                    </div>
                  )}
                  {/* Image 3 */}
                  {frame >= 26 && (
                    <div style={{
                      position: 'relative',
                      width: 120,
                      height: 90,
                      borderRadius: 10,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      transform: `translateY(${imagesTranslateY}px)`,
                      opacity: imagesOpacity
                    }}>
                      <Img src={imageUrls[2]} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                      <div style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        backgroundColor: '#F87171',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                      }}>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M7.5 2.5L2.5 7.5M2.5 2.5L7.5 7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Typing text — letter by letter with fade/slide, positioned below image row */}
              {frame >= 50 && frame < 108 && (
                <div style={{
                  fontSize: 15,
                  color: '#111827',
                  display: 'flex',
                  alignItems: 'center',
                  minHeight: 24
                }}>
                  <span>
                    {typingText.split('').map((char, i) => (
                      i < visibleLetterCount ? (
                        <span key={i} style={getLetterStyle(i)}>
                          {char === ' ' ? '\u00A0' : char}
                        </span>
                      ) : null
                    ))}
                  </span>
                  {cursorBlink && (
                    <div style={{
                      width: 2,
                      height: 20,
                      backgroundColor: '#6366F1',
                      marginLeft: 2
                    }} />
                  )}
                </div>
              )}


            </div>

            {/* Footer bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 16px',
              borderTop: '1px solid #F3F4F6'
            }}>
              {/* Left side */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16
              }}>
                {/* Agent selector */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer'
                }}>
                  <window.IconifyIcon icon="ph:robot" style={{ color: '#6B7280', fontSize: 20 }} />
                  <span style={{ fontSize: 14, color: '#6B7280', fontWeight: 500 }}>Baz Agent</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M3 4.5L6 7.5L9 4.5" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                {/* Token based pill */}
                <div style={{
                  padding: '4px 12px',
                  borderRadius: 12,
                  backgroundColor: '#F3F4F6',
                  fontSize: 13,
                  color: '#6B7280',
                  fontWeight: 500
                }}>
                  Token based
                </div>
              </div>

              {/* Right side */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12
              }}>
                {/* Settings icon */}
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z" stroke="#6B7280" strokeWidth="1.5"/>
                    <path d="M16.5 10C16.5 10.5 16.4 11 16.2 11.4L18 12.5L16.5 15L14.5 14C13.9 14.5 13.2 14.9 12.5 15.1V17.5H7.5V15.1C6.8 14.9 6.1 14.5 5.5 14L3.5 15L2 12.5L3.8 11.4C3.6 11 3.5 10.5 3.5 10C3.5 9.5 3.6 9 3.8 8.6L2 7.5L3.5 5L5.5 6C6.1 5.5 6.8 5.1 7.5 4.9V2.5H12.5V4.9C13.2 5.1 13.9 5.5 14.5 6L16.5 5L18 7.5L16.2 8.6C16.4 9 16.5 9.5 16.5 10Z" stroke="#6B7280" strokeWidth="1.5"/>
                  </svg>
                </div>

                {/* Image icon */}
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <rect x="2.5" y="2.5" width="15" height="15" rx="2" stroke="#6B7280" strokeWidth="1.5"/>
                    <circle cx="7" cy="7" r="1.5" fill="#6B7280"/>
                    <path d="M17.5 12.5L13.5 8.5L8.5 13.5L6.5 11.5L2.5 15.5" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                {/* Microphone icon */}
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <rect x="7.5" y="2.5" width="5" height="8" rx="2.5" stroke="#6B7280" strokeWidth="1.5"/>
                    <path d="M5 9C5 11.7614 7.23858 14 10 14C12.7614 14 15 11.7614 15 9" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M10 14V17.5M10 17.5H7M10 17.5H13" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>

                {/* Send button */}
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: frame >= 108 && frame < 123 ? `0 0 30px rgba(99, 102, 241, ${sendFlash})` : '0 2px 8px rgba(0,0,0,0.15)',
                  transform: frame >= 108 && frame < 123 ? `scale(${1 + sendFlash * 0.05})` : 'scale(1)'
                }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M18 2L9 11M18 2L12 18L9 11M18 2L2 8L9 11" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* Single cursor dragging all 3 images together — fade out near end for smooth handoff */}
      {frame >= 14 && frame < 32 && (
        <div style={{
          position: 'absolute',
          left: cursorX,
          top: cursorY,
          pointerEvents: 'none',
          opacity: interpolate(frame, [26, 32], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        }}>
          {/* Cursor */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ position: 'absolute', top: 0, left: 0, zIndex: 10 }}>
            <path d="M3 3L10.5 20.5L13 13L20.5 10.5L3 3Z" fill="black" stroke="white" strokeWidth="1"/>
          </svg>
          {/* 3 stacked images */}
          <div style={{
            display: 'flex',
            gap: 6,
            marginLeft: 20,
            marginTop: 20
          }}>
            {imageUrls.map((url, i) => (
              <div key={i} style={{
                width: 100,
                height: 75,
                borderRadius: 8,
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                transform: `rotate(${(i - 1) * 3}deg)`
              }}>
                <Img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// Auto-added default export for Lambda contract compliance
export default ChatInterfaceAnimation;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } = window.Remotion;

export const durationInFrames_track1_scene1 = 240;
export const durationInFrames = durationInFrames_track1_scene1;

const Track1Scene1 = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Blue overlay wipe starts at frame 10, finishes at frame 50
  const wipeStart = 10;
  const wipeEnd = 50;
  const wipeProgress = interpolate(frame, [wipeStart, wipeEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Phone scale: starts at 1.0, scales up to 1.2 as blue screen wipes down
  // Then at frame 68, zooms further to 2.8 to focus on chart area
  const baseScale = interpolate(frame, [wipeStart, wipeEnd], [1.0, 1.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const zoomScale = interpolate(frame, [68, 88], [1.2, 2.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const phoneScale = frame < 68 ? baseScale : zoomScale;

  // Pan upward to center on chart area when zooming in
  // The chart is roughly in the middle-upper portion of the phone
  const panY = interpolate(frame, [68, 88], [0, 5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const panX = interpolate(frame, [68, 88], [0, -10], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Coinbase logo stays visible (no fade out)
  const logoOpacity = 1;

  // Price fade in and slide up (starts at 20% wipe = frame 18)
  const contentStart = wipeStart + 8;
  const priceOpacity = interpolate(frame, [contentStart, contentStart + 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  const priceY = interpolate(frame, [contentStart, contentStart + 20], [20, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Chart line draw animation (starts at 20% wipe = frame 18)
  const chartProgress = interpolate(frame, [contentStart, contentStart + 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Chart data points - actual Bitcoin 1-month price January 2025
  // Range: ~$89,260 (Jan 13 low) to ~$109,115 (Jan 20 high)
  // Normalized to 0-140 chart height (0 = $87,000, 140 = $110,000)
  const chartData = [
    { x: 0, y: 40 },      // Jan 1: ~$93,500 open
    { x: 10, y: 38 },     // Jan 3: ~$93,000
    { x: 16, y: 46 },     // Jan 5: ~$94,400
    { x: 22, y: 60 },     // Jan 7: ~$96,923
    { x: 28, y: 49 },     // Jan 8: ~$95,044
    { x: 33, y: 34 },     // Jan 9: ~$92,484
    { x: 39, y: 47 },     // Jan 10: ~$94,701
    { x: 45, y: 46 },     // Jan 11: ~$94,567
    { x: 50, y: 46 },     // Jan 12: ~$94,488
    { x: 56, y: 46 },     // Jan 13: ~$94,517 (intraday low ~$89,260)
    { x: 61, y: 58 },     // Jan 14: ~$96,534
    { x: 67, y: 82 },     // Jan 15: ~$100,504
    { x: 72, y: 78 },     // Jan 16: ~$99,757
    { x: 78, y: 107 },    // Jan 17: ~$104,462
    { x: 83, y: 107 },    // Jan 18: ~$104,408
    { x: 89, y: 86 },     // Jan 19: ~$101,090
    { x: 94, y: 92 },     // Jan 20: ~$102,017 (intraday high ~$109,115)
    { x: 100, y: 117 },   // Jan 21: ~$106,146
    { x: 106, y: 102 },   // Jan 22: ~$103,653
    { x: 111, y: 104 },   // Jan 23: ~$103,960
    { x: 117, y: 109 },   // Jan 24: ~$104,819
    { x: 122, y: 109 },   // Jan 25: ~$104,715
    { x: 128, y: 96 },    // Jan 26: ~$102,683
    { x: 133, y: 92 },    // Jan 27: ~$102,088
    { x: 139, y: 88 },    // Jan 28: ~$101,332
    { x: 144, y: 102 },   // Jan 30: ~$104,735
    { x: 150, y: 94 },    // Jan 31: ~$102,405
  ];

  // ---- Finger scrub animation (starts after zoom at frame 88, stops at 125) ----
  const scrubStart = 75;
  const scrubEnd = 125; // Stop at ~Jan 19
  const scrubProgress = interpolate(frame, [scrubStart, scrubEnd], [0, 0.59], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.1, 0, 0.3, 1),
  });
  // Fade out scrub elements after frame 125
  const scrubFadeOut = interpolate(frame, [125, 135], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showScrub = frame >= scrubStart && frame < 140;

  // ---- Phase 3: Stay zoomed in, no scale change (frames 125+) ----
  // Keep scale at 2.8, panX at -10, panY at 5 — pan phone upward to reveal Buy buttons

  // Pan the entire phone upward to reveal Buy buttons (no internal scroll)
  const revealPanY = interpolate(frame, [125, 150], [0, -170], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });

  // Combine all phone scale phases (stays at 2.8 after zoom-in)
  const finalPhoneScale = frame < 68 ? baseScale : zoomScale;
  const finalPanY = frame < 68 ? 0 : panY + revealPanY;
  const finalPanX = frame < 68 ? 0 : panX;

  // ---- Phase 4: Tap Buy button (frame 155-165) ----
  const buyBtnTap = spring({ frame: frame - 155, fps: 30, config: { damping: 8, stiffness: 300 } });
  const buyBtnScale = frame >= 155 && frame < 170
    ? interpolate(buyBtnTap, [0, 0.5, 1], [1, 0.85, 1])
    : 1;
  const showBuyTapCircle = frame >= 155 && frame < 165;

  // ---- Phase 5: Bottom sheet slides up (starts with buy tap at frame 155) ----
  const sheetSlideUp = interpolate(frame, [155, 180], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  const sheetOpacity = 1;
  const showSheet = frame >= 155;

  // ---- Phase 6: Tap "Buy" row in sheet (frame 200) ----
  const sheetBuyTap = spring({ frame: frame - 200, fps: 30, config: { damping: 10, stiffness: 200 } });
  const sheetBuyScale = frame >= 200 && frame < 220
    ? interpolate(sheetBuyTap, [0, 0.4, 1], [1, 0.95, 1])
    : 1;
  const sheetBuyHighlight = interpolate(frame, [200, 210], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showSheetTapCircle = frame >= 200 && frame < 210;

  // Interpolate position along chart data for scrub cursor
  const getChartPositionAtProgress = (t) => {
    const chartWidth = 300;
    const chartHeight = 140;
    const allPoints = chartData.map(d => ({
      x: d.x * (chartWidth / 150),
      y: chartHeight - d.y,
      rawY: d.y,
    }));
    const targetX = t * chartWidth;
    // Find which segment we're in
    let segIndex = 0;
    for (let i = 0; i < allPoints.length - 1; i++) {
      if (targetX >= allPoints[i].x && targetX <= allPoints[i + 1].x) {
        segIndex = i;
        break;
      }
      if (i === allPoints.length - 2) segIndex = i;
    }
    const p0 = allPoints[segIndex];
    const p1 = allPoints[segIndex + 1];
    const segT = p1.x === p0.x ? 0 : (targetX - p0.x) / (p1.x - p0.x);
    // Cubic bezier interpolation matching generateChartPath control points
    const c1x = p0.x + (p1.x - p0.x) * 0.5;
    const c1y = p0.y;
    const c2x = p1.x - (p1.x - p0.x) * 0.5;
    const c2y = p1.y;
    const mt = 1 - segT;
    const bx = mt*mt*mt*p0.x + 3*mt*mt*segT*c1x + 3*mt*segT*segT*c2x + segT*segT*segT*p1.x;
    const by = mt*mt*mt*p0.y + 3*mt*mt*segT*c1y + 3*mt*segT*segT*c2y + segT*segT*segT*p1.y;
    // Interpolate the raw price value
    const rawPrice = p0.rawY + (p1.rawY - p0.rawY) * segT;
    // Map rawY (0-140 normalized) back to dollar price: 0 = $87,000, 140 = $110,000
    const dollarPrice = 87000 + (rawPrice / 140) * (110000 - 87000);
    // Get approximate date
    const dayOfMonth = Math.round(1 + t * 30);
    const dateStr = `Jan ${Math.min(dayOfMonth, 31)}`;
    return { x: bx, y: by, price: dollarPrice, date: dateStr };
  };

  const scrubPos = getChartPositionAtProgress(scrubProgress);

  // Scrub cursor opacity (fade in)
  const scrubOpacity = interpolate(frame, [scrubStart, scrubStart + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Generate smooth SVG path for chart using cubic bezier curves
  const generateChartPath = (data, progress) => {
    const chartWidth = 300;
    const chartHeight = 140;

    const allPoints = data.map(d => ({
      x: d.x * (chartWidth / 150),
      y: chartHeight - d.y,
    }));

    const maxIndex = Math.floor((data.length - 1) * progress);

    // Build partial point if between segments
    let visiblePoints = allPoints.slice(0, maxIndex + 1);
    if (progress < 1 && maxIndex < allPoints.length - 1) {
      const partialProgress = ((data.length - 1) * progress) - maxIndex;
      const prev = allPoints[maxIndex];
      const next = allPoints[maxIndex + 1];
      visiblePoints.push({
        x: prev.x + (next.x - prev.x) * partialProgress,
        y: prev.y + (next.y - prev.y) * partialProgress,
      });
    }

    if (visiblePoints.length < 2) return '';

    let path = `M ${visiblePoints[0].x} ${visiblePoints[0].y}`;
    for (let i = 1; i < visiblePoints.length; i++) {
      const prev = visiblePoints[i - 1];
      const curr = visiblePoints[i];
      const c1x = prev.x + (curr.x - prev.x) * 0.5;
      const c1y = prev.y;
      const c2x = curr.x - (curr.x - prev.x) * 0.5;
      const c2y = curr.y;
      path += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${curr.x} ${curr.y}`;
    }
    return path;
  };

  const generateFillPath = (data, progress) => {
    const chartWidth = 300;
    const chartHeight = 140;

    const allPoints = data.map(d => ({
      x: d.x * (chartWidth / 150),
      y: chartHeight - d.y,
    }));

    const maxIndex = Math.floor((data.length - 1) * progress);

    let visiblePoints = allPoints.slice(0, maxIndex + 1);
    let lastX;
    if (progress < 1 && maxIndex < allPoints.length - 1) {
      const partialProgress = ((data.length - 1) * progress) - maxIndex;
      const prev = allPoints[maxIndex];
      const next = allPoints[maxIndex + 1];
      const interpX = prev.x + (next.x - prev.x) * partialProgress;
      const interpY = prev.y + (next.y - prev.y) * partialProgress;
      visiblePoints.push({ x: interpX, y: interpY });
      lastX = interpX;
    } else {
      lastX = allPoints[maxIndex].x;
    }

    if (visiblePoints.length < 2) return '';

    // Start at bottom-left
    let path = `M ${visiblePoints[0].x} ${chartHeight}`;
    path += ` L ${visiblePoints[0].x} ${visiblePoints[0].y}`;

    // Smooth curve through points (same bezier as line path)
    for (let i = 1; i < visiblePoints.length; i++) {
      const prev = visiblePoints[i - 1];
      const curr = visiblePoints[i];
      const c1x = prev.x + (curr.x - prev.x) * 0.5;
      const c1y = prev.y;
      const c2x = curr.x - (curr.x - prev.x) * 0.5;
      const c2y = curr.y;
      path += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${curr.x} ${curr.y}`;
    }

    // Close down to baseline
    path += ` L ${lastX} ${chartHeight} Z`;
    return path;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#1652F0' }}>
      {/* iPhone Frame Container */}
      <div
        style={{
          position: 'absolute',
          left: (width - 340) / 2,
          top: (height - 700) / 2,
          width: 340,
          height: 700,
          transform: `scale(${finalPhoneScale}) translate(${finalPanX}px, ${finalPanY}px)`,
        }}
      >
        {/* iPhone Bezel - White */}
        <div
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backgroundColor: '#ffffff',
            borderRadius: 50,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3), inset 0 0 0 1px rgba(0,0,0,0.08)',
            padding: 8,
          }}
        >
          {/* Dynamic Island */}
          <div
            style={{
              position: 'absolute',
              top: 16,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 100,
              height: 24,
              backgroundColor: '#000',
              borderRadius: 14,
              zIndex: 10,
            }}
          />

          {/* Screen Content */}
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#ffffff',
              borderRadius: 42,
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {/* Content wrapper (no internal scroll — phone pans instead) */}
            <div>

            {/* Status Bar Area */}
            <div style={{ height: 50 }} />

            {/* Header Section */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 20px',
                marginBottom: 20,
              }}
            >
              {/* Bitcoin Logo */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 50,
                    height: 50,
                    backgroundColor: '#F7931A',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 28,
                    fontWeight: 'bold',
                    color: '#fff',
                  }}
                >
                  ₿
                </div>
                <div>
                  <span style={{ fontSize: 24, fontWeight: 'bold', color: '#000', marginRight: 8 }}>
                    Bitcoin
                  </span>
                  <span style={{ fontSize: 18, color: '#888' }}>BTC</span>
                </div>
              </div>

              {/* Star Icon */}
              <div style={{ fontSize: 28, color: '#FFD700' }}>★</div>
            </div>

            {/* Tab Bar */}
            <div
              style={{
                display: 'flex',
                gap: 24,
                padding: '0 20px',
                marginBottom: 20,
                borderBottom: '1px solid #e0e0e0',
              }}
            >
              <div style={{ paddingBottom: 12, borderBottom: '3px solid #0052FF', color: '#000', fontSize: 15, fontWeight: '600' }}>
                Overview
              </div>
              <div style={{ paddingBottom: 12, color: '#888', fontSize: 15 }}>Primary balance</div>
              <div style={{ paddingBottom: 12, color: '#888', fontSize: 15 }}>Vault</div>
            </div>

            {/* Time Period Selector */}
            <div
              style={{
                display: 'flex',
                gap: 12,
                padding: '0 20px',
                marginBottom: 20,
              }}
            >
              {['1H', '1D', '1W', '1M', '1Y', 'ALL'].map((period) => (
                <div
                  key={period}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 20,
                    backgroundColor: period === '1M' ? '#0052FF' : 'transparent',
                    color: period === '1M' ? '#fff' : '#888',
                    fontSize: 13,
                    fontWeight: '600',
                  }}
                >
                  {period}
                </div>
              ))}
            </div>

            {/* Price Section */}
            <div
              style={{
                padding: '0 20px',
                marginBottom: 20,
                opacity: priceOpacity,
                transform: `translateY(${priceY}px)`,
              }}
            >
              <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>BTC Price</div>
              <div style={{ fontSize: 32, fontWeight: 'bold', color: '#000', marginBottom: 4 }}>
                {showScrub ? `${Math.round(scrubPos.price).toLocaleString()}.00` : '$102,405.03'}
              </div>
              <div style={{ fontSize: 14, color: '#00C853', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span>↗</span>
                <span>{showScrub ? scrubPos.date + ', 2025' : '$8,961.18 (9.60%)'}</span>
              </div>
            </div>

            {/* Chart Area */}
            <div style={{ padding: '0 20px', marginBottom: 20, position: 'relative' }}>
              <svg width="300" height="140" style={{ overflow: 'visible' }}>
                {/* Fill area */}
                <path
                  d={generateFillPath(chartData, chartProgress)}
                  fill="#FFF3E0"
                  opacity="0.6"
                />
                {/* Line */}
                <path
                  d={generateChartPath(chartData, chartProgress)}
                  stroke="#F7931A"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Scrub cursor - vertical line, dot, and tooltip */}
                {showScrub && (
                  <>
                    {/* Vertical dashed line */}
                    <line
                      x1={scrubPos.x}
                      y1={scrubPos.y}
                      x2={scrubPos.x}
                      y2={140}
                      stroke="#888"
                      strokeWidth="1"
                      strokeDasharray="3,3"
                      opacity={scrubOpacity * 0.6}
                    />
                    {/* Glow circle (outer) */}
                    <circle
                      cx={scrubPos.x}
                      cy={scrubPos.y}
                      r={8}
                      fill="#F7931A"
                      opacity={scrubOpacity * 0.25}
                    />
                    {/* Dot on chart line */}
                    <circle
                      cx={scrubPos.x}
                      cy={scrubPos.y}
                      r={4.5}
                      fill="#F7931A"
                      stroke="#fff"
                      strokeWidth="2"
                      opacity={scrubOpacity}
                    />
                  </>
                )}
              </svg>

              {/* Price tooltip following scrub cursor */}
              {showScrub && (
                <div
                  style={{
                    position: 'absolute',
                    top: -6,
                    left: 20 + scrubPos.x - 52,
                    width: 104,
                    opacity: scrubOpacity,
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      backgroundColor: '#1a1a1a',
                      borderRadius: 8,
                      padding: '5px 8px',
                      textAlign: 'center',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 'bold', color: '#fff', lineHeight: 1.3 }}>
                      ${Math.round(scrubPos.price).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 9, color: '#aaa', lineHeight: 1.2 }}>
                      {scrubPos.date}, 2025
                    </div>
                  </div>
                  {/* Tooltip arrow */}
                  <div
                    style={{
                      width: 0,
                      height: 0,
                      borderLeft: '6px solid transparent',
                      borderRight: '6px solid transparent',
                      borderTop: '6px solid #1a1a1a',
                      margin: '0 auto',
                    }}
                  />
                </div>
              )}

              {/* X-axis labels */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 8,
                  fontSize: 11,
                  color: '#888',
                }}
              >
                <span>Jan 1</span>
                <span>Jan 8</span>
                <span>Jan 16</span>
                <span>Jan 24</span>
                <span>Jan 31</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-around',
                padding: '0 20px',
                marginBottom: 30,
              }}
            >
              {[
                { label: 'Buy', icon: '+', color: '#0052FF' },
                { label: 'Sell', icon: '−', color: '#0052FF' },
                { label: 'Swap', icon: '⟳', color: '#0052FF' },
                { label: 'Send', icon: '↑', color: '#0052FF' },
                { label: 'Receive', icon: '↓', color: '#0052FF' },
              ].map((action) => (
                <div
                  key={action.label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    transform: action.label === 'Buy' ? `scale(${buyBtnScale})` : 'none',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      backgroundColor: action.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      fontWeight: 'bold',
                      color: '#fff',
                    }}
                  >
                    {action.icon}
                  </div>
                  <span style={{ fontSize: 11, color: '#888' }}>{action.label}</span>
                </div>
              ))}
            </div>

            </div>{/* end scrollable content wrapper */}

            {/* Tap circle indicator on Buy button */}
            {showBuyTapCircle && (
              <div style={{
                position: 'absolute',
                bottom: 105,
                left: '50%',
                transform: 'translateX(-80px)',
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: 'rgba(0,82,255,0.2)',
                animation: 'none',
                zIndex: 8,
                pointerEvents: 'none',
              }} />
            )}

            {/* Bottom Sheet Overlay */}
            {showSheet && (
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: '#fff',
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                boxShadow: '0 -4px 20px rgba(0,0,0,0.15)',
                transform: `translateY(${sheetSlideUp}%)`,
                opacity: sheetOpacity,
                zIndex: 20,
                padding: '16px 20px 30px',
              }}>
                {/* Sheet handle */}
                <div style={{
                  width: 36,
                  height: 4,
                  backgroundColor: '#d0d0d0',
                  borderRadius: 2,
                  margin: '0 auto 20px',
                }} />

                {/* Buy Row */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '14px 0',
                  borderBottom: '1px solid #f0f0f0',
                  transform: `scale(${sheetBuyScale})`,
                  backgroundColor: frame >= 200 ? `rgba(0,82,255,${sheetBuyHighlight * 0.08})` : 'transparent',
                  borderRadius: 12,
                  paddingLeft: 8,
                  paddingRight: 8,
                  position: 'relative',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    backgroundColor: '#0052FF', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, fontWeight: 'bold', color: '#fff', marginRight: 14,
                  }}>+</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 16, fontWeight: '700', color: '#000' }}>Buy</div>
                    <div style={{ fontSize: 13, color: '#888' }}>Buy crypto with cash</div>
                  </div>
                  {/* Tap circle on Buy row */}
                  {showSheetTapCircle && (
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,82,255,0.15)',
                      pointerEvents: 'none',
                    }} />
                  )}
                </div>

                {/* Sell Row */}
                <div style={{
                  display: 'flex', alignItems: 'center',
                  padding: '14px 8px', borderBottom: '1px solid #f0f0f0',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    border: '2px solid #888', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, color: '#888', marginRight: 14,
                  }}>−</div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: '700', color: '#000' }}>Sell</div>
                    <div style={{ fontSize: 13, color: '#888' }}>Sell crypto for cash</div>
                  </div>
                </div>

                {/* Convert Row */}
                <div style={{
                  display: 'flex', alignItems: 'center',
                  padding: '14px 8px',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    border: '2px solid #888', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, color: '#888', marginRight: 14,
                  }}>⇄</div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: '700', color: '#000' }}>Convert</div>
                    <div style={{ fontSize: 13, color: '#888' }}>Convert one crypto to another</div>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Nav Bar */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 70,
                backgroundColor: '#fff',
                borderTop: '1px solid #e0e0e0',
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
                paddingBottom: 10,
              }}
            >
              {[
                { label: 'Home', icon: '⌂', active: true },
                { label: 'Assets', icon: '◐', active: false },
                { label: 'Trade', icon: '⇄', active: false },
                { label: 'Earn', icon: '%', active: false },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <div
                    style={{
                      fontSize: 24,
                      color: item.active ? '#000' : '#888',
                    }}
                  >
                    {item.icon}
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      color: item.active ? '#000' : '#888',
                      fontWeight: item.active ? '600' : 'normal',
                    }}
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Blue Overlay Screen - Wipes Down to Reveal UI */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: '#1652F0',
                borderRadius: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `translateY(${wipeProgress * 100}%)`,
                zIndex: 5,
              }}
            >
              {/* Coinbase Icon */}
              <div style={{ opacity: logoOpacity, fontSize: 80, color: '#ffffff' }}>
                <window.IconifyIcon icon="meteor-icons:coinbase" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export default Track1Scene1;

const { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } = window.Remotion;

export const durationInFrames_e54e7158 = 130;

// Pill-shaped button component
const PillButton = ({ icon, label, opacity, scale }) => (
  <div style={{
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#f1f3f4",
    borderRadius: "100px",
    padding: label ? "10px 20px 10px 16px" : "10px 16px",
    height: "52px",
    opacity,
    transform: `scale(${scale})`,
    whiteSpace: "nowrap",
    boxSizing: "border-box"
  }}>
    {icon && (
      <window.IconifyIcon icon={icon} style={{ fontSize: "23px", color: "#444746", flexShrink: 0 }} />
    )}
    {label && (
      <span style={{ fontSize: "18px", fontFamily: "Inter", fontWeight: "500", color: "#444746" }}>{label}</span>
    )}
  </div>
);

// Small circular icon button
const IconBtn = ({ icon, opacity, scale }) => (
  <div style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f3f4",
    borderRadius: "100px",
    width: "52px",
    height: "52px",
    opacity,
    transform: `scale(${scale})`,
    flexShrink: 0
  }}>
    <window.IconifyIcon icon={icon} style={{ fontSize: "23px", color: "#444746" }} />
  </div>
);

export default function TemplateScene_5a2a49f5() {
  window.RemotionGoogleFonts.loadFont("Inter", { weights: ["400", "500", "600", "800"] });
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

  // ======= TIMING =======
  // Segment 1: frames 0-9    → Static "Google"
  // Segment 2: frames 10-39  → Yellow "o" fades out, gemini star fades in
  // Segment 3: frames 40-68  → "Go" slides left, "gle" slides right; first batch of buttons appears
  // Pause:     frames 69-84  → Hold
  // Segment 4: frames 85-110 → "Go" slides more left, "gle" more right; second batch appears
  // Hold:      frames 111-130 → Final state

  // === Segment 2: Gemini star replaces yellow "o" ===
  const yellowOOpacity = interpolate(frame, [10, 28], [1, 0], clamp);
  const geminiStarOpacity = interpolate(frame, [16, 34], [0, 1], clamp);
  const geminiStarScale = interpolate(frame, [16, 34], [0.3, 1], clamp);

  // === Premium easing functions ===
  // Spring-like: fast start, tiny overshoot (~2%), soft settle — letters feel "pushed" organically
  const springOut = (t) => {
    const c4 = (2 * Math.PI) / 4.5;
    return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -12 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  };
  // Quint ease-out: ultra-smooth deceleration — buttery wipe reveals
  const quinticOut = (t) => 1 - Math.pow(1 - t, 5);
  // Expo ease-out: snappy start, long elegant tail — secondary motions
  const expoOut = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

  // === Segment 3: First expansion (Go left, gle right) ===
  // Letters use spring easing — organic push with micro-settle
  const goSlideX1 = interpolate(frame, [40, 70], [0, -5], { ...clamp, easing: springOut });
  const gleSlideX1 = interpolate(frame, [40, 70], [0, 5], { ...clamp, easing: springOut });

  // === Segment 4: Second expansion (further apart) ===
  // Softer expo ease — feels like a gentle exhale, longer tail
  const goSlideX2 = interpolate(frame, [85, 112], [0, -10], { ...clamp, easing: expoOut });
  const gleSlideX2 = interpolate(frame, [85, 112], [0, 5], { ...clamp, easing: expoOut });

  const goTotalX = goSlideX1 + goSlideX2;
  const gleTotalX = gleSlideX1 + gleSlideX2;

  // === Wipe reveal widths ===
  // Wipes use quintic ease-out — starts 2 frames after letters for a "letters push, icons follow" feel
  const batch1RevealLeft = interpolate(frame, [42, 72], [0, 400], { ...clamp, easing: quinticOut });
  const batch1RevealRight = interpolate(frame, [42, 72], [0, 400], { ...clamp, easing: quinticOut });

  // Second batch wipe: expo out for silky secondary reveal
  const batch2RevealLeft = interpolate(frame, [87, 114], [0, 200], { ...clamp, easing: expoOut });
  const batch2RevealRight = interpolate(frame, [87, 114], [0, 250], { ...clamp, easing: expoOut });

  const searchBarWidth = 870;
  const searchBarHeight = 69;

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "40px" }}>
      
      {/* ====== GOOGLE LOGO ROW WITH EXPANDING BUTTONS ====== */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        height: "100px",
        width: "100%",
        transform: "translateY(-10px)"
      }}>
        {/* LEFT GROUP: "G" + "o" (red) — slides left */}
        <div style={{
          display: "flex",
          alignItems: "center",
          transform: `translateX(${goTotalX}px)`,
          fontSize: "90px",
          fontFamily: "Inter",
          fontWeight: "600",
          letterSpacing: "-2px"
        }}>
          <span style={{ color: "#4285f4", transform: "translateY(-6px)", display: "inline-block" }}>G</span>
          <span style={{ color: "#ea4335", transform: "translateY(-6px)", display: "inline-block" }}>o</span>
        </div>

        {/* CENTER ZONE: Gemini star + expanding buttons */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative"
        }}>
          {/* Left-side buttons — wipe reveal (direction: rtl so items appear from right) */}
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            direction: "rtl",
            overflow: "hidden",
            maxWidth: `${batch1RevealLeft + batch2RevealLeft}px`,
            height: "60px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
              {/* Second batch left: beaker + tune — nested wipe, only revealed in segment 4 */}
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                overflow: "hidden",
                maxWidth: `${batch2RevealLeft}px`,
                flexShrink: 0
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                  <IconBtn icon="mdi:flask-outline" opacity={1} scale={1} />
                  <IconBtn icon="mdi:tune-vertical" opacity={1} scale={1} />
                </div>
              </div>
              {/* First batch: "Break it down" pill */}
              <PillButton icon="mdi:format-list-bulleted" label="Break it down" opacity={1} scale={1} />
              {/* First batch: image/export icon */}
              <IconBtn icon="mdi:image-move" opacity={1} scale={1} />
            </div>
          </div>

          {/* THE YELLOW "O" / GEMINI STAR (always centered) */}
          <div style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "60px",
            height: "90px",
            fontSize: "90px",
            fontFamily: "Inter",
            fontWeight: "600",
            letterSpacing: "-2px"
          }}>
            {/* Yellow "o" — fades out in segment 2 */}
            <span style={{
              color: "#fbbc05",
              opacity: yellowOOpacity,
              position: "absolute",
              top: "calc(50% - 6px)",
              left: "50%",
              transform: "translate(-50%, -50%)"
            }}>o</span>
            {/* Gemini star — fades in during segment 2 */}
            <span style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${geminiStarScale})`,
              opacity: geminiStarOpacity,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <window.IconifyIcon
                icon="ri:gemini-fill"
                style={{ fontSize: "36px", color: "#000000" }}
              />
            </span>
          </div>

          {/* Right-side buttons — wipe reveal */}
          <div style={{
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            maxWidth: `${batch1RevealRight + batch2RevealRight}px`,
            height: "60px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
              {/* First batch: "Generate" pill */}
              <PillButton icon="mdi:sparkles-outline" label="Generate" opacity={1} scale={1} />
              {/* First batch: audio icon */}
              <IconBtn icon="mdi:equalizer" opacity={1} scale={1} />
              {/* First batch: pencil icon */}
              <IconBtn icon="mdi:pencil-outline" opacity={1} scale={1} />
              {/* Second batch right: "Help me write" — nested wipe, only revealed in segment 4 */}
              <div style={{
                display: "flex",
                alignItems: "center",
                overflow: "hidden",
                maxWidth: `${batch2RevealRight}px`,
                flexShrink: 0
              }}>
                <div style={{ flexShrink: 0 }}>
                  <PillButton icon="mdi:pencil" label="Help me write" opacity={1} scale={1} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT GROUP: "g" + "l" + "e" — slides right */}
        <div style={{
          display: "flex",
          alignItems: "center",
          transform: `translateX(${gleTotalX}px)`,
          fontSize: "90px",
          fontFamily: "Inter",
          fontWeight: "600",
          letterSpacing: "-2px"
        }}>
          <span style={{ color: "#4285f4", transform: "translateY(-6px)", display: "inline-block" }}>g</span>
          <span style={{ color: "#34a853", transform: "translateY(-6px)", display: "inline-block" }}>l</span>
          <span style={{ color: "#ea4335", transform: "translateY(-6px)", display: "inline-block" }}>e</span>
        </div>
      </div>

      {/* ====== SEARCH BAR ====== */}
      <div style={{
        width: `${searchBarWidth}px`,
        height: `${searchBarHeight}px`,
        border: "1px solid #dfe1e5",
        borderRadius: "36px",
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 6px rgba(32,33,36,.28)",
        display: "flex",
        alignItems: "center",
        paddingLeft: "24px",
        paddingRight: "24px"
      }}>
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
          <window.IconifyIcon icon="material-symbols:search" style={{ fontSize: "30px", color: "#9aa0a6" }} />
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", alignItems: "center", gap: "18px", flexShrink: 0 }}>
          <window.IconifyIcon icon="streamline-logos:google-microphone-voice-search-logo-solid" style={{ fontSize: "30px" }} />
          <window.IconifyIcon icon="iconoir:camera" style={{ fontSize: "30px", color: "#000000" }} />
        </div>
      </div>

      {/* ====== BUTTONS ====== */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "24px" }}>
        <div style={{
          padding: "0 32px", height: "72px", backgroundColor: "#f8f9fa", border: "1px solid #f8f9fa",
          borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "28px", fontFamily: "Inter", fontWeight: "400", color: "#3c4043"
        }}>Google Search</div>
        <div style={{
          padding: "0 32px", height: "72px", backgroundColor: "#f8f9fa", border: "1px solid #f8f9fa",
          borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "28px", fontFamily: "Inter", fontWeight: "400", color: "#3c4043"
        }}>I'm Feeling Lucky</div>
      </div>
    </AbsoluteFill>
  );
}
const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, Video, Img } = window.Remotion;
const React = window.React;

export const durationInFrames_AIToolsShowcase = 390; // 80 intro + 5*50 overlap spacing + 60 last card
export const durationInFrames = durationInFrames_AIToolsShowcase;

const AIToolsShowcase = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // ── Light blue gradient background with subtle animation ──
  const bgAngle = interpolate(frame, [0, 75], [130, 150], { extrapolateRight: 'clamp' });
  const gradientBg = `linear-gradient(${bgAngle}deg, #87CEEB, #4A90D9, #60A5FA)`;

  const cardData = [
    {
      id: 1,
      title: "Veo 3.1",
      bgGradient: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
      content: "veo"
    },
    {
      id: 2,
      title: "Seed Dance",
      bgGradient: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
      content: "seedance"
    },
    {
      id: 3,
      title: "HeyGen",
      bgGradient: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
      content: "heygen"
    },
    {
      id: 4,
      title: "Text to speech",
      bgGradient: "linear-gradient(135deg, #059669 0%, #10B981 100%)",
      content: "tts"
    },
    {
      id: 5,
      title: "Nano Banana",
      bgGradient: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
      content: "nanobanana"
    },
    {
      id: 6,
      title: "Web Tools",
      bgGradient: "linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)",
      content: "webtools"
    }
  ];

  const cardWidth = 400;
  const cardHeight = 225; // 16:9 aspect ratio (400/225 = 1.778)
  const gap = 40;
  const gridWidth = cardWidth * 3 + gap * 2;
  const gridHeight = cardHeight * 2 + gap;
  const gridStartX = (width - gridWidth) / 2;
  const gridStartY = (height - gridHeight) / 2;

  const getCardPosition = (index) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    return {
      x: gridStartX + col * (cardWidth + gap),
      y: gridStartY + row * (cardHeight + gap)
    };
  };

  const getCardAnimation = (cardIndex) => {
    const introPause = 80; // Text finishes ~65, then 15 frame pause before cards start
    const cardDuration = 60; // Total frames per card
    const overlap = 10; // Overlap: next card starts 10 frames before previous finishes
    const cardSpacing = cardDuration - overlap; // 50 frames between card starts
    const scaleUpFrames = 18;
    const scaleDownFrames = 18;
    
    const startFrame = introPause + cardIndex * cardSpacing;
    const endFrame = startFrame + cardDuration;
    const scaleUpEnd = startFrame + scaleUpFrames;
    const scaleDownStart = endFrame - scaleDownFrames;

    let scale = 1;
    let x = 0;
    let y = 0;
    let zIndex = 1;
    let opacity = 1;
    let blur = 0;

    // Check if any card is currently scaled up (active) AND we're past the intro pause
    let isAnyCardActive = false;
    if (frame >= introPause) {
      for (let i = 0; i < 6; i++) {
        const iStart = introPause + i * cardSpacing;
        const iEnd = iStart + cardDuration;
        if (frame >= iStart && frame < iEnd && i !== cardIndex) {
          isAnyCardActive = true;
          break;
        }
      }
    }

    // Apply blur to inactive cards when any card is active (but not during intro pause)
    if (isAnyCardActive && frame >= introPause) {
      blur = 8;
    }

    if (frame >= startFrame && frame < endFrame) {
      zIndex = 10;
      blur = 0; // No blur on the active card
      
      if (frame < scaleUpEnd) {
        const progress = (frame - startFrame) / scaleUpFrames;
        const eased = Easing.bezier(0.4, 0, 0.2, 1)(Math.min(progress, 1));
        scale = interpolate(eased, [0, 1], [1, 2.4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        
        const basePos = getCardPosition(cardIndex);
        const targetX = width / 2 - cardWidth / 2;
        const targetY = height / 2 - cardHeight / 2 + 60;
        
        x = interpolate(eased, [0, 1], [basePos.x, targetX], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) - basePos.x;
        y = interpolate(eased, [0, 1], [basePos.y, targetY], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) - basePos.y;
      } else if (frame >= scaleDownStart) {
        const progress = (frame - scaleDownStart) / scaleDownFrames;
        const eased = Easing.bezier(0.4, 0, 0.2, 1)(Math.min(progress, 1));
        scale = interpolate(eased, [0, 1], [2.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        
        const basePos = getCardPosition(cardIndex);
        const targetX = width / 2 - cardWidth / 2;
        const targetY = height / 2 - cardHeight / 2 + 60;
        
        x = interpolate(eased, [0, 1], [targetX, basePos.x], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) - basePos.x;
        y = interpolate(eased, [0, 1], [targetY, basePos.y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) - basePos.y;
      } else {
        scale = 2.4;
        const basePos = getCardPosition(cardIndex);
        const targetX = width / 2 - cardWidth / 2;
        const targetY = height / 2 - cardHeight / 2 + 60;
        x = targetX - basePos.x;
        y = targetY - basePos.y;
      }
    }

    // Title appears during scale up and disappears when scale down starts
    const titleOpacity = (frame >= startFrame && frame < scaleDownStart) 
      ? interpolate(frame, [startFrame, startFrame + 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;

    return { scale, x, y, zIndex, titleOpacity, blur };
  };

  // ── Animated text segments ──
  const textSegments = [
    { text: "A full suite of creative AI tools", startFrame: 0 },
    { text: "in your workflow", startFrame: 45 } // Stagger second segment
  ];

  const getWordAnimation = (wordIndex, segmentStartFrame) => {
    const delayBetweenWords = 6;
    const startFrame = segmentStartFrame + wordIndex * delayBetweenWords;
    const endFrame = startFrame + 20;

    const opacity = interpolate(
      frame,
      [startFrame, endFrame],
      [0, 0.73],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic)
      }
    );

    const translateX = interpolate(
      frame,
      [startFrame, endFrame],
      [25, 0],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic)
      }
    );

    const blur = interpolate(
      frame,
      [startFrame, endFrame],
      [8, 0],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic)
      }
    );

    return { opacity, translateX, blur };
  };

  const renderCardContent = (card) => {
    switch(card.content) {
      case "veo":
        return (
          <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Video
              src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/Jack's%20crap/veo.mp4"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
              loop
              muted
            />
          </div>
        );
      
      case "seedance":
        return (
          <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Video
              src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/Jack's%20crap/Seed%20dance.mp4"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
              loop
              muted
            />
          </div>
        );
      
      case "heygen":
        return (
          <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Video
              src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/Jack's%20crap/HeyGen%20homepage%20vid%20(1).mp4"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
              loop
              muted
            />
          </div>
        );
      
      case "tts":
        return (
          <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '4px',
              padding: '0 12px'
            }}>
              {Array.from({ length: 32 }, (_, i) => {
                const barHeight = interpolate(
                  (frame + i * 2.5) % 60,
                  [0, 30, 60],
                  [20, 100, 20],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.ease) }
                );
                return (
                  <div key={i} style={{
                    flex: 1,
                    height: `${barHeight}px`,
                    background: 'rgba(255,255,255,0.85)',
                    borderRadius: '4px',
                    boxShadow: '0 0 10px rgba(255,255,255,0.4)'
                  }} />
                );
              })}
            </div>
          </div>
        );
      
      case "nanobanana":
        return (
          <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Img
              src="https://pub-f970b0ef1f2e418e8d902ba0973ff5cf.r2.dev/Jack's%20crap/nano.png"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </div>
        );
      
      case "webtools":
        return (
          <div style={{ width: '100%', height: '100%', padding: '30px', position: 'relative' }}>
            <div style={{
              width: '100%',
              height: '100%',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '3px solid rgba(255,255,255,0.25)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
            }}>
              <div style={{
                height: '50px',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 20px',
                gap: '10px',
                borderBottom: '2px solid rgba(255,255,255,0.1)'
              }}>
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#FF5F56' }} />
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#FFBD2E' }} />
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#27C93F' }} />
              </div>
              <div style={{ padding: '25px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {[
                  { width: 95, delay: 0 },
                  { width: 75, delay: 5 },
                  { width: 85, delay: 10 },
                  { width: 65, delay: 15 }
                ].map((bar, i) => {
                  const fillProgress = interpolate(
                    frame,
                    [bar.delay, bar.delay + 30],
                    [0, bar.width],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.2, 1) }
                  );
                  return (
                    <div key={i} style={{
                      width: '100%',
                      height: '24px',
                      background: 'rgba(255,255,255,0.15)',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      position: 'relative'
                    }}>
                      <div style={{
                        width: `${fillProgress}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.7) 100%)',
                        borderRadius: '6px'
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <AbsoluteFill style={{ background: gradientBg }}>
      {/* Animated headline text */}
      {frame < 80 && (
        <div style={{
          position: 'absolute',
          top: height * 0.10, // 20% from top
          left: 0,
          right: 0,
          textAlign: 'center',
          zIndex: 100
        }}>
          {/* Segment 1: "A full suite of creative AI tools" */}
          {frame < 45 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              {textSegments[0].text.split(' ').map((word, i) => {
                const anim = getWordAnimation(i, textSegments[0].startFrame);
                return (
                  <span
                    key={`seg1-${i}`}
                    style={{
                      fontSize: '80px',
                      fontWeight: '900',
                      color: 'white',
                      opacity: anim.opacity,
                      transform: `translateX(${anim.translateX}px)`,
                      filter: `blur(${anim.blur}px)`,
                      textShadow: '0 4px 20px rgba(0,0,0,0.6)',
                      fontFamily: 'Inter'
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          )}

          {/* Segment 2: "in your workflow" */}
          {frame >= 45 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              {textSegments[1].text.split(' ').map((word, i) => {
                const anim = getWordAnimation(i, textSegments[1].startFrame);
                return (
                  <span
                    key={`seg2-${i}`}
                    style={{
                      fontSize: '80px',
                      fontWeight: '900',
                      color: 'white',
                      opacity: anim.opacity,
                      transform: `translateX(${anim.translateX}px)`,
                      filter: `blur(${anim.blur}px)`,
                      textShadow: '0 4px 20px rgba(0,0,0,0.6)',
                      fontFamily: 'Inter'
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}

      {cardData.map((card, index) => {
        const pos = getCardPosition(index);
        const anim = getCardAnimation(index);

        return (
          <React.Fragment key={card.id}>
            <div
              style={{
                position: 'absolute',
                left: pos.x,
                top: pos.y,
                width: cardWidth,
                height: cardHeight,
                transform: `translate(${anim.x}px, ${anim.y}px) scale(${anim.scale})`,
                transformOrigin: 'center center',
                zIndex: anim.zIndex,
                transition: 'none',
                filter: `blur(${anim.blur}px)`
              }}
            >
              <div style={{
                width: '100%',
                height: '100%',
                background: card.bgGradient,
                borderRadius: '24px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                overflow: 'hidden',
                position: 'relative'
              }}>
                {renderCardContent(card)}
              </div>
            </div>

            {anim.titleOpacity > 0 && (
              <div style={{
                position: 'absolute',
                left: width / 2,
                top: height / 2 - (cardHeight * anim.scale) / 2 - 140,
                transform: 'translateX(-50%)',
                textAlign: 'center',
                zIndex: anim.zIndex + 1,
                pointerEvents: 'none',
                display: 'flex',
                gap: '16px'
              }}>
                {card.title.split(' ').map((word, i) => {
                  const wordStartFrame = 80 + index * 50 + i * 6;
                  const wordAnim = getWordAnimation(i, wordStartFrame);
                  return (
                    <span
                      key={`title-${i}`}
                      style={{
                        color: 'white',
                        fontSize: '80px',
                        fontWeight: '1000',
                        textShadow: '0 4px 12px rgba(0,0,0,0.8)',
                        fontFamily: 'Inter',
                        opacity: wordAnim.opacity * anim.titleOpacity,
                        transform: `translateX(${wordAnim.translateX}px)`,
                        filter: `blur(${wordAnim.blur}px)`
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

export default AIToolsShowcase;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } = window.Remotion;

const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
const easeInBack = Easing.bezier(0.36, 0, 0.66, -0.56);
const easeOut = Easing.bezier(0.25, 1.0, 0.35, 1.0);
const easeIn = Easing.bezier(0.55, 0.05, 0.68, 0.15);
const overshoot = Easing.bezier(0.34, 1.56, 0.64, 1);
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

// ---- Slot Machine Number Tick-Up ----
const SlotNumber = ({ value, progress, color = '#1A1F71', size = 18, weight = 700 }) => {
  // Parse the target value: strip non-numeric except decimal
  const prefix = value.match(/^[^0-9]*/)?.[0] || '';
  const suffix = value.match(/[^0-9]*$/)?.[0] || '';
  const numStr = value.replace(/[^0-9.]/g, '');
  const targetNum = parseFloat(numStr) || 0;
  
  // Current value based on progress (eased)
  const easedProgress = interpolate(progress, [0, 1], [0, 1], { ...cl, easing: easeOutExpo });
  const currentNum = targetNum * easedProgress;
  
  // Format with commas like original
  const formatted = currentNum >= 1000 
    ? Math.round(currentNum).toLocaleString('en-US')
    : currentNum >= 1 
      ? Math.round(currentNum).toString()
      : currentNum.toFixed(2);
  
  // Each digit gets a slight vertical offset for the "slot" feel
  const digits = (prefix + formatted + suffix).split('');
  
  return React.createElement('div', {
    style: { 
      display: 'inline-flex', alignItems: 'baseline', overflow: 'hidden',
      fontSize: size, fontWeight: weight, color, fontFamily: 'Inter',
    }
  },
    ...digits.map((char, i) => {
      const isDigit = /[0-9]/.test(char);
      // Each digit has a micro vertical bounce that settles
      const digitBounce = isDigit ? Math.sin((1 - easedProgress) * Math.PI * (3 + i * 0.5)) * (1 - easedProgress) * 8 : 0;
      return React.createElement('span', {
        key: i,
        style: {
          display: 'inline-block',
          transform: isDigit ? `translateY(${digitBounce}px)` : 'none',
          transition: 'none',
          minWidth: isDigit ? '0.55em' : undefined,
          textAlign: 'center',
        }
      }, char);
    })
  );
};

// ---- SVG Icon Components ----
const Icon = ({ path, size = 20, color = 'currentColor' }) =>
  React.createElement('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', xmlns: 'http://www.w3.org/2000/svg' },
    React.createElement('path', { d: path, fill: color })
  );

const icons = {
  dashboard: 'M4 13h6a1 1 0 001-1V4a1 1 0 00-1-1H4a1 1 0 00-1 1v8a1 1 0 001 1zm0 8h6a1 1 0 001-1v-4a1 1 0 00-1-1H4a1 1 0 00-1 1v4a1 1 0 001 1zm10 0h6a1 1 0 001-1v-8a1 1 0 00-1-1h-6a1 1 0 00-1 1v8a1 1 0 001 1zm0-18v4a1 1 0 001 1h6a1 1 0 001-1V4a1 1 0 00-1-1h-6a1 1 0 00-1 1z',
  transactions: 'M19 14V6c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zm-2 0H3V6h14v8zm-7-7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm13 0v11c0 1.1-.9 2-2 2H4v-2h17V7h2z',
  accounts: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  investments: 'M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z',
  creditCards: 'M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z',
  loans: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
  services: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.49.49 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 00-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1115.6 12 3.6 3.6 0 0112 15.6z',
  privileges: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z',
  settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.49.49 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 00-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1115.6 12 3.6 3.6 0 0112 15.6z',
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  notification: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
  money: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
  chart: 'M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z',
  trendUp: 'M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z',
  trendDown: 'M16 18l2.29-2.29-4.88-4.88-4 4L2 7.41 3.41 6l6 6 4-4 6.3 6.29L22 12v6z',
  apple: 'M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z',
  samsung: 'M17 2H7c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18H7V4h10v16z',
  tesla: 'M12 2C8.6 2 5.7 4 4.5 6.9L12 10l7.5-3.1C18.3 4 15.4 2 12 2zm0 20l-8-16h2l6 12 6-12h2l-8 16z',
  download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
};

const sidebarIconMap = {
  'Dashboard': icons.dashboard, 'Transactions': icons.transactions, 'Accounts': icons.accounts,
  'Investments': icons.investments, 'Credit Cards': icons.creditCards, 'Loans': icons.loans,
  'Services': icons.services, 'My Privileges': icons.privileges, 'Setting': icons.settings,
};

const sidebarItems = ['Dashboard', 'Transactions', 'Accounts', 'Investments', 'Credit Cards', 'Loans', 'Services', 'My Privileges', 'Setting'];

const loanData = [
  { sl: '01.', money: '$100,000', left: '$40,500', dur: '8 Months', rate: '12%', inst: '$2,000 / month' },
  { sl: '02.', money: '$500,000', left: '$250,000', dur: '36 Months', rate: '10%', inst: '$8,000 / month' },
  { sl: '03.', money: '$900,000', left: '$40,500', dur: '12 Months', rate: '12%', inst: '$5,000 / month' },
  { sl: '04.', money: '$50,000', left: '$40,500', dur: '25 Months', rate: '5%', inst: '$2,000 / month' },
  { sl: '05.', money: '$50,000', left: '$40,500', dur: '5 Months', rate: '16%', inst: '$10,000 / month' },
  { sl: '06.', money: '$80,000', left: '$25,500', dur: '14 Months', rate: '8%', inst: '$2,000 / month' },
  { sl: '07.', money: '$12,000', left: '$5,500', dur: '9 Months', rate: '13%', inst: '$500 / month' },
  { sl: '08.', money: '$160,000', left: '$100,800', dur: '3 Months', rate: '12%', inst: '$900 / month' },
];

const loanCards = [
  { label: 'Personal Loans', value: '$50,000', color: '#E8F0FE', iconColor: '#4C7CF3' },
  { label: 'Corporate Loans', value: '$100,000', color: '#FFF4E5', iconColor: '#F5A623' },
  { label: 'Business Loans', value: '$500,000', color: '#FFE8E8', iconColor: '#E8302A' },
  { label: 'Custom Loans', value: '$250,000', color: '#E8F8F0', iconColor: '#2BC48A' },
];

const txData = [
  { desc: 'Spotify Subscription', id: '#12548796', type: 'Shopping', card: '1234 ****', date: '28 Jan, 12.30 AM', amount: '-$2,500', amtColor: '#E8302A' },
  { desc: 'Freepik Sales', id: '#12548796', type: 'Transfer', card: '1234 ****', date: '25 Jan, 10.40 PM', amount: '+$750', amtColor: '#2BC48A' },
  { desc: 'Mobile Service', id: '#12548796', type: 'Service', card: '1234 ****', date: '20 Jan, 10.40 PM', amount: '-$150', amtColor: '#E8302A' },
  { desc: 'Wilson', id: '#12548796', type: 'Transfer', card: '1234 ****', date: '15 Jan, 03.29 PM', amount: '-$1050', amtColor: '#E8302A' },
  { desc: 'Emilly', id: '#12548796', type: 'Transfer', card: '1234 ****', date: '14 Jan, 10.40 PM', amount: '+$840', amtColor: '#2BC48A' },
];

const investItems = [
  { name: 'Apple Store', cat: 'E-commerce, Marketplace', val: '$54,000', ret: '+16%', retColor: '#2BC48A', bgColor: '#FFE8E8', iconPath: 'M17 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-3 18h-4v-1h4v1z' },
  { name: 'Samsung Mobile', cat: 'E-commerce, Marketplace', val: '$25,300', ret: '-4%', retColor: '#E8302A', bgColor: '#E8F0FE', iconPath: 'M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z' },
  { name: 'Tesla Motors', cat: 'Electric Vehicles', val: '$8,200', ret: '+25%', retColor: '#2BC48A', bgColor: '#FFE8F8', iconPath: 'M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.22.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z' },
];

const stockData = [
  { sl: '01.', name: 'Trivago', price: '$520', ret: '+5%', retColor: '#2BC48A' },
  { sl: '02.', name: 'Canon', price: '$480', ret: '+10%', retColor: '#2BC48A' },
  { sl: '03.', name: 'Uber Food', price: '$350', ret: '-3%', retColor: '#E8302A' },
  { sl: '04.', name: 'Nokia', price: '$940', ret: '+2%', retColor: '#2BC48A' },
  { sl: '05.', name: 'Tiktok', price: '$670', ret: '-12%', retColor: '#E8302A' },
];

// ---- Sidebar Component ----
const Sidebar = ({ activeItem, animProgress }) => {
  return React.createElement('div', {
    style: {
      width: 200,
      height: '100%',
      background: '#FFFFFF',
      borderRight: '1px solid #E8E8E8',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 0',
      flexShrink: 0,
    }
  },
    React.createElement('div', {
      style: {
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        marginBottom: 30,
        gap: 8,
      }
    },
      React.createElement('div', {
        style: {
          width: 32, height: 32, borderRadius: 8, background: '#1A1F71',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: 14, fontWeight: 700,
        }
      }, 'BD'),
      React.createElement('span', {
        style: { fontSize: 18, fontWeight: 800, color: '#1A1F71', fontFamily: 'Inter' }
      }, 'BankDash.')
    ),
    ...sidebarItems.map((item, i) => {
      const isActive = item === activeItem;
      // 9 items spread across full duration: delays 0.0 → 0.72, each 0.28 long → last finishes at 1.0
      const itemDelay = i * 0.09;
      const itemAnim = interpolate(animProgress, [itemDelay, itemDelay + 0.28], [0, 1], cl);
      return React.createElement('div', {
        key: i,
        style: {
          display: 'flex',
          alignItems: 'center',
          padding: '12px 20px',
          gap: 12,
          borderLeft: isActive ? '3px solid #4C7CF3' : '3px solid transparent',
          background: isActive ? '#F0F4FF' : 'transparent',
          opacity: itemAnim,
          transform: `translateX(${interpolate(itemAnim, [0, 1], [-20, 0], cl)}px)`,
        }
      },
        React.createElement(Icon, {
          path: sidebarIconMap[item] || icons.dashboard,
          size: 18,
          color: isActive ? '#4C7CF3' : '#B0B0B0',
        }),
        React.createElement('span', {
          style: {
            fontSize: 14, fontWeight: isActive ? 600 : 400,
            color: isActive ? '#4C7CF3' : '#888',
            fontFamily: 'Inter',
          }
        }, item)
      );
    })
  );
};

// ---- Top Bar Component ----
const TopBar = ({ title }) => {
  return React.createElement('div', {
    style: {
      height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 30px', borderBottom: '1px solid #E8E8E8', background: '#FFFFFF',
    }
  },
    React.createElement('span', {
      style: { fontSize: 22, fontWeight: 700, color: '#1A1F71', fontFamily: 'Inter' }
    }, title),
    React.createElement('div', {
      style: { display: 'flex', alignItems: 'center', gap: 16 }
    },
      React.createElement('div', {
        style: {
          padding: '6px 16px', borderRadius: 20, background: '#F5F5F5',
          fontSize: 13, color: '#999', fontFamily: 'Inter',
          display: 'flex', alignItems: 'center', gap: 6,
        }
      }, React.createElement(Icon, { path: icons.search, size: 14, color: '#999' }), ' Search for something'),
      React.createElement('div', {
        style: { width: 32, height: 32, borderRadius: '50%', background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }
      }, React.createElement(Icon, { path: icons.settings, size: 16, color: '#888' })),
      React.createElement('div', {
        style: { width: 32, height: 32, borderRadius: '50%', background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }
      }, React.createElement(Icon, { path: icons.notification, size: 16, color: '#888' })),
      React.createElement('div', {
        style: { width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #E8A87C, #D4A574)', border: '2px solid #E0E0E0' }
      })
    )
  );
};

// ---- Chrome Browser Frame ----
const ChromeFrame_4f852db6 = ({ children, url = 'https://bankdash.com' }) => {
  return React.createElement('div', {
    style: {
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      borderRadius: 12, overflow: 'hidden', background: '#FFFFFF',
      border: '1px solid #D1D5DB',
    }
  },
    // Chrome title bar
    React.createElement('div', {
      style: {
        height: 36, background: '#F1F3F4', display: 'flex', alignItems: 'center',
        padding: '0 12px', gap: 8, flexShrink: 0, borderBottom: '1px solid #D1D5DB',
      }
    },
      // Traffic lights
      React.createElement('div', { style: { display: 'flex', gap: 6, marginRight: 8 } },
        React.createElement('div', { style: { width: 12, height: 12, borderRadius: '50%', background: '#FF5F57' } }),
        React.createElement('div', { style: { width: 12, height: 12, borderRadius: '50%', background: '#FEBC2E' } }),
        React.createElement('div', { style: { width: 12, height: 12, borderRadius: '50%', background: '#28C840' } })
      ),
      // Tab
      React.createElement('div', {
        style: {
          height: 28, background: '#FFFFFF', borderRadius: '8px 8px 0 0', padding: '0 14px',
          display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#333',
          fontFamily: 'Inter', fontWeight: 500, border: '1px solid #D1D5DB', borderBottom: 'none',
        }
      },
        React.createElement('div', { style: { width: 14, height: 14, borderRadius: 3, background: '#1A1F71', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 7, fontWeight: 700 } }, 'BD'),
        'BankDash'
      ),
      React.createElement('div', { style: { fontSize: 16, color: '#999', marginLeft: 4, cursor: 'pointer' } }, '+')
    ),
    // Address bar
    React.createElement('div', {
      style: {
        height: 34, background: '#F1F3F4', display: 'flex', alignItems: 'center',
        padding: '0 12px', gap: 8, flexShrink: 0,
      }
    },
      // Nav buttons
      React.createElement('div', { style: { display: 'flex', gap: 6, alignItems: 'center' } },
        React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: '#999' },
          React.createElement('path', { d: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z' })
        ),
        React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: '#CCC' },
          React.createElement('path', { d: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z' })
        ),
        React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: '#999' },
          React.createElement('path', { d: 'M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z' })
        )
      ),
      // URL bar
      React.createElement('div', {
        style: {
          flex: 1, height: 26, borderRadius: 13, background: '#FFFFFF',
          display: 'flex', alignItems: 'center', padding: '0 12px', gap: 6,
          border: '1px solid #DADCE0', fontSize: 12, color: '#333',
          fontFamily: 'Inter',
        }
      },
        React.createElement('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: '#999' },
          React.createElement('path', { d: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z' })
        ),
        url
      )
    ),
    // Content area
    React.createElement('div', {
      style: { flex: 1, overflow: 'hidden' }
    }, children)
  );
};

// ---- Loans Dashboard ----
const LoansDashboard = ({ animProgress }) => {
  return React.createElement(ChromeFrame_4f852db6, { url: 'https://bankdash.com/loans' },
    React.createElement('div', {
      style: {
        width: '100%', height: '100%', display: 'flex', background: '#F5F7FA',
        fontFamily: 'Inter', overflow: 'hidden',
      }
    },
      React.createElement(Sidebar, { activeItem: 'Loans', animProgress }),
    React.createElement('div', {
      style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
    },
      React.createElement(TopBar, { title: 'Loans' }),
      React.createElement('div', {
        style: { flex: 1, padding: 24, overflow: 'hidden' }
      },
        // Loan type cards
        React.createElement('div', {
          style: { display: 'flex', gap: 16, marginBottom: 24 }
        },
          ...loanCards.map((card, i) => {
            // 4 cards spread across FULL range: delays 0.0, 0.17, 0.34, 0.51 — each 0.49 long → last finishes at 1.0
            const delay = i * 0.17;
            const cardAnim = interpolate(animProgress, [delay, delay + 0.49], [0, 1], cl);
            return React.createElement('div', {
              key: i,
              style: {
                flex: 1, padding: '16px 20px', borderRadius: 16, background: '#FFFFFF',
                border: '1px solid #E8E8E8', display: 'flex', alignItems: 'center', gap: 14,
                opacity: cardAnim,
                transform: `translateY(${interpolate(cardAnim, [0, 1], [12, 0], cl)}px) scale(${interpolate(cardAnim, [0, 1], [0.95, 1], cl)})`,
              }
            },
              React.createElement('div', {
                style: {
                  width: 44, height: 44, borderRadius: '50%', background: card.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }
              }, React.createElement(Icon, { path: icons.money, size: 22, color: card.iconColor })),
              React.createElement('div', {},
                React.createElement('div', { style: { fontSize: 12, color: '#888', marginBottom: 2 } }, card.label),
                React.createElement(SlotNumber, { value: card.value, progress: cardAnim, color: '#1A1F71', size: 18, weight: 700 })
              )
            );
          })
        ),
        // Active Loans Table
        React.createElement('div', {
          style: { background: '#FFFFFF', borderRadius: 16, padding: 24, border: '1px solid #E8E8E8' }
        },
          React.createElement('div', {
            style: { fontSize: 18, fontWeight: 700, color: '#1A1F71', marginBottom: 16 }
          }, 'Active Loans Overview'),
          // Table header
          React.createElement('div', {
            style: {
              display: 'grid', gridTemplateColumns: '60px 1fr 1fr 1fr 1fr 1fr 80px',
              padding: '10px 0', borderBottom: '1px solid #E8E8E8', gap: 8,
            }
          },
            ...['SL No', 'Loan Money', 'Left to repay', 'Duration', 'Interest rate', 'Installment', 'Repay'].map((h, i) =>
              React.createElement('span', { key: i, style: { fontSize: 12, color: '#8B8FAE', fontWeight: 500 } }, h)
            )
          ),
          // Table rows
          ...loanData.map((row, i) => {
            // 8 rows: stagger until frame 60 (progress 0.75). delays 0.15→0.535, each 0.215 long → last finishes at 0.75
            const rowDelay = 0.15 + i * 0.055;
            const rowAnim = interpolate(animProgress, [rowDelay, rowDelay + 0.215], [0, 1], cl);
            return React.createElement('div', {
              key: i,
              style: {
                display: 'grid', gridTemplateColumns: '60px 1fr 1fr 1fr 1fr 1fr 80px',
                padding: '12px 0', borderBottom: '1px solid #F0F0F0', gap: 8,
                opacity: rowAnim,
                transform: `translateY(${interpolate(rowAnim, [0, 1], [8, 0], cl)}px)`,
              }
            },
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.sl),
              React.createElement(SlotNumber, { value: row.money, progress: rowAnim, color: '#333', size: 13, weight: 400 }),
              React.createElement(SlotNumber, { value: row.left, progress: rowAnim, color: '#333', size: 13, weight: 400 }),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.dur),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.rate),
              React.createElement(SlotNumber, { value: row.inst, progress: rowAnim, color: '#333', size: 13, weight: 400 }),
              React.createElement('div', {
                style: {
                  padding: '4px 12px', borderRadius: 16, border: '1px solid #CCC',
                  fontSize: 12, textAlign: 'center', color: '#333',
                }
              }, 'Repay')
            );
          }),
          // Total row — finishes at frame 60 (progress 0.75)
          (() => {
            const totalAnim = interpolate(animProgress, [0.6, 0.75], [0, 1], cl);
            return React.createElement('div', {
              style: {
                display: 'grid', gridTemplateColumns: '60px 1fr 1fr 1fr 1fr 1fr 80px',
                padding: '12px 0', gap: 8, opacity: totalAnim,
              }
            },
              React.createElement('span', { style: { fontSize: 13, color: '#E8302A', fontWeight: 600 } }, 'Total'),
              React.createElement(SlotNumber, { value: '$125,000', progress: totalAnim, color: '#E8302A', size: 13, weight: 600 }),
              React.createElement(SlotNumber, { value: '$750,000', progress: totalAnim, color: '#E8302A', size: 13, weight: 600 }),
              React.createElement('span', {}),
              React.createElement('span', {}),
              React.createElement(SlotNumber, { value: '$50,000 / month', progress: totalAnim, color: '#E8302A', size: 13, weight: 600 }),
              React.createElement('span', {})
            );
          })()
        )
      )
    )
    )
  );
};

// ---- Transactions Dashboard ----
const TransactionsDashboard = ({ animProgress }) => {
  const barHeights = [40, 50, 35, 55, 90, 70];
  const barLabels = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
  return React.createElement(ChromeFrame_4f852db6, { url: 'https://bankdash.com/transactions' },
    React.createElement('div', {
      style: {
        width: '100%', height: '100%', display: 'flex', background: '#F5F7FA',
        fontFamily: 'Inter', overflow: 'hidden',
      }
    },
      React.createElement(Sidebar, { activeItem: 'Transactions', animProgress }),
    React.createElement('div', {
      style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
    },
      React.createElement(TopBar, { title: 'Transactions' }),
      React.createElement('div', {
        style: { flex: 1, padding: 24, overflow: 'hidden' }
      },
        // Cards section
        React.createElement('div', {
          style: { display: 'flex', gap: 20, marginBottom: 24 }
        },
          // My Cards
          React.createElement('div', { style: { flex: 2 } },
            React.createElement('div', {
              style: { display: 'flex', justifyContent: 'space-between', marginBottom: 12 }
            },
              React.createElement('span', { style: { fontSize: 18, fontWeight: 700, color: '#1A1F71' } }, 'My Cards'),
              React.createElement('span', { style: { fontSize: 13, color: '#4C7CF3' } }, '+ Add Card')
            ),
            React.createElement('div', { style: { display: 'flex', gap: 16 } },
              // Blue card
              React.createElement('div', {
                style: {
                  flex: 1, height: 170, borderRadius: 16,
                  background: 'linear-gradient(135deg, #4C7CF3, #2B3FDB)',
                  padding: 20, color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                  opacity: interpolate(animProgress, [0.05, 0.35], [0, 1], cl),
                  transform: `translateY(${interpolate(animProgress, [0.05, 0.35], [20, 0], cl)}px)`,
                }
              },
                React.createElement('div', {},
                  React.createElement('div', { style: { fontSize: 11, opacity: 0.7 } }, 'Balance'),
                  React.createElement(SlotNumber, { value: '$5,756', progress: interpolate(animProgress, [0.05, 0.35], [0, 1], cl), color: '#FFFFFF', size: 22, weight: 700 })
                ),
                React.createElement('div', { style: { display: 'flex', gap: 40 } },
                  React.createElement('div', {},
                    React.createElement('div', { style: { fontSize: 9, opacity: 0.6 } }, 'CARD HOLDER'),
                    React.createElement('div', { style: { fontSize: 12, fontWeight: 500 } }, 'Eddy Cusuma')
                  ),
                  React.createElement('div', {},
                    React.createElement('div', { style: { fontSize: 9, opacity: 0.6 } }, 'VALID THRU'),
                    React.createElement('div', { style: { fontSize: 12, fontWeight: 500 } }, '12/22')
                  )
                ),
                React.createElement('div', { style: { fontSize: 14, letterSpacing: 2 } }, '3778 **** **** 1234')
              ),
              // White card
              React.createElement('div', {
                style: {
                  flex: 1, height: 170, borderRadius: 16,
                  background: '#FFFFFF', border: '1px solid #E0E0E0',
                  padding: 20, color: '#1A1F71', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                  opacity: interpolate(animProgress, [0.15, 0.45], [0, 1], cl),
                  transform: `translateY(${interpolate(animProgress, [0.15, 0.45], [20, 0], cl)}px)`,
                }
              },
                React.createElement('div', {},
                  React.createElement('div', { style: { fontSize: 11, color: '#888' } }, 'Balance'),
                  React.createElement(SlotNumber, { value: '$5,756', progress: interpolate(animProgress, [0.15, 0.45], [0, 1], cl), color: '#1A1F71', size: 22, weight: 700 })
                ),
                React.createElement('div', { style: { display: 'flex', gap: 40 } },
                  React.createElement('div', {},
                    React.createElement('div', { style: { fontSize: 9, color: '#888' } }, 'CARD HOLDER'),
                    React.createElement('div', { style: { fontSize: 12, fontWeight: 500 } }, 'Eddy Cusuma')
                  ),
                  React.createElement('div', {},
                    React.createElement('div', { style: { fontSize: 9, color: '#888' } }, 'VALID THRU'),
                    React.createElement('div', { style: { fontSize: 12, fontWeight: 500 } }, '12/22')
                  )
                ),
                React.createElement('div', { style: { fontSize: 14, letterSpacing: 2, color: '#333' } }, '3778 **** **** 1234')
              )
            )
          ),
          // My Expense chart
          React.createElement('div', { style: { flex: 1 } },
            React.createElement('span', { style: { fontSize: 18, fontWeight: 700, color: '#1A1F71', display: 'block', marginBottom: 12 } }, 'My Expense'),
            React.createElement('div', {
              style: {
                background: '#FFFFFF', borderRadius: 16, padding: '16px 12px', height: 170,
                border: '1px solid #E8E8E8', display: 'flex', alignItems: 'flex-end', gap: 12,
                justifyContent: 'space-evenly',
              }
            },
              ...barHeights.map((h, i) => {
                const barAnim = interpolate(animProgress, [0.25 + i * 0.1, 0.55 + i * 0.1], [0, 1], cl);
                return React.createElement('div', {
                  key: i,
                  style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }
                },
                  React.createElement('div', {
                    style: {
                      width: '100%', height: h * barAnim * 1.2,
                      borderRadius: 6,
                      background: i === 4 ? '#00D2C6' : '#E0E8F0',
                    }
                  }),
                  React.createElement('span', { style: { fontSize: 9, color: '#888' } }, barLabels[i])
                );
              })
            )
          )
        ),
        // Recent Transactions table
        React.createElement('div', {
          style: { background: '#FFFFFF', borderRadius: 16, padding: 24, border: '1px solid #E8E8E8' }
        },
          React.createElement('div', { style: { fontSize: 18, fontWeight: 700, color: '#1A1F71', marginBottom: 12 } }, 'Recent Transactions'),
          React.createElement('div', { style: { display: 'flex', gap: 24, marginBottom: 16, borderBottom: '2px solid #E8E8E8', paddingBottom: 8 } },
            React.createElement('span', { style: { fontSize: 13, color: '#4C7CF3', fontWeight: 600, borderBottom: '2px solid #4C7CF3', paddingBottom: 6 } }, 'All Transactions'),
            React.createElement('span', { style: { fontSize: 13, color: '#888' } }, 'Income'),
            React.createElement('span', { style: { fontSize: 13, color: '#888' } }, 'Expense')
          ),
          React.createElement('div', {
            style: { display: 'grid', gridTemplateColumns: '1.5fr 1fr 0.8fr 0.8fr 1.2fr 0.8fr 0.8fr', padding: '8px 0', borderBottom: '1px solid #E8E8E8' }
          },
            ...['Description', 'Transaction ID', 'Type', 'Card', 'Date', 'Amount', 'Receipt'].map((h, i) =>
              React.createElement('span', { key: i, style: { fontSize: 12, color: '#8B8FAE', fontWeight: 500 } }, h)
            )
          ),
          ...txData.map((row, i) => {
            // 5 rows stagger until frame 160 (progress ~0.766). delays 0.15→0.55, each 0.22 long → last finishes at 0.77
            const rowAnim = interpolate(animProgress, [0.15 + i * 0.1, 0.37 + i * 0.1], [0, 1], cl);
            return React.createElement('div', {
              key: i,
              style: {
                display: 'grid', gridTemplateColumns: '1.5fr 1fr 0.8fr 0.8fr 1.2fr 0.8fr 0.8fr',
                padding: '10px 0', borderBottom: '1px solid #F0F0F0',
                opacity: rowAnim,
              }
            },
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.desc),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.id),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.type),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.card),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.date),
              React.createElement(SlotNumber, { value: row.amount, progress: rowAnim, color: row.amtColor, size: 13, weight: 600 }),
              React.createElement('div', {
                style: { padding: '3px 10px', borderRadius: 14, border: '1px solid #CCC', fontSize: 11, textAlign: 'center', color: '#333', width: 'fit-content' }
              }, 'Download')
            );
          })
        )
      )
    )
    )
  );
};

// ---- Investments Dashboard ----
const InvestmentsDashboard = ({ animProgress }) => {
  const chartPoints = [5, 20, 15, 28, 33, 22, 30];
  const chartYears = ['2016', '2017', '2018', '2019', '2020', '2021'];
  return React.createElement(ChromeFrame_4f852db6, { url: 'https://bankdash.com/investments' },
    React.createElement('div', {
      style: {
        width: '100%', height: '100%', display: 'flex', background: '#F5F7FA',
        fontFamily: 'Inter', overflow: 'hidden',
      }
    },
      React.createElement(Sidebar, { activeItem: 'Investments', animProgress }),
    React.createElement('div', {
      style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
    },
      React.createElement(TopBar, { title: 'Investments' }),
      React.createElement('div', {
        style: { flex: 1, padding: 24, overflow: 'hidden' }
      },
        // Top stats
        React.createElement('div', { style: { display: 'flex', gap: 16, marginBottom: 20 } },
          ...[
            { label: 'Total Invested Amount', value: '$150,000', color: '#FFE8D6', iconColor: '#F5A623', iconPath: icons.money },
            { label: 'Number of Investments', value: '1,250', color: '#FFE0E8', iconColor: '#E8302A', iconPath: icons.chart },
            { label: 'Rate of Return', value: '+5.80%', color: '#E0F0FF', iconColor: '#4C7CF3', iconPath: icons.trendUp },
          ].map((stat, i) => {
            // 3 stats spread wider — animate slowly across the full visible range
            const sAnim = interpolate(animProgress, [0.05 + i * 0.15, 0.05 + i * 0.15 + 0.35], [0, 1], cl);
            return React.createElement('div', {
              key: i,
              style: {
                flex: 1, padding: '16px 20px', borderRadius: 16, background: '#FFFFFF',
                border: '1px solid #E8E8E8', display: 'flex', alignItems: 'center', gap: 14,
                opacity: sAnim, transform: `translateY(${interpolate(sAnim, [0, 1], [10, 0], cl)}px) scale(${interpolate(sAnim, [0, 1], [0.95, 1], cl)})`,
              }
            },
              React.createElement('div', {
                style: { width: 44, height: 44, borderRadius: '50%', background: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }
              }, React.createElement(Icon, { path: stat.iconPath, size: 22, color: stat.iconColor })),
              React.createElement('div', {},
                React.createElement('div', { style: { fontSize: 12, color: '#888' } }, stat.label),
                React.createElement(SlotNumber, { value: stat.value, progress: sAnim, color: '#1A1F71', size: 20, weight: 700 })
              )
            );
          })
        ),
        // Charts row
        React.createElement('div', { style: { display: 'flex', gap: 16, marginBottom: 20 } },
          ...[
            { title: 'Yearly Total Investment', lineColor: '#F5A623' },
            { title: 'Monthly Revenue', lineColor: '#00D2C6' },
          ].map((chart, ci) => {
            return React.createElement('div', {
              key: ci,
              style: { flex: 1, background: '#FFFFFF', borderRadius: 16, padding: 20, border: '1px solid #E8E8E8' }
            },
              React.createElement('div', { style: { fontSize: 16, fontWeight: 700, color: '#1A1F71', marginBottom: 12 } }, chart.title),
              React.createElement('svg', {
                viewBox: '0 0 400 150', style: { width: '100%', height: 140 }
              },
                // Grid lines
                ...[0, 30, 60, 90, 120].map((y, i) =>
                  React.createElement('line', { key: 'g' + i, x1: 10, y1: y + 5, x2: 395, y2: y + 5, stroke: '#E8E8E8', strokeWidth: 0.5, strokeDasharray: '3,3' })
                ),
                // Fill area under line — stretches to frame 280 (progress ~0.98)
                React.createElement('polygon', {
                  points: `10,135 ${chartPoints.map((p, i) => `${10 + i * 65},${130 - p * 3.5}`).join(' ')} ${10 + 6 * 65},135`,
                  fill: chart.lineColor, opacity: 0.08 * interpolate(animProgress, [0.1, 0.97], [0, 1], cl),
                }),
                // Line — draws slowly from frame 190 all the way to frame 280
                React.createElement('polyline', {
                  points: chartPoints.map((p, i) => `${10 + i * 65},${130 - p * 3.5}`).join(' '),
                  fill: 'none', stroke: chart.lineColor, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round',
                  strokeDasharray: 600,
                  strokeDashoffset: interpolate(animProgress, [0.1, 0.97], [600, 0], cl),
                }),
                // Dots — spread across full duration to frame 280
                ...chartPoints.map((p, i) => {
                  const dotAnim = interpolate(animProgress, [0.15 + i * 0.12, 0.4 + i * 0.12], [0, 1], cl);
                  return React.createElement('circle', {
                    key: 'd' + i, cx: 10 + i * 65, cy: 130 - p * 3.5, r: 4 * dotAnim,
                    fill: '#FFFFFF', stroke: chart.lineColor, strokeWidth: 2,
                  });
                }),
                // X labels
                ...chartYears.map((yr, i) =>
                  React.createElement('text', { key: 'l' + i, x: 10 + i * 78, y: 147, fontSize: 9, fill: '#888', textAnchor: 'middle' }, yr)
                )
              )
            );
          })
        ),
        // Bottom row
        React.createElement('div', { style: { display: 'flex', gap: 16 } },
          // My Investment
          React.createElement('div', {
            style: { flex: 1, background: '#FFFFFF', borderRadius: 16, padding: 20, border: '1px solid #E8E8E8' }
          },
            React.createElement('div', { style: { fontSize: 16, fontWeight: 700, color: '#1A1F71', marginBottom: 12 } }, 'My Investment'),
            ...investItems.map((item, i) => {
              // 3 items spread wider — last finishes near frame 280 (progress ~0.98)
              const iAnim = interpolate(animProgress, [0.3 + i * 0.2, 0.6 + i * 0.2], [0, 1], cl);
              return React.createElement('div', {
                key: i,
                style: {
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                  borderBottom: i < 2 ? '1px solid #F0F0F0' : 'none',
                  opacity: iAnim,
                }
              },
                React.createElement('div', {
                  style: { width: 36, height: 36, borderRadius: 10, background: item.bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }
                }, React.createElement(Icon, { path: item.iconPath, size: 18, color: '#555' })),
                React.createElement('div', { style: { flex: 1 } },
                  React.createElement('div', { style: { fontSize: 13, fontWeight: 600, color: '#333' } }, item.name),
                  React.createElement('div', { style: { fontSize: 11, color: '#888' } }, item.cat)
                ),
                React.createElement('div', { style: { textAlign: 'right' } },
                  React.createElement(SlotNumber, { value: item.val, progress: iAnim, color: '#333', size: 13, weight: 600 }),
                  React.createElement(SlotNumber, { value: item.ret, progress: iAnim, color: item.retColor, size: 11, weight: 600 })
                )
              );
            })
          ),
          // Trending Stock
          React.createElement('div', {
            style: { flex: 1, background: '#FFFFFF', borderRadius: 16, padding: 20, border: '1px solid #E8E8E8' }
          },
            React.createElement('div', { style: { fontSize: 16, fontWeight: 700, color: '#1A1F71', marginBottom: 12 } }, 'Trending Stock'),
            React.createElement('div', {
              style: { display: 'grid', gridTemplateColumns: '40px 1fr 80px 60px', padding: '8px 0', borderBottom: '1px solid #E8E8E8' }
            },
              ...['SL No', 'Name', 'Price', 'Return'].map((h, i) =>
                React.createElement('span', { key: i, style: { fontSize: 11, color: '#8B8FAE', fontWeight: 500 } }, h)
              )
            ),
            ...stockData.map((s, i) => {
              // 5 stock rows spread wider — last finishes near frame 280 (progress ~0.98)
              const sAnim = interpolate(animProgress, [0.4 + i * 0.1, 0.65 + i * 0.1], [0, 1], cl);
              return React.createElement('div', {
                key: i,
                style: {
                  display: 'grid', gridTemplateColumns: '40px 1fr 80px 60px', padding: '8px 0',
                  borderBottom: i < 4 ? '1px solid #F0F0F0' : 'none',
                  opacity: sAnim,
                }
              },
                React.createElement('span', { style: { fontSize: 12, color: '#333' } }, s.sl),
                React.createElement('span', { style: { fontSize: 12, color: '#333' } }, s.name),
                React.createElement(SlotNumber, { value: s.price, progress: sAnim, color: '#333', size: 12, weight: 400 }),
                React.createElement(SlotNumber, { value: s.ret, progress: sAnim, color: s.retColor, size: 12, weight: 600 })
              );
            })
          )
        )
      )
    )
    )
  );
};

// ---- Main Component ----
const SaasMotionShowcase_0 = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // ── Background gradient that NEVER stops moving ──
  const bgAngle = interpolate(frame, [0, 300], [120, 180], cl);
  const bgShift = Math.sin(frame * 0.015) * 8;
  const gradientBg = `linear-gradient(${bgAngle + bgShift}deg, #87CEEB, #4A90D9, #5B8DEF, #60A5FA)`;

  // Global perpetual motion oscillators — everything uses these
  const sin1 = Math.sin(frame * 0.025);
  const sin2 = Math.sin(frame * 0.018 + 1.2);
  const sin3 = Math.sin(frame * 0.032 + 0.7);
  const cos1 = Math.cos(frame * 0.022);

  // ──────────────────────────────────────────────────────────────
  // SEGMENT 1: Loans Dashboard (frames 0–100)
  // CONTINUOUS MOTION: scale drifts up, X drifts left, Y oscillates, rotation breathes
  // ──────────────────────────────────────────────────────────────
  const s1Scale = interpolate(frame, [0, 100], [0.95, 1.12], { ...cl, easing: easeOut });
  const s1DriftX = interpolate(frame, [0, 100], [120, -80], { ...cl, easing: easeOut });
  const s1DriftY = sin1 * 6 + sin2 * 4; // perpetual vertical float
  const s1RotY = interpolate(frame, [0, 60], [-22, -15], { ...cl, easing: easeOut }) + sin3 * 1.5; // continuous rotation wobble
  const s1RotX = 5 + cos1 * 1.5; // never static
  // Exit: whiplash acceleration
  const s1ExitX = interpolate(frame, [85, 100], [0, -2200], { ...cl, easing: easeInBack });
  const s1Blur = interpolate(frame, [85, 100], [0, 40], cl);
  const s1Opacity = interpolate(frame, [90, 100], [1, 0], cl);
  const s1FinalX = frame < 85 ? s1DriftX : s1DriftX + s1ExitX;
  const s1AnimProgress = interpolate(frame, [0, 80], [0, 1], { ...cl, easing: easeOutExpo });

  // Text Segment 1 — titles now track UI, no separate motion needed
  const t1O = interpolate(frame, [5, 18], [0, 1], cl);

  // ──────────────────────────────────────────────────────────────
  // SEGMENT 2: Transactions Dashboard (frames 88–200)
  // CONTINUOUS: scale pulses, X drifts, rotateX eases then wobbles
  // ──────────────────────────────────────────────────────────────
  const s2f = frame - 88; // local frame
  const s2EntryX = interpolate(frame, [88, 125], [1200, 0], { ...cl, easing: easeOutExpo });
  const s2DriftX = frame > 125 ? sin2 * 12 : 0; // gentle horizontal sway after entry
  const s2RotateX = interpolate(frame, [88, 145], [30, 2], { ...cl, easing: easeOutExpo }) + sin1 * 1.5; // never reaches 0 — always wobbling
  const s2Scale = interpolate(frame, [88, 155], [1.35, 1.0], { ...cl, easing: easeOutExpo });
  const s2PulseScale = s2Scale + sin3 * 0.015; // perpetual scale pulse
  const s2DriftY = sin1 * 6 + sin2 * 4; // perpetual vertical bob
  // Exit: fly toward camera
  const s2ExitScale = interpolate(frame, [185, 200], [0, 0.8], { ...cl, easing: easeIn });
  const s2ExitO = interpolate(frame, [185, 200], [1, 0], cl);
  const s2FinalScale = frame < 185 ? s2PulseScale : s2PulseScale + s2ExitScale;
  const s2Visible = frame >= 88 && frame <= 200;
  const s2AnimProgress = interpolate(frame, [88, 182], [0, 1], { ...cl, easing: easeOutExpo });

  // Text Segment 2 — titles track UI, no separate motion
  const t2O = interpolate(frame, [93, 108], [0, 1], cl);

  // ──────────────────────────────────────────────────────────────
  // SEGMENT 3: Investments Dashboard (frames 190–300)
  // CONTINUOUS: gentle Y float, rotateY sway, scale breathe
  // ──────────────────────────────────────────────────────────────
  const s3EntryY = interpolate(frame, [190, 230], [800, 0], { ...cl, easing: easeOutExpo });
  const s3DriftY = frame > 230 ? sin1 * 6 + sin2 * 4 : s3EntryY; // never still after landing
  const s3FinalY = frame <= 230 ? s3EntryY : s3DriftY;
  const s3RotateY = sin3 * 2.5 + cos1 * 1.5; // continuous gentle sway
  const s3Scale = interpolate(frame, [190, 235], [0.9, 1.0], { ...cl, easing: easeOutExpo });
  const s3PulseScale = s3Scale + sin2 * 0.012; // perpetual scale breathing
  const s3ExitO = interpolate(frame, [285, 300], [1, 0], cl);
  const s3Visible = frame >= 190;
  const s3AnimProgress = interpolate(frame, [190, 282], [0, 1], { ...cl, easing: easeOutExpo });

  // Text Segment 3 — titles track UI, no separate motion
  const t3O = interpolate(frame, [195, 210], [0, 1], cl);
  const s3ExitTextO = interpolate(frame, [280, 295], [1, 0], cl);

  return React.createElement(AbsoluteFill, {
    style: {
      background: gradientBg,
      perspective: 2000,
      overflow: 'hidden',
    }
  },
    // Vignette overlay
    React.createElement('div', {
      style: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.15) 100%)',
        zIndex: 100, pointerEvents: 'none',
      }
    }),

    // ── SEGMENT 1: Loans — Title + Dashboard move as ONE unit ──
    frame <= 100 ? React.createElement('div', {
      style: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 10,
      }
    },
      // Outer transform container — BOTH title and dashboard share these physics
      React.createElement('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          width: '75%',
          transform: `translateX(${s1FinalX}px) translateY(${s1DriftY}px) rotateY(${s1RotY}deg) rotateX(${s1RotX}deg) scale(${s1Scale * 0.85})`,
          filter: `blur(${s1Blur}px)`,
          opacity: s1Opacity,
          willChange: 'transform, opacity, filter',
          transformStyle: 'preserve-3d',
        }
      },
        // Title — sits above the dashboard, moves with it
        React.createElement('div', {
          style: {
            textAlign: 'center', whiteSpace: 'nowrap',
            marginBottom: 24, opacity: t1O,
          }
        },
          React.createElement('div', {
            style: {
              fontSize: 72, fontWeight: 900, color: 'white', fontFamily: 'Inter',
              textShadow: '0 4px 30px rgba(0,0,0,0.35)',
              lineHeight: 1.1,
            }
          }, 'Manage Your Loan Portfolio')
        ),
        // Dashboard
        React.createElement('div', {
          style: {
            width: '100%', borderRadius: 16,
            boxShadow: '0 30px 80px rgba(0,0,0,0.4), 0 8px 30px rgba(0,0,0,0.25)',
            overflow: 'hidden',
          }
        },
          React.createElement(LoansDashboard, { animProgress: s1AnimProgress })
        )
      )
    ) : null,

    // ── SEGMENT 2: Transactions — Title + Dashboard move as ONE unit ──
    s2Visible ? React.createElement('div', {
      style: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 20,
      }
    },
      // Outer transform container — shared physics
      React.createElement('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          width: '75%',
          transform: `translateX(${s2EntryX + s2DriftX}px) translateY(${s2DriftY}px) rotateX(${s2RotateX}deg) scale(${s2FinalScale * 0.85})`,
          opacity: frame < 185 ? 1 : s2ExitO,
          willChange: 'transform, opacity, filter',
          transformStyle: 'preserve-3d',
        }
      },
        // Title — moves with the dashboard
        React.createElement('div', {
          style: {
            textAlign: 'center', whiteSpace: 'nowrap',
            marginBottom: 24, opacity: t2O,
          }
        },
          React.createElement('div', {
            style: {
              fontSize: 72, fontWeight: 800, color: 'white', fontFamily: 'Inter',
              textShadow: '0 4px 30px rgba(0,0,0,0.35)',
            }
          }, 'Track Every Transaction')
        ),
        // Dashboard
        React.createElement('div', {
          style: {
            width: '100%', borderRadius: 16,
            boxShadow: '0 30px 80px rgba(0,0,0,0.4), 0 8px 30px rgba(0,0,0,0.25)',
            overflow: 'hidden',
          }
        },
          React.createElement(TransactionsDashboard, { animProgress: s2AnimProgress })
        )
      )
    ) : null,

    // ── SEGMENT 3: Investments — Title + Dashboard move as ONE unit ──
    s3Visible ? React.createElement('div', {
      style: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 30,
        overflow: 'hidden',
      }
    },
      // Outer transform container — shared physics
      React.createElement('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          width: '75%',
          transform: `translateY(${s3FinalY}px) rotateY(${s3RotateY}deg) scale(${s3PulseScale * 0.85})`,
          opacity: s3ExitO,
          willChange: 'transform, opacity, filter',
          transformStyle: 'preserve-3d',
        }
      },
        // Title — moves with the dashboard
        React.createElement('div', {
          style: {
            textAlign: 'center', whiteSpace: 'nowrap',
            marginBottom: 24, opacity: t3O * s3ExitTextO,
          }
        },
          React.createElement('div', {
            style: {
              fontSize: 72, fontWeight: 900, color: 'white', fontFamily: 'Inter',
              textShadow: '0 4px 30px rgba(0,0,0,0.35)',
              lineHeight: 1.1,
            }
          }, 'Investment Insights At a Glance')
        ),
        // Dashboard
        React.createElement('div', {
          style: {
            width: '100%', borderRadius: 16,
            boxShadow: '0 30px 80px rgba(0,0,0,0.4), 0 8px 30px rgba(0,0,0,0.25)',
            overflow: 'hidden',
          }
        },
          React.createElement(InvestmentsDashboard, { animProgress: s3AnimProgress })
        )
      )
    ) : null
  );
};

export default SaasMotionShowcase_0;
export const durationInFrames_0 = 300;
export const durationInFrames = durationInFrames_0;

const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } = window.Remotion;

const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
const easeInBack = Easing.bezier(0.36, 0, 0.66, -0.56);
const easeOut = Easing.bezier(0.25, 1.0, 0.35, 1.0);
const easeIn = Easing.bezier(0.55, 0.05, 0.68, 0.15);
const overshoot = Easing.bezier(0.34, 1.56, 0.64, 1);
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

// ---- Slot Machine Number Tick-Up ----
const SlotNumber = ({ value, progress, color = '#1A1F71', size = 18, weight = 700 }) => {
  // Parse the target value: strip non-numeric except decimal
  const prefix = value.match(/^[^0-9]*/)?.[0] || '';
  const suffix = value.match(/[^0-9]*$/)?.[0] || '';
  const numStr = value.replace(/[^0-9.]/g, '');
  const targetNum = parseFloat(numStr) || 0;
  
  // Current value based on progress (eased)
  const easedProgress = interpolate(progress, [0, 1], [0, 1], { ...cl, easing: easeOutExpo });
  const currentNum = targetNum * easedProgress;
  
  // Format with commas like original
  const formatted = currentNum >= 1000 
    ? Math.round(currentNum).toLocaleString('en-US')
    : currentNum >= 1 
      ? Math.round(currentNum).toString()
      : currentNum.toFixed(2);
  
  // Each digit gets a slight vertical offset for the "slot" feel
  const digits = (prefix + formatted + suffix).split('');
  
  return React.createElement('div', {
    style: { 
      display: 'inline-flex', alignItems: 'baseline', overflow: 'hidden',
      fontSize: size, fontWeight: weight, color, fontFamily: 'Inter',
    }
  },
    ...digits.map((char, i) => {
      const isDigit = /[0-9]/.test(char);
      // Each digit has a micro vertical bounce that settles
      const digitBounce = isDigit ? Math.sin((1 - easedProgress) * Math.PI * (3 + i * 0.5)) * (1 - easedProgress) * 8 : 0;
      return React.createElement('span', {
        key: i,
        style: {
          display: 'inline-block',
          transform: isDigit ? `translateY(${digitBounce}px)` : 'none',
          transition: 'none',
          minWidth: isDigit ? '0.55em' : undefined,
          textAlign: 'center',
        }
      }, char);
    })
  );
};

// ---- SVG Icon Components ----
const Icon = ({ path, size = 20, color = 'currentColor' }) =>
  React.createElement('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', xmlns: 'http://www.w3.org/2000/svg' },
    React.createElement('path', { d: path, fill: color })
  );

const icons = {
  dashboard: 'M4 13h6a1 1 0 001-1V4a1 1 0 00-1-1H4a1 1 0 00-1 1v8a1 1 0 001 1zm0 8h6a1 1 0 001-1v-4a1 1 0 00-1-1H4a1 1 0 00-1 1v4a1 1 0 001 1zm10 0h6a1 1 0 001-1v-8a1 1 0 00-1-1h-6a1 1 0 00-1 1v8a1 1 0 001 1zm0-18v4a1 1 0 001 1h6a1 1 0 001-1V4a1 1 0 00-1-1h-6a1 1 0 00-1 1z',
  transactions: 'M19 14V6c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zm-2 0H3V6h14v8zm-7-7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm13 0v11c0 1.1-.9 2-2 2H4v-2h17V7h2z',
  accounts: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  investments: 'M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z',
  creditCards: 'M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z',
  loans: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
  services: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.49.49 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 00-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1115.6 12 3.6 3.6 0 0112 15.6z',
  privileges: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z',
  settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.49.49 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 00-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1115.6 12 3.6 3.6 0 0112 15.6z',
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  notification: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
  money: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
  chart: 'M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z',
  trendUp: 'M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z',
  trendDown: 'M16 18l2.29-2.29-4.88-4.88-4 4L2 7.41 3.41 6l6 6 4-4 6.3 6.29L22 12v6z',
  apple: 'M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z',
  samsung: 'M17 2H7c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18H7V4h10v16z',
  tesla: 'M12 2C8.6 2 5.7 4 4.5 6.9L12 10l7.5-3.1C18.3 4 15.4 2 12 2zm0 20l-8-16h2l6 12 6-12h2l-8 16z',
  download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
};

const sidebarIconMap = {
  'Dashboard': icons.dashboard, 'Transactions': icons.transactions, 'Accounts': icons.accounts,
  'Investments': icons.investments, 'Credit Cards': icons.creditCards, 'Loans': icons.loans,
  'Services': icons.services, 'My Privileges': icons.privileges, 'Setting': icons.settings,
};

const sidebarItems = ['Dashboard', 'Transactions', 'Accounts', 'Investments', 'Credit Cards', 'Loans', 'Services', 'My Privileges', 'Setting'];

const loanData = [
  { sl: '01.', money: '$100,000', left: '$40,500', dur: '8 Months', rate: '12%', inst: '$2,000 / month' },
  { sl: '02.', money: '$500,000', left: '$250,000', dur: '36 Months', rate: '10%', inst: '$8,000 / month' },
  { sl: '03.', money: '$900,000', left: '$40,500', dur: '12 Months', rate: '12%', inst: '$5,000 / month' },
  { sl: '04.', money: '$50,000', left: '$40,500', dur: '25 Months', rate: '5%', inst: '$2,000 / month' },
  { sl: '05.', money: '$50,000', left: '$40,500', dur: '5 Months', rate: '16%', inst: '$10,000 / month' },
  { sl: '06.', money: '$80,000', left: '$25,500', dur: '14 Months', rate: '8%', inst: '$2,000 / month' },
  { sl: '07.', money: '$12,000', left: '$5,500', dur: '9 Months', rate: '13%', inst: '$500 / month' },
  { sl: '08.', money: '$160,000', left: '$100,800', dur: '3 Months', rate: '12%', inst: '$900 / month' },
];

const loanCards = [
  { label: 'Personal Loans', value: '$50,000', color: '#E8F0FE', iconColor: '#4C7CF3' },
  { label: 'Corporate Loans', value: '$100,000', color: '#FFF4E5', iconColor: '#F5A623' },
  { label: 'Business Loans', value: '$500,000', color: '#FFE8E8', iconColor: '#E8302A' },
  { label: 'Custom Loans', value: '$250,000', color: '#E8F8F0', iconColor: '#2BC48A' },
];

const txData = [
  { desc: 'Spotify Subscription', id: '#12548796', type: 'Shopping', card: '1234 ****', date: '28 Jan, 12.30 AM', amount: '-$2,500', amtColor: '#E8302A' },
  { desc: 'Freepik Sales', id: '#12548796', type: 'Transfer', card: '1234 ****', date: '25 Jan, 10.40 PM', amount: '+$750', amtColor: '#2BC48A' },
  { desc: 'Mobile Service', id: '#12548796', type: 'Service', card: '1234 ****', date: '20 Jan, 10.40 PM', amount: '-$150', amtColor: '#E8302A' },
  { desc: 'Wilson', id: '#12548796', type: 'Transfer', card: '1234 ****', date: '15 Jan, 03.29 PM', amount: '-$1050', amtColor: '#E8302A' },
  { desc: 'Emilly', id: '#12548796', type: 'Transfer', card: '1234 ****', date: '14 Jan, 10.40 PM', amount: '+$840', amtColor: '#2BC48A' },
];

const investItems = [
  { name: 'Apple Store', cat: 'E-commerce, Marketplace', val: '$54,000', ret: '+16%', retColor: '#2BC48A', bgColor: '#FFE8E8', iconPath: 'M17 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-3 18h-4v-1h4v1z' },
  { name: 'Samsung Mobile', cat: 'E-commerce, Marketplace', val: '$25,300', ret: '-4%', retColor: '#E8302A', bgColor: '#E8F0FE', iconPath: 'M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z' },
  { name: 'Tesla Motors', cat: 'Electric Vehicles', val: '$8,200', ret: '+25%', retColor: '#2BC48A', bgColor: '#FFE8F8', iconPath: 'M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.22.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z' },
];

const stockData = [
  { sl: '01.', name: 'Trivago', price: '$520', ret: '+5%', retColor: '#2BC48A' },
  { sl: '02.', name: 'Canon', price: '$480', ret: '+10%', retColor: '#2BC48A' },
  { sl: '03.', name: 'Uber Food', price: '$350', ret: '-3%', retColor: '#E8302A' },
  { sl: '04.', name: 'Nokia', price: '$940', ret: '+2%', retColor: '#2BC48A' },
  { sl: '05.', name: 'Tiktok', price: '$670', ret: '-12%', retColor: '#E8302A' },
];

// ---- Sidebar Component ----
const Sidebar = ({ activeItem, animProgress }) => {
  return React.createElement('div', {
    style: {
      width: 200,
      height: '100%',
      background: '#FFFFFF',
      borderRight: '1px solid #E8E8E8',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 0',
      flexShrink: 0,
    }
  },
    React.createElement('div', {
      style: {
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        marginBottom: 30,
        gap: 8,
      }
    },
      React.createElement('div', {
        style: {
          width: 32, height: 32, borderRadius: 8, background: '#1A1F71',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: 14, fontWeight: 700,
        }
      }, 'BD'),
      React.createElement('span', {
        style: { fontSize: 18, fontWeight: 800, color: '#1A1F71', fontFamily: 'Inter' }
      }, 'BankDash.')
    ),
    ...sidebarItems.map((item, i) => {
      const isActive = item === activeItem;
      // 9 items spread across full duration: delays 0.0 → 0.72, each 0.28 long → last finishes at 1.0
      const itemDelay = i * 0.09;
      const itemAnim = interpolate(animProgress, [itemDelay, itemDelay + 0.28], [0, 1], cl);
      return React.createElement('div', {
        key: i,
        style: {
          display: 'flex',
          alignItems: 'center',
          padding: '12px 20px',
          gap: 12,
          borderLeft: isActive ? '3px solid #4C7CF3' : '3px solid transparent',
          background: isActive ? '#F0F4FF' : 'transparent',
          opacity: itemAnim,
          transform: `translateX(${interpolate(itemAnim, [0, 1], [-20, 0], cl)}px)`,
        }
      },
        React.createElement(Icon, {
          path: sidebarIconMap[item] || icons.dashboard,
          size: 18,
          color: isActive ? '#4C7CF3' : '#B0B0B0',
        }),
        React.createElement('span', {
          style: {
            fontSize: 14, fontWeight: isActive ? 600 : 400,
            color: isActive ? '#4C7CF3' : '#888',
            fontFamily: 'Inter',
          }
        }, item)
      );
    })
  );
};

// ---- Top Bar Component ----
const TopBar = ({ title }) => {
  return React.createElement('div', {
    style: {
      height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 30px', borderBottom: '1px solid #E8E8E8', background: '#FFFFFF',
    }
  },
    React.createElement('span', {
      style: { fontSize: 22, fontWeight: 700, color: '#1A1F71', fontFamily: 'Inter' }
    }, title),
    React.createElement('div', {
      style: { display: 'flex', alignItems: 'center', gap: 16 }
    },
      React.createElement('div', {
        style: {
          padding: '6px 16px', borderRadius: 20, background: '#F5F5F5',
          fontSize: 13, color: '#999', fontFamily: 'Inter',
          display: 'flex', alignItems: 'center', gap: 6,
        }
      }, React.createElement(Icon, { path: icons.search, size: 14, color: '#999' }), ' Search for something'),
      React.createElement('div', {
        style: { width: 32, height: 32, borderRadius: '50%', background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }
      }, React.createElement(Icon, { path: icons.settings, size: 16, color: '#888' })),
      React.createElement('div', {
        style: { width: 32, height: 32, borderRadius: '50%', background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }
      }, React.createElement(Icon, { path: icons.notification, size: 16, color: '#888' })),
      React.createElement('div', {
        style: { width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #E8A87C, #D4A574)', border: '2px solid #E0E0E0' }
      })
    )
  );
};

// ---- Chrome Browser Frame ----
const ChromeFrame_4f852db6 = ({ children, url = 'https://bankdash.com' }) => {
  return React.createElement('div', {
    style: {
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      borderRadius: 12, overflow: 'hidden', background: '#FFFFFF',
      border: '1px solid #D1D5DB',
    }
  },
    // Chrome title bar
    React.createElement('div', {
      style: {
        height: 36, background: '#F1F3F4', display: 'flex', alignItems: 'center',
        padding: '0 12px', gap: 8, flexShrink: 0, borderBottom: '1px solid #D1D5DB',
      }
    },
      // Traffic lights
      React.createElement('div', { style: { display: 'flex', gap: 6, marginRight: 8 } },
        React.createElement('div', { style: { width: 12, height: 12, borderRadius: '50%', background: '#FF5F57' } }),
        React.createElement('div', { style: { width: 12, height: 12, borderRadius: '50%', background: '#FEBC2E' } }),
        React.createElement('div', { style: { width: 12, height: 12, borderRadius: '50%', background: '#28C840' } })
      ),
      // Tab
      React.createElement('div', {
        style: {
          height: 28, background: '#FFFFFF', borderRadius: '8px 8px 0 0', padding: '0 14px',
          display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#333',
          fontFamily: 'Inter', fontWeight: 500, border: '1px solid #D1D5DB', borderBottom: 'none',
        }
      },
        React.createElement('div', { style: { width: 14, height: 14, borderRadius: 3, background: '#1A1F71', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 7, fontWeight: 700 } }, 'BD'),
        'BankDash'
      ),
      React.createElement('div', { style: { fontSize: 16, color: '#999', marginLeft: 4, cursor: 'pointer' } }, '+')
    ),
    // Address bar
    React.createElement('div', {
      style: {
        height: 34, background: '#F1F3F4', display: 'flex', alignItems: 'center',
        padding: '0 12px', gap: 8, flexShrink: 0,
      }
    },
      // Nav buttons
      React.createElement('div', { style: { display: 'flex', gap: 6, alignItems: 'center' } },
        React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: '#999' },
          React.createElement('path', { d: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z' })
        ),
        React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: '#CCC' },
          React.createElement('path', { d: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z' })
        ),
        React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: '#999' },
          React.createElement('path', { d: 'M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z' })
        )
      ),
      // URL bar
      React.createElement('div', {
        style: {
          flex: 1, height: 26, borderRadius: 13, background: '#FFFFFF',
          display: 'flex', alignItems: 'center', padding: '0 12px', gap: 6,
          border: '1px solid #DADCE0', fontSize: 12, color: '#333',
          fontFamily: 'Inter',
        }
      },
        React.createElement('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: '#999' },
          React.createElement('path', { d: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z' })
        ),
        url
      )
    ),
    // Content area
    React.createElement('div', {
      style: { flex: 1, overflow: 'hidden' }
    }, children)
  );
};

// ---- Loans Dashboard ----
const LoansDashboard = ({ animProgress }) => {
  return React.createElement(ChromeFrame_4f852db6, { url: 'https://bankdash.com/loans' },
    React.createElement('div', {
      style: {
        width: '100%', height: '100%', display: 'flex', background: '#F5F7FA',
        fontFamily: 'Inter', overflow: 'hidden',
      }
    },
      React.createElement(Sidebar, { activeItem: 'Loans', animProgress }),
    React.createElement('div', {
      style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
    },
      React.createElement(TopBar, { title: 'Loans' }),
      React.createElement('div', {
        style: { flex: 1, padding: 24, overflow: 'hidden' }
      },
        // Loan type cards
        React.createElement('div', {
          style: { display: 'flex', gap: 16, marginBottom: 24 }
        },
          ...loanCards.map((card, i) => {
            // 4 cards spread across FULL range: delays 0.0, 0.17, 0.34, 0.51 — each 0.49 long → last finishes at 1.0
            const delay = i * 0.17;
            const cardAnim = interpolate(animProgress, [delay, delay + 0.49], [0, 1], cl);
            return React.createElement('div', {
              key: i,
              style: {
                flex: 1, padding: '16px 20px', borderRadius: 16, background: '#FFFFFF',
                border: '1px solid #E8E8E8', display: 'flex', alignItems: 'center', gap: 14,
                opacity: cardAnim,
                transform: `translateY(${interpolate(cardAnim, [0, 1], [12, 0], cl)}px) scale(${interpolate(cardAnim, [0, 1], [0.95, 1], cl)})`,
              }
            },
              React.createElement('div', {
                style: {
                  width: 44, height: 44, borderRadius: '50%', background: card.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }
              }, React.createElement(Icon, { path: icons.money, size: 22, color: card.iconColor })),
              React.createElement('div', {},
                React.createElement('div', { style: { fontSize: 12, color: '#888', marginBottom: 2 } }, card.label),
                React.createElement(SlotNumber, { value: card.value, progress: cardAnim, color: '#1A1F71', size: 18, weight: 700 })
              )
            );
          })
        ),
        // Active Loans Table
        React.createElement('div', {
          style: { background: '#FFFFFF', borderRadius: 16, padding: 24, border: '1px solid #E8E8E8' }
        },
          React.createElement('div', {
            style: { fontSize: 18, fontWeight: 700, color: '#1A1F71', marginBottom: 16 }
          }, 'Active Loans Overview'),
          // Table header
          React.createElement('div', {
            style: {
              display: 'grid', gridTemplateColumns: '60px 1fr 1fr 1fr 1fr 1fr 80px',
              padding: '10px 0', borderBottom: '1px solid #E8E8E8', gap: 8,
            }
          },
            ...['SL No', 'Loan Money', 'Left to repay', 'Duration', 'Interest rate', 'Installment', 'Repay'].map((h, i) =>
              React.createElement('span', { key: i, style: { fontSize: 12, color: '#8B8FAE', fontWeight: 500 } }, h)
            )
          ),
          // Table rows
          ...loanData.map((row, i) => {
            // 8 rows: stagger until frame 60 (progress 0.75). delays 0.15→0.535, each 0.215 long → last finishes at 0.75
            const rowDelay = 0.15 + i * 0.055;
            const rowAnim = interpolate(animProgress, [rowDelay, rowDelay + 0.215], [0, 1], cl);
            return React.createElement('div', {
              key: i,
              style: {
                display: 'grid', gridTemplateColumns: '60px 1fr 1fr 1fr 1fr 1fr 80px',
                padding: '12px 0', borderBottom: '1px solid #F0F0F0', gap: 8,
                opacity: rowAnim,
                transform: `translateY(${interpolate(rowAnim, [0, 1], [8, 0], cl)}px)`,
              }
            },
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.sl),
              React.createElement(SlotNumber, { value: row.money, progress: rowAnim, color: '#333', size: 13, weight: 400 }),
              React.createElement(SlotNumber, { value: row.left, progress: rowAnim, color: '#333', size: 13, weight: 400 }),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.dur),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.rate),
              React.createElement(SlotNumber, { value: row.inst, progress: rowAnim, color: '#333', size: 13, weight: 400 }),
              React.createElement('div', {
                style: {
                  padding: '4px 12px', borderRadius: 16, border: '1px solid #CCC',
                  fontSize: 12, textAlign: 'center', color: '#333',
                }
              }, 'Repay')
            );
          }),
          // Total row — finishes at frame 60 (progress 0.75)
          (() => {
            const totalAnim = interpolate(animProgress, [0.6, 0.75], [0, 1], cl);
            return React.createElement('div', {
              style: {
                display: 'grid', gridTemplateColumns: '60px 1fr 1fr 1fr 1fr 1fr 80px',
                padding: '12px 0', gap: 8, opacity: totalAnim,
              }
            },
              React.createElement('span', { style: { fontSize: 13, color: '#E8302A', fontWeight: 600 } }, 'Total'),
              React.createElement(SlotNumber, { value: '$125,000', progress: totalAnim, color: '#E8302A', size: 13, weight: 600 }),
              React.createElement(SlotNumber, { value: '$750,000', progress: totalAnim, color: '#E8302A', size: 13, weight: 600 }),
              React.createElement('span', {}),
              React.createElement('span', {}),
              React.createElement(SlotNumber, { value: '$50,000 / month', progress: totalAnim, color: '#E8302A', size: 13, weight: 600 }),
              React.createElement('span', {})
            );
          })()
        )
      )
    )
    )
  );
};

// ---- Transactions Dashboard ----
const TransactionsDashboard = ({ animProgress }) => {
  const barHeights = [40, 50, 35, 55, 90, 70];
  const barLabels = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
  return React.createElement(ChromeFrame_4f852db6, { url: 'https://bankdash.com/transactions' },
    React.createElement('div', {
      style: {
        width: '100%', height: '100%', display: 'flex', background: '#F5F7FA',
        fontFamily: 'Inter', overflow: 'hidden',
      }
    },
      React.createElement(Sidebar, { activeItem: 'Transactions', animProgress }),
    React.createElement('div', {
      style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
    },
      React.createElement(TopBar, { title: 'Transactions' }),
      React.createElement('div', {
        style: { flex: 1, padding: 24, overflow: 'hidden' }
      },
        // Cards section
        React.createElement('div', {
          style: { display: 'flex', gap: 20, marginBottom: 24 }
        },
          // My Cards
          React.createElement('div', { style: { flex: 2 } },
            React.createElement('div', {
              style: { display: 'flex', justifyContent: 'space-between', marginBottom: 12 }
            },
              React.createElement('span', { style: { fontSize: 18, fontWeight: 700, color: '#1A1F71' } }, 'My Cards'),
              React.createElement('span', { style: { fontSize: 13, color: '#4C7CF3' } }, '+ Add Card')
            ),
            React.createElement('div', { style: { display: 'flex', gap: 16 } },
              // Blue card
              React.createElement('div', {
                style: {
                  flex: 1, height: 170, borderRadius: 16,
                  background: 'linear-gradient(135deg, #4C7CF3, #2B3FDB)',
                  padding: 20, color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                  opacity: interpolate(animProgress, [0.05, 0.35], [0, 1], cl),
                  transform: `translateY(${interpolate(animProgress, [0.05, 0.35], [20, 0], cl)}px)`,
                }
              },
                React.createElement('div', {},
                  React.createElement('div', { style: { fontSize: 11, opacity: 0.7 } }, 'Balance'),
                  React.createElement(SlotNumber, { value: '$5,756', progress: interpolate(animProgress, [0.05, 0.35], [0, 1], cl), color: '#FFFFFF', size: 22, weight: 700 })
                ),
                React.createElement('div', { style: { display: 'flex', gap: 40 } },
                  React.createElement('div', {},
                    React.createElement('div', { style: { fontSize: 9, opacity: 0.6 } }, 'CARD HOLDER'),
                    React.createElement('div', { style: { fontSize: 12, fontWeight: 500 } }, 'Eddy Cusuma')
                  ),
                  React.createElement('div', {},
                    React.createElement('div', { style: { fontSize: 9, opacity: 0.6 } }, 'VALID THRU'),
                    React.createElement('div', { style: { fontSize: 12, fontWeight: 500 } }, '12/22')
                  )
                ),
                React.createElement('div', { style: { fontSize: 14, letterSpacing: 2 } }, '3778 **** **** 1234')
              ),
              // White card
              React.createElement('div', {
                style: {
                  flex: 1, height: 170, borderRadius: 16,
                  background: '#FFFFFF', border: '1px solid #E0E0E0',
                  padding: 20, color: '#1A1F71', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                  opacity: interpolate(animProgress, [0.15, 0.45], [0, 1], cl),
                  transform: `translateY(${interpolate(animProgress, [0.15, 0.45], [20, 0], cl)}px)`,
                }
              },
                React.createElement('div', {},
                  React.createElement('div', { style: { fontSize: 11, color: '#888' } }, 'Balance'),
                  React.createElement(SlotNumber, { value: '$5,756', progress: interpolate(animProgress, [0.15, 0.45], [0, 1], cl), color: '#1A1F71', size: 22, weight: 700 })
                ),
                React.createElement('div', { style: { display: 'flex', gap: 40 } },
                  React.createElement('div', {},
                    React.createElement('div', { style: { fontSize: 9, color: '#888' } }, 'CARD HOLDER'),
                    React.createElement('div', { style: { fontSize: 12, fontWeight: 500 } }, 'Eddy Cusuma')
                  ),
                  React.createElement('div', {},
                    React.createElement('div', { style: { fontSize: 9, color: '#888' } }, 'VALID THRU'),
                    React.createElement('div', { style: { fontSize: 12, fontWeight: 500 } }, '12/22')
                  )
                ),
                React.createElement('div', { style: { fontSize: 14, letterSpacing: 2, color: '#333' } }, '3778 **** **** 1234')
              )
            )
          ),
          // My Expense chart
          React.createElement('div', { style: { flex: 1 } },
            React.createElement('span', { style: { fontSize: 18, fontWeight: 700, color: '#1A1F71', display: 'block', marginBottom: 12 } }, 'My Expense'),
            React.createElement('div', {
              style: {
                background: '#FFFFFF', borderRadius: 16, padding: '16px 12px', height: 170,
                border: '1px solid #E8E8E8', display: 'flex', alignItems: 'flex-end', gap: 12,
                justifyContent: 'space-evenly',
              }
            },
              ...barHeights.map((h, i) => {
                const barAnim = interpolate(animProgress, [0.25 + i * 0.1, 0.55 + i * 0.1], [0, 1], cl);
                return React.createElement('div', {
                  key: i,
                  style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }
                },
                  React.createElement('div', {
                    style: {
                      width: '100%', height: h * barAnim * 1.2,
                      borderRadius: 6,
                      background: i === 4 ? '#00D2C6' : '#E0E8F0',
                    }
                  }),
                  React.createElement('span', { style: { fontSize: 9, color: '#888' } }, barLabels[i])
                );
              })
            )
          )
        ),
        // Recent Transactions table
        React.createElement('div', {
          style: { background: '#FFFFFF', borderRadius: 16, padding: 24, border: '1px solid #E8E8E8' }
        },
          React.createElement('div', { style: { fontSize: 18, fontWeight: 700, color: '#1A1F71', marginBottom: 12 } }, 'Recent Transactions'),
          React.createElement('div', { style: { display: 'flex', gap: 24, marginBottom: 16, borderBottom: '2px solid #E8E8E8', paddingBottom: 8 } },
            React.createElement('span', { style: { fontSize: 13, color: '#4C7CF3', fontWeight: 600, borderBottom: '2px solid #4C7CF3', paddingBottom: 6 } }, 'All Transactions'),
            React.createElement('span', { style: { fontSize: 13, color: '#888' } }, 'Income'),
            React.createElement('span', { style: { fontSize: 13, color: '#888' } }, 'Expense')
          ),
          React.createElement('div', {
            style: { display: 'grid', gridTemplateColumns: '1.5fr 1fr 0.8fr 0.8fr 1.2fr 0.8fr 0.8fr', padding: '8px 0', borderBottom: '1px solid #E8E8E8' }
          },
            ...['Description', 'Transaction ID', 'Type', 'Card', 'Date', 'Amount', 'Receipt'].map((h, i) =>
              React.createElement('span', { key: i, style: { fontSize: 12, color: '#8B8FAE', fontWeight: 500 } }, h)
            )
          ),
          ...txData.map((row, i) => {
            // 5 rows stagger until frame 160 (progress ~0.766). delays 0.15→0.55, each 0.22 long → last finishes at 0.77
            const rowAnim = interpolate(animProgress, [0.15 + i * 0.1, 0.37 + i * 0.1], [0, 1], cl);
            return React.createElement('div', {
              key: i,
              style: {
                display: 'grid', gridTemplateColumns: '1.5fr 1fr 0.8fr 0.8fr 1.2fr 0.8fr 0.8fr',
                padding: '10px 0', borderBottom: '1px solid #F0F0F0',
                opacity: rowAnim,
              }
            },
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.desc),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.id),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.type),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.card),
              React.createElement('span', { style: { fontSize: 13, color: '#333' } }, row.date),
              React.createElement(SlotNumber, { value: row.amount, progress: rowAnim, color: row.amtColor, size: 13, weight: 600 }),
              React.createElement('div', {
                style: { padding: '3px 10px', borderRadius: 14, border: '1px solid #CCC', fontSize: 11, textAlign: 'center', color: '#333', width: 'fit-content' }
              }, 'Download')
            );
          })
        )
      )
    )
    )
  );
};

// ---- Investments Dashboard ----
const InvestmentsDashboard = ({ animProgress }) => {
  const chartPoints = [5, 20, 15, 28, 33, 22, 30];
  const chartYears = ['2016', '2017', '2018', '2019', '2020', '2021'];
  return React.createElement(ChromeFrame_4f852db6, { url: 'https://bankdash.com/investments' },
    React.createElement('div', {
      style: {
        width: '100%', height: '100%', display: 'flex', background: '#F5F7FA',
        fontFamily: 'Inter', overflow: 'hidden',
      }
    },
      React.createElement(Sidebar, { activeItem: 'Investments', animProgress }),
    React.createElement('div', {
      style: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
    },
      React.createElement(TopBar, { title: 'Investments' }),
      React.createElement('div', {
        style: { flex: 1, padding: 24, overflow: 'hidden' }
      },
        // Top stats
        React.createElement('div', { style: { display: 'flex', gap: 16, marginBottom: 20 } },
          ...[
            { label: 'Total Invested Amount', value: '$150,000', color: '#FFE8D6', iconColor: '#F5A623', iconPath: icons.money },
            { label: 'Number of Investments', value: '1,250', color: '#FFE0E8', iconColor: '#E8302A', iconPath: icons.chart },
            { label: 'Rate of Return', value: '+5.80%', color: '#E0F0FF', iconColor: '#4C7CF3', iconPath: icons.trendUp },
          ].map((stat, i) => {
            // 3 stats spread wider — animate slowly across the full visible range
            const sAnim = interpolate(animProgress, [0.05 + i * 0.15, 0.05 + i * 0.15 + 0.35], [0, 1], cl);
            return React.createElement('div', {
              key: i,
              style: {
                flex: 1, padding: '16px 20px', borderRadius: 16, background: '#FFFFFF',
                border: '1px solid #E8E8E8', display: 'flex', alignItems: 'center', gap: 14,
                opacity: sAnim, transform: `translateY(${interpolate(sAnim, [0, 1], [10, 0], cl)}px) scale(${interpolate(sAnim, [0, 1], [0.95, 1], cl)})`,
              }
            },
              React.createElement('div', {
                style: { width: 44, height: 44, borderRadius: '50%', background: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }
              }, React.createElement(Icon, { path: stat.iconPath, size: 22, color: stat.iconColor })),
              React.createElement('div', {},
                React.createElement('div', { style: { fontSize: 12, color: '#888' } }, stat.label),
                React.createElement(SlotNumber, { value: stat.value, progress: sAnim, color: '#1A1F71', size: 20, weight: 700 })
              )
            );
          })
        ),
        // Charts row
        React.createElement('div', { style: { display: 'flex', gap: 16, marginBottom: 20 } },
          ...[
            { title: 'Yearly Total Investment', lineColor: '#F5A623' },
            { title: 'Monthly Revenue', lineColor: '#00D2C6' },
          ].map((chart, ci) => {
            return React.createElement('div', {
              key: ci,
              style: { flex: 1, background: '#FFFFFF', borderRadius: 16, padding: 20, border: '1px solid #E8E8E8' }
            },
              React.createElement('div', { style: { fontSize: 16, fontWeight: 700, color: '#1A1F71', marginBottom: 12 } }, chart.title),
              React.createElement('svg', {
                viewBox: '0 0 400 150', style: { width: '100%', height: 140 }
              },
                // Grid lines
                ...[0, 30, 60, 90, 120].map((y, i) =>
                  React.createElement('line', { key: 'g' + i, x1: 10, y1: y + 5, x2: 395, y2: y + 5, stroke: '#E8E8E8', strokeWidth: 0.5, strokeDasharray: '3,3' })
                ),
                // Fill area under line — stretches to frame 280 (progress ~0.98)
                React.createElement('polygon', {
                  points: `10,135 ${chartPoints.map((p, i) => `${10 + i * 65},${130 - p * 3.5}`).join(' ')} ${10 + 6 * 65},135`,
                  fill: chart.lineColor, opacity: 0.08 * interpolate(animProgress, [0.1, 0.97], [0, 1], cl),
                }),
                // Line — draws slowly from frame 190 all the way to frame 280
                React.createElement('polyline', {
                  points: chartPoints.map((p, i) => `${10 + i * 65},${130 - p * 3.5}`).join(' '),
                  fill: 'none', stroke: chart.lineColor, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round',
                  strokeDasharray: 600,
                  strokeDashoffset: interpolate(animProgress, [0.1, 0.97], [600, 0], cl),
                }),
                // Dots — spread across full duration to frame 280
                ...chartPoints.map((p, i) => {
                  const dotAnim = interpolate(animProgress, [0.15 + i * 0.12, 0.4 + i * 0.12], [0, 1], cl);
                  return React.createElement('circle', {
                    key: 'd' + i, cx: 10 + i * 65, cy: 130 - p * 3.5, r: 4 * dotAnim,
                    fill: '#FFFFFF', stroke: chart.lineColor, strokeWidth: 2,
                  });
                }),
                // X labels
                ...chartYears.map((yr, i) =>
                  React.createElement('text', { key: 'l' + i, x: 10 + i * 78, y: 147, fontSize: 9, fill: '#888', textAnchor: 'middle' }, yr)
                )
              )
            );
          })
        ),
        // Bottom row
        React.createElement('div', { style: { display: 'flex', gap: 16 } },
          // My Investment
          React.createElement('div', {
            style: { flex: 1, background: '#FFFFFF', borderRadius: 16, padding: 20, border: '1px solid #E8E8E8' }
          },
            React.createElement('div', { style: { fontSize: 16, fontWeight: 700, color: '#1A1F71', marginBottom: 12 } }, 'My Investment'),
            ...investItems.map((item, i) => {
              // 3 items spread wider — last finishes near frame 280 (progress ~0.98)
              const iAnim = interpolate(animProgress, [0.3 + i * 0.2, 0.6 + i * 0.2], [0, 1], cl);
              return React.createElement('div', {
                key: i,
                style: {
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                  borderBottom: i < 2 ? '1px solid #F0F0F0' : 'none',
                  opacity: iAnim,
                }
              },
                React.createElement('div', {
                  style: { width: 36, height: 36, borderRadius: 10, background: item.bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }
                }, React.createElement(Icon, { path: item.iconPath, size: 18, color: '#555' })),
                React.createElement('div', { style: { flex: 1 } },
                  React.createElement('div', { style: { fontSize: 13, fontWeight: 600, color: '#333' } }, item.name),
                  React.createElement('div', { style: { fontSize: 11, color: '#888' } }, item.cat)
                ),
                React.createElement('div', { style: { textAlign: 'right' } },
                  React.createElement(SlotNumber, { value: item.val, progress: iAnim, color: '#333', size: 13, weight: 600 }),
                  React.createElement(SlotNumber, { value: item.ret, progress: iAnim, color: item.retColor, size: 11, weight: 600 })
                )
              );
            })
          ),
          // Trending Stock
          React.createElement('div', {
            style: { flex: 1, background: '#FFFFFF', borderRadius: 16, padding: 20, border: '1px solid #E8E8E8' }
          },
            React.createElement('div', { style: { fontSize: 16, fontWeight: 700, color: '#1A1F71', marginBottom: 12 } }, 'Trending Stock'),
            React.createElement('div', {
              style: { display: 'grid', gridTemplateColumns: '40px 1fr 80px 60px', padding: '8px 0', borderBottom: '1px solid #E8E8E8' }
            },
              ...['SL No', 'Name', 'Price', 'Return'].map((h, i) =>
                React.createElement('span', { key: i, style: { fontSize: 11, color: '#8B8FAE', fontWeight: 500 } }, h)
              )
            ),
            ...stockData.map((s, i) => {
              // 5 stock rows spread wider — last finishes near frame 280 (progress ~0.98)
              const sAnim = interpolate(animProgress, [0.4 + i * 0.1, 0.65 + i * 0.1], [0, 1], cl);
              return React.createElement('div', {
                key: i,
                style: {
                  display: 'grid', gridTemplateColumns: '40px 1fr 80px 60px', padding: '8px 0',
                  borderBottom: i < 4 ? '1px solid #F0F0F0' : 'none',
                  opacity: sAnim,
                }
              },
                React.createElement('span', { style: { fontSize: 12, color: '#333' } }, s.sl),
                React.createElement('span', { style: { fontSize: 12, color: '#333' } }, s.name),
                React.createElement(SlotNumber, { value: s.price, progress: sAnim, color: '#333', size: 12, weight: 400 }),
                React.createElement(SlotNumber, { value: s.ret, progress: sAnim, color: s.retColor, size: 12, weight: 600 })
              );
            })
          )
        )
      )
    )
    )
  );
};

// ---- Main Component ----
const SaasMotionShowcase_0 = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // ── Background gradient that NEVER stops moving ──
  const bgAngle = interpolate(frame, [0, 300], [120, 180], cl);
  const bgShift = Math.sin(frame * 0.015) * 8;
  const gradientBg = `linear-gradient(${bgAngle + bgShift}deg, #87CEEB, #4A90D9, #5B8DEF, #60A5FA)`;

  // Global perpetual motion oscillators — everything uses these
  const sin1 = Math.sin(frame * 0.025);
  const sin2 = Math.sin(frame * 0.018 + 1.2);
  const sin3 = Math.sin(frame * 0.032 + 0.7);
  const cos1 = Math.cos(frame * 0.022);

  // ──────────────────────────────────────────────────────────────
  // SEGMENT 1: Loans Dashboard (frames 0–100)
  // CONTINUOUS MOTION: scale drifts up, X drifts left, Y oscillates, rotation breathes
  // ──────────────────────────────────────────────────────────────
  const s1Scale = interpolate(frame, [0, 100], [0.95, 1.12], { ...cl, easing: easeOut });
  const s1DriftX = interpolate(frame, [0, 100], [120, -80], { ...cl, easing: easeOut });
  const s1DriftY = sin1 * 6 + sin2 * 4; // perpetual vertical float
  const s1RotY = interpolate(frame, [0, 60], [-22, -15], { ...cl, easing: easeOut }) + sin3 * 1.5; // continuous rotation wobble
  const s1RotX = 5 + cos1 * 1.5; // never static
  // Exit: whiplash acceleration
  const s1ExitX = interpolate(frame, [85, 100], [0, -2200], { ...cl, easing: easeInBack });
  const s1Blur = interpolate(frame, [85, 100], [0, 40], cl);
  const s1Opacity = interpolate(frame, [90, 100], [1, 0], cl);
  const s1FinalX = frame < 85 ? s1DriftX : s1DriftX + s1ExitX;
  const s1AnimProgress = interpolate(frame, [0, 80], [0, 1], { ...cl, easing: easeOutExpo });

  // Text Segment 1 — titles now track UI, no separate motion needed
  const t1O = interpolate(frame, [5, 18], [0, 1], cl);

  // ──────────────────────────────────────────────────────────────
  // SEGMENT 2: Transactions Dashboard (frames 88–200)
  // CONTINUOUS: scale pulses, X drifts, rotateX eases then wobbles
  // ──────────────────────────────────────────────────────────────
  const s2f = frame - 88; // local frame
  const s2EntryX = interpolate(frame, [88, 125], [1200, 0], { ...cl, easing: easeOutExpo });
  const s2DriftX = frame > 125 ? sin2 * 12 : 0; // gentle horizontal sway after entry
  const s2RotateX = interpolate(frame, [88, 145], [30, 2], { ...cl, easing: easeOutExpo }) + sin1 * 1.5; // never reaches 0 — always wobbling
  const s2Scale = interpolate(frame, [88, 155], [1.35, 1.0], { ...cl, easing: easeOutExpo });
  const s2PulseScale = s2Scale + sin3 * 0.015; // perpetual scale pulse
  const s2DriftY = sin1 * 6 + sin2 * 4; // perpetual vertical bob
  // Exit: fly toward camera
  const s2ExitScale = interpolate(frame, [185, 200], [0, 0.8], { ...cl, easing: easeIn });
  const s2ExitO = interpolate(frame, [185, 200], [1, 0], cl);
  const s2FinalScale = frame < 185 ? s2PulseScale : s2PulseScale + s2ExitScale;
  const s2Visible = frame >= 88 && frame <= 200;
  const s2AnimProgress = interpolate(frame, [88, 182], [0, 1], { ...cl, easing: easeOutExpo });

  // Text Segment 2 — titles track UI, no separate motion
  const t2O = interpolate(frame, [93, 108], [0, 1], cl);

  // ──────────────────────────────────────────────────────────────
  // SEGMENT 3: Investments Dashboard (frames 190–300)
  // CONTINUOUS: gentle Y float, rotateY sway, scale breathe
  // ──────────────────────────────────────────────────────────────
  const s3EntryY = interpolate(frame, [190, 230], [800, 0], { ...cl, easing: easeOutExpo });
  const s3DriftY = frame > 230 ? sin1 * 6 + sin2 * 4 : s3EntryY; // never still after landing
  const s3FinalY = frame <= 230 ? s3EntryY : s3DriftY;
  const s3RotateY = sin3 * 2.5 + cos1 * 1.5; // continuous gentle sway
  const s3Scale = interpolate(frame, [190, 235], [0.9, 1.0], { ...cl, easing: easeOutExpo });
  const s3PulseScale = s3Scale + sin2 * 0.012; // perpetual scale breathing
  const s3ExitO = interpolate(frame, [285, 300], [1, 0], cl);
  const s3Visible = frame >= 190;
  const s3AnimProgress = interpolate(frame, [190, 282], [0, 1], { ...cl, easing: easeOutExpo });

  // Text Segment 3 — titles track UI, no separate motion
  const t3O = interpolate(frame, [195, 210], [0, 1], cl);
  const s3ExitTextO = interpolate(frame, [280, 295], [1, 0], cl);

  return React.createElement(AbsoluteFill, {
    style: {
      background: gradientBg,
      perspective: 2000,
      overflow: 'hidden',
    }
  },
    // Vignette overlay
    React.createElement('div', {
      style: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.15) 100%)',
        zIndex: 100, pointerEvents: 'none',
      }
    }),

    // ── SEGMENT 1: Loans — Title + Dashboard move as ONE unit ──
    frame <= 100 ? React.createElement('div', {
      style: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 10,
      }
    },
      // Outer transform container — BOTH title and dashboard share these physics
      React.createElement('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          width: '75%',
          transform: `translateX(${s1FinalX}px) translateY(${s1DriftY}px) rotateY(${s1RotY}deg) rotateX(${s1RotX}deg) scale(${s1Scale * 0.85})`,
          filter: `blur(${s1Blur}px)`,
          opacity: s1Opacity,
          willChange: 'transform, opacity, filter',
          transformStyle: 'preserve-3d',
        }
      },
        // Title — sits above the dashboard, moves with it
        React.createElement('div', {
          style: {
            textAlign: 'center', whiteSpace: 'nowrap',
            marginBottom: 24, opacity: t1O,
          }
        },
          React.createElement('div', {
            style: {
              fontSize: 72, fontWeight: 900, color: 'white', fontFamily: 'Inter',
              textShadow: '0 4px 30px rgba(0,0,0,0.35)',
              lineHeight: 1.1,
            }
          }, 'Manage Your Loan Portfolio')
        ),
        // Dashboard
        React.createElement('div', {
          style: {
            width: '100%', borderRadius: 16,
            boxShadow: '0 30px 80px rgba(0,0,0,0.4), 0 8px 30px rgba(0,0,0,0.25)',
            overflow: 'hidden',
          }
        },
          React.createElement(LoansDashboard, { animProgress: s1AnimProgress })
        )
      )
    ) : null,

    // ── SEGMENT 2: Transactions — Title + Dashboard move as ONE unit ──
    s2Visible ? React.createElement('div', {
      style: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 20,
      }
    },
      // Outer transform container — shared physics
      React.createElement('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          width: '75%',
          transform: `translateX(${s2EntryX + s2DriftX}px) translateY(${s2DriftY}px) rotateX(${s2RotateX}deg) scale(${s2FinalScale * 0.85})`,
          opacity: frame < 185 ? 1 : s2ExitO,
          willChange: 'transform, opacity, filter',
          transformStyle: 'preserve-3d',
        }
      },
        // Title — moves with the dashboard
        React.createElement('div', {
          style: {
            textAlign: 'center', whiteSpace: 'nowrap',
            marginBottom: 24, opacity: t2O,
          }
        },
          React.createElement('div', {
            style: {
              fontSize: 72, fontWeight: 800, color: 'white', fontFamily: 'Inter',
              textShadow: '0 4px 30px rgba(0,0,0,0.35)',
            }
          }, 'Track Every Transaction')
        ),
        // Dashboard
        React.createElement('div', {
          style: {
            width: '100%', borderRadius: 16,
            boxShadow: '0 30px 80px rgba(0,0,0,0.4), 0 8px 30px rgba(0,0,0,0.25)',
            overflow: 'hidden',
          }
        },
          React.createElement(TransactionsDashboard, { animProgress: s2AnimProgress })
        )
      )
    ) : null,

    // ── SEGMENT 3: Investments — Title + Dashboard move as ONE unit ──
    s3Visible ? React.createElement('div', {
      style: {
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 30,
        overflow: 'hidden',
      }
    },
      // Outer transform container — shared physics
      React.createElement('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          width: '75%',
          transform: `translateY(${s3FinalY}px) rotateY(${s3RotateY}deg) scale(${s3PulseScale * 0.85})`,
          opacity: s3ExitO,
          willChange: 'transform, opacity, filter',
          transformStyle: 'preserve-3d',
        }
      },
        // Title — moves with the dashboard
        React.createElement('div', {
          style: {
            textAlign: 'center', whiteSpace: 'nowrap',
            marginBottom: 24, opacity: t3O * s3ExitTextO,
          }
        },
          React.createElement('div', {
            style: {
              fontSize: 72, fontWeight: 900, color: 'white', fontFamily: 'Inter',
              textShadow: '0 4px 30px rgba(0,0,0,0.35)',
              lineHeight: 1.1,
            }
          }, 'Investment Insights At a Glance')
        ),
        // Dashboard
        React.createElement('div', {
          style: {
            width: '100%', borderRadius: 16,
            boxShadow: '0 30px 80px rgba(0,0,0,0.4), 0 8px 30px rgba(0,0,0,0.25)',
            overflow: 'hidden',
          }
        },
          React.createElement(InvestmentsDashboard, { animProgress: s3AnimProgress })
        )
      )
    ) : null
  );
};

export default SaasMotionShowcase_0;
export const durationInFrames_0 = 300;
export const durationInFrames = durationInFrames_0;





















