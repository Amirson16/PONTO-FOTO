export type TipoPonto = 'entrada' | 'saida';

export interface Registro {
  id: string;
  tipo: TipoPonto;
  dataKey: string;
  timestamp: number;
  uriLocal: string;
  uriGaleria?: string;
  assetId?: string;
  salvoNaGaleria: boolean;
}

export type RegistrosPorDia = Record<string, Partial<Record<TipoPonto, Registro>>>;
