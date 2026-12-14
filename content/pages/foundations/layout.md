## Display attachment

Center every Atop menu and preview on its own display. Changing the trigger, group, filter or active session keeps the horizontal center fixed. Switching displays recalculates that center.

::demo shell

## Measure the visible body

For a display width W and body width B, the margin on either side is `(W − B) ÷ 2`. Exclude the small outward curves from B.

| Example at 1× | Body | Left and right margins on a 1512 pt display |
|---|---|---|
| Task preview | 354 pt | 579 pt |
| Dashboard | 680 pt | 416 pt |
| Conversation | 536 pt | 488 pt |

All three bodies share center x = 756. Use the attached edge at y = 0. On this example display the protected cutout is 185 × 32 pt within a 33 pt menu bar. Use actual display metrics when the hardware differs.

## Top and bottom edges

An open sheet turns gently outward through two matching 10 × 10 pt curves. Its sides remain parallel through the menu bar. Keep the lower corners rounded. The preview body meets the bar directly at y = 33. The first content begins at y = 41, after the 8 pt **internal** inset.

The skin and cap move together. Pressure from menu items on either side must not shift the sheet off center.

## Spacing

::tokens spacing

## Dimensions

::tokens size
