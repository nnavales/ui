import * as echarts from "../../vendor/echarts-src/core/echarts.js";
import { use } from "../../vendor/echarts-src/extension.js";
import { BarChart, LineChart, PieChart, ScatterChart, RadarChart, TreemapChart, BoxplotChart, CandlestickChart, HeatmapChart, FunnelChart, GaugeChart, SankeyChart, CustomChart } from "../../vendor/echarts-src/export/charts.js";
import { GridSimpleComponent, PolarComponent, GeoComponent, SingleAxisComponent, ParallelComponent, CalendarComponent, TitleComponent, LegendComponent, TooltipComponent, ToolboxComponent, VisualMapComponent, DataZoomComponent, MarkPointComponent, MarkLineComponent, MarkAreaComponent, TimelineComponent, AriaComponent, DatasetComponent, TransformComponent, GraphicComponent, BrushComponent, AxisPointerComponent } from "../../vendor/echarts-src/export/components.js";
import { CanvasRenderer, SVGRenderer } from "../../vendor/echarts-src/export/renderers.js";
import { LabelLayout, UniversalTransition } from "../../vendor/echarts-src/export/features.js";
import { installLabelLayout } from "../../vendor/echarts-src/label/installLabelLayout.js";
use([BarChart, LineChart, PieChart, ScatterChart, RadarChart, TreemapChart, BoxplotChart, CandlestickChart, HeatmapChart, FunnelChart, GaugeChart, SankeyChart, CustomChart, GridSimpleComponent, PolarComponent, GeoComponent, SingleAxisComponent, ParallelComponent, CalendarComponent, TitleComponent, LegendComponent, TooltipComponent, ToolboxComponent, VisualMapComponent, DataZoomComponent, MarkPointComponent, MarkLineComponent, MarkAreaComponent, TimelineComponent, AriaComponent, DatasetComponent, TransformComponent, GraphicComponent, BrushComponent, AxisPointerComponent, CanvasRenderer, SVGRenderer, LabelLayout, UniversalTransition, installLabelLayout]);
globalThis.echarts = echarts;
