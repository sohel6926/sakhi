import React from "react";
import Svg, { Circle, Defs, Ellipse, LinearGradient as SvgGrad, Path, Rect, Stop } from "react-native-svg";

type Props = { category: string; size?: number };

export function BazaarCategoryIcon({ category, size = 36 }: Props) {
  switch (category) {
    case "FOOD":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="foodTray" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FB923C" />
              <Stop offset="1" stopColor="#EA580C" />
            </SvgGrad>
          </Defs>
          <Rect x="6" y="13" width="36" height="25" rx="7" fill="url(#foodTray)" />
          <Rect x="9" y="16" width="30" height="19" rx="5" fill="#FFFBEB" />
          {/* Rice & Curry compartments */}
          <Circle cx="17" cy="23" r="5" fill="#FDE68A" />
          <Circle cx="17" cy="23" r="3.2" fill="#F59E0B" />
          <Circle cx="30" cy="23" r="5" fill="#DCFCE7" />
          <Circle cx="30" cy="23" r="3" fill="#16A34A" />
          <Rect x="13" y="29" width="22" height="4.5" rx="2.2" fill="#FDBA74" />
          <Path d="M18 10 C20 7, 22 7, 24 10 C26 7, 28 7, 30 10" stroke="#F97316" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "FASHION":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="dressGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#2DD4BF" />
              <Stop offset="1" stopColor="#0284C7" />
            </SvgGrad>
          </Defs>
          <Path
            d="M17 9 L21 13 L27 13 L31 9 L35 12 L31 20 L37 39 C31 41, 17 41, 11 39 L17 20 L13 12 Z"
            fill="url(#dressGrad)"
          />
          <Rect x="17" y="20" width="14" height="3" rx="1.5" fill="#FDE047" />
          <Path d="M21 13 Q24 16 27 13" stroke="#ECFEFF" strokeWidth="1.8" fill="none" />
          <Path d="M18 26 L15 37 M24 25 L24 38 M30 26 L33 37" stroke="#E0F2FE" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    case "BEAUTY":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="lipGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FB7185" />
              <Stop offset="1" stopColor="#E11D48" />
            </SvgGrad>
            <SvgGrad id="goldTube" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#FCD34D" />
              <Stop offset="0.5" stopColor="#F59E0B" />
              <Stop offset="1" stopColor="#D97706" />
            </SvgGrad>
          </Defs>
          <Path d="M20 19 L20 10 C20 7, 28 5, 28 11 L28 19 Z" fill="url(#lipGrad)" />
          <Rect x="18.5" y="19" width="11" height="7" rx="2" fill="url(#goldTube)" />
          <Rect x="17" y="26" width="14" height="15" rx="3.5" fill="#EC4899" />
          <Rect x="19" y="28" width="3" height="11" rx="1.5" fill="#FBCFE8" fillOpacity="0.6" />
          <Circle cx="34" cy="12" r="2" fill="#F472B6" />
          <Circle cx="13" cy="15" r="1.5" fill="#FBBF24" />
        </Svg>
      );

    case "TUITION":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="book1" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#818CF8" />
              <Stop offset="1" stopColor="#4F46E5" />
            </SvgGrad>
            <SvgGrad id="book2" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#F472B6" />
              <Stop offset="1" stopColor="#DB2777" />
            </SvgGrad>
          </Defs>
          <Rect x="9" y="25" width="30" height="12" rx="3" fill="url(#book1)" />
          <Rect x="12" y="28" width="24" height="6" rx="1.5" fill="#EEF2FF" />
          <Rect x="11" y="13" width="26" height="12" rx="3" fill="url(#book2)" />
          <Rect x="14" y="16" width="20" height="6" rx="1.5" fill="#FDF2F8" />
          <Path d="M35 8 L40 13 L29 24 L24 24 L24 19 Z" fill="#FBBF24" />
        </Svg>
      );

    case "HANDMADE":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="giftGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#F472B6" />
              <Stop offset="1" stopColor="#DB2777" />
            </SvgGrad>
          </Defs>
          <Rect x="10" y="21" width="28" height="19" rx="4" fill="url(#giftGrad)" />
          <Rect x="8" y="15" width="32" height="7" rx="3" fill="#EC4899" />
          <Rect x="21.5" y="15" width="5" height="25" fill="#FDE047" />
          <Path d="M24 15 C18 8, 13 12, 18 15 M24 15 C30 8, 35 12, 30 15" stroke="#FACC15" strokeWidth="3" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "TAILORING":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="spoolGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#34D399" />
              <Stop offset="1" stopColor="#059669" />
            </SvgGrad>
          </Defs>
          <Rect x="14" y="13" width="20" height="22" rx="3" fill="url(#spoolGrad)" />
          <Rect x="11" y="10" width="26" height="5" rx="2.5" fill="#D97706" />
          <Rect x="11" y="33" width="26" height="5" rx="2.5" fill="#D97706" />
          <Path d="M14 19 L34 19 M14 24 L34 24 M14 29 L34 29" stroke="#A7F3D0" strokeWidth="1.8" />
          <Path d="M34 28 C41 28, 41 38, 33 40" stroke="#EC4899" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </Svg>
      );

    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Rect x="9" y="9" width="13" height="13" rx="4" stroke="#DB2777" strokeWidth="2.8" fill="#FCE7F3" />
          <Rect x="26" y="9" width="13" height="13" rx="4" stroke="#9333EA" strokeWidth="2.8" fill="#F3E8FF" />
          <Rect x="9" y="26" width="13" height="13" rx="4" stroke="#9333EA" strokeWidth="2.8" fill="#F3E8FF" />
          <Rect x="26" y="26" width="13" height="13" rx="4" stroke="#DB2777" strokeWidth="2.8" fill="#FCE7F3" />
        </Svg>
      );
  }
}

export function ServiceCategoryIcon({ category, size = 34 }: Props) {
  switch (category) {
    case "MAID":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="bucketGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#38BDF8" />
              <Stop offset="1" stopColor="#0284C7" />
            </SvgGrad>
          </Defs>
          {/* Broom handle & bristles */}
          <Path d="M16 7 L20 26" stroke="#D97706" strokeWidth="3.2" strokeLinecap="round" />
          <Path d="M13 25 L26 25 L28 38 L11 38 Z" fill="#FBBF24" />
          <Path d="M15 30 L15 37 M19 30 L19 37 M23 30 L23 37" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />
          {/* Blue Bucket */}
          <Path d="M23 22 L39 22 L36 39 C36 40.5, 26 40.5, 26 39 Z" fill="url(#bucketGrad)" />
          <Ellipse cx="31" cy="22" rx="8" ry="2.5" fill="#BAE6FD" />
          <Circle cx="28" cy="18" r="2.2" fill="#E0F2FE" />
          <Circle cx="33" cy="16" r="1.7" fill="#E0F2FE" />
        </Svg>
      );

    case "AYA":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="ayaGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FB923C" />
              <Stop offset="1" stopColor="#EA580C" />
            </SvgGrad>
          </Defs>
          <Path
            d="M24 40 C13 33, 8 25, 8 18 C8 12.5, 12.5 9, 17.5 9 C20.8 9, 23 11, 24 13 C25 11, 27.2 9, 30.5 9 C35.5 9, 40 12.5, 40 18 C40 25, 35 33, 24 40 Z"
            fill="url(#ayaGrad)"
          />
          <Circle cx="24" cy="20" r="6" fill="#FFF7ED" />
          <Circle cx="22" cy="19.5" r="1" fill="#EA580C" />
          <Circle cx="26" cy="19.5" r="1" fill="#EA580C" />
          <Path d="M22 22 Q24 24 26 22" stroke="#EA580C" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "BEAUTICIAN":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="beauGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FB7185" />
              <Stop offset="1" stopColor="#E11D48" />
            </SvgGrad>
          </Defs>
          {/* Compact Mirror + Lipstick */}
          <Circle cx="20" cy="26" r="12" fill="url(#beauGrad)" />
          <Circle cx="20" cy="26" r="8" fill="#FFE4E6" />
          <Path d="M16 23 L21 20 M16 28 L23 23" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          <Path d="M32 18 L32 10 C32 7.5, 38 6, 38 11 L38 18 Z" fill="#F43F5E" />
          <Rect x="30.5" y="18" width="9" height="5" rx="1.5" fill="#FBBF24" />
          <Rect x="30" y="23" width="10" height="13" rx="2.5" fill="#9333EA" />
        </Svg>
      );

    case "TAILOR":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="tailorGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#F472B6" />
              <Stop offset="1" stopColor="#DB2777" />
            </SvgGrad>
          </Defs>
          {/* Scissors */}
          <Path d="M18 28 L37 11 M30 28 L11 11" stroke="#64748B" strokeWidth="3.2" strokeLinecap="round" />
          <Circle cx="15" cy="33" r="5.5" stroke="url(#tailorGrad)" strokeWidth="3.5" fill="#FDF2F8" />
          <Circle cx="33" cy="33" r="5.5" stroke="url(#tailorGrad)" strokeWidth="3.5" fill="#FDF2F8" />
          <Circle cx="24" cy="20" r="2" fill="#FBBF24" />
        </Svg>
      );

    case "COOK":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="potGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FBBF24" />
              <Stop offset="1" stopColor="#D97706" />
            </SvgGrad>
          </Defs>
          <Path d="M12 21 L36 21 L34 36 C34 39, 14 39, 14 36 Z" fill="url(#potGrad)" />
          <Rect x="7" y="23" width="5" height="3" rx="1.5" fill="#92400E" />
          <Rect x="36" y="23" width="5" height="3" rx="1.5" fill="#92400E" />
          <Rect x="10" y="17" width="28" height="4" rx="2" fill="#FDE68A" />
          <Rect x="21" y="13" width="6" height="4" rx="2" fill="#B45309" />
          <Path d="M17 11 Q19 7 17 5 M24 10 Q26 6 24 4 M31 11 Q33 7 31 5" stroke="#FB923C" strokeWidth="2" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "IRONING":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="ironGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#A78BFA" />
              <Stop offset="1" stopColor="#7C3AED" />
            </SvgGrad>
          </Defs>
          <Path d="M12 18 L28 18 C32 18, 35 21, 37 26 L10 26 Z" fill="none" stroke="#6D28D9" strokeWidth="3.2" strokeLinejoin="round" />
          <Path d="M8 26 L39 26 C41 26, 42 33, 39 35 L8 35 Z" fill="url(#ironGrad)" />
          <Rect x="8" y="34" width="32" height="3.5" rx="1.5" fill="#CBD5E1" />
          <Circle cx="16" cy="30" r="1.5" fill="#EDE9FE" />
          <Circle cx="22" cy="30" r="1.5" fill="#EDE9FE" />
          <Path d="M13 11 Q15 8 13 6 M20 11 Q22 8 20 6" stroke="#38BDF8" strokeWidth="2" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "TUITION":
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Defs>
            <SvgGrad id="gradCap" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#6366F1" />
              <Stop offset="1" stopColor="#4338CA" />
            </SvgGrad>
          </Defs>
          <Path d="M24 10 L42 18 L24 26 L6 18 Z" fill="url(#gradCap)" />
          <Path d="M13 22 L13 32 C13 35, 35 35, 35 32 L35 22 L24 27 Z" fill="#818CF8" />
          <Path d="M39 20 L39 31" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
          <Circle cx="39" cy="32.5" r="2.2" fill="#F59E0B" />
        </Svg>
      );

    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Rect x="9" y="9" width="13" height="13" rx="4" stroke="#DB2777" strokeWidth="2.8" fill="#FCE7F3" />
          <Rect x="26" y="9" width="13" height="13" rx="4" stroke="#9333EA" strokeWidth="2.8" fill="#F3E8FF" />
          <Rect x="9" y="26" width="13" height="13" rx="4" stroke="#9333EA" strokeWidth="2.8" fill="#F3E8FF" />
          <Rect x="26" y="26" width="13" height="13" rx="4" stroke="#DB2777" strokeWidth="2.8" fill="#FCE7F3" />
        </Svg>
      );
  }
}
