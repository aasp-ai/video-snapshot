import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { UiTheme } from '../../themes/themeTokens';

type MiniChartProps = {
  theme: UiTheme;
};

const barData = [
  { name: 'Mon', value: 38 },
  { name: 'Tue', value: 46 },
  { name: 'Wed', value: 29 },
  { name: 'Thu', value: 52 },
  { name: 'Fri', value: 41 },
];

const lineData = [
  { name: '1', value: 22 },
  { name: '2', value: 36 },
  { name: '3', value: 28 },
  { name: '4', value: 49 },
  { name: '5', value: 44 },
  { name: '6', value: 54 },
];

const pieData = [
  { name: 'A', value: 36 },
  { name: 'B', value: 28 },
  { name: 'C', value: 22 },
  { name: 'D', value: 14 },
];

const areaData = [
  { name: 'Q1', value: 18 },
  { name: 'Q2', value: 26 },
  { name: 'Q3', value: 22 },
  { name: 'Q4', value: 34 },
];

const tooltipStyle = (theme: UiTheme) => ({
  contentStyle: {
    background: theme.surface,
    border: `1px solid ${theme.border}`,
    borderRadius: 6,
    color: theme.textPrimary,
    fontSize: 10,
    padding: '4px 6px',
  },
  labelStyle: { color: theme.textSecondary, fontSize: 9 },
});

export const MiniBarChart = ({ theme }: MiniChartProps) => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={barData} margin={{ top: 2, right: 2, left: -20, bottom: -8 }}>
      <XAxis dataKey="name" hide />
      <YAxis hide />
      <Tooltip {...tooltipStyle(theme)} />
      <Bar dataKey="value" fill={theme.accent} radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

export const MiniLineChart = ({ theme }: MiniChartProps) => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={lineData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
      <XAxis dataKey="name" hide />
      <YAxis hide />
      <Tooltip {...tooltipStyle(theme)} />
      <Line
        type="monotone"
        dataKey="value"
        stroke={theme.accent}
        strokeWidth={2}
        dot={false}
      />
    </LineChart>
  </ResponsiveContainer>
);

export const MiniPieChart = ({ theme }: MiniChartProps) => (
  <ResponsiveContainer width="100%" height="100%">
    <PieChart>
      <Tooltip {...tooltipStyle(theme)} />
      <Pie
        data={pieData}
        dataKey="value"
        nameKey="name"
        innerRadius={12}
        outerRadius={20}
        paddingAngle={2}
        stroke={theme.surface}
        fill={theme.accent}
      />
    </PieChart>
  </ResponsiveContainer>
);

export const MiniAreaChart = ({ theme }: MiniChartProps) => (
  <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={areaData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
      <XAxis dataKey="name" hide />
      <YAxis hide />
      <Tooltip {...tooltipStyle(theme)} />
      <Area
        type="monotone"
        dataKey="value"
        stroke={theme.accent}
        strokeWidth={2}
        fill={theme.accentSoft}
      />
    </AreaChart>
  </ResponsiveContainer>
);

export const MiniSparkline = ({ theme }: MiniChartProps) => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={lineData} margin={{ top: 2, right: 2, left: -16, bottom: 0 }}>
      <Line
        type="monotone"
        dataKey="value"
        stroke={theme.accent}
        strokeWidth={1.8}
        dot={false}
      />
    </LineChart>
  </ResponsiveContainer>
);
