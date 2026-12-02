import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatarDataHora } from '../datas';
import { cores } from '../tema';
import type { TipoPonto } from '../types';

interface Props {
  visivel: boolean;
  tipo: TipoPonto;
  onCancelar: () => void;
  onCapturada: (uri: string, timestamp: number) => void;
}

export function CameraModal({ visivel, tipo, onCancelar, onCapturada }: Props) {
  const [permissao, pedirPermissao] = useCameraPermissions();
  const [lado, setLado] = useState<CameraType>('back');
  const [agora, setAgora] = useState(Date.now());
  const [tirando, setTirando] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!visivel) return;
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, [visivel]);

  async function tirarFoto() {
    if (tirando || !cameraRef.current) return;
    setTirando(true);
    const instante = Date.now();
    try {
      const foto = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onCapturada(foto.uri, instante);
    } catch (e) {
      console.warn('Erro ao tirar foto', e);
    } finally {
      setTirando(false);
    }
  }

  const rotulo = tipo === 'entrada' ? 'ENTRADA' : 'SAÍDA';
  const corTipo = tipo === 'entrada' ? cores.entrada : cores.saida;

  return (
    <Modal visible={visivel} animationType="slide" presentationStyle="fullScreen">
      <View style={estilos.tela}>
        {!permissao ? (
          <ActivityIndicator color="#fff" style={{ flex: 1 }} />
        ) : !permissao.granted ? (
          <View style={estilos.semPermissao}>
            <Text style={estilos.textoPermissao}>
              Precisamos da câmera para registrar a foto do seu ponto.
            </Text>
            <Pressable style={[estilos.botao, { backgroundColor: cores.primaria }]} onPress={pedirPermissao}>
              <Text style={estilos.textoBotao}>Permitir câmera</Text>
            </Pressable>
            <Pressable style={estilos.botaoSecundario} onPress={onCancelar}>
              <Text style={estilos.textoBotao}>Cancelar</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={lado} />

            <View style={[estilos.topo, { paddingTop: insets.top + 8 }]}>
              <View style={[estilos.selo, { backgroundColor: corTipo }]}>
                <Text style={estilos.textoSelo}>{rotulo}</Text>
              </View>
              <Text style={estilos.relogio}>{formatarDataHora(agora)}</Text>
            </View>

            <View style={[estilos.rodape, { paddingBottom: insets.bottom + 24 }]}>
              <Pressable onPress={onCancelar} hitSlop={16}>
                <Text style={estilos.acao}>Cancelar</Text>
              </Pressable>

              <Pressable
                accessibilityLabel="Tirar foto"
                onPress={tirarFoto}
                disabled={tirando}
                style={[estilos.disparador, { opacity: tirando ? 0.5 : 1 }]}>
                <View style={[estilos.disparadorInterno, { backgroundColor: corTipo }]} />
              </Pressable>

              <Pressable onPress={() => setLado((l) => (l === 'back' ? 'front' : 'back'))} hitSlop={16}>
                <Text style={estilos.acao}>Virar</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#000' },
  semPermissao: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  textoPermissao: { color: '#fff', fontSize: 16, textAlign: 'center' },
  botao: { paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12 },
  botaoSecundario: { paddingVertical: 14, paddingHorizontal: 28 },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: '600' },
  topo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 8,
    paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  selo: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  textoSelo: { color: '#fff', fontWeight: '800', letterSpacing: 1 },
  relogio: { color: '#fff', fontSize: 20, fontWeight: '600', fontVariant: ['tabular-nums'] },
  rodape: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  acao: { color: '#fff', fontSize: 17, fontWeight: '600', minWidth: 70, textAlign: 'center' },
  disparador: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disparadorInterno: { width: 60, height: 60, borderRadius: 30 },
});
