import { Directory, File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library/legacy';

import { nomeArquivo } from './datas';
import type { TipoPonto } from './types';

const NOME_ALBUM = 'Ponto Fotos';

export interface FotoSalva {
  uriLocal: string;
  uriGaleria?: string;
  assetId?: string;
  salvoNaGaleria: boolean;
}

export async function guardarFoto(
  uriTemporaria: string,
  tipo: TipoPonto,
  timestamp: number
): Promise<FotoSalva> {
  const pasta = new Directory(Paths.document, 'fotos');
  pasta.create({ intermediates: true, idempotent: true });

  const destino = new File(pasta, `${nomeArquivo(tipo, timestamp)}.jpg`);
  if (destino.exists) destino.delete();
  new File(uriTemporaria).copy(destino);

  const resultado: FotoSalva = { uriLocal: destino.uri, salvoNaGaleria: false };

  try {
    const permissao = await MediaLibrary.requestPermissionsAsync();
    if (!permissao.granted) return resultado;

    const asset = await MediaLibrary.createAssetAsync(destino.uri);
    let album = await MediaLibrary.getAlbumAsync(NOME_ALBUM);
    if (album) {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    } else {
      album = await MediaLibrary.createAlbumAsync(NOME_ALBUM, asset, false);
    }

    resultado.salvoNaGaleria = true;
    resultado.assetId = asset.id;
    resultado.uriGaleria = asset.uri;
  } catch (e) {
    console.warn('Não foi possível salvar na galeria', e);
  }

  return resultado;
}

export function uriParaExibir(reg: { uriLocal: string; uriGaleria?: string }): string {
  try {
    if (new File(reg.uriLocal).exists) return reg.uriLocal;
  } catch {
  }
  return reg.uriGaleria ?? reg.uriLocal;
}

export function apagarCopiaLocal(uriLocal: string) {
  try {
    const f = new File(uriLocal);
    if (f.exists) f.delete();
  } catch {
  }
}
