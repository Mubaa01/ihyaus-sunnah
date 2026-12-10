import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ErrorState, EmptyState, LoadingState } from "./AsyncState"

describe("admin async states", () => {
  it("a11y: exposes a live loading status", () => {
    render(<LoadingState label="Loading staff" />)
    expect(screen.getByRole("status")).toHaveTextContent("Loading staff")
  })

  it("provides an accessible retry action", () => {
    const onRetry = vi.fn()
    render(<ErrorState message="Request failed" onRetry={onRetry} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Request failed")
    fireEvent.click(screen.getByRole("button", { name: /try again/i }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it("renders an informative empty state", () => {
    render(<EmptyState title="No records" message="Try another filter." />)
    expect(screen.getByText("No records")).toBeVisible()
    expect(screen.getByText("Try another filter.")).toBeVisible()
  })
})
