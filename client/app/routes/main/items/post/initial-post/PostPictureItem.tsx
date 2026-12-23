import { useEffect, useState } from "react"

import { Card, CardContent } from "../../../../../components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "../../../../../components/ui/carousel"
import { cn } from "../../../../../lib/utils"

export function PostPictureItem({ images }: { images: string[] }) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!api) return

    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap())

    const onSelect = () => setCurrent(api.selectedScrollSnap())
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  if (images.length === 0) {
    return null
  }

  return (
    <div className="relative mx-auto max-w-full">
      <Carousel setApi={setApi} className="h-full">
        <CarouselContent className="h-full">
          {images.map((src, index) => (
            <CarouselItem key={`${src}-${index}`} className="h-full">
              <Card className="m-px h-full overflow-hidden p-0">
                <CardContent className="p-0">
                  <img
                    src={src}
                    alt={`Post media ${index + 1}`}
                    className="aspect-video h-full w-full object-cover"
                  />
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        {images.length > 1 && (
          <>
            <CarouselPrevious variant="ghost" className="left-2 bg-background" />
            <CarouselNext variant="ghost" className="right-2 bg-background" />
          </>
        )}
      </Carousel>

      {count > 1 && (
        <div className="flex justify-center gap-1 py-3">
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i + 1}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              className={cn(
                "size-2 rounded-full transition-colors",
                i === current
                  ? "border-primary bg-primary"
                  : "bg-border hover:bg-muted-foreground/30"
              )}
              onClick={() => api?.scrollTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
