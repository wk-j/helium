"use client";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import { Icon } from "./icon.tsx";
import { type MapCheck, type MapEdge, type MapNode, placeMap } from "./layout.ts";
import { Link } from "./link.tsx";

const CheckLine = ({ check: { tone, name, note, title, to } }: { check: MapCheck }) => {
  const inside = (
    <>
      <Icon name={tone} size={12} />
      <span>{name}</span>
      {note && <b>{note}</b>}
    </>
  );
  return (
    <li data-tone={tone} title={title}>
      {to === undefined ? <span>{inside}</span> : <Link to={to}>{inside}</Link>}
    </li>
  );
};

interface SystemMapProps extends Attributes {
  label: string;
  nodes: readonly MapNode[];
  edges: readonly MapEdge[];
  /** It goes downwards. Otherwise it goes from left to right, and downwards only where there is no room for that. */
  down?: boolean;
}

/** A system with what came of it: its parts, what leads from one to the next, and what was checked where. Where it does not fit it scrolls. */
export function SystemMap({ label, nodes, edges, down = false, ...rest }: SystemMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(Infinity);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setRoom(entry!.contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  const own = useMemo(() => placeMap(nodes, edges, down), [nodes, edges, down]);
  const isTight = !down && own.width > room;
  const turned = useMemo(() => (isTight ? placeMap(nodes, edges, true) : undefined), [nodes, edges, isTight]);
  const map = turned && turned.width < own.width ? turned : own;
  const names = new Map(nodes.map((node) => [node.key, node.name]));
  return (
    <div {...rest} ref={box} className="he-map" role="group" aria-label={label} tabIndex={map.width > room ? 0 : undefined}>
      <div style={{ width: map.width, height: map.height }}>
        <svg width={map.width} height={map.height} aria-hidden="true">
          {map.groups.map(({ name, ...at }) => (
            <rect key={name} className="he-map-group" {...at} rx="20" />
          ))}
          {map.edges.map(({ edge, line, head, idle }, i) => (
            <g key={i} className="he-map-edge" data-kind={edge.kind} data-idle={idle || undefined}>
              <path d={line} />
              <path d={head} />
            </g>
          ))}
          {map.groups.map(({ name, x, y }) => (
            <text key={name} className="he-map-group" x={x + 14} y={y + 21}>
              {name}
            </text>
          ))}
          {map.edges.map(
            ({ edge, label: at }, i) =>
              at && (
                <text key={i} className="he-map-name" x={at.x} y={at.y} data-grouped={at.grouped || undefined}>
                  {edge.name}
                </text>
              ),
          )}
        </svg>
        <ul>
          {nodes.map(({ key, name, sub, kind, group, tone, idle, title, to, checks }, i) => {
            const { x, y, width, height, outline } = map.nodes[i]!;
            const leads = edges.filter((edge) => edge.from === key && names.has(edge.to)).map((edge) => names.get(edge.to));
            return (
              <li key={key} className="he-map-node" data-kind={kind} data-tone={tone} data-idle={idle || undefined} data-grouped={group !== undefined || undefined} title={title} style={{ left: x, top: y, width, height }}>
                <svg width={width} height={height} aria-hidden="true">
                  <path d={outline} />
                </svg>
                <strong>{to === undefined ? name : <Link to={to}>{name}</Link>}</strong>
                {sub && <small>{sub}</small>}
                {tone && tone !== "soft" && (
                  <i>
                    <Icon name={tone} size={11} />
                  </i>
                )}
                {/* What the drawing says by where things stand. */}
                <span className="he-only-read">{[tone !== "soft" && tone, idle && "not reached", group && `in ${group}`, leads.length > 0 && `leads to ${leads.join(", ")}`].filter(Boolean).join("; ")}</span>
                {checks && checks.length > 0 && (
                  <ul>
                    {checks.map((check) => (
                      <CheckLine key={check.key} check={check} />
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
