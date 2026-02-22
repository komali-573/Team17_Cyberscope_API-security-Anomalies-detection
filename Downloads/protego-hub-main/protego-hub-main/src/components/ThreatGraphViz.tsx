import { useRef, useEffect, useState, useCallback } from 'react';
import { threatGraphNodes, threatGraphEdges } from '@/lib/mockData';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface TooltipData {
  x: number;
  y: number;
  label: string;
  type: string;
  anomaly: boolean;
  ip?: string;
  riskScore?: number;
}

export default function ThreatGraphViz() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);

  const handleZoomIn = () => setZoom(z => Math.min(z + 0.2, 3));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.2, 0.4));
  const handleReset = () => { setZoom(1); setOffset({ x: 0, y: 0 }); };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  }, [offset]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!canvasRef.current || !containerRef.current) return;

    if (dragging) {
      setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }

    // Hit test nodes for tooltip
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left - offset.x) / zoom;
    const my = (e.clientY - rect.top - offset.y) / zoom;

    let found = false;
    for (const node of threatGraphNodes) {
      const r = node.type === 'user' ? 22 : 18;
      const dx = mx - node.x;
      const dy = my - node.y;
      if (dx * dx + dy * dy < r * r * 1.5) {
        setTooltip({
          x: e.clientX - rect.left + 12,
          y: e.clientY - rect.top - 10,
          label: node.label,
          type: node.type,
          anomaly: node.anomaly,
          ip: node.type === 'user' ? `${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}` : undefined,
          riskScore: node.anomaly ? Math.round(70 + Math.random() * 30) : Math.round(Math.random() * 30),
        });
        found = true;
        break;
      }
    }
    if (!found) setTooltip(null);
  }, [dragging, dragStart, offset, zoom]);

  const handleMouseUp = useCallback(() => setDragging(false), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    let animFrame: number;
    let time = 0;

    const draw = () => {
      time += 0.015;
      ctx.clearRect(0, 0, rect.width, rect.height);

      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(zoom, zoom);

      // Edges
      threatGraphEdges.forEach(edge => {
        const from = threatGraphNodes.find(n => n.id === edge.from)!;
        const to = threatGraphNodes.find(n => n.id === edge.to)!;
        const isAnomaly = from.anomaly || to.anomaly;

        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = isAnomaly ? `hsla(0, 85%, 55%, ${0.3 + Math.sin(time * 2) * 0.15})` : 'hsla(190, 95%, 45%, 0.12)';
        ctx.lineWidth = isAnomaly ? 2.5 : 1;
        ctx.stroke();

        // Animated data packet along edge
        const progress = ((time * 0.25 + from.x * 0.001) % 1);
        const px = from.x + (to.x - from.x) * progress;
        const py = from.y + (to.y - from.y) * progress;
        ctx.beginPath();
        ctx.arc(px, py, isAnomaly ? 3 : 2, 0, Math.PI * 2);
        ctx.fillStyle = isAnomaly ? 'hsl(0, 85%, 55%)' : 'hsl(190, 95%, 45%)';
        ctx.globalAlpha = 0.8;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // Nodes
      threatGraphNodes.forEach(node => {
        const radius = node.type === 'user' ? 24 : 20;
        const pulse = Math.sin(time * 3) * 3;

        // Outer glow
        if (node.anomaly) {
          const gradient = ctx.createRadialGradient(node.x, node.y, radius, node.x, node.y, radius + 15 + pulse);
          gradient.addColorStop(0, 'hsla(0, 85%, 55%, 0.15)');
          gradient.addColorStop(1, 'hsla(0, 85%, 55%, 0)');
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 15 + pulse, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        }

        // Node body
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        const bgColor = node.anomaly
          ? 'hsla(0, 85%, 55%, 0.15)'
          : node.type === 'user'
          ? 'hsla(190, 95%, 45%, 0.1)'
          : 'hsla(220, 22%, 15%, 0.8)';
        ctx.fillStyle = bgColor;
        ctx.fill();
        ctx.strokeStyle = node.anomaly ? 'hsl(0, 85%, 55%)' : node.type === 'user' ? 'hsl(190, 95%, 45%)' : 'hsl(220, 18%, 25%)';
        ctx.lineWidth = node.anomaly ? 2 : 1.5;
        ctx.stroke();

        // Icon
        ctx.fillStyle = node.anomaly ? 'hsl(0, 85%, 55%)' : node.type === 'user' ? 'hsl(190, 95%, 45%)' : 'hsl(210, 20%, 70%)';
        ctx.font = `${node.type === 'user' ? 14 : 12}px Inter`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.type === 'user' ? '◉' : '⬡', node.x, node.y);

        // Label
        ctx.fillStyle = node.anomaly ? 'hsl(0, 85%, 70%)' : 'hsl(210, 20%, 65%)';
        ctx.font = '11px Inter';
        ctx.textBaseline = 'top';
        ctx.fillText(node.label, node.x, node.y + radius + 6);
      });

      ctx.restore();
      animFrame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animFrame);
  }, [zoom, offset]);

  return (
    <div className="rounded-lg bg-card cyber-border overflow-hidden animate-fade-in relative" ref={containerRef}>
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Threat Intelligence Graph</h3>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 text-[10px]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary" /> Normal</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-destructive" /> Anomaly</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-muted-foreground" /> Endpoint</span>
          </div>
          <div className="flex items-center gap-1 border-l border-border pl-3">
            <button onClick={handleZoomIn} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Zoom In">
              <ZoomIn className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <button onClick={handleZoomOut} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Zoom Out">
              <ZoomOut className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <button onClick={handleReset} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Reset">
              <Maximize2 className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <span className="text-[10px] font-mono text-muted-foreground ml-1">{Math.round(zoom * 100)}%</span>
          </div>
        </div>
      </div>
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="w-full h-[520px] cursor-grab active:cursor-grabbing"
          style={{ width: '100%', height: 520 }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => { handleMouseUp(); setTooltip(null); }}
        />
        {/* Tooltip */}
        {tooltip && (
          <div
            className="absolute pointer-events-none z-10 bg-card border border-border rounded-lg p-3 shadow-xl"
            style={{ left: tooltip.x, top: tooltip.y }}
          >
            <p className="text-xs font-semibold text-foreground">{tooltip.label}</p>
            <div className="mt-1 space-y-0.5 text-[10px]">
              <p className="text-muted-foreground">Type: <span className="text-foreground capitalize">{tooltip.type}</span></p>
              {tooltip.ip && <p className="text-muted-foreground">IP: <span className="font-mono text-foreground">{tooltip.ip}</span></p>}
              <p className="text-muted-foreground">
                Risk Score: <span className={tooltip.anomaly ? 'text-destructive font-bold' : 'text-accent'}>{tooltip.riskScore}</span>
              </p>
              <p className="text-muted-foreground">
                Status: <span className={tooltip.anomaly ? 'text-destructive' : 'text-accent'}>{tooltip.anomaly ? '⚠ ANOMALY' : '✓ Normal'}</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
