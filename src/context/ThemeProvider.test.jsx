import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import ThemeProvider from './ThemeProvider.jsx'
import { THEME_STORAGE_KEY, useTheme } from './ThemeContext.js'
import ThemeToggle from '../components/ThemeToggle.jsx'

function mockSystemTheme(isDark) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: isDark,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
  })

  it('follows the system setting by default', () => {
    mockSystemTheme(true)
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    )
    expect(screen.getByRole('button', { name: 'System' })).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('switches theme from the toggle and remembers the choice', () => {
    mockSystemTheme(true)
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Light' }))

    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('restores a saved choice and ignores invalid saved values', () => {
    mockSystemTheme(false)
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    const { unmount } = render(<ThemeProvider />)
    expect(document.documentElement).toHaveClass('dark')
    unmount()

    localStorage.setItem(THEME_STORAGE_KEY, 'purple')
    render(<ThemeProvider />)
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('throws a clear error when useTheme is used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useTheme())).toThrow('useTheme must be used inside a ThemeProvider')
    vi.restoreAllMocks()
  })
})
