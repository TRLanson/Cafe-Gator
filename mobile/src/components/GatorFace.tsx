import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/colors';

export function GatorFace({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="50 44 220 220" accessibilityRole="image">
      <Circle cx="116" cy="94" r="34" fill={colors.gatorGreen} />
      <Circle cx="204" cy="94" r="34" fill={colors.gatorGreen} />
      <Rect x="62" y="88" width="196" height="164" rx="78" fill={colors.gatorGreen} />
      <Rect x="70" y="136" width="180" height="114" rx="57" fill="#3D7549" />
      <Circle cx="116" cy="96" r="22" fill={colors.white} />
      <Circle cx="204" cy="96" r="22" fill={colors.white} />
      <Circle cx="120" cy="98" r="11" fill={colors.black} />
      <Circle cx="208" cy="98" r="11" fill={colors.black} />
      <Ellipse cx="128" cy="151" rx="5" ry="6.5" fill="#244A2E" />
      <Ellipse cx="192" cy="151" rx="5" ry="6.5" fill="#244A2E" />
      <Path d="M104 202 Q160 238 216 202" fill="none" stroke={colors.black} strokeWidth="6" strokeLinecap="round" />
    </Svg>
  );
}