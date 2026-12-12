// Campo de formulario con etiqueta y mensaje de error debajo
export default function CampoFormulario({ etiqueta, nombre, tipo = 'text', valor, alCambiar, error, obligatorio = false, children, ...otros }) {
  const idCampo = `campo-${nombre}`;
  const clases = `${tipo === 'select' ? 'form-select' : 'form-control'} ${error ? 'is-invalid' : ''}`;

  return (
    <div className="mb-3">
      <label htmlFor={idCampo} className="form-label small fw-bold">
        {etiqueta} {obligatorio && <span className="text-danger" aria-hidden="true">*</span>}
      </label>
      {tipo === 'select' ? (
        <select id={idCampo} name={nombre} className={clases} value={valor} onChange={alCambiar} {...otros}>
          {children}
        </select>
      ) : (
        <input id={idCampo} name={nombre} type={tipo} className={clases} value={valor} onChange={alCambiar} {...otros} />
      )}
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
