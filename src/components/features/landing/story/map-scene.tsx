"use client";

import {
  motion,
  type MotionValue,
  useScroll,
  useTransform,
} from "motion/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { SARUS_CRANE_IMAGES, StoryCopy } from "./story-helpers";

// 4 điểm trên bản đồ — mỗi điểm gắn với 1 ảnh động vật
const MAP_POINTS = [
  { x: 145, y: 170, img: SARUS_CRANE_IMAGES[0], label: "Sếu Đầu Đỏ" },
  { x: 264, y: 214, img: SARUS_CRANE_IMAGES[1], label: "Sếu Đầu Đỏ" },
  { x: 348, y: 302, img: SARUS_CRANE_IMAGES[2], label: "Sếu Đầu Đỏ" },
  {
    x: 208,
    y: 344,
    img: SARUS_CRANE_IMAGES[0],
    label: "Sếu Đầu Đỏ",
  },
] as const;

// Đường vàng — đi qua đúng các điểm P1(145,170) → P2(264,214) → P3(348,302) → cuối
const YELLOW_PATH =
  "M105 106C130 138 145 170 145 170C145 170 200 195 264 214C310 228 348 302 348 302C365 325 391 382 425 415";

// Đường xanh lá
const GREEN_PATH =
  "M62 318C120 298 137 337 198 350C253 362 283 319 335 337C381 352 407 372 450 361";

// Component điểm với pulse + hover popup
function MapPoint({
  point,
  index,
  isHovered,
  onHover,
  onLeave,
}: {
  point: (typeof MAP_POINTS)[number];
  index: number;
  isHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
}) {
  const popupX = point.x > 380 ? point.x - 120 : point.x - 10;
  const popupY = point.y > 320 ? point.y - 110 : point.y - 105;

  return (
    <motion.g
      key={`point-${index}`}
      style={{ cursor: "none" }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      data-cursor="View"
    >
      {/* Vòng pulse ngoài cùng */}
      <motion.circle
        cx={point.x}
        cy={point.y}
        r={20}
        fill="rgba(226,188,106,0)"
        stroke="rgba(226,188,106,0.35)"
        strokeWidth="1"
        animate={{ r: [16, 24, 16], opacity: [0.5, 0, 0.5] }}
        transition={{
          duration: 2.4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.5,
        }}
      />
      {/* Vòng pulse giữa */}
      <motion.circle
        cx={point.x}
        cy={point.y}
        r={13}
        fill="rgba(226,188,106,0.12)"
        stroke="rgba(226,188,106,0.4)"
        strokeWidth="1"
        animate={{ r: [10, 16, 10], opacity: [0.7, 0.1, 0.7] }}
        transition={{
          duration: 2.4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.5 + 0.3,
        }}
      />
      {/* Dot trung tâm */}
      <motion.circle
        cx={point.x}
        cy={point.y}
        r={5}
        fill={isHovered ? "#f5d98a" : "#e2bc6a"}
        stroke="rgba(255,255,255,0.6)"
        strokeWidth="1.5"
        animate={{ scale: isHovered ? 1.4 : 1 }}
        transition={{ duration: 0.2 }}
      />
      {/* Label số */}
      <text
        x={point.x + 12}
        y={point.y - 10}
        fill="rgba(234,242,228,0.75)"
        fontSize="10"
        fontFamily="monospace"
      >
        {String(index + 1).padStart(2, "0")}
      </text>

      {/* Popup ảnh khi hover — scale từ vị trí điểm phóng ra */}
      {isHovered && (
        <foreignObject
          x={popupX}
          y={popupY}
          width="110"
          height="82"
          style={{ overflow: "visible" }}
        >
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
            style={{
              transformOrigin: `${point.x - popupX}px ${point.y - popupY}px`,
              borderRadius: "10px",
              overflow: "hidden",
              width: "110px",
              height: "82px",
              boxShadow:
                "0 10px 32px rgba(0,0,0,0.7), 0 0 0 1.5px rgba(226,188,106,0.5)",
            }}
          >
            <img
              src={point.img}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </motion.div>
        </foreignObject>
      )}
    </motion.g>
  );
}

interface MapSVGProps {
  animated: boolean;
  lineProgress: MotionValue<number>;
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
  signalText: string;
}

function MapSVG({
  animated,
  lineProgress,
  hoveredIndex,
  setHoveredIndex,
  signalText,
}: MapSVGProps) {
  return (
    <svg
      viewBox="0 0 500 500"
      className="relative h-full w-full"
      aria-label={signalText}
      role="img"
      style={{ overflow: "visible" }}
    >
      {/* Vùng đất (polygon) */}
      <path
        d="M92 142L165 99L238 139L285 106L352 143L401 207L376 267L416 321L363 395L274 371L225 418L156 384L117 331L67 291L93 232L58 187Z"
        fill="rgba(98,145,107,.18)"
        stroke="rgba(190,218,186,.48)"
        strokeWidth="1.5"
      />

      {/* Đường vàng — đi qua đúng P1→P2→P3 */}
      {animated ? (
        <motion.path
          d={YELLOW_PATH}
          fill="none"
          stroke="rgba(218,190,113,.85)"
          strokeWidth="2"
          pathLength={1}
          style={{ pathLength: lineProgress }}
        />
      ) : (
        <motion.path
          d={YELLOW_PATH}
          fill="none"
          stroke="rgba(218,190,113,.85)"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
        />
      )}

      {/* Đường xanh lá */}
      {animated ? (
        <motion.path
          d={GREEN_PATH}
          fill="none"
          stroke="rgba(126,184,131,.85)"
          strokeWidth="3"
          pathLength={1}
          style={{ pathLength: lineProgress }}
        />
      ) : (
        <motion.path
          d={GREEN_PATH}
          fill="none"
          stroke="rgba(126,184,131,.85)"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: "easeInOut", delay: 0.2 }}
        />
      )}

      {/* Các điểm với pulse + hover popup */}
      {MAP_POINTS.map((point, index) => {
        if (animated) {
          return (
            <motion.g key={`wrap-${index}`} style={{ opacity: lineProgress }}>
              <MapPoint
                point={point}
                index={index}
                isHovered={hoveredIndex === index}
                onHover={() => setHoveredIndex(index)}
                onLeave={() => setHoveredIndex(null)}
              />
            </motion.g>
          );
        }
        return (
          <motion.g
            key={`wrap-${index}`}
            initial={{ opacity: 0, scale: 0 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.8 + index * 0.15 }}
          >
            <MapPoint
              point={point}
              index={index}
              isHovered={hoveredIndex === index}
              onHover={() => setHoveredIndex(index)}
              onLeave={() => setHoveredIndex(null)}
            />
          </motion.g>
        );
      })}
    </svg>
  );
}

export function MapScene({ isMobile }: { isMobile: boolean }) {
  const t = useTranslations("landingStory.intro");
  const sceneRef = useRef<HTMLElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });
  const mapScale = useTransform(scrollYProgress, [0, 0.75, 1], [0.72, 1, 1.12]);
  const mapOpacity = useTransform(
    scrollYProgress,
    [0, 0.15, 0.9],
    [0.2, 1, 0.7],
  );
  const lineProgress = useTransform(scrollYProgress, [0.12, 0.7], [0, 1]);
  const copyY = useTransform(scrollYProgress, [0, 0.22, 0.8], [40, 0, -20]);
  const mapY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  if (isMobile) {
    return (
      <section
        ref={sceneRef}
        className="relative bg-[#0b1c17] py-20 px-6 overflow-hidden"
        id="story"
        data-story="ecosystem-story"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(78,126,75,.24),transparent_50%),linear-gradient(180deg,#0b1c17,#07110e)]" />
        <div className="absolute inset-0 opacity-15 [background-image:url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')]" />
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(210,230,207,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(210,230,207,.08)_1px,transparent_1px)] [background-size:72px_72px]" />

        <div className="relative z-10 flex flex-col gap-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <StoryCopy
              eyebrow={t("eyebrow")}
              title={t("title")}
              body={t("body")}
            />
          </motion.div>

          <motion.div
            className="relative mx-auto flex aspect-square w-full max-w-[28rem] items-center justify-center"
            initial={{ opacity: 0, scale: 0.88 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <div className="absolute inset-[9%] rounded-full border border-primary/30 shadow-[0_0_120px_rgba(91,154,108,.18)] backdrop-blur-sm" />
            <div className="absolute inset-[18%] rounded-full border border-accent/20" />
            <MapSVG
              animated={false}
              lineProgress={lineProgress}
              hoveredIndex={hoveredIndex}
              setHoveredIndex={setHoveredIndex}
              signalText={t("signal")}
            />
            <p className="absolute bottom-[12%] left-1/2 -translate-x-1/2 whitespace-nowrap font-body text-xs uppercase tracking-[0.2em] text-foreground/60">
              {t("signal")}
            </p>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sceneRef}
      className="relative h-[230vh] bg-[#0b1c17]"
      id="story"
      data-story="ecosystem-story"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(78,126,75,.24),transparent_50%),linear-gradient(180deg,#0b1c17,#07110e)]" />
        <div className="absolute inset-0 opacity-15 [background-image:url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')]" />
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(210,230,207,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(210,230,207,.08)_1px,transparent_1px)] [background-size:72px_72px]" />

        <motion.div
          className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-6 md:grid-cols-2 md:px-10"
          style={{ y: copyY }}
        >
          <StoryCopy
            eyebrow={t("eyebrow")}
            title={t("title")}
            body={t("body")}
          />

          <motion.div
            className="relative mx-auto flex aspect-square w-full max-w-[34rem] items-center justify-center"
            style={{ scale: mapScale, opacity: mapOpacity, y: mapY }}
          >
            <div className="absolute inset-[9%] rounded-full border border-primary/30 shadow-[0_0_150px_rgba(91,154,108,.25)] backdrop-blur-sm" />
            <div className="absolute inset-[18%] rounded-full border border-accent/30 shadow-inner" />
            <MapSVG
              animated={true}
              lineProgress={lineProgress}
              hoveredIndex={hoveredIndex}
              setHoveredIndex={setHoveredIndex}
              signalText={t("signal")}
            />
            <p className="absolute bottom-[12%] left-1/2 -translate-x-1/2 whitespace-nowrap font-body text-xs uppercase tracking-[0.2em] text-foreground/60">
              {t("signal")}
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
