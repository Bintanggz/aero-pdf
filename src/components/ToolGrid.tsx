import React from 'react';
import type { ToolDefinition } from '../types';
import {
  Layers,
  Scissors,
  Minimize2,
  Image as ImageIcon,
  RotateCw,
  FileImage,
  Eye,
  ArrowRight,
} from 'lucide-react';

interface ToolGridProps {
  tools: ToolDefinition[];
  onSelectTool: (tool: ToolDefinition) => void;
}

const ICON_MAP: Record<string, React.FC<{ size?: number }>> = {
  Layers,
  Scissors,
  Minimize2,
  Image: ImageIcon,
  RotateCw,
  FileImage,
  Eye,
};

export const ToolGrid: React.FC<ToolGridProps> = ({ tools, onSelectTool }) => {
  if (tools.length === 0) {
    return (
      <div className="tool-empty">
        <p className="tool-empty-title">Tidak ada alat yang cocok dengan pencarian Anda.</p>
        <p className="tool-empty-desc">Coba kata kunci lain atau pilih kategori Semua Fitur.</p>
      </div>
    );
  }

  return (
    <ul className="tool-index">
      {tools.map((tool) => {
        const IconComponent = ICON_MAP[tool.iconName] || Layers;

        return (
          <li key={tool.id}>
            <button
              type="button"
              className="tool-row"
              onClick={() => onSelectTool(tool)}
            >
              <span className="tool-row-icon" aria-hidden="true">
                <IconComponent size={20} />
              </span>

              <span>
                <span className="tool-row-title">{tool.title}</span>
                <span className="tool-row-desc">{tool.shortDesc}</span>
              </span>

              <ArrowRight size={18} className="tool-row-arrow" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
};
