import AsyncStorage from '@react-native-async-storage/async-storage';

import type { RegistrosPorDia } from './types';

const CHAVE = '@ponto-foto:registros:v1';

export async function carregarRegistros(): Promise<RegistrosPorDia> {
  try {
    const bruto = await AsyncStorage.getItem(CHAVE);
    return bruto ? (JSON.parse(bruto) as RegistrosPorDia) : {};
  } catch {
    return {};
  }
}

export async function salvarRegistros(registros: RegistrosPorDia): Promise<void> {
  await AsyncStorage.setItem(CHAVE, JSON.stringify(registros));
}
