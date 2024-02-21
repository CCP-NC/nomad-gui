import * as matchers from '@testing-library/jest-dom/matchers'
import ResizeObserver from 'resize-observer-polyfill'
import {expect} from 'vitest'

global.ResizeObserver = ResizeObserver

expect.extend(matchers)
