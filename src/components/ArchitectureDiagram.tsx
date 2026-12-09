import { useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import { DIAGRAM_NODES, type DiagramNode } from '../data/portfolio';

const NODE_COORDS: Record<DiagramNode['id'], { x: number; y: number; w: number; h: number }> = {
  core: { x: 10, y: 74, w: 210, h: 118 },
  portraits: { x: 300, y: 34, w: 225, h: 56 },
  commands: { x: 300, y: 103, w: 225, h: 56 },
  localization: { x: 300, y: 172, w: 225, h: 56 },
  project: { x: 605, y: 74, w: 205, h: 118 }
};

const PLUGIN_IDS: Array<'portraits' | 'commands' | 'localization'> = [
  'portraits',
  'commands',
  'localization'
];

export function ArchitectureDiagram() {
  const [selectedId, setSelectedId] = useState<DiagramNode['id']>(DIAGRAM_NODES[0].id);
  const [hoveredId, setHoveredId] = useState<DiagramNode['id'] | null>(null);

  const selectedNode = DIAGRAM_NODES.find((n) => n.id === selectedId) ?? DIAGRAM_NODES[0];
  const isEdgeSelected = (a: DiagramNode['id'], b: DiagramNode['id']) =>
    selectedId === a || selectedId === b;
  const isEdgeHovered = (a: DiagramNode['id'], b: DiagramNode['id']) =>
    hoveredId !== null && (hoveredId === a || hoveredId === b);

  return (
    <div className="border border-[#745350]/40 bg-[#FFFEEE] shadow-[6px_6px_0_#745350]">
      <div className="border-b border-[#745350]/30 bg-[#745350] px-5 py-4 text-[#FFFEEE] space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-mono-spec text-xs font-semibold text-[#F2CE79]">
            <span className="inline-block h-[2px] w-4 bg-[#F2CE79]" aria-hidden="true" />
            DialogueSystem の仕組み図（コアとプラグインの分離構造）
          </p>
          <span className="inline-flex items-center gap-1.5 border border-[#F2CE79]/50 bg-[#67323B]/60 px-2.5 py-1 font-mono-spec text-[11px] font-medium text-[#FFFEEE]/90">
            <MousePointerClick className="h-3.5 w-3.5 text-[#F2CE79]" />
            <span>ノードを押して役割を切り替え</span>
          </span>
        </div>
        <p className="text-xs leading-[1.75] text-[#FFFEEE]/80">
          会話の「進行処理（左）」と、ゲームごとに仕様が変わりやすい「演出・コマンド・翻訳などの拡張機能（中央）」を切り離し、必要な機能だけを選んでゲーム（右）へ組み込める仕組みです。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 bg-[#ECE0A9] border-b lg:border-b-0 lg:border-r border-[#745350]/25 flex flex-col justify-between">
          <div className="w-full overflow-x-auto px-4 pt-5 pb-3">
            <svg
              viewBox="0 0 820 248"
              className="w-full min-w-[580px] h-auto select-none"
              role="img"
              aria-label="DialogueSystem の仕組み図"
            >
              <text
                x="115"
                y="18"
                textAnchor="middle"
                fill="#745350"
                fontSize="11"
                fontWeight="600"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                ① 進行の中核（共通コア）
              </text>
              <text
                x="412"
                y="18"
                textAnchor="middle"
                fill="#745350"
                fontSize="11"
                fontWeight="600"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                ② 着脱できる主な拡張機能（プラグイン例）
              </text>
              <text
                x="707"
                y="18"
                textAnchor="middle"
                fill="#745350"
                fontSize="11"
                fontWeight="600"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                ③ 導入先のゲーム本体
              </text>

              {PLUGIN_IDS.map((pluginId) => {
                const active = isEdgeSelected('core', pluginId);
                const hovered = isEdgeHovered('core', pluginId);
                const targetY = NODE_COORDS[pluginId].y + 28;
                const d = `M 220 133 C 260 133, 260 ${targetY}, 300 ${targetY}`;
                return (
                  <g key={`core-${pluginId}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={active ? '#C8625C' : hovered ? '#67323B' : 'rgba(116, 83, 80, 0.35)'}
                      strokeWidth={active ? 2.5 : hovered ? 2 : 1.2}
                      className="transition-all duration-150 ease-out"
                    />
                    {active && (
                      <path
                        d={d}
                        fill="none"
                        stroke="#FFFEEE"
                        strokeWidth={1.6}
                        className="animate-diagram-flow pointer-events-none"
                      />
                    )}
                  </g>
                );
              })}

              {PLUGIN_IDS.map((pluginId) => {
                const active = isEdgeSelected(pluginId, 'project');
                const hovered = isEdgeHovered(pluginId, 'project');
                const startY = NODE_COORDS[pluginId].y + 28;
                const d = `M 525 ${startY} C 565 ${startY}, 565 133, 605 133`;
                return (
                  <g key={`${pluginId}-project`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={active ? '#C8625C' : hovered ? '#67323B' : 'rgba(116, 83, 80, 0.35)'}
                      strokeWidth={active ? 2.5 : hovered ? 2 : 1.2}
                      className="transition-all duration-150 ease-out"
                    />
                    {active && (
                      <path
                        d={d}
                        fill="none"
                        stroke="#FFFEEE"
                        strokeWidth={1.6}
                        className="animate-diagram-flow pointer-events-none"
                      />
                    )}
                  </g>
                );
              })}

              {DIAGRAM_NODES.map((node) => {
                const pos = NODE_COORDS[node.id];
                const isSelected = node.id === selectedId;
                const isHovered = node.id === hoveredId;
                const isTall = pos.h > 80;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedId(node.id)}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(node.id)}
                    onBlur={() => setHoveredId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(node.id);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    className="group cursor-pointer focus:outline-none"
                  >
                    <rect
                      x={pos.x + 4}
                      y={pos.y + 4}
                      width={pos.w}
                      height={pos.h}
                      rx={0}
                      fill="#745350"
                      opacity={isSelected ? 0.95 : 0.7}
                      className="transition-all duration-150"
                    />
                    <g className="transition-transform duration-150 ease-out group-hover:-translate-x-[1.5px] group-hover:-translate-y-[2px] group-active:translate-x-[1px] group-active:translate-y-[1px]">
                      <rect
                        x={pos.x}
                        y={pos.y}
                        width={pos.w}
                        height={pos.h}
                        rx={0}
                        fill={isSelected ? '#C8625C' : isHovered ? '#F2CE79' : '#FFFEEE'}
                        stroke="#745350"
                        strokeWidth={isSelected ? 1.8 : 1.2}
                        className="transition-all duration-150 ease-out"
                      />
                      {isSelected && (
                        <rect x={pos.x + 12} y={pos.y + 7} width={38} height={3} fill="#F2CE79" />
                      )}
                      <text
                        x={pos.x + pos.w - 10}
                        y={pos.y + 15}
                        textAnchor="end"
                        fill={isSelected ? '#FFFEEE' : '#8B6D69'}
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                        className="transition-colors duration-150"
                      >
                        {isSelected ? '● 表示中' : isHovered ? '詳細を見る ›' : '詳細 ›'}
                      </text>
                      <text
                        x={pos.x + (isTall ? pos.w / 2 : 12)}
                        y={pos.y + (isTall ? 56 : 26)}
                        textAnchor={isTall ? 'middle' : 'start'}
                        fill={isSelected ? '#FFFEEE' : '#67323B'}
                        fontSize={isTall ? '14.5' : '12.5'}
                        fontWeight="700"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        className="transition-colors duration-150"
                      >
                        {node.label}
                      </text>
                      <text
                        x={pos.x + (isTall ? pos.w / 2 : 12)}
                        y={pos.y + (isTall ? 79 : 43)}
                        textAnchor={isTall ? 'middle' : 'start'}
                        fill={isSelected ? '#FFFEEE' : '#8B6D69'}
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                        className="transition-colors duration-150"
                      >
                        {node.subtitle}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#745350]/20 bg-[#E9DEBB] px-4 py-3">
            <span className="font-mono-spec text-[11px] text-[#745350]/80 mr-1">ノード選択:</span>
            {DIAGRAM_NODES.map((node, idx) => {
              const active = node.id === selectedId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-semibold transition-tactile ${
                    active
                      ? 'border border-[#745350] bg-[#C8625C] text-[#FFFEEE]'
                      : 'border border-[#745350]/35 bg-[#FFFEEE] text-[#67323B] hover:-translate-y-0.5 hover:bg-[#F2CE79] active:translate-y-0'
                  }`}
                >
                  {idx + 1}. {node.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={selectedNode.id}
          className="animate-content-settle lg:col-span-5 bg-[#FFFEEE] text-[#67323B] flex flex-col justify-between"
        >
          <div className="border-b border-[#E9DEBB] bg-[#C8625C] px-5 py-4 text-[#FFFEEE]">
            <div className="mb-2 h-[3px] w-10 bg-[#F2CE79]" aria-hidden="true" />
            <p className="font-mono-spec text-[11px] text-[#FFFEEE]/75 mb-1">
              {selectedNode.layer}
            </p>
            <h4 className="font-display text-2xl font-bold text-[#FFFEEE]">{selectedNode.label}</h4>
            <p className="mt-0.5 font-mono-spec text-[11px] text-[#FFFEEE]/75">
              {selectedNode.subtitle}
            </p>
          </div>
          <div className="p-5 space-y-5 flex-1 flex flex-col justify-between">
            <p className="text-sm leading-[1.85] text-[#67323B]">{selectedNode.description}</p>
            <div className="border-t border-[#E9DEBB] pt-4">
              <p className="font-mono-spec text-[11px] text-[#8B6D69] mb-1">このノードの設計意図</p>
              <p className="text-xs font-semibold text-[#67323B]">{selectedNode.constraint}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
