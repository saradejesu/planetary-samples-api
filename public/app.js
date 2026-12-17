/**
 * Cliente web ligero del catálogo de muestras planetarias.
 * Permite ejecutar el CRUD completo y los filtros eligiendo dinámicamente
 * entre la API REST (`/api/samples`) y la API GraphQL (`/graphql`).
 */

/**
 * Etiquetas legibles para los sectores o biomas planetarios.
 * @type {Record<string, string>}
 */
const SECTOR_LABELS = {
  CraterNorte: 'Cráter Norte',
  SubsueloAlpha: 'Subsuelo Alpha',
  ZonaAbisal: 'Zona Abisal',
};

/**
 * Lista de campos solicitados en las consultas y mutaciones GraphQL.
 * @type {string}
 */
const FIELDS =
  'id title description status properties collectedAt sector createdAt updatedAt';

/**
 * Atajo para obtener un elemento del DOM por su atributo `id`.
 *
 * @param {string} id Identificador del elemento HTML.
 * @returns {HTMLElement | null} Elemento encontrado en el documento.
 */
const $ = (id) => document.getElementById(id);

const form = $('sample-form');
let samples = [];

/* ---------------------------------------------------------------- Helpers */

/**
 * Muestra una notificación temporal en pantalla.
 *
 * @param {string} message Texto que se mostrará al usuario.
 * @param {boolean} [isError=false] Si es `true`, resalta el mensaje como error.
 * @returns {void}
 */
function toast(message, isError = false) {
  const el = $('toast');
  el.textContent = message;
  el.className = isError ? 'error' : '';
  el.style.display = 'block';
  setTimeout(() => (el.style.display = 'none'), 3500);
}

/**
 * Imprime la última petición enviada y la respuesta recibida en la consola visual.
 *
 * @param {string} request Resumen de la petición enviada al servidor.
 * @param {unknown} response Respuesta JSON devuelta por la API.
 * @returns {void}
 */
function show(request, response) {
  $('console').textContent = `${request}\n\n${JSON.stringify(response, null, 2)}`;
}

/**
 * Escapa caracteres especiales HTML para evitar inyección de código (XSS).
 *
 * @param {string} text Cadena de texto sin escapar.
 * @returns {string} Cadena segura lista para insertarse en la tabla HTML.
 */
function esc(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Convierte una fecha ISO 8601 al formato requerido por `<input type="datetime-local">`.
 *
 * @param {string} iso Cadena de fecha en formato ISO 8601.
 * @returns {string} Fecha local formateada como `YYYY-MM-DDTHH:mm`.
 */
function toLocalInput(iso) {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/* ------------------------------------------------------------- Transports */

/**
 * Ejecuta una petición HTTP contra la API REST.
 *
 * @param {string} method Verbo HTTP (`GET`, `POST`, `PATCH`, `DELETE`).
 * @param {string} path Ruta relativa del endpoint REST.
 * @param {object} [body] Cuerpo JSON opcional de la petición.
 * @returns {Promise<any>} Respuesta JSON del servidor.
 * @throws {Error} Si el servidor responde con un código HTTP de error.
 */
async function rest(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  show(`${method} ${path}${body ? '\n' + JSON.stringify(body, null, 2) : ''}`, data);
  if (!res.ok) throw new Error([].concat(data?.message ?? res.statusText).join(', '));
  return data;
}

/**
 * Ejecuta una consulta o mutación contra la API GraphQL (`/graphql`).
 *
 * @param {string} query Documento GraphQL (Query o Mutation).
 * @param {object} [variables] Variables tipadas asociadas a la operación.
 * @returns {Promise<any>} Propiedad `data` devuelta por Apollo Server.
 * @throws {Error} Si la respuesta GraphQL incluye errores.
 */
async function gql(query, variables) {
  const res = await fetch('/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  show(
    `POST /graphql\n${query.trim()}\nvariables: ${JSON.stringify(variables ?? {})}`,
    data,
  );
  if (data.errors) {
    const message =
      data.errors[0].extensions?.originalError?.message ?? data.errors[0].message;
    throw new Error([].concat(message).join(', '));
  }
  return data.data;
}

/**
 * Indica si el selector de protocolo está configurado en modo GraphQL.
 *
 * @returns {boolean} `true` si debe usarse GraphQL; `false` para REST.
 */
const isGraphQL = () => $('transport').value === 'graphql';

/* ------------------------------------------------------------- Operations */

/**
 * Consulta la lista de muestras aplicando los filtros actuales de la interfaz.
 *
 * @returns {Promise<Array<object>>} Arreglo de muestras obtenidas del servidor.
 */
async function listSamples() {
  const filter = {};
  if ($('f-search').value.trim()) filter.search = $('f-search').value.trim();
  if ($('f-status').value) filter.status = $('f-status').value;
  if ($('f-sector').value) filter.sector = $('f-sector').value;
  if ($('f-property').value) filter.property = $('f-property').value;

  if (isGraphQL()) {
    const data = await gql(
      `query Samples($filter: FilterSamplesDto) { samples(filter: $filter) { ${FIELDS} } }`,
      { filter },
    );
    return data.samples;
  }
  const qs = new URLSearchParams(filter).toString();
  return rest('GET', `/api/samples${qs ? '?' + qs : ''}`);
}

/**
 * Envía al servidor la creación de una nueva muestra.
 *
 * @param {object} input Datos de la muestra leídos del formulario.
 * @returns {Promise<object>} Muestra creada por el servidor.
 */
async function createSample(input) {
  if (isGraphQL()) {
    const data = await gql(
      `mutation Create($input: CreateSampleDto!) { createSample(input: $input) { ${FIELDS} } }`,
      { input },
    );
    return data.createSample;
  }
  return rest('POST', '/api/samples', input);
}

/**
 * Envía al servidor la actualización de una muestra existente.
 *
 * @param {string} id Identificador único (UUID) de la muestra.
 * @param {object} input Campos actualizados de la muestra.
 * @returns {Promise<object>} Muestra actualizada por el servidor.
 */
async function updateSample(id, input) {
  if (isGraphQL()) {
    const data = await gql(
      `mutation Update($id: ID!, $input: UpdateSampleDto!) { updateSample(id: $id, input: $input) { ${FIELDS} } }`,
      { id, input },
    );
    return data.updateSample;
  }
  return rest('PATCH', `/api/samples/${id}`, input);
}

/**
 * Solicita al servidor la eliminación de una muestra por su identificador.
 *
 * @param {string} id Identificador único (UUID) de la muestra a eliminar.
 * @returns {Promise<object>} Muestra eliminada devuelta por el servidor.
 */
async function removeSample(id) {
  if (isGraphQL()) {
    const data = await gql(
      `mutation Remove($id: ID!) { removeSample(id: $id) { id title } }`,
      { id },
    );
    return data.removeSample;
  }
  return rest('DELETE', `/api/samples/${id}`);
}

/* --------------------------------------------------------------------- UI */

/**
 * Recarga las muestras desde el servidor y vuelve a dibujar la tabla.
 *
 * @returns {Promise<void>}
 */
async function refresh() {
  try {
    samples = await listSamples();
    render();
  } catch (e) {
    toast(e.message, true);
  }
}

/**
 * Renderiza el arreglo `samples` en las filas de la tabla HTML.
 *
 * @returns {void}
 */
function render() {
  $('empty').hidden = samples.length > 0;
  $('rows').innerHTML = samples
    .map(
      (s) => `<tr>
        <td><strong>${esc(s.title)}</strong><small>${esc(s.description)}</small></td>
        <td class="${s.status}">${s.status}</td>
        <td>${s.properties.map((p) => `<span class="badge">${p}</span>`).join('') || '—'}</td>
        <td>${new Date(s.collectedAt).toLocaleString()}</td>
        <td>${SECTOR_LABELS[s.sector] ?? s.sector}</td>
        <td>
          <button class="small secondary" data-edit="${s.id}">Editar</button>
          <button class="small danger" data-delete="${s.id}">Eliminar</button>
        </td>
      </tr>`,
    )
    .join('');
}

/**
 * Construye el objeto de entrada a partir de los valores actuales del formulario.
 *
 * @returns {object} Objeto compatible con `CreateSampleDto` y `UpdateSampleDto`.
 */
function readForm() {
  return {
    title: $('title').value.trim(),
    description: $('description').value.trim(),
    status: $('status').value,
    properties: [...document.querySelectorAll('[name=properties]:checked')].map(
      (c) => c.value,
    ),
    collectedAt: new Date($('collectedAt').value).toISOString(),
    sector: $('sector').value,
  };
}

/**
 * Restablece el formulario al modo de creación de nueva muestra.
 *
 * @returns {void}
 */
function resetForm() {
  form.reset();
  $('sample-id').value = '';
  $('form-title').textContent = 'Nueva muestra';
  $('submit-btn').textContent = 'Crear';
  $('cancel-btn').hidden = true;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = $('sample-id').value;
  try {
    if (id) {
      await updateSample(id, readForm());
      toast('Muestra actualizada');
    } else {
      await createSample(readForm());
      toast('Muestra creada');
    }
    resetForm();
    await refresh();
  } catch (e) {
    toast(e.message, true);
  }
});

$('cancel-btn').addEventListener('click', resetForm);
$('filter-form').addEventListener('submit', (e) => {
  e.preventDefault();
  refresh();
});
$('transport').addEventListener('change', refresh);

$('rows').addEventListener('click', async (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;
  if (editId) {
    const s = samples.find((x) => x.id === editId);
    $('sample-id').value = s.id;
    $('title').value = s.title;
    $('description').value = s.description;
    $('status').value = s.status;
    $('sector').value = s.sector;
    $('collectedAt').value = toLocalInput(s.collectedAt);
    document
      .querySelectorAll('[name=properties]')
      .forEach((c) => (c.checked = s.properties.includes(c.value)));
    $('form-title').textContent = 'Editar muestra';
    $('submit-btn').textContent = 'Guardar cambios';
    $('cancel-btn').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  if (deleteId && confirm('¿Eliminar esta muestra?')) {
    try {
      await removeSample(deleteId);
      toast('Muestra eliminada');
      await refresh();
    } catch (e) {
      toast(e.message, true);
    }
  }
});

refresh();
