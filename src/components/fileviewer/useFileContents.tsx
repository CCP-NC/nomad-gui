import {useEffect, useState} from 'react'

export default function useFileContents(file: string) {
  const [data, setData] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const {signal} = controller

    const getData = async () => {
      try {
        const response = await fetch(file, {signal})
        const responseData = await response.json()
        setData(responseData)
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err)
      }
    }

    getData()

    return () => {
      controller.abort()
    }
  }, [file])

  return data
}
