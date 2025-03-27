import {Button, Link as MuiLink, Tooltip} from '@mui/material'
import {createElement, forwardRef} from 'react'

import Link from '../../../components/routing/Link'

/**
 * A button that allows to navigate to the material page (currently an external link).
 * @param {string} materialId
 * @param {elementType} component The component to use to render the button. Default is Button.
 */
export const MaterialButton = forwardRef(function MaterialButton(
    {
        materialId,
        component,
        tooltip,
        ...rest
    },
    ref,
) {
    const href = `https://nomad-lab.eu/prod/rae/encyclopedia/#/material/${materialId}`
    const props = component
        ? {href: href, ...rest}
        : {href: href, color: 'primary', ...rest}
    const Comp = createElement(component || Button, {...props, ref})

    // The portal is disabled for this tooltip because this button causes a
    // navigation that otherwise leaves the popup opened (the Tooltip state does
    // not get updated since the page is cached and a new page is shown
    // immediately).
    if (tooltip) {
        return (
            <Tooltip title={tooltip} PopperProps={{disablePortal: true}}>
                {Comp}
            </Tooltip>
        )
    }
    return Comp
})

export const RouteLink = forwardRef(function RouteLink(props, ref) {
    const {href, children, ...moreProps} = props
    return (
        <MuiLink component={Link} href={href || '/'} ref={ref} {...moreProps}>
            {children}
        </MuiLink>
    )
})

/**
 * A link that allows to navigate to the material page (currently an external link).
 * @param {string} materialId
 */
export const MaterialLink = forwardRef(function MaterialLink({materialId, ...rest}, ref) {
    const href = `${window.nomadEnv.encyclopediaBase}/${materialId}`
    return <Link href={href} ref={ref} {...rest} />
})
