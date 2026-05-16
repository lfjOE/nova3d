import { test, expect } from '@playwright/test';

test.describe('Nova3D IDE', () => {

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
});
