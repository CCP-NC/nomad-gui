import matchers from '@testing-library/jest-dom/matchers'
import {expect} from 'vitest'
import ResizeObserver from 'resize-observer-polyfill'
global.ResizeObserver = ResizeObserver

expect.extend(matchers)
