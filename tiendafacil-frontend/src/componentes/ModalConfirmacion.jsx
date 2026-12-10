// Ventana que pide confirmar una acción que no se puede deshacer
export default function ModalConfirmacion({ abierto, titulo, mensaje, textoConfirmar = 'Eliminar', alConfirmar, alCancelar }) {
  if (!abierto) return null;
  return (
    <div className="tf-modal-fondo" role="dialog" aria-modal="true" aria-labelledby="tituloModal">
      <div className="tf-modal">
        <h2 id="tituloModal" className="h5 fw-bold">{titulo}</h2>
        <p className="mb-4">{mensaje}</p>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-outline-primary" onClick={alCancelar}>Cancelar</button>
          <button type="button" className="btn btn-danger" onClick={alConfirmar}>{textoConfirmar}</button>
        </div>
      </div>
    </div>
  );
}
