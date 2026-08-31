// ==========================================================================
// 1. SELECCIÓN DE ELEMENTOS DEL DOM
// ==========================================================================
const cards = [...document.querySelectorAll('.course')];
const schedule = document.querySelector('#schedule');
const empty = document.querySelector('#empty');
const count = document.querySelector('#count');
const confirmButton = document.querySelector('#confirm');
const toast = document.querySelector('#toast');
const searchInput = document.querySelector('#search');
const categorySelect = document.querySelector('#category');
const levelSelect = document.querySelector('#level');
const noResults = document.querySelector('#no-results');

// ==========================================================================
// 2. ESTADO INICIAL Y PERSISTENCIA (localStorage)
// ==========================================================================
// Recuperamos la agenda previa de localStorage o iniciamos un arreglo vacío
let selected = JSON.parse(localStorage.getItem('emprende-academy-schedule') || '[]');

// ==========================================================================
// 3. FUNCIONES DE INTERFAZ (UI)
// ==========================================================================

/**
 * Muestra una notificación emergente (Toast) durante 1.8 segundos.
 * @param {string} message - Texto a mostrar en la notificación.
 */
function notify(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove('show'), 1800);
}

/**
 * Reconstruye visualmente la lista de cursos en la agenda y actualiza contadores.
 */
function render() {
  // Limpiamos la lista para evitar duplicados visuales
  schedule.innerHTML = '';

  // Generamos un <li> por cada curso seleccionado
  selected.forEach(course => {
    const item = document.createElement('li');
    item.innerHTML = `
      <div>
        <strong>${course.title}</strong>
        <small>⏰ ${course.schedule}</small>
      </div>
      <button class="remove" data-id="${course.id}" aria-label="Eliminar ${course.title}">✕</button>
    `;
    schedule.appendChild(item);
  });

  // Visibilidad del mensaje vacío
  empty.hidden = selected.length > 0;

  // Contador de cursos seleccionados
  count.textContent = `${selected.length} ${selected.length === 1 ? 'curso' : 'cursos'}`;

  // Botón de confirmación habilitado solo si hay cursos
  confirmButton.disabled = selected.length === 0;

  // Guardar en localStorage
  localStorage.setItem('emprende-academy-schedule', JSON.stringify(selected));
}

/**
 * Filtra las tarjetas del catálogo según búsqueda, categoría y nivel simultáneamente.
 */
function filterCourses() {
  const term = searchInput.value.toLowerCase().trim();
  const category = categorySelect.value;
  const level = levelSelect.value;
  let visibleCount = 0;

  cards.forEach(card => {
    const titleMatches = card.dataset.title.toLowerCase().includes(term);
    const categoryMatches = category === 'all' || card.dataset.category === category;
    const levelMatches = level === 'all' || card.dataset.level === level;

    const isVisible = titleMatches && categoryMatches && levelMatches;
    card.hidden = !isVisible;

    if (isVisible) visibleCount++;
  });

  // Mostrar mensaje de no resultados si no hay coincidencias
  noResults.style.display = visibleCount === 0 ? 'block' : 'none';
}

// ==========================================================================
// 4. EVENT LISTENERS (INTERACTIVIDAD)
// ==========================================================================

// Evento: Agregar curso al presionar "Agregar a mi agenda"
document.querySelectorAll('.btn-add').forEach(button => {
  button.addEventListener('click', () => {
    const { id, title, schedule: courseSchedule } = button.dataset;

    // Validar si el curso ya fue agregado
    if (selected.some(course => course.id === id)) {
      return notify('⚠️ Ese curso ya está en tu plan de formación');
    }

    selected.push({ id, title, schedule: courseSchedule });
    render();
    notify('✅ Curso agregado a tu plan');
  });
});

// Evento: Eliminar curso de la agenda (Delegación de eventos)
schedule.addEventListener('click', event => {
  const button = event.target.closest('.remove');
  if (!button) return;

  const { id } = button.dataset;
  selected = selected.filter(course => course.id !== id);
  render();
  notify('🗑️ Curso eliminado del plan');
});

// Eventos de filtros (Buscador y selects)
searchInput.addEventListener('input', filterCourses);
categorySelect.addEventListener('change', filterCourses);
levelSelect.addEventListener('change', filterCourses);

// Evento: Confirmar plan de inscripción
confirmButton.addEventListener('click', () => {
  notify('🎉 ¡Inscripción confirmada con éxito!');
  selected = [];
  render();
});

// Renderizado inicial al cargar la página
render();
