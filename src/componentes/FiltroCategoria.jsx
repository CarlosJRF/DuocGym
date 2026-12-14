/** Selector de categoría para filtrar el listado de entrenamientos. */
export default function FiltroCategoria({ categorias, valor, onCambiar }) {
  return (
    <div className="filtro">
      <label htmlFor="filtro-categoria">Categoría</label>
      <select
        id="filtro-categoria"
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
      >
        <option value="">Todas</option>
        {categorias.map((categoria) => (
          <option key={categoria} value={categoria}>
            {categoria}
          </option>
        ))}
      </select>
    </div>
  );
}
