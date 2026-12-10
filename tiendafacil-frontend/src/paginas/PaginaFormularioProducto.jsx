// Formulario para registrar o editar un producto, con validaciones
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useApi from '../hooks/useApi.js';
import { guardarProducto, listarCategorias, listarProveedores, obtenerProducto } from '../servicios/api.js';
import CampoFormulario from '../componentes/CampoFormulario.jsx';

const PRODUCTO_VACIO = { codigo: '', nombre: '', categoria: '', proveedor: '', precio: '', stock: '0', minimo: '5' };
const PATRON_CODIGO = /^[A-Za-z0-9]{1,30}$/;

/** Revisa cada campo y devuelve un objeto con los mensajes de error */
function validarProducto(producto) {
  const errores = {};
  if (!PATRON_CODIGO.test(producto.codigo)) errores.codigo = 'Usa solo letras y números (máximo 30).';
  if (producto.nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres.';
  if (producto.nombre.length > 100) errores.nombre = 'El nombre no puede tener más de 100 caracteres.';
  if (!producto.categoria) errores.categoria = 'Selecciona una categoría.';
  if (!producto.proveedor) errores.proveedor = 'Selecciona un proveedor.';
  if (!(Number(producto.precio) > 0)) errores.precio = 'El precio debe ser un número mayor que cero.';
  if (!Number.isInteger(Number(producto.stock)) || Number(producto.stock) < 0) errores.stock = 'El stock debe ser un número entero, cero o mayor.';
  if (!Number.isInteger(Number(producto.minimo)) || Number(producto.minimo) < 0) errores.minimo = 'El mínimo debe ser un número entero, cero o mayor.';
  return errores;
}

export default function PaginaFormularioProducto() {
  const { codigo } = useParams();
  const esNuevo = !codigo;
  const navegar = useNavigate();
  const categorias = useApi(listarCategorias);
  const proveedores = useApi(listarProveedores);
  const [producto, setProducto] = useState(PRODUCTO_VACIO);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  // Si se está editando, carga los datos del producto
  useEffect(() => {
    if (esNuevo) return;
    obtenerProducto(codigo)
      .then((p) => setProducto({ ...p, precio: String(p.precio), stock: String(p.stock), minimo: String(p.minimo) }))
      .catch(() => navegar('/productos'));
  }, [codigo, esNuevo, navegar]);

  function manejarCambio(evento) {
    const { name, value } = evento.target;
    setProducto((anterior) => ({ ...anterior, [name]: value }));
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();
    const encontrados = validarProducto(producto);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setGuardando(true);
    try {
      await guardarProducto({
        ...producto,
        codigo: producto.codigo.toUpperCase(),
        nombre: producto.nombre.trim(),
        precio: Number(producto.precio),
        stock: Number(producto.stock),
        minimo: Number(producto.minimo),
      }, esNuevo);
      navegar('/productos', { state: { mensaje: esNuevo ? 'Producto guardado correctamente.' : 'Producto actualizado correctamente.' } });
    } catch (error) {
      setErrores({ codigo: error.message });
      setGuardando(false);
    }
  }

  return (
    <>
      <h1 className="h3 fw-bold mb-1">{esNuevo ? 'Nuevo producto' : 'Editar producto'}</h1>
      <p className="text-secondary small mb-3">Los campos con <span className="text-danger">*</span> son obligatorios.</p>
      <form className="tf-panel" onSubmit={manejarEnvio} noValidate>
        <div className="row">
          <div className="col-md-4">
            <CampoFormulario etiqueta="Código" nombre="codigo" valor={producto.codigo} alCambiar={manejarCambio}
              error={errores.codigo} obligatorio readOnly={!esNuevo} placeholder="Ej: ARR01" />
          </div>
          <div className="col-md-8">
            <CampoFormulario etiqueta="Nombre" nombre="nombre" valor={producto.nombre} alCambiar={manejarCambio}
              error={errores.nombre} obligatorio placeholder="Ej: Arroz 500 g" />
          </div>
          <div className="col-md-6">
            <CampoFormulario etiqueta="Categoría" nombre="categoria" tipo="select" valor={producto.categoria} alCambiar={manejarCambio} error={errores.categoria} obligatorio>
              <option value="">Seleccione...</option>
              {(categorias.datos ?? []).map((c) => <option key={c}>{c}</option>)}
            </CampoFormulario>
          </div>
          <div className="col-md-6">
            <CampoFormulario etiqueta="Proveedor" nombre="proveedor" tipo="select" valor={producto.proveedor} alCambiar={manejarCambio} error={errores.proveedor} obligatorio>
              <option value="">Seleccione...</option>
              {(proveedores.datos ?? []).map((p) => <option key={p.nit} value={p.nit}>{p.nombre}</option>)}
            </CampoFormulario>
          </div>
          <div className="col-md-4">
            <CampoFormulario etiqueta="Precio de venta" nombre="precio" tipo="number" valor={producto.precio} alCambiar={manejarCambio} error={errores.precio} obligatorio min="1" />
          </div>
          <div className="col-6 col-md-4">
            <CampoFormulario etiqueta="Stock" nombre="stock" tipo="number" valor={producto.stock} alCambiar={manejarCambio} error={errores.stock} min="0" />
          </div>
          <div className="col-6 col-md-4">
            <CampoFormulario etiqueta="Stock mínimo" nombre="minimo" tipo="number" valor={producto.minimo} alCambiar={manejarCambio} error={errores.minimo} min="0" />
          </div>
        </div>
        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-primary px-4" disabled={guardando}><i className="bi bi-check-lg" /> Guardar</button>
          <Link to="/productos" className="btn btn-outline-primary px-4">Cancelar</Link>
        </div>
      </form>
    </>
  );
}
