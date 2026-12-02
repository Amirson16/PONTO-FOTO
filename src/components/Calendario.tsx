import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DIAS_SEMANA_CURTO, MESES, chaveDoDia, montarSemanas } from '../datas';
import { cores } from '../tema';
import type { RegistrosPorDia } from '../types';

interface Props {
  ano: number;
  mes: number;
  diaSelecionado: string;
  registros: RegistrosPorDia;
  onSelecionarDia: (chave: string) => void;
  onMudarMes: (delta: number) => void;
}

export function Calendario({
  ano,
  mes,
  diaSelecionado,
  registros,
  onSelecionarDia,
  onMudarMes,
}: Props) {
  const semanas = montarSemanas(ano, mes);
  const hoje = chaveDoDia(new Date());

  return (
    <View style={estilos.container}>
      <View style={estilos.cabecalho}>
        <Pressable
          accessibilityLabel="Mês anterior"
          hitSlop={12}
          onPress={() => {
            Haptics.selectionAsync();
            onMudarMes(-1);
          }}>
          <Text style={estilos.seta}>‹</Text>
        </Pressable>
        <Text style={estilos.titulo}>
          {MESES[mes]} {ano}
        </Text>
        <Pressable
          accessibilityLabel="Próximo mês"
          hitSlop={12}
          onPress={() => {
            Haptics.selectionAsync();
            onMudarMes(1);
          }}>
          <Text style={estilos.seta}>›</Text>
        </Pressable>
      </View>

      <View style={estilos.linha}>
        {DIAS_SEMANA_CURTO.map((d, i) => (
          <Text key={i} style={estilos.diaSemana}>
            {d}
          </Text>
        ))}
      </View>

      {semanas.map((semana, i) => (
        <View key={i} style={estilos.linha}>
          {semana.map((dia, j) => {
            if (dia === null) return <View key={j} style={estilos.celula} />;
            const chave = chaveDoDia(new Date(ano, mes, dia));
            const reg = registros[chave];
            const selecionado = chave === diaSelecionado;
            const ehHoje = chave === hoje;
            return (
              <Pressable
                key={j}
                style={estilos.celula}
                onPress={() => {
                  Haptics.selectionAsync();
                  onSelecionarDia(chave);
                }}>
                <View
                  style={[
                    estilos.bolha,
                    ehHoje && estilos.bolhaHoje,
                    selecionado && estilos.bolhaSelecionada,
                  ]}>
                  <Text style={[estilos.numero, selecionado && estilos.numeroSelecionado]}>
                    {dia}
                  </Text>
                </View>
                <View style={estilos.pontos}>
                  <View
                    style={[estilos.ponto, reg?.entrada && { backgroundColor: cores.entrada }]}
                  />
                  <View style={[estilos.ponto, reg?.saida && { backgroundColor: cores.saida }]} />
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}

      <View style={estilos.legenda}>
        <View style={[estilos.ponto, { backgroundColor: cores.entrada }]} />
        <Text style={estilos.textoLegenda}>Entrada</Text>
        <View style={[estilos.ponto, { backgroundColor: cores.saida, marginLeft: 16 }]} />
        <Text style={estilos.textoLegenda}>Saída</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    backgroundColor: cores.card,
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  titulo: { fontSize: 18, fontWeight: '700', color: cores.texto },
  seta: { fontSize: 32, color: cores.primaria, paddingHorizontal: 8, lineHeight: 34 },
  linha: { flexDirection: 'row' },
  diaSemana: {
    flex: 1,
    textAlign: 'center',
    color: cores.textoSuave,
    fontWeight: '600',
    paddingVertical: 6,
  },
  celula: { flex: 1, alignItems: 'center', paddingVertical: 3, minHeight: 50 },
  bolha: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bolhaHoje: { borderWidth: 1.5, borderColor: cores.primaria },
  bolhaSelecionada: { backgroundColor: cores.primaria },
  numero: { fontSize: 15, color: cores.texto },
  numeroSelecionado: { color: '#fff', fontWeight: '700' },
  pontos: { flexDirection: 'row', gap: 3, marginTop: 2 },
  ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: cores.borda },
  legenda: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    gap: 6,
  },
  textoLegenda: { color: cores.textoSuave, fontSize: 12 },
});
