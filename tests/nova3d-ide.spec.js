import { test, expect } from '@playwright/test';

test.describe('Nova3D IDE', () => {

  // ────────────────────────────────────────────────────────────────────────
  // HEADER
  // ────────────────────────────────────────────────────────────────────────

  test('should display header with title and file indicator', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('text=Nova3D IDE')).toBeVisible();
    await expect(page.locator('text=programa.nova').first()).toBeVisible();
  });

  test('should display Compilar button in header', async ({ page }) => {
    await page.goto('/');

    const compileBtn = page.locator('button', { hasText: 'Compilar' });
    await expect(compileBtn).toBeVisible();
  });

  // ────────────────────────────────────────────────────────────────────────
  // EDITOR
  // ────────────────────────────────────────────────────────────────────────

  test('should display code editor with preloaded Nova3D code', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await expect(editor).toBeVisible();
    await expect(editor).toContainText('Sistema Solar');
    await expect(editor).toContainText('sphere sun');
    await expect(editor).toContainText('render hd');
  });

  test('should display line numbers', async ({ page }) => {
    await page.goto('/');

    // Line numbers gutter should show at least line 1
    const lineNumbers = page.locator('[aria-hidden="true"]').first();
    await expect(lineNumbers).toContainText('1');
  });

  test('should handle Tab key insertion in editor', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('scene "Test"');

    // Place cursor at position 0 and press Tab
    await editor.evaluate((el) => el.setSelectionRange(0, 0));
    await editor.press('Tab');

    const content = await editor.inputValue();
    expect(content).toContain('  scene');
  });

  test('should be able to edit code freely', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    const newContent = '// Nueva línea de prueba\nscene "Demo"';
    await editor.fill(newContent);

    await expect(editor).toHaveValue(newContent);
  });

  test('should sync line numbers with editor content', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('line1\nline2\nline3\nline4\nline5');

    // Should show line numbers 1 through 5
    const gutter = page.locator('[aria-hidden="true"]').first();
    await expect(gutter).toContainText('1');
    await expect(gutter).toContainText('5');
  });

  // ────────────────────────────────────────────────────────────────────────
  // FOOTER
  // ────────────────────────────────────────────────────────────────────────

  test('should display footer with file info', async ({ page }) => {
    await page.goto('/');

    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    await expect(footer).toContainText('Nova3D');
    await expect(footer).toContainText('líneas');
    await expect(footer).toContainText('Listo');
  });

  test('should show correct line count in footer', async ({ page }) => {
    await page.goto('/');

    // Default code has 18 lines (including blank lines)
    const footer = page.locator('footer');
    await expect(footer).toContainText('18 líneas');
  });

  test('should update line count when code changes', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');

    // Replace with fewer lines
    await editor.fill('scene "test"\nrender low');

    const footer = page.locator('footer');
    await expect(footer).toContainText('2 líneas');
  });

  test('should show green status dot when no problems', async ({ page }) => {
    await page.goto('/');

    // Default code has no errors, so we should see "Listo" and a green dot
    const footer = page.locator('footer');
    await expect(footer).toContainText('Listo');
    const greenDot = footer.locator('.bg-emerald-500');
    await expect(greenDot).toBeVisible();
  });

  test('should show error count in footer when code has errors', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    // Write invalid code: unknown instruction
    await editor.fill('invalidcommand something');

    // Wait for debounce (300ms) + rendering
    const footer = page.locator('footer');
    await expect(footer.locator('.footer-diagnostic-error')).toBeVisible({ timeout: 3000 });
  });

  test('should show red status dot when there are errors', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('invalidcommand something');

    const footer = page.locator('footer');
    // Wait for diagnostic to appear, then check for red dot
    await expect(footer.locator('.bg-red-500')).toBeVisible({ timeout: 3000 });
  });

  test('should show warning count in footer when code has warnings', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    // color referencing undeclared object produces a warning
    await editor.fill('color undeclaredObj blue');

    const footer = page.locator('footer');
    await expect(footer.locator('.footer-diagnostic-warning')).toBeVisible({ timeout: 3000 });
  });

  // ────────────────────────────────────────────────────────────────────────
  // PROBLEMS PANEL
  // ────────────────────────────────────────────────────────────────────────

  test('should display Problems panel with "Sin problemas" on valid code', async ({ page }) => {
    await page.goto('/');

    // Default code is valid — should show "Sin problemas"
    await expect(page.locator('text=Sin problemas')).toBeVisible({ timeout: 3000 });
  });

  test('should display "No se detectaron problemas" message when expanded with valid code', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('text=No se detectaron problemas en el código.')).toBeVisible({ timeout: 3000 });
  });

  test('should show diagnostics in Problems panel when code has errors', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('foobar xyz');

    // Wait for error diagnostic row to appear
    const errorRow = page.locator('.problems-row').first();
    await expect(errorRow).toBeVisible({ timeout: 3000 });
    await expect(errorRow).toContainText('Instrucción desconocida');
  });

  test('should show error badge count in Problems tab bar', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('abc xyz\ndef 123');

    // Should show a badge with count
    const badge = page.locator('.problems-badge');
    await expect(badge).toBeVisible({ timeout: 3000 });
  });

  test('should collapse and expand Problems panel', async ({ page }) => {
    await page.goto('/');

    // The problems list should be visible initially
    const problemsList = page.locator('.problems-list');
    await expect(problemsList).toBeVisible();

    // Click the "Problemas" button to collapse
    await page.locator('.problems-tab-btn').click();
    await expect(problemsList).not.toBeVisible();

    // Click again to expand
    await page.locator('.problems-tab-btn').click();
    await expect(problemsList).toBeVisible();
  });

  test('should show location info in diagnostic rows', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('unknownword');

    // Diagnostic row should show location
    const locationSpan = page.locator('.problems-row-location').first();
    await expect(locationSpan).toBeVisible({ timeout: 3000 });
    await expect(locationSpan).toContainText('programa.nova');
  });

  // ────────────────────────────────────────────────────────────────────────
  // EDITOR GUTTER MARKERS
  // ────────────────────────────────────────────────────────────────────────

  test('should show error marker on gutter for lines with errors', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('scene "Test"\nbadcommand xyz');

    // Line 2 should get an error marker
    const errorMarker = page.locator('.gutter-marker-error');
    await expect(errorMarker.first()).toBeVisible({ timeout: 3000 });
  });

  test('should show warning marker on gutter for lines with warnings', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    // color referencing undeclared object = warning (no declaration before)
    await editor.fill('color unknownObj blue');

    const warningMarker = page.locator('.gutter-marker-warning');
    await expect(warningMarker.first()).toBeVisible({ timeout: 3000 });
  });

  // ────────────────────────────────────────────────────────────────────────
  // COMPILATION MODAL — PROGRESS
  // ────────────────────────────────────────────────────────────────────────

  test('should open compilation modal on Compilar click', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    // Modal should appear with "Compilando..." text
    await expect(page.locator('text=Compilando...')).toBeVisible({ timeout: 5000 });
  });

  test('should show all 5 compilation phases in modal', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    const phases = [
      'Analizando léxico',
      'Construyendo el árbol sintáctico',
      'Verificando semántica',
      'Generando escena gráfica',
      'Optimizando renderizado',
    ];

    for (const phase of phases) {
      await expect(page.locator(`text=${phase}`)).toBeVisible({ timeout: 5000 });
    }
  });

  test('should show spinner during compilation', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    // The spinning element should be visible
    await expect(page.locator('.animate-spin').first()).toBeVisible({ timeout: 5000 });
  });

  test('should show progress bar during compilation', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    // The progress bar should be visible
    const progressBar = page.locator('.rounded-full.overflow-hidden');
    await expect(progressBar.first()).toBeVisible({ timeout: 5000 });
  });

  // ────────────────────────────────────────────────────────────────────────
  // COMPILATION MODAL — SUCCESS
  // ────────────────────────────────────────────────────────────────────────

  test('should complete compilation after 2 seconds and show success', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    // Wait for the success state via download button (reliable signal)
    await expect(page.locator('button:has-text("Descargar .nova")')).toBeVisible({ timeout: 8000 });
    await expect(page.getByText('Compilación exitosa')).toBeVisible();
  });

  test('should show compilation summary on success', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    await expect(page.locator('button:has-text("Descargar .nova")')).toBeVisible({ timeout: 8000 });

    // Summary details — zero errors shown in the success panel (inside the modal card)
    const summaryCard = page.locator('.rounded-lg').filter({ hasText: 'Errores' });
    await expect(summaryCard).toBeVisible();
    await expect(summaryCard.getByText('Líneas', { exact: true })).toBeVisible();
    await expect(summaryCard.getByText('0', { exact: true })).toBeVisible();
  });

  test('should show Descargar .nova button after compilation', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    const downloadBtn = page.locator('button:has-text("Descargar .nova")');
    await expect(downloadBtn).toBeVisible({ timeout: 5000 });
  });

  test('should download .nova file on button click', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    const downloadBtn = page.locator('button:has-text("Descargar .nova")');
    await expect(downloadBtn).toBeVisible({ timeout: 5000 });

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 5000 }),
      downloadBtn.click(),
    ]);

    expect(download.suggestedFilename()).toBe('programa.nova');
  });

  test('should download file containing current editor content', async ({ page }) => {
    await page.goto('/');

    // Modify the code
    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    const customCode = 'scene "Custom"\nsphere test radius 10';
    await editor.fill(customCode);

    await page.click('button:has-text("Compilar")');

    const downloadBtn = page.locator('button:has-text("Descargar .nova")');
    await expect(downloadBtn).toBeVisible({ timeout: 5000 });

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 5000 }),
      downloadBtn.click(),
    ]);

    // Read the downloaded file content via a new page fetch
    const content = await download.createReadStream();
    const chunks = [];
    for await (const chunk of content) {
      chunks.push(chunk);
    }
    const text = Buffer.concat(chunks).toString('utf-8');
    expect(text).toBe(customCode);
  });

  test('should allow closing modal after compilation', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("Compilar")');

    // Wait for success
    await expect(page.locator('button:has-text("Descargar .nova")')).toBeVisible({ timeout: 8000 });

    // Close the modal
    await page.click('[aria-label="Cerrar"]');

    // Modal should be gone
    await expect(page.locator('text=Compilación exitosa')).not.toBeVisible({ timeout: 3000 });
  });

  // ────────────────────────────────────────────────────────────────────────
  // COMPILATION MODAL — ERROR STATE
  // ────────────────────────────────────────────────────────────────────────

  test('should show "Compilación fallida" when code has errors', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('badinstruction xyz');

    // Wait for diagnostics to settle
    await page.waitForTimeout(400);

    await page.click('button:has-text("Compilar")');

    // Wait for compilation to finish
    await expect(page.locator('text=Compilación fallida')).toBeVisible({ timeout: 8000 });
  });

  test('should show error list in failed compilation modal', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('badinstruction xyz');

    await page.waitForTimeout(400);
    await page.click('button:has-text("Compilar")');

    // Wait for failed state
    await expect(page.locator('text=Compilación fallida')).toBeVisible({ timeout: 8000 });

    // Error rows should be visible inside the modal
    const errorLine = page.locator('text=Ln 1');
    await expect(errorLine).toBeVisible();
  });

  test('should show error count in failed compilation summary', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('badinstruction xyz\nanotherbad abc');

    await page.waitForTimeout(400);
    await page.click('button:has-text("Compilar")');

    await expect(page.locator('text=Compilación fallida')).toBeVisible({ timeout: 8000 });

    // Should show "Errores" row with a non-zero count in the summary card
    const summaryCard = page.locator('div').filter({ hasText: /^Errores/ });
    await expect(summaryCard.locator('.text-red-400').first()).toBeVisible();
  });

  test('should show close button on failed compilation modal', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('badinstruction xyz');

    await page.waitForTimeout(400);
    await page.click('button:has-text("Compilar")');

    await expect(page.locator('text=Compilación fallida')).toBeVisible({ timeout: 8000 });

    // Close button should be visible
    const closeBtn = page.locator('[aria-label="Cerrar"]');
    await expect(closeBtn).toBeVisible();

    // Close the modal
    await closeBtn.click();
    await expect(page.locator('text=Compilación fallida')).not.toBeVisible({ timeout: 3000 });
  });

  test('should not show download button on failed compilation', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('badinstruction xyz');

    await page.waitForTimeout(400);
    await page.click('button:has-text("Compilar")');

    await expect(page.locator('text=Compilación fallida')).toBeVisible({ timeout: 8000 });

    // Download button should NOT be present
    await expect(page.locator('button:has-text("Descargar .nova")')).not.toBeVisible();
  });

  // ────────────────────────────────────────────────────────────────────────
  // ANALYZER INTEGRATION (lexer + parser + semantic)
  // ────────────────────────────────────────────────────────────────────────

  test('should detect unclosed string error', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('scene "Unclosed');

    // Wait for diagnostics
    const errorRow = page.locator('.problems-row').first();
    await expect(errorRow).toBeVisible({ timeout: 3000 });
    await expect(errorRow).toContainText('String sin cerrar');
  });

  test('should detect invalid vector error', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('sphere obj radius 5\nposition obj (1,2)');

    const errorRow = page.locator('.problems-row').filter({ hasText: 'Vector inválido' });
    await expect(errorRow).toBeVisible({ timeout: 3000 });
  });

  test('should detect unknown instruction error', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('fly rocket');

    const errorRow = page.locator('.problems-row').filter({ hasText: 'Instrucción desconocida' });
    await expect(errorRow).toBeVisible({ timeout: 3000 });
  });

  test('should detect undeclared object warning', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('position ghost (1,2,3)');

    const warningRow = page.locator('.problems-row').filter({ hasText: 'no ha sido declarado' });
    await expect(warningRow).toBeVisible({ timeout: 3000 });
  });

  test('should detect invalid render quality error', async ({ page }) => {
    await page.goto('/');

    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('render ultra');

    const errorRow = page.locator('.problems-row').filter({ hasText: 'Calidad' });
    await expect(errorRow).toBeVisible({ timeout: 3000 });
  });

  // ────────────────────────────────────────────────────────────────────────
  // RE-COMPILATION FLOW
  // ────────────────────────────────────────────────────────────────────────

  test('should allow compiling again after closing modal', async ({ page }) => {
    await page.goto('/');

    // First compilation
    await page.click('button:has-text("Compilar")');
    await expect(page.locator('button:has-text("Descargar .nova")')).toBeVisible({ timeout: 8000 });
    await page.click('[aria-label="Cerrar"]');
    await expect(page.locator('text=Compilación exitosa')).not.toBeVisible({ timeout: 3000 });

    // Second compilation
    await page.click('button:has-text("Compilar")');
    await expect(page.locator('text=Compilando...')).toBeVisible({ timeout: 3000 });
    await expect(page.locator('button:has-text("Descargar .nova")')).toBeVisible({ timeout: 8000 });
    await expect(page.getByText('Compilación exitosa')).toBeVisible();
  });

  test('should reflect code changes in second compilation', async ({ page }) => {
    await page.goto('/');

    // First compilation with default code
    await page.click('button:has-text("Compilar")');
    await expect(page.locator('button:has-text("Descargar .nova")')).toBeVisible({ timeout: 8000 });
    await page.click('[aria-label="Cerrar"]');

    // Edit code
    const editor = page.locator('textarea[aria-label="Editor de código Nova3D"]');
    await editor.fill('scene "Second"\nrender hd');

    // Second compilation
    await page.click('button:has-text("Compilar")');
    await expect(page.locator('button:has-text("Descargar .nova")')).toBeVisible({ timeout: 8000 });

    // Summary should show 2 lines
    const summary = page.locator('.rounded-lg').filter({ hasText: 'Líneas' });
    await expect(summary.getByText('2')).toBeVisible();
  });
});
