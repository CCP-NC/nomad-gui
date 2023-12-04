export type TextViewerProps = {
  text: string
}

export default function TextViewer({text}: TextViewerProps) {
  return (
    <div>
      <pre>{text}</pre>
    </div>
  )
}
