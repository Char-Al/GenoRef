import { useEffect, useMemo, useRef, useState } from "react";
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
} from "d3-force";
import {
  pathologies,
  buildGraph,
  EDGE_TYPES,
  transmissionOf,
} from "../data/pathologies.js";

const WIDTH = 900;
const HEIGHT = 560;
const PADDING = 70;
const DRAG_THRESHOLD = 4;

function clampNode(n) {
  n.x = Math.max(PADDING, Math.min(WIDTH - PADDING, n.x));
  n.y = Math.max(PADDING, Math.min(HEIGHT - PADDING, n.y));
}

function EdgeTypeToggle({ type, meta, active, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "border-slate-300 bg-white text-slate-700 shadow-sm"
          : "border-slate-200 bg-slate-50 text-slate-400"
      }`}
    >
      <svg width="24" height="6" className="shrink-0">
        <line
          x1="0"
          y1="3"
          x2="24"
          y2="3"
          stroke={meta.color}
          strokeWidth="2"
          strokeDasharray={meta.dash === "none" ? undefined : meta.dash}
        />
      </svg>
      {meta.label}
    </button>
  );
}

export default function GraphView({ onOpen }) {
  const [edgeTypes, setEdgeTypes] = useState({
    gene: true,
    groupe: true,
    differentiel: true,
  });
  const [hovered, setHovered] = useState(null);
  const svgRef = useRef(null);
  const simulationRef = useRef(null);
  const dragRef = useRef({ moved: false, node: null });
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);

  const graph = useMemo(
    () => buildGraph(pathologies, edgeTypes),
    [edgeTypes]
  );

  useEffect(() => {
    const simNodes = graph.nodes.map((n) => ({
      ...n,
      x: WIDTH / 2 + (Math.random() - 0.5) * 120,
      y: HEIGHT / 2 + (Math.random() - 0.5) * 120,
    }));
    const simLinks = graph.links.map((l) => ({ ...l }));

    simNodes.forEach(clampNode);

    const simulation = forceSimulation(simNodes)
      .force("charge", forceManyBody().strength(-380))
      .force(
        "link",
        forceLink(simLinks)
          .id((d) => d.id)
          .distance((l) => (l.type === "gene" ? 140 : 200))
          .strength(0.4)
      )
      .force("x", forceX(WIDTH / 2).strength(0.06))
      .force("y", forceY(HEIGHT / 2).strength(0.08))
      .force("collide", forceCollide().radius(62))
      .on("tick", () => {
        simNodes.forEach(clampNode);
        setNodes([...simNodes]);
        setLinks([...simLinks]);
      });

    simulationRef.current = simulation;

    return () => simulation.stop();
  }, [graph]);

  const handlePointerDown = (event, node) => {
    event.preventDefault();
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scale = Math.min(rect.width / WIDTH, rect.height / HEIGHT);
    dragRef.current = {
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
      node,
    };

    const move = (e) => {
      if (
        Math.abs(e.clientX - dragRef.current.startX) > DRAG_THRESHOLD ||
        Math.abs(e.clientY - dragRef.current.startY) > DRAG_THRESHOLD
      ) {
        dragRef.current.moved = true;
      }
      if (!dragRef.current.moved) return;
      node.fx = Math.max(
        PADDING,
        Math.min(WIDTH - PADDING, (e.clientX - rect.left) / scale)
      );
      node.fy = Math.max(
        PADDING,
        Math.min(HEIGHT - PADDING, (e.clientY - rect.top) / scale)
      );
      simulationRef.current?.alphaTarget(0.25).restart();
    };
    const up = () => {
      node.fx = null;
      node.fy = null;
      simulationRef.current?.alphaTarget(0);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const handleClick = (node) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    onOpen(node.id);
  };

  const connectedLinks = links.filter(
    (l) => l.source.id === hovered || l.target.id === hovered
  );
  const dimmedIds = hovered
    ? new Set(
        connectedLinks.flatMap((l) => [l.source.id, l.target.id]).filter(
          (id) => id !== hovered
        )
      )
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Afficher les liens :
        </span>
        {Object.entries(EDGE_TYPES).map(([type, meta]) => (
          <EdgeTypeToggle
            key={type}
            type={type}
            meta={meta}
            active={edgeTypes[type]}
            onToggle={() =>
              setEdgeTypes((prev) => ({ ...prev, [type]: !prev[type] }))
            }
          />
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        {Object.entries(
          pathologies.reduce((acc, p) => {
            acc[p.transmission] = transmissionOf(p);
            return acc;
          }, {})
        ).map(([code, meta]) => (
          <span key={code} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: meta.color }}
            />
            {meta.label}
          </span>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label="Graphe des liens entre pathologies"
        >
          {links.map((l, i) => {
            const meta = EDGE_TYPES[l.type];
            const dimmed = hovered && !connectedLinks.includes(l);
            return (
              <line
                key={`${l.type}-${i}`}
                x1={l.source.x}
                y1={l.source.y}
                x2={l.target.x}
                y2={l.target.y}
                stroke={meta.color}
                strokeWidth={hovered && connectedLinks.includes(l) ? 2.5 : 1.5}
                strokeDasharray={meta.dash === "none" ? undefined : meta.dash}
                opacity={dimmed ? 0.12 : 0.7}
              />
            );
          })}
          {hovered &&
            connectedLinks.map((l, i) => {
              const mx = (l.source.x + l.target.x) / 2;
              const my = (l.source.y + l.target.y) / 2;
              return (
                <text
                  key={`label-${i}`}
                  x={mx}
                  y={my - 6}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-medium"
                >
                  {l.label}
                </text>
              );
            })}
          {nodes.map((n) => {
            const meta = transmissionOf(n);
            const dimmed =
              hovered && n.id !== hovered && !dimmedIds.has(n.id);
            return (
              <g
                key={n.id}
                transform={`translate(${n.x},${n.y})`}
                opacity={dimmed ? 0.25 : 1}
                className="cursor-pointer"
                onPointerDown={(e) => handlePointerDown(e, n)}
                onClick={() => handleClick(n)}
                onPointerEnter={() => setHovered(n.id)}
                onPointerLeave={() => setHovered(null)}
              >
                <circle r="34" fill={meta.color} opacity="0.12" />
                <circle r="7" fill={meta.color} />
                <text
                  textAnchor="middle"
                  y="-14"
                  className="fill-slate-700 text-[11px] font-semibold"
                >
                  {n.label.length > 22 ? `${n.label.slice(0, 21)}…` : n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="mt-3 text-center text-xs text-slate-400">
        Cliquez sur une pathologie pour ouvrir sa fiche — glissez un nœud pour
        réorganiser le graphe.
      </p>
    </div>
  );
}
