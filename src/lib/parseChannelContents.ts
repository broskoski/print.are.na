import { Block } from "../types"

const getImageDimensions = (src?: string) => {
  return new Promise<{ height: number | null; width: number | null }>(
    (resolve, reject) => {
      try {
        if (!src) {
          return resolve({ height: null, width: null })
        }
        let img = new Image()
        img.onload = () => resolve({ height: img.height, width: img.width })
        img.onerror = () => resolve({ height: null, width: null })
        img.src = src
      } catch {
        return resolve({ height: null, width: null })
      }
    }
  )
}

const cleanBlockData = async (b: Block, useOriginalImage: boolean) => {
  const isFileName =
    b.title &&
    (b.title.toLowerCase().indexOf(".jpg") > 0 ||
      b.title.toLowerCase().indexOf(".jpeg") > 0 ||
      b.title.toLowerCase().indexOf(".png") > 0 ||
      b.title.toLowerCase().indexOf(".gif") > 0 ||
      b.title.toLowerCase().indexOf(".pdf") > 0)

  const title = isFileName ? "" : unescape(b.title)
  const largeUrl = b.image && b.image.large && b.image.large.url
  const originalUrl = b.image && b.image.original && b.image.original.url
  let imageUrl = (useOriginalImage && originalUrl) || largeUrl || originalUrl

  let { width, height } = await getImageDimensions(imageUrl)

  // Some originals are formats the browser can't render (e.g. TIFF):
  // fall back to the resized version
  if (width === null && imageUrl !== largeUrl && largeUrl) {
    imageUrl = largeUrl
    ;({ width, height } = await getImageDimensions(imageUrl))
  }

  return {
    ...b,
    hasImage: !!imageUrl,
    imageUrl,
    dimensions: {
      width,
      height,
    },
    title,
  } as Block
}

const parseChannelContents = async (
  contents: Block[],
  reverse?: boolean,
  useOriginalImage = false
) => {
  const filteredContents = contents.filter(b => b && b.class !== "Channel")
  const parsedContents = Promise.all(
    filteredContents.map(b => cleanBlockData(b, useOriginalImage))
  )
  const parsedAndSortedContents = (await parsedContents).sort(block =>
    reverse ? block.position : -block.position
  )

  return parsedAndSortedContents
}

export { getImageDimensions, parseChannelContents }
