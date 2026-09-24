import { fireEvent, render, screen } from '@testing-library/react'
import ConfirmDialog from './ConfirmDialog.jsx'

function renderDialog(props = {}) {
  const handlers = { onConfirm: vi.fn(), onCancel: vi.fn() }
  const { container } = render(
    <div data-testid="parent">
      <ConfirmDialog open title="Delete run?" message="This can't be undone." {...handlers} {...props} />
    </div>,
  )
  return { ...handlers, container }
}

describe('ConfirmDialog', () => {
  it('renders nothing when closed', () => {
    render(<ConfirmDialog open={false} title="Delete run?" onConfirm={() => {}} onCancel={() => {}} />)
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('renders into document.body through a portal, outside its parent', () => {
    renderDialog()
    const dialog = screen.getByRole('alertdialog', { name: 'Delete run?' })
    expect(screen.getByTestId('parent')).not.toContainElement(dialog)
    expect(document.body).toContainElement(dialog)
  })

  it('moves focus to Cancel when it opens', () => {
    renderDialog()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('closes on Escape and confirms on the Delete button', () => {
    const { onCancel, onConfirm } = renderDialog()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onCancel).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('keeps Tab focus inside the dialog', () => {
    renderDialog()
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    const confirm = screen.getByRole('button', { name: 'Delete' })

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(confirm).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(cancel).toHaveFocus()
  })
})
