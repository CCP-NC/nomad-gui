import React, {useContext} from 'react'

export type PageContext = {
  scrollRef: React.RefObject<HTMLElement>
  isScrolled: boolean
}

export const pageContext = React.createContext<PageContext>({
  scrollRef: {current: null},
  isScrolled: false,
})

export default function usePage() {
  return useContext(pageContext)
}
