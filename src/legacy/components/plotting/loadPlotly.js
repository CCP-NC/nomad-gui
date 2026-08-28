let plotlyPromise

export function loadPlotly() {
  if (!plotlyPromise) {
    plotlyPromise = import('plotly.js-dist-min').then(
      (module) => module.default ?? module,
    )
  }
  return plotlyPromise
}
