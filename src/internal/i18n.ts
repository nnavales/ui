export type Language = "en" | "es";

type Dict = Record<string, { en: string; es: string }>;

const strings: Dict = {
  // Common
  "common.close": { en: "Close", es: "Cerrar" },
  "common.cancel": { en: "Cancel", es: "Cancelar" },
  "common.confirm": { en: "Confirm", es: "Confirmar" },
  "common.dismiss": { en: "Dismiss", es: "Cerrar" },
  "common.clear": { en: "Clear", es: "Limpiar" },
  "common.remove": { en: "Remove", es: "Quitar" },
  "common.action": { en: "Action", es: "Acción" },
  // Calendar
  "calendar.label": { en: "Calendar", es: "Calendario" },
  "calendar.prevMonth": { en: "Previous month", es: "Mes anterior" },
  "calendar.nextMonth": { en: "Next month", es: "Mes siguiente" },
  "calendar.month": { en: "Month", es: "Mes" },
  "calendar.year": { en: "Year", es: "Año" },
  // DatePicker
  "datePicker.chooseDate": { en: "Choose a date", es: "Elige una fecha" },
  "datePicker.preset.today": { en: "Today", es: "Hoy" },
  "datePicker.preset.yesterday": { en: "Yesterday", es: "Ayer" },
  "datePicker.preset.last7": { en: "Last 7 days", es: "Últimos 7 días" },
  "datePicker.preset.last30": { en: "Last 30 days", es: "Últimos 30 días" },
  "datePicker.preset.thisMonth": { en: "This month", es: "Este mes" },
  "datePicker.preset.lastMonth": { en: "Last month", es: "Mes pasado" },
  // Chart
  "chart.expand": { en: "Expand", es: "Expandir" },
  "chart.echartsUnavailable": { en: "ECharts unavailable", es: "ECharts no disponible" },
  "chart.renderError": { en: "Could not render", es: "No se pudo renderizar" },
  // Combobox
  "combobox.clear": { en: "Clear", es: "Limpiar" },
  "combobox.remove": { en: "Remove {value}", es: "Quitar {value}" },
  // Carousel
  "carousel.label": { en: "Carousel", es: "Carrusel" },
  "carousel.itemOf": { en: "{current} of {total}", es: "{current} de {total}" },
  "carousel.slideOf": { en: "Slide {current} of {total}", es: "Diapositiva {current} de {total}" },
  "carousel.slidesOf": { en: "Slides {start}–{end} of {total}", es: "Diapositivas {start}–{end} de {total}" },
  "carousel.goTo": { en: "Go to {target} {index}", es: "Ir al {target} {index}" },
  "carousel.target.group": { en: "group", es: "grupo" },
  "carousel.target.slide": { en: "slide", es: "diapositiva" },
  // Select
  "select.noResults": { en: "No results found.", es: "No se encontraron resultados." },
  // Ambient
  "ambient.label": { en: "Ambient background", es: "Fondo ambiental" },
  // Tabs
  "tabs.label": { en: "Tabs", es: "Pestañas" },
  // Scroll area
  "scrollArea.label": { en: "Scrollable content", es: "Contenido desplazable" },
  // Resizable
  "resizable.label": { en: "Resize panels", es: "Redimensionar paneles" },
  // Code block
  "codeBlock.showMore": { en: "Show more", es: "Mostrar más" },
  "codeBlock.showLess": { en: "Show less", es: "Mostrar menos" },
  "codeBlock.copyCode": { en: "Copy code", es: "Copiar código" },
  "codeBlock.copied": { en: "Copied", es: "Copiado" },
  // Data table
  "dataTable.selectedCount": { en: "{count} selected", es: "{count} seleccionadas" },
  "dataTable.sortAscending": { en: "Sort ascending", es: "Ordenar ascendente" },
  "dataTable.sortDescending": { en: "Sort descending", es: "Ordenar descendente" },
  "dataTable.selectAll": { en: "Select all rows", es: "Seleccionar todas las filas" },
  "dataTable.options": { en: "Options", es: "Opciones" },
  // Mermaid
  "mermaid.unavailable": { en: "Diagram renderer unavailable", es: "Renderizador de diagramas no disponible" },
  "mermaid.error": { en: "Could not render diagram", es: "No se pudo renderizar el diagrama" },
  "mermaid.theme": { en: "Diagram theme", es: "Tema del diagrama" },
  // Chart labels (for chart-labels.ts)
  "chartLabel.Cumulative": { en: "Cumulative", es: "Acumulado" },
  "chartLabel.Flow": { en: "Flow", es: "Flujo" },
  "chartLabel.Total": { en: "Total", es: "Total" },
  "chartLabel.Quantity": { en: "Quantity", es: "Cantidad" },
  "chartLabel.Value": { en: "Value", es: "Valor" },
  "chartLabel.Correlation": { en: "Correlation", es: "Correlación" },
  "chartLabel.Amount": { en: "Amount", es: "Monto" },
  "chartLabel.Share": { en: "Share", es: "Participación" },
};

export function t(key: string, lang: Language): string {
  const entry = strings[key];
  if (!entry) return key;
  return entry[lang] ?? entry.en ?? key;
}
