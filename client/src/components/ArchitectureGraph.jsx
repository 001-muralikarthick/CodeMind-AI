import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Code2 } from 'lucide-react';

function ModuleNode({ data }) {
  const badgeMap = {
    frontend: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    api: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    service: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    data: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    config: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
  };

  return (
    <div className="min-w-[190px] rounded-xl bg-slate-900 border border-slate-700 shadow-xl px-3.5 py-2.5 text-left hover:border-indigo-400 transition">
      <Handle type="target" position={Position.Left} className="!bg-indigo-400 !w-2.5 !h-2.5" />
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border ${badgeMap[data.layer] || badgeMap.service}`}>
          {data.layer}
        </span>
        <span className="text-[10px] font-mono text-slate-400">{data.lines}L</span>
      </div>
      <div className="flex items-center space-x-1.5 font-mono text-xs font-bold text-white truncate">
        <Code2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
        <span className="truncate">{data.label}</span>
      </div>
      <div className="text-[10px] text-slate-400 font-mono truncate mt-0.5">{data.path}</div>
      {(data.functionsCount > 0 || data.classesCount > 0) && (
        <div className="mt-1.5 pt-1.5 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-400">
          {data.classesCount > 0 && <span>{data.classesCount} classes</span>}
          {data.functionsCount > 0 && <span>{data.functionsCount} funcs</span>}
        </div>
      )}
      <Handle type="source" position={Position.Right} className="!bg-emerald-400 !w-2.5 !h-2.5" />
    </div>
  );
}

const nodeTypes = { moduleNode: ModuleNode };

export default function ArchitectureGraph({ graph, onSelectFile }) {
  const nodes = useMemo(
    () =>
      (graph?.nodes || []).map((n) => ({
        ...n,
        type: 'moduleNode',
      })),
    [graph]
  );

  const edges = useMemo(
    () =>
      (graph?.edges || []).map((e) => ({
        ...e,
        style: { stroke: '#818cf8', strokeWidth: 2 },
        labelStyle: { fill: '#cbd5e1', fontSize: 10, fontWeight: 600 },
        labelBgStyle: { fill: '#0f172a', fillOpacity: 0.85 },
      })),
    [graph]
  );

  if (!nodes.length) {
    return (
      <div className="h-80 rounded-2xl border border-slate-800 bg-slate-950 flex items-center justify-center text-sm text-slate-400">
        No module graph nodes detected for this repository.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>Frontend</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>API / Routes</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>Services / Logic</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>Database / Models</span>
        </div>
        <span className="text-[11px] text-slate-400">Drag nodes, scroll to zoom, or click a module to open its source code</span>
      </div>

      <div className="h-[520px] w-full rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-800 bg-slate-950">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          onNodeClick={(_, node) => {
            if (onSelectFile && node?.data?.path) {
              onSelectFile(node.data.path);
            }
          }}
        >
          <Background color="#1e293b" gap={20} />
          <Controls />
          <MiniMap
            nodeColor={(n) => n?.data?.color || '#6366f1'}
            maskColor="rgba(2, 6, 23, 0.75)"
            className="!bg-slate-900 !border !border-slate-800"
          />
        </ReactFlow>
      </div>
    </div>
  );
}
