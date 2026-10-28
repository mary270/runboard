// The happy path, end to end: React in a real browser, Django behind it, a real database.
// A new user signs up, makes a project, adds a run, sees it saved after a reload, is
// refused a bad run by the backend's own rule, and logs out.
import { expect, test } from '@playwright/test'

// A new username each run, so the test never depends on what an earlier run left behind.
const username = `e2e-${Date.now()}`
const password = 'a-strong-e2e-passphrase'

test('a new user signs up, adds a run, and logs out', async ({ page }) => {
  await page.goto('/')

  // Nobody is logged in: the login page.
  await expect(page.getByRole('heading', { name: 'Log in to RunBoard' })).toBeVisible()

  // Sign up. The backend logs the new user in, as a Researcher.
  await page.getByRole('button', { name: 'Sign up' }).click()
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByLabel('Repeat the password').fill(password)
  await page.getByRole('button', { name: 'Sign up' }).click()

  await expect(page.getByRole('banner').getByText('Researcher')).toBeVisible()
  await expect(page.getByText('No runs yet')).toBeVisible()

  // A run needs a project: make one on the dataset from the fixture.
  await page.getByRole('button', { name: '+ New project' }).click()
  await page.getByLabel('Project name').fill('E2E project')
  await page.getByLabel('Dataset').selectOption({ label: 'Breast cancer diagnosis (569 samples)' })
  await page.getByRole('button', { name: 'Create project' }).click()

  // The run form opens with the new project chosen.
  await expect(page.getByRole('heading', { name: 'New run' })).toBeVisible()
  await expect(page.getByLabel('Project')).toHaveValue(/\d+/)

  // A batch size bigger than the dataset: only the backend knows that rule.
  await page.getByLabel('Run name').fill('mlp-64-adam-e2e')
  await page.getByLabel('Model').selectOption({ label: 'MLP 64 (1 hidden layer)' })
  await page.getByLabel('Learning rate').fill('0.01')
  await page.getByLabel('Batch size').fill('5000')
  await page.getByLabel('Epochs').fill('20')
  await page.getByLabel('Accuracy (%)').fill('96.5')
  await page.getByRole('button', { name: 'Save run' }).click()
  await expect(page.getByText('The batch size (5000) is larger than the number of samples in this dataset (569).')).toBeVisible()

  // Fixed: saved, in the table, and the best run.
  await page.getByLabel('Batch size').fill('32')
  await page.getByRole('button', { name: 'Save run' }).click()
  const row = page.getByRole('row', { name: /mlp-64-adam-e2e/ })
  await expect(row).toBeVisible()
  await expect(row.getByText('Best')).toBeVisible()
  await expect(row.getByText('96.5%')).toBeVisible()

  // Saved in the backend, not just on the page: still there after a reload.
  await page.reload()
  await expect(page.getByRole('row', { name: /mlp-64-adam-e2e/ })).toBeVisible()

  // Log out: back to the login page, and still logged out after a reload.
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page.getByRole('heading', { name: 'Log in to RunBoard' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Log in to RunBoard' })).toBeVisible()
})
