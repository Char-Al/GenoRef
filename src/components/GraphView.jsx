import { useEffect, useMemo, useRef, useState } from "react";
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation } from "d3-force";
import {
  pathologies,
  buildGraph,
  EDGE_TYPES,
  transmissionOf,
} from "../data/pathologies.js";

const WIDTH = 900;
const HEIGHT = 560;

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
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);

  const graph = useMemo(
    () => buildGraph(pathologies, edgeTypes),
    [edgeTypes]
  );

  useEffect(() => {
    const initialNodes = graph.nodes.map((n, i) => {
      const angle = (i / graph.nodes.length) * 2 * Math.PI;
      return {
        ...n,
        x: WIDTH / 2 + Math.cos(angle) * 220,
        y: HEIGHT / 2 + Math.sin(angle) * 180,
      };
    });
    const initialLinks = graph.links.map((l) => ({ ...l }));

    const simulation = forceSimulation(initialNodes)
      .force("charge", forceManyBody().strength(-600))
      .force(
        "link",
        forceLink(initialLinks)
          .id((d) => d.id)
          .distance((l) => (l.type === "gene" ? 120 : 180))
          .strength(0.5)
      )
      .force("center", forceCenter(WIDTH / 2, HEIGHT / 2))
      .force("collide", forceCollide().radius(55))
      .stop();

    for (let i = 0; i < 300; i += 1) simulation.tick();

    setNodes(initialNodes);
    setLinks(initialLinks);
    simulationRef.current = simulation;

    return () => simulation.stop();
  }, [graph]);

  const handlePointerDown = (event, node) => {
    event.preventDefault();
    const svg = svgRef.current;
    const rect = svg.getBoundingClientRect();
    const scale = Math.min(rect.width / WIDTH, rect.height / HEIGHT);
    const offsetX = event.clientX - (rect.left + node.x * scale);
    const offsetY = event.clientY - (rect.top + node.y * scale);
    node.fx = node.x;
    node.fy = node.y;

    const move = (e) => {
      node.fx = (e.clientX - rect.left - offsetX) / scale;
      node.fy = (e.clientY - rect.top - offsetY) / scale;
      simulationRef.current?.alphaTarget(0.3).restart();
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
                onClick={() => onOpen(n.id)}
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
