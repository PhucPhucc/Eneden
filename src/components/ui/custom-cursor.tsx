"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

import { useIsMobile } from "../features/landing/story/story-helpers";

export function CustomCursor() {
  const isMobile = useIsMobile();
  const [isVisible, setIsVisible] = useState(false);
  const [cursorText, setCursorText] = useState("");
  const [isHovering, setIsHovering] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 300, mass: 0.5 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    if (isMobile) return;

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX - 16);
      cursorY.set(e.clientY - 16);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      const hoverData = target
        .closest("[data-cursor]")
        ?.getAttribute("data-cursor");
      if (hoverData) {
        setCursorText(hoverData);
        setIsHovering(true);
      } else {
        setCursorText("");
        setIsHovering(false);
      }
    };

    window.addEventListener("mousemove", moveCursor);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, [cursorX, cursorY, isMobile, isVisible]);

  if (isMobile) return null;

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden flex-col items-center justify-center rounded-full mix-blend-difference lg:flex"
      style={{
        x: cursorXSpring,
        y: cursorYSpring,
        opacity: isVisible ? 1 : 0,
      }}
      animate={{
        width: isHovering ? 64 : 32,
        height: isHovering ? 64 : 32,
        backgroundColor: isHovering ? "#ffffff" : "#ffffff",
        x: isHovering ? "-50%" : "-50%",
        y: isHovering ? "-50%" : "-50%",
      }}
      initial={{ opacity: 0, scale: 0.5 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {cursorText && (
        <span className="text-[10px] font-bold uppercase tracking-widest text-black mix-blend-normal text-center leading-none">
          {cursorText}
        </span>
      )}
    </motion.div>
  );
}
