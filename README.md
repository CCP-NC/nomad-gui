[![pipeline status](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-FAIR/badges/develop/pipeline.svg)](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/commits/develop)
[![coverage report](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/badges/develop/coverage.svg?job=tests&key_text=coverage&key_width=130)](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/commits/develop)

# NOMAD GUI V2

## Getting Started

Follow these steps to set up and work on the NOMAD website project:

### Prerequisites

Before you begin, ensure you have the following software and access:

- **Node.js**: Ensure you have Node.js installed. We recommend using the LTS version.
- **npm**: You'll need a package manager for installing project dependencies.

### Installation

1. Clone this repository to your local machine:

   ```shell
   git clone https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui.git
   ```

2. Navigate to the project directory:

   ```shell
   cd nomad-gui
   ```

3. Install project dependencies:

   Using npm:

   ```shell
   npm install
   ```

### Development

To start the development server and work on the website, follow these steps:

1. Launch the development server:

   ```shell
   npm start
   ```

2. Open your web browser and access the development environment at `http://localhost:3000`. You can start making changes to the website code, and the server will automatically reload for you to see your updates.

#### API Server Mock (Default)

During development, by default, you won't be required to start the API server. Instead, a mock server is run so that you can continue with your development without relying on the actual API server.

#### Connecting to the API Server Locally

If you need to connect to the API server locally during development, follow these steps:

1. Create an `.env.local` file in the project directory.

2. Add the following line to the `.env.local` file to enable local API server connectivity:

   ```shell
   VITE_USE_GRAPH_API=true
   ```

3. Source the `.env.local` file to make the environment variables available:

   ```shell
   source .env.local
   ```

4. Restart the development server:

   ```shell
   npm start
   ```

Now, all of the requests made by your website will be directed to the API server running locally.

Please note that the `VITE_API_URL` variable, defined in the `.env` file, is used to configure the API server's URL. If your local API server address is different, you can add an entry in the `.env.local` file for the `VITE_API_URL` variable. By default, the `.env.local` file doesn't get committed to Git, so you can change the settings in that file without affecting the `.env` file, which should not contain sensitive or local-specific configuration.

### Production Build

1. When you're ready to build the website for a production environment, use the following command:

```shell
npm run build
```

This will create an optimized production build in the `build` directory, ready for deployment.

2. To run the production version of the website locally, use the following command:

```shell
npm run serve
```

3. Open your web browser and access the production environment at `http://localhost:4173`. Note: any further changes you make to the code would not be updated in the website, to update the website you'll need re-run the `npm run build` as earlier.

## Project Structure

Here's an overview of the project structure:

- `src/`: This directory contains the source code for the website.
- `public/`: Publicly accessible assets like images, fonts, and icons.
- `build/`: Production build output.
- `vite.config.js`: Vite configuration file.

## Testing

We use `vitest` for unit tests and `Playwright` for end-to-end tests. This section provides guidelines and instructions for running and writing tests.

### Unit Tests with Vitest

#### Running Unit Tests

To run unit tests using `vitest`, follow these steps:

1. Ensure that you have installed project dependencies:

   ```shell
   npm install
   ```

2. Run the unit tests:

   ```shell
   npm run test:unit
   ```

#### Writing Unit Tests

When writing unit tests with `vitest`, consider the following best practices:

- Name your test files with a `.test.ts` extension.
- Use `describe` and `it` to structure your test suites and test cases.
- Use TypeScript's type checking for better type safety.
- Assert expected outcomes using `expect`.

Example unit test file (`example.test.ts`):

```typescript
import {expect, test} from 'vitest'
import {sum} from './sum'

test('adds 1 + 2 to equal 3', () => {
  expect(sum(1, 2)).toBe(3)
})
```

### End-to-End Tests with Playwright

#### Running End-to-End Tests

To run end-to-end tests using `Playwright`, follow these steps:

1. Ensure that you have installed project dependencies (if not already done):

   ```shell
   npm install
   npx playwright install
   ```

2. Run the end-to-end tests. To run them in headless mode, use:

   ```shell
   npm run test:e2e
   ```

   To run the tests in an interactive UI mode, use:

   ```shell
   npm run test:e2e -- --ui
   ```

#### Writing End-to-End Tests

When writing end-to-end tests with `Playwright`, follow these best practices:

- Write the tests in the `tests/e2e` directory.
- Use descriptive test file and test case names.
- Write clear and concise test steps using Playwright's API for interactions and assertions.
- Consider different scenarios and edge cases in your tests.

Example end-to-end test file (`basi.spec.ts`):

```typescript
import {test, expect} from '@playwright/test'

test.beforeEach(async ({page, baseURL}) => {
  if (baseURL) await page.goto(baseURL)
})

test('has title', async ({page}) => {
  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/NOMAD/)
})
```

### Additional Resources

For more information on testing frameworks and practices, refer to the documentation of `vitest` and `Playwright`:

- `vitest`: [https://vitest.dev/](https://vitest.dev/)
- `Playwright`: [https://playwright.dev/](https://playwright.dev/)
