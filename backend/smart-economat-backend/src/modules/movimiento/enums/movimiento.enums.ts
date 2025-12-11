export enum TipoMovimiento {
  ENTRADA = 'entrada',
  SALIDA = 'salida',
  AJUSTE = 'ajuste',
  PEDIDO = 'pedido',
  CREACION = 'creacion',
  ACTUALIZACION = 'actualizacion',
  ELIMINACION = 'eliminacion',
}

export const TIPOS_DISPONIBLES: string[] = Object.values(TipoMovimiento);
