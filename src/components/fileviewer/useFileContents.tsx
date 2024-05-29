import {useEffect, useState} from 'react'

export default function useFileContents(file: string) {
  const [data, setData] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const {signal} = controller

    const getData = async () => {
      try {
        const response = await fetch(file, {signal})
        const responseData = await response.text()
        setData(responseData)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          // eslint-disable-next-line no-console
          console.error(error)
        }
      }
    }

    getData()

    return () => {
      controller.abort()
    }
  }, [file])

  return data
}
