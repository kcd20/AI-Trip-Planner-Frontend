/**
 * Hides text visually but keeps it for screen readers. The sizes are strings
 * on purpose: in MUI's sx, a width or height of 1 means 100%, not 1px.
 */
const visuallyHiddenSx = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: 0,
  border: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

export default visuallyHiddenSx;
