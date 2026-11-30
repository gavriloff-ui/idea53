export type ModuleLike = { cat: string; w: number; h: number; d: number };
const baseByCategory: Record<string, number> = { base: 4800, wall: 3200, tall: 9000, front: 2200, top: 3600, plinth: 1200 };
export function modulePrice(module: ModuleLike): number {
  const base = baseByCategory[module.cat] ?? 3000;
  const width = Math.max(0.5, Math.min(2.5, module.w / 600));
  const height = module.cat === 'tall' ? Math.max(0.8, Math.min(1.4, module.h / 2000)) : 1;
  return Math.round(base * width * height / 100) * 100;
}
export function configPrice(modules: ModuleLike[]): number { return modules.reduce((sum, m) => sum + modulePrice(m), 0); }

export type ConfigModule = { id: string; name: string; cat: string; w: number; h: number; d: number; color?: string; x?: number; y?: number; z?: number };
export type ConfigPayload = { room: { w: number; d: number; h: number }; modules: ConfigModule[] };
