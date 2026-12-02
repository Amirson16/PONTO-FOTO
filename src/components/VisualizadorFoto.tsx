import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import { Alert, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatarDataHora } from '../datas';
import { uriParaExibir } from '../fotos';
import { cores } from '../tema';
import type { Registro } from '../types';

interface Props {
  registro: Registro | null;
  onFechar: () => void;
  onRemover: (registro: Registro) => void;
}

export function VisualizadorFoto({ registro, onFechar, onRemover }: Props) {
  const insets = useSafeAreaInsets();
  if (!registro) return null;

  const uri = uriParaExibir(registro);
  const rotulo = registro.tipo === 'entrada' ? 'Entrada' : 'Saída';

  async function compartilhar() {
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Compartilhamento indisponível neste aparelho.');
      return;
    }
    await Sharing.shareAsync(uri, { mimeType: 'image/jpeg', dialogTitle: `${rotulo} - ponto` });
  }

  function confirmarRemocao() {
    Alert.alert(
      'Remover registro?',
      'O registro some do app, mas a foto continua na sua galeria (álbum "Ponto Fotos").',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            onRemover(registro!);
          },
        },
      ]
    );
  }

  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen" onRequestClose={onFechar}>
      <View style={[estilos.tela, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
        <View style={estilos.cabecalho}>
          <Text style={estilos.titulo}>{rotulo}</Text>
          <Text style={estilos.data}>{formatarDataHora(registro.timestamp)}</Text>
          <Text style={estilos.galeria}>
            {registro.salvoNaGaleria ? '✓ Salva na galeria' : '⚠ Não salva na galeria (sem permissão)'}
          </Text>
        </View>

        <Image source={{ uri }} style={estilos.imagem} resizeMode="contain" />

        <View style={estilos.acoes}>
          <Pressable style={[estilos.botao, { backgroundColor: cores.primaria }]} onPress={compartilhar}>
            <Text style={estilos.textoBotao}>Compartilhar</Text>
          </Pressable>
          <Pressable style={[estilos.botao, { backgroundColor: cores.perigo }]} onPress={confirmarRemocao}>
            <Text style={estilos.textoBotao}>Remover</Text>
          </Pressable>
          <Pressable style={[estilos.botao, { backgroundColor: '#334155' }]} onPress={onFechar}>
            <Text style={estilos.textoBotao}>Fechar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#000' },
  cabecalho: { alignItems: 'center', paddingVertical: 12, gap: 2 },
  titulo: { color: '#fff', fontSize: 20, fontWeight: '800' },
  data: { color: '#fff', fontSize: 16, fontVariant: ['tabular-nums'] },
  galeria: { color: '#94A3B8', fontSize: 12 },
  imagem: { flex: 1, width: '100%' },
  acoes: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 12 },
  botao: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  textoBotao: { color: '#fff', fontWeight: '600' },
});
