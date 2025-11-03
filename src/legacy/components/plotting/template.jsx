import lightTemplate from '/src/light.json'
import darkTemplate from '/src/dark.json'

/**
 * Function for generating a Plotly template based on the current theme. These
 * templates are based on plotly_dark and plotly_light templates as exported
 * from Plotly.js v2.35.3 using the attribute _fullLayout.template.
 *
 * @param {*} theme
 * @returns
 */
export function getPlotlyTemplate(theme) {
    if (theme.palette.mode === 'dark') {
        return darkTemplate
    } else if (theme.palette.mode === 'light') {
        return lightTemplate
    }
}
