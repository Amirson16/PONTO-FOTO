import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Calendario } from './src/components/Calendario';
import { CameraModal } from './src/components/CameraModal';
import { VisualizadorFoto } from './src/components/VisualizadorFoto';
import { chaveDoDia, formatarDiaExtenso, formatarHora } from './src/datas';
import { apagarCopiaLocal, guardarFoto, uriParaExibir } from './src/fotos';
import { carregarRegistros, salvarRegistros } from './src/storage';
import { cores } from './src/tema';
import type { Registro, RegistrosPorDia, TipoPonto } from './src/types';

const ROTULOS: Record<TipoPonto, string> = { entrada: 'Entrada', saida: 'Saída' };

function Principal() {
  const insets = useSafeAreaInsets();
  const hoje = chaveDoDia(new Date());
  const agora = new Date();

  const [registros, setRegistros] = useState<RegistrosPorDia>({});
  const [carregado, setCarregado] = useState(false);
  const [mesVisivel, setMesVisivel] = useState({ ano: agora.getFullYear(), mes: agora.getMonth() });
  const [diaSelecionado, setDiaSelecionado] = useState(hoje);
  const [tipoCamera, setTipoCamera] = useState<TipoPonto | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [registroAberto, setRegistroAberto] = useState<Registro | null>(null);

  useEffect(() => {
    carregarRegistros().then((dados) => {
      setRegistros(dados);
      setCarregado(true);
    });
  }, []);

  const atualizar = useCallback(async (novos: RegistrosPorDia) => {
    setRegistros(novos);
    await salvarRegistros(novos);
  }, []);

  function mudarMes(delta: number) {
    setMesVisivel(({ ano, mes }) => {
      const d = new Date(ano, mes + delta, 1);
      return { ano: d.getFullYear(), mes: d.getMonth() };
    });
  }

  async function aoCapturar(uriTemporaria: string, timestamp: number) {
    const tipo = tipoCamera;
    setTipoCamera(null);
    if (!tipo) return;

    setSalvando(true);
    try {
      const dataKey = chaveDoDia(new Date(timestamp));
      const foto = await guardarFoto(uriTemporaria, tipo, timestamp);
      const registro: Registro = {
        id: `${tipo}-${timestamp}`,
        tipo,
        dataKey,
        timestamp,
        ...foto,
      };
      await atualizar({
        ...registros,
        [dataKey]: { ...registros[dataKey], [tipo]: registro },
      });
      setDiaSelecionado(dataKey);
      if (!foto.salvoNaGaleria) {
        Alert.alert(
          'Foto guardada só no app',
          'Sem permissão para a galeria, a foto ficou apenas dentro do app. Ative em Ajustes > Ponto Foto > Fotos para salvar também na galeria.'
        );
      }
    } catch (e) {
      console.warn(e);
      Alert.alert('Erro', 'Não foi possível salvar a foto. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  async function remover(registro: Registro) {
    const dia = { ...registros[registro.dataKey] };
    delete dia[registro.tipo];
    const novos = { ...registros };
    if (Object.keys(dia).length === 0) delete novos[registro.dataKey];
    else novos[registro.dataKey] = dia;
    apagarCopiaLocal(registro.uriLocal);
    setRegistroAberto(null);
    await atualizar(novos);
  }

  const diasCompletosNoMes = useMemo(() => {
    const prefixo = `${mesVisivel.ano}-${String(mesVisivel.mes + 1).padStart(2, '0')}-`;
    return Object.entries(registros).filter(
      ([chave, r]) => chave.startsWith(prefixo) && r.entrada && r.saida
    ).length;
  }, [registros, mesVisivel]);

  const registroDia = registros[diaSelecionado] ?? {};
  const ehHoje = diaSelecionado === hoje;
  const ehFuturo = diaSelecionado > hoje;

  function cartao(tipo: TipoPonto) {
    const reg = registroDia[tipo];
    const cor = tipo === 'entrada' ? cores.entrada : cores.saida;
    return (
      <View style={estilos.cartao} key={tipo}>
        <View style={estilos.cartaoConteudo}>
          <Text style={[estilos.cartaoTitulo, { color: cor }]}>{ROTULOS[tipo]}</Text>
          {reg ? (
            <>
              <Text style={estilos.hora}>{formatarHora(reg.timestamp)}</Text>
              <Text style={estilos.detalhe}>
                {reg.salvoNaGaleria ? '✓ Na galeria' : '⚠ Só no app'}
              </Text>
            </>
          ) : ehHoje ? (
            <Pressable
              style={[estilos.botaoRegistrar, { backgroundColor: cor }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setTipoCamera(tipo);
              }}>
              <Text style={estilos.textoRegistrar}>Tirar foto</Text>
            </Pressable>
          ) : (
            <Text style={estilos.detalhe}>
              {ehFuturo ? 'Dia futuro' : 'Sem registro neste dia'}
            </Text>
          )}
        </View>
        {reg && (
          <Pressable onPress={() => setRegistroAberto(reg)}>
            <Image source={{ uri: uriParaExibir(reg) }} style={estilos.miniatura} />
          </Pressable>
        )}
      </View>
    );
  }

  if (!carregado) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={cores.primaria} />;
  }

  return (
    <View style={estilos.tela}>
      <StatusBar style="light" />
      <View style={[estilos.topo, { paddingTop: insets.top + 8 }]}>
        <Text style={estilos.appTitulo}>Ponto Foto</Text>
        <Text style={estilos.appSubtitulo}>Comprovante de entrada e saída do trabalho</Text>
      </View>

      <ScrollView
        contentContainerStyle={[estilos.conteudo, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}>
        <Calendario
          ano={mesVisivel.ano}
          mes={mesVisivel.mes}
          diaSelecionado={diaSelecionado}
          registros={registros}
          onSelecionarDia={setDiaSelecionado}
          onMudarMes={mudarMes}
        />

        <Text style={estilos.resumo}>
          {diasCompletosNoMes} {diasCompletosNoMes === 1 ? 'dia completo' : 'dias completos'} neste
          mês
        </Text>

        <Text style={estilos.diaTitulo}>{formatarDiaExtenso(diaSelecionado)}</Text>
        {cartao('entrada')}
        {cartao('saida')}

        {ehHoje && (
          <Text style={estilos.aviso}>
            As fotos são salvas na galeria, no álbum “Ponto Fotos”, e organizadas aqui por dia e
            horário.
          </Text>
        )}
      </ScrollView>

      {salvando && (
        <View style={estilos.carregando}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: '#fff', marginTop: 8 }}>Salvando foto…</Text>
        </View>
      )}

      <CameraModal
        visivel={tipoCamera !== null}
        tipo={tipoCamera ?? 'entrada'}
        onCancelar={() => setTipoCamera(null)}
        onCapturada={aoCapturar}
      />

      <VisualizadorFoto
        registro={registroAberto}
        onFechar={() => setRegistroAberto(null)}
        onRemover={remover}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Principal />
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  topo: { backgroundColor: cores.primaria, paddingHorizontal: 20, paddingBottom: 16 },
  appTitulo: { color: '#fff', fontSize: 26, fontWeight: '800' },
  appSubtitulo: { color: '#BFDBFE', fontSize: 13, marginTop: 2 },
  conteudo: { padding: 16, gap: 12 },
  resumo: { textAlign: 'center', color: cores.textoSuave, fontSize: 13 },
  diaTitulo: { fontSize: 16, fontWeight: '700', color: cores.texto, marginTop: 4 },
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.card,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  cartaoConteudo: { flex: 1, padding: 14, gap: 4 },
  cartaoTitulo: { fontSize: 15, fontWeight: '800', textTransform: 'uppercase' },
  hora: { fontSize: 26, fontWeight: '700', color: cores.texto, fontVariant: ['tabular-nums'] },
  detalhe: { color: cores.textoSuave, fontSize: 13 },
  miniatura: { width: 84, height: 84, borderRadius: 10, margin: 10, backgroundColor: cores.borda },
  botaoRegistrar: { paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginTop: 4 },
  textoRegistrar: { color: '#fff', fontWeight: '700', fontSize: 15 },
  aviso: { color: cores.textoSuave, fontSize: 12, textAlign: 'center', marginTop: 4 },
  carregando: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
