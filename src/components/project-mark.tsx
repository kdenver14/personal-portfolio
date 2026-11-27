import type { CSSProperties } from "react";
import type { Demo, OperatorBeat, PipelineStop } from "@/domain/datasheet";
import samples from "@/data/gesture-samples.json";
import { HAND_CONNECTIONS, meanPose, parseGestureFile, type Point } from "@/lib/landmarks";
import { sortedSlots } from "@/lib/sort";

type CSSVars = CSSProperties & Record<`--${string}`, string>;

/** Every mark is drawn in the same box, so the four rows line up. */
const WIDTH = 88;
const HEIGHT = 48;
const INSET = 4;
const DECIMALS = 1;

const STOP_RADIUS = 3.4;
const PULSE_RADIUS = 2;

const BAR_WIDTH = 5;
const BAR_MAX_HEIGHT = 42;
const BAR_BASE = 46;

const JOINT_RADIUS = 1.6;
const HAND_SCALE = 60;
const WRIST: Point = [62, 46];
/** MediaPipe divides x by the frame's width and y by its height, so x is widened back by the frame's aspect.
    shortcut: 16:9 is assumed (collect_data.py keeps the webcam's default size) and the pop-up's hands draw 1:1;
    confirm the recording camera's ratio and share one constant from lib/landmarks.ts with all three views. */
const FRAME_ASPECT = 16 / 9;
const REST_GESTURE = "open_hand";
const HOVER_GESTURE = "peace";

/** globals.css cycles exactly this many beats: each shows for a fifth of the mark-beat loop. */
const OPERATOR_BEATS = 5;
const EXPRESSION_Y = 14;
const RESULT_Y = 44;
const TEXT_RIGHT = WIDTH - INSET / 2;

const at = (n: number) => Number(n.toFixed(DECIMALS));

const GESTURES = parseGestureFile(samples);

function handPose(gesture: string): Point[] {
  const set = GESTURES.find((entry) => entry.gesture === gesture);
  if (!set) {
    throw new Error(`No recorded samples for the "${gesture}" gesture`);
  }
  return meanPose(set.samples).map(([x, y]) => [at(WRIST[0] + x * FRAME_ASPECT * HAND_SCALE), at(WRIST[1] + y * HAND_SCALE)] as const);
}

const REST_POSE = handPose(REST_GESTURE);
const HOVER_POSE = handPose(HOVER_GESTURE);

/** uptime-monitor: the pipeline's stops, solid where built and dashed where planned, with a check running along. */
function PipelineMark({ stops }: { stops: readonly PipelineStop[] }) {
  const gap = (WIDTH - 2 * INSET) / Math.max(stops.length - 1, 1);
  const stopX = (i: number) => at(INSET + i * gap);
  const run: CSSVars = { "--run": `${at(gap * (stops.length - 1))}px` };
  return (
    <>
      {/* The track runs between stops, not through them, so dashed planned stops stay hollow on any row tint. */}
      {stops.slice(1).map((stop, i) => (
        <line key={stop.name} className="mark-track" x1={stopX(i) + STOP_RADIUS} y1={HEIGHT / 2} x2={stopX(i + 1) - STOP_RADIUS} y2={HEIGHT / 2} />
      ))}
      {stops.map((stop, i) => (
        <circle key={stop.name} className={stop.planned ? "mark-stop is-planned" : "mark-stop"} cx={stopX(i)} cy={HEIGHT / 2} r={STOP_RADIUS} />
      ))}
      <circle className="mark-pulse" cx={INSET} cy={HEIGHT / 2} r={PULSE_RADIUS} style={run} />
    </>
  );
}

/** DSA: the array the sorts start from; each bar slides to the slot it ends in. */
function SortMark({ values }: { values: readonly number[] }) {
  const slots = sortedSlots(values);
  const slot = (WIDTH - 2 * INSET) / Math.max(values.length, 1);
  const tallest = Math.max(...values, 1);
  return values.map((value, i) => {
    const height = at((value / tallest) * BAR_MAX_HEIGHT);
    const shift: CSSVars = { "--shift": `${at(((slots[i] ?? i) - i) * slot)}px` };
    return (
      <rect
        key={i}
        className="mark-bar"
        x={at(INSET + i * slot + (slot - BAR_WIDTH) / 2)}
        y={at(BAR_BASE - height)}
        width={BAR_WIDTH}
        height={height}
        rx={BAR_WIDTH / 2}
        style={shift}
      />
    );
  });
}

function Hand({ pose, className }: { pose: readonly Point[]; className: string }) {
  return (
    <g className={className}>
      {HAND_CONNECTIONS.map(([a, b]) => {
        const [p, q] = [pose[a], pose[b]];
        return p && q ? <line key={`${a}-${b}`} className="mark-bone" x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} /> : null;
      })}
      {pose.map(([x, y], i) => <circle key={i} className="mark-joint" cx={x} cy={y} r={JOINT_RADIUS} />)}
    </g>
  );
}

/** Int wrapper: a and b through its overloaded operators, with what main.cpp prints. */
function OperatorsMark({ beats }: { beats: readonly OperatorBeat[] }) {
  if (beats.length < OPERATOR_BEATS) {
    throw new Error(`The Int mark cycles ${OPERATOR_BEATS} beats but the demo has ${beats.length}`);
  }
  return beats.slice(0, OPERATOR_BEATS).map((beat, i) => {
    const order: CSSVars = { "--i": String(i) };
    return (
      <g key={beat.expression} className="mark-beat" style={order}>
        <text className="mark-expression" x={TEXT_RIGHT} y={EXPRESSION_Y} textAnchor="end">{beat.expression}</text>
        <text className="mark-result" x={TEXT_RIGHT} y={RESULT_Y} textAnchor="end">{beat.result}</text>
      </g>
    );
  });
}

function MarkBody({ demo }: { demo: Demo }) {
  switch (demo.kind) {
    case "pipeline":
      return <PipelineMark stops={demo.stops} />;
    case "sort":
      return <SortMark values={demo.runs[0]?.values ?? []} />;
    case "gesture":
      return (
        <>
          <Hand pose={REST_POSE} className="mark-hand" />
          <Hand pose={HOVER_POSE} className="mark-hand is-hover" />
        </>
      );
    case "operators":
      return <OperatorsMark beats={demo.beats} />;
  }
}

/** A small drawing of a featured project's demo, from the same data; it plays one beat when its row is pointed at. */
export function ProjectMark({ demo }: { demo: Demo }) {
  return (
    <svg className="project-mark" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      <MarkBody demo={demo} />
    </svg>
  );
}
