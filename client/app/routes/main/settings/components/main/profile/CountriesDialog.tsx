import { useVirtualizer } from "@tanstack/react-virtual"
import { ChevronDownIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { Button } from "~/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command"
import { useDialog } from "~/hooks/use-dialog"
import { countries as allCountries } from "~/lib/countries"

const countries = [...allCountries].sort((a, b) => a.name.localeCompare(b.name))

export default function CountriesDialog({
  id,
  value = "",
  onValueChange,
  disabled = false,
}: {
  id?: string
  value?: string
  onValueChange?: (country: string) => void
  disabled?: boolean
}) {
  const dialog = useDialog("countries")
  const [search, setSearch] = useState("")
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(
    null
  )

  const query = search.trim().toLowerCase()
  const filteredCountries = useMemo(
    () =>
      countries.filter(
        country =>
          country.name.toLowerCase().includes(query) ||
          country.iso.toLowerCase() === query
      ),
    [query]
  )
  const selectedCountry = countries.find(country => country.iso === value)

  const rowVirtualizer = useVirtualizer({
    count: filteredCountries.length,
    getScrollElement: () => scrollElement,
    estimateSize: () => 40,
    overscan: 10,
  })

  useEffect(() => {
    scrollElement?.scrollTo({ top: 0 })
    rowVirtualizer.measure()
  }, [search, scrollElement, rowVirtualizer])

  useEffect(() => {
    if (!dialog.isOpen) {
      setSearch("")
    }
  }, [dialog.isOpen])

  function handleSelect(countryCode: string) {
    onValueChange?.(countryCode)
    dialog.close()
  }

  return (
    <>
      <Button
        id={id}
        type="button"
        variant="outline"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={dialog.isOpen}
        className="w-52 max-w-full justify-between font-normal"
        onClick={dialog.open}
      >
        <span className="truncate">
          {selectedCountry?.name ?? "Select country"}
        </span>
        <ChevronDownIcon className="text-muted-foreground" />
      </Button>

      <CommandDialog
        open={dialog.isOpen}
        onOpenChange={dialog.setOpen}
        title="Select country"
        description="Search and select a country"
        className="sm:max-w-md"
      >
        <Command shouldFilter={false}>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder="Search a country..."
          />
          <CommandList className="overflow-visible p-1">
            {filteredCountries.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                No results found.
              </div>
            ) : (
              <div
                ref={setScrollElement}
                className="h-64 scroll-fade scrollbar-thin scrollbar-thumb-border overflow-y-scroll sm:h-72"
              >
                <div
                  className="relative w-full"
                  style={{ height: rowVirtualizer.getTotalSize() }}
                >
                  {rowVirtualizer.getVirtualItems().map(virtualItem => {
                    const country = filteredCountries[virtualItem.index]
                    const selected = country.iso === value

                    return (
                      <div
                        key={country.iso}
                        data-index={virtualItem.index}
                        ref={rowVirtualizer.measureElement}
                        className="absolute top-0 left-0 w-full"
                        style={{
                          transform: `translateY(${virtualItem.start}px)`,
                        }}
                      >
                        <CommandItem
                          value={`${country.name} ${country.iso}`}
                          data-checked={selected || undefined}
                          onSelect={() => handleSelect(country.iso)}
                        >
                          <span>{country.name}</span>
                        </CommandItem>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
