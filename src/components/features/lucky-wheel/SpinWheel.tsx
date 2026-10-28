"use client";

import { motion, type Transition } from "motion/react";
import { useId } from "react";

import type { LuckyWheelPrizeId } from "@/data/lucky-wheel";
import { cn } from "@/lib/utils";

import { MascotFace, type MascotMood } from "./mascot";
import { PRIZE_STYLE, SliceMark } from "./prize-marks";

const FRAME = 109;
const GOLD_EDGE = 98.5;
const BULB_RADIUS = 104;
const BULBS = 24;
const FACE = 95;
const MARK_RADIUS = 48;
const MARK_SIZE = 46;
const LABEL_RADIUS = 79;

/** Quick start, long hopeful slow-down: the last turn takes most of the time. */
const SPIN: Transition = { duration: 5.6, ease: [0.12, 0.8, 0.2, 1] };

/** `x y` of the point `radius` out at `degrees` clockwise from 12 o'clock. */
function polar(radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  // Fixed decimals keep the server and client markup identical.
  const x = (radius * Math.sin(radians)).toFixed(3);
  const y = (-radius * Math.cos(radians)).toFixed(3);
  return `${x} ${y}`;
}

function slicePath(index: number, slice: number) {
  const start = index * slice;
  return `M0 0 L${polar(FACE, start)} A${FACE} ${FACE} 0 0 1 ${polar(FACE, start + slice)} Z`;
}

interface SpinWheelProps {
  /** One equal slice per prize, with the name printed on it. */
  slots: readonly { id: LuckyWheelPrizeId; label: string }[];
  /** Clockwise rotation in degrees; changing it spins the wheel there. */
  rotation: number;
  /** Slice that won the last spin, lit once the wheel has stopped. */
  winner: number | null;
  mood: MascotMood;
  /** While true the bulbs chase and the pointer ticks against the pegs. */
  spinning: boolean;
  label: string;
  onSettled: () => void;
  className?: string;
}

/**
 * The prize wheel: a wooden frame with a gold edge and twinkling bulbs, the
 * prize face that turns underneath a fixed red pointer, and Edi on the hub.
 */
export function SpinWheel({
  slots,
  rotation,
  winner,
  mood,
  spinning,
  label,
  onSettled,
  className,
}: SpinWheelProps) {
  const id = useId();
  const wood = `${id}-wood`;
  const gold = `${id}-gold`;
  const shade = `${id}-shade`;
  const rays = `${id}-rays`;
  const slice = 360 / slots.length;

  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative aspect-square w-full", className)}
    >
      {/* Golden light rays turning slowly behind the frame. */}
      <svg
        viewBox="-100 -100 200 200"
        aria-hidden
        className={cn(
          "absolute -inset-[28%] size-[156%] animate-wheel-rays motion-reduce:animate-none",
          spinning && "[animation-duration:12s]",
        )}
      >
        <defs>
          <radialGradient id={rays} r="50%">
            <stop offset="60%" stopColor="#fff1c2" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#f5be42" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({ length: 12 }, (_, index) => (
          <path
            key={index}
            d="M0 0 L-11 -100 L11 -100 Z"
            transform={`rotate(${index * 30})`}
            fill={`url(#${rays})`}
          />
        ))}
      </svg>

      {/* Soft contact shadow under the wheel. */}
      <span
        aria-hidden
        className="absolute inset-x-[14%] -bottom-[5%] h-[9%] rounded-[50%] bg-wheel-brown/25"
      />

      <svg
        viewBox="-110 -110 220 220"
        aria-hidden
        className="absolute inset-0 size-full drop-shadow-[0_18px_22px_rgb(68_40_20/0.35)]"
      >
        <defs>
          <radialGradient id={wood} cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#c88d55" />
            <stop offset="55%" stopColor="#9a6235" />
            <stop offset="100%" stopColor="#5e3519" />
          </radialGradient>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe9a8" />
            <stop offset="45%" stopColor="#f5be42" />
            <stop offset="100%" stopColor="#b27712" />
          </linearGradient>
        </defs>
        <circle r={FRAME} fill={`url(#${wood})`} />
        {/* Wood grain rings. */}
        <circle
          r={FRAME - 4}
          fill="none"
          stroke="#442814"
          strokeOpacity={0.18}
          strokeWidth={0.8}
        />
        <circle
          r={FRAME - 8.5}
          fill="none"
          stroke="#fff4df"
          strokeOpacity={0.12}
          strokeWidth={0.8}
        />
        <circle r={FRAME} fill="none" stroke="#442814" strokeWidth={2} />
        {Array.from({ length: BULBS }, (_, index) => (
          <g
            key={index}
            transform={`rotate(${(index * 360) / BULBS}) translate(0 ${-BULB_RADIUS})`}
          >
            <circle
              r={4.2}
              fill="#f5be42"
              className={cn(
                "animate-wheel-twinkle motion-reduce:animate-none",
                index % 2 === 1 && "[animation-delay:0.45s]",
                // Spinning: the lights chase round the rim.
                spinning && "[animation-duration:0.22s]",
                spinning && index % 2 === 1 && "[animation-delay:0.11s]",
              )}
            />
            <circle r={2.3} fill="#fff8e6" />
          </g>
        ))}
        <circle
          r={GOLD_EDGE}
          fill="#442814"
          stroke={`url(#${gold})`}
          strokeWidth={4.5}
        />
      </svg>

      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ rotate: rotation }}
        transition={SPIN}
        onAnimationComplete={onSettled}
      >
        <svg viewBox="-110 -110 220 220" aria-hidden className="size-full">
          {slots.map(({ id: prizeId, label: name }, index) => {
            const middle = index * slice + slice / 2;
            return (
              <g key={prizeId}>
                <path
                  d={slicePath(index, slice)}
                  stroke="#f5be42"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  className={PRIZE_STYLE[prizeId].slice}
                />
                <g transform={`rotate(${middle}) translate(0 ${-MARK_RADIUS})`}>
                  <SliceMark id={prizeId} size={MARK_SIZE} />
                </g>
                <text
                  transform={`rotate(${middle}) translate(0 ${-LABEL_RADIUS})`}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={10.5}
                  className={cn(
                    "font-cute font-extrabold",
                    PRIZE_STYLE[prizeId].label,
                  )}
                >
                  {name}
                </text>
              </g>
            );
          })}
          {/* Gold pegs on the slice lines, which the pointer ticks against. */}
          {slots.map(({ id: prizeId }, index) => (
            <circle
              key={prizeId}
              r={3.4}
              transform={`rotate(${index * slice}) translate(0 ${-(FACE - 5)})`}
              fill="#f5be42"
              stroke="#442814"
              strokeWidth={1.2}
            />
          ))}
          {winner !== null ? (
            <>
              {/* Dim the rest so the winning slice reads at a glance. */}
              {slots.map((_, index) =>
                index === winner ? null : (
                  <path
                    key={index}
                    d={slicePath(index, slice)}
                    fill="#442814"
                    fillOpacity={0.38}
                  />
                ),
              )}
              <path
                d={slicePath(winner, slice)}
                fill="#fff8e6"
                fillOpacity={0.22}
                stroke="#f5be42"
                strokeWidth={3.5}
                strokeLinejoin="round"
                className="animate-wheel-glow motion-reduce:animate-none"
              />
            </>
          ) : null}
        </svg>
      </motion.div>

      {/* Fixed layer: inner shading, gloss and the hub. */}
      <svg
        viewBox="-110 -110 220 220"
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <radialGradient id={shade} r="50%">
            <stop offset="78%" stopColor="#442814" stopOpacity={0} />
            <stop offset="100%" stopColor="#442814" stopOpacity={0.35} />
          </radialGradient>
        </defs>
        <circle r={FACE} fill={`url(#${shade})`} />
        <path
          d="M-78 -40 A88 88 0 0 1 40 -84 A96 96 0 0 0 -78 -40 Z"
          fill="#ffffff"
          fillOpacity={0.16}
        />
        <circle
          r={25}
          fill={`url(#${gold})`}
          stroke="#442814"
          strokeWidth={2}
        />
        <circle r={20} fill="#fff4df" />
      </svg>
      <span className="absolute top-1/2 left-1/2 size-[17%] -translate-1/2">
        <MascotFace
          mood={mood}
          className="size-full animate-wheel-bob motion-reduce:animate-none"
        />
      </span>

      {/* Pointer at 12 o'clock: it bobs while waiting and ticks against the
          pegs while the wheel turns, but never turns with it. */}
      <span className="absolute top-0 left-1/2 w-[11%] -translate-x-1/2 -translate-y-[38%]">
        <svg
          viewBox="0 0 44 56"
          aria-hidden
          className={cn(
            "block w-full origin-[50%_34%] drop-shadow-[0_4px_3px_rgb(68_40_20/0.4)] motion-reduce:animate-none",
            spinning ? "animate-wheel-tick" : "animate-wheel-bob",
          )}
        >
          <path
            d="M22 53 L7 25 A16.5 16.5 0 1 1 37 25 Z"
            fill="#d92d28"
            stroke="#442814"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d="M11 16 A12 12 0 0 1 22 8"
            fill="none"
            stroke="#ffffff"
            strokeOpacity={0.55}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <circle
            cx={22}
            cy={19}
            r={6}
            fill="#f5be42"
            stroke="#442814"
            strokeWidth={2}
          />
        </svg>
      </span>
    </div>
  );
}
