// import { useEffect, useRef } from "react";

// export default function TVChart({
//   symbol = "AAPL",
//   interval = "1D",
//   theme = "light",
// }) {
//   const containerRef = useRef(null);

//   useEffect(() => {
//     // Ждём пока загрузится глобальный объект TradingView
//     const loadWidget = () => {
//       if (!window.TradingView) return;

//       new window.TradingView.widget({
//         symbol,
//         interval,
//         theme,
//         container_id: containerRef.current.id,

//         // Где лежит библиотека
//         library_path: "/charting_library/",

//         timezone: "Etc/UTC",
//         locale: "ru",

//         fullscreen: false,
//         autosize: true,

//         style: "1",
//         toolbar_bg: "#f1f3f6",
//         hide_side_toolbar: false,
//         withdateranges: true,

//         overrides: {
//           "paneProperties.background": "#ffffff",
//           "paneProperties.vertGridProperties.color": "#E6E6E6",
//           "paneProperties.horzGridProperties.color": "#E6E6E6",
//           "mainSeriesProperties.candleStyle.upColor": "#26a69a",
//           "mainSeriesProperties.candleStyle.downColor": "#ef5350",
//         },

//         enabled_features: ["header_in_fullscreen"],
//         disabled_features: ["use_localstorage_for_settings"],
//       });
//     };

//     // Загружаем JS файл TradingView
//     const script = document.createElement("script");
//     script.src = "/charting_library/charting_library.js";
//     script.onload = loadWidget;
//     document.body.appendChild(script);

//     return () => {
//       script.remove();
//     };
//   }, []);

//   return (
//     <div
//       id="tv_chart_container"
//       ref={containerRef}
//       style={{ width: "100%", height: "600px" }}
//     />
//   );
// }
