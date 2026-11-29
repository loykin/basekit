import { act, fireEvent, render, screen } from '@testing-library/react'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Select } from '@base-ui/react/select'
import { describe, expect, it, vi } from 'vitest'
import { SidePanelProvider } from '../SidePanelProvider'
import { useSidePanel } from '../useSidePanel'

function Harness({ content }: { content: React.ReactNode }) {
  const { open, isOpen } = useSidePanel()
  return (
    <>
      <button type="button" onClick={() => open(content)}>open panel</button>
      <span data-testid="state">{isOpen ? 'open' : 'closed'}</span>
      <div data-testid="outside">outside</div>
    </>
  )
}

function renderPanel(content: React.ReactNode) {
  render(
    <SidePanelProvider>
      <Harness content={content} />
    </SidePanelProvider>,
  )
  fireEvent.click(screen.getByText('open panel'))
  expect(screen.getByTestId('state').textContent).toBe('open')
}

const panelState = () => screen.getByTestId('state').textContent

describe('SidePanelProvider outside click', () => {
  it('closes on a genuine outside click', () => {
    renderPanel(<div>body</div>)
    fireEvent.click(screen.getByTestId('outside'))
    expect(panelState()).toBe('closed')
  })

  it('keeps the panel open when a Base UI AlertDialog action is clicked', async () => {
    const onConfirm = vi.fn()
    renderPanel(
      <AlertDialog.Root>
        <AlertDialog.Trigger>stop</AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Popup>
            <AlertDialog.Title>Stop?</AlertDialog.Title>
            <AlertDialog.Close onClick={onConfirm}>confirm</AlertDialog.Close>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>,
    )

    fireEvent.click(screen.getByText('stop'))
    const confirm = await screen.findByText('confirm')
    await act(async () => { fireEvent.click(confirm) })

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(panelState()).toBe('open')
  })

  it('keeps the panel open when a Base UI Select option is chosen', async () => {
    const onValueChange = vi.fn()
    renderPanel(
      <Select.Root onValueChange={onValueChange}>
        <Select.Trigger>pick role</Select.Trigger>
        <Select.Portal>
          <Select.Positioner>
            <Select.Popup>
              <Select.Item value="admin"><Select.ItemText>Admin</Select.ItemText></Select.Item>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>,
    )

    fireEvent.click(screen.getByText('pick role'))
    const option = await screen.findByText('Admin')
    await act(async () => { fireEvent.click(option) })

    expect(onValueChange).toHaveBeenCalledWith('admin', expect.anything())
    expect(panelState()).toBe('open')
  })
})

describe('SidePanelProvider Escape', () => {
  it('closes on Escape when nothing else is open', () => {
    renderPanel(<div>body</div>)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(panelState()).toBe('closed')
  })

  it('does not close when Escape dismisses a Base UI dialog opened from the panel', async () => {
    renderPanel(
      <AlertDialog.Root>
        <AlertDialog.Trigger>stop</AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Popup>
            <AlertDialog.Title>Stop?</AlertDialog.Title>
            <AlertDialog.Close>cancel</AlertDialog.Close>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>,
    )

    fireEvent.click(screen.getByText('stop'))
    const cancel = await screen.findByText('cancel')
    await act(async () => { fireEvent.keyDown(cancel, { key: 'Escape' }) })

    expect(panelState()).toBe('open')
  })
})
