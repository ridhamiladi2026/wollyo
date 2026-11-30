/**
 * Prints only the element marked `.print-root` (see the print styles in styles.css), always in
 * the light theme so it looks like paper. In the print dialog, choose “Save as PDF” to download.
 */
export function printSheet(): void {
  const root = document.documentElement;
  const theme = root.dataset['theme'];
  delete root.dataset['theme'];
  document.body.classList.add('printing');

  let restored = false;
  const done = () => {
    if (restored) return;
    restored = true;
    document.body.classList.remove('printing');
    if (theme) root.dataset['theme'] = theme;
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
  // Some browsers don't fire afterprint; clean up anyway.
  setTimeout(done, 1500);
}
