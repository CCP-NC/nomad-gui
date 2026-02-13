[![pipeline status](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-FAIR/badges/develop/pipeline.svg)](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/commits/develop)
[![coverage report](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/badges/develop/coverage.svg?job=tests&key_text=coverage&key_width=130)](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/commits/develop)

# NOMAD GUI

This repository contains the graphical user interface for [NOMAD](https://nomad-lab.eu/) written in TypeScript + React. The codebase also contains a NOMAD Plugin that can be used to install a production build of the GUI into a NOMAD deployment.

Development guidelines are documented using [StoryBook](https://storybook.js.org/), see more details by running storybook [as instructed below](#development-tools).

## Install on a NOMAD Oasis

The latest released version of this graphical user interface can be installed on a NOMAD deployment with:

```
pip install nomad-gui
```

Once installed, it is by default accessible under `<oasis-base-url>/gui/v2/` (note the backslash at the end).

To install from source, clone this repository and install from local file:

```
git clone https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui.git
cd nomad-gui/infra
pip install .
```

## Development

### Installation

To install the code for development, perform the following steps:

- **Node.js**: Ensure you have Node.js installed. We recommend using the LTS version 24.
- **npm**: You'll need a package manager for installing project dependencies.

- Clone this repository to your local machine and install:

  ```sh
  git clone https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui.git
  cd nomad-gui
  npm install
  ```

### Running against local backend

Install the GUI plugin from the `infra` folder by following the [`nomad-distro-dev`
instructions](https://github.com/FAIRmat-NFDI/nomad-distro-dev?tab=readme-ov-file#developing-nomad--plugins-locally).

### Running the development build

You can serve a development build of the GUI with:

```sh
npm run start
```

The GUI depends on two static files that determine it's behaviour:

- `config.js`: This contains parts of `nomad.yaml` that will determine the GUI behavior.
- `metainfo.js`: This contains all of the metainfo definitions that are registered in a
  deployment. These are used in several ways when displaying and editing data. This file
  may eventually be removed as our API matures and can serve all of the necessary metainfo.

The variables `VITE_METAINFO_FILE_URL` and `VITE_CONFIG_FILE_URL` in the `.env` files
control the source for these two files. In your local development environment you can use
the file `.env.local` to choose a combination that is suitable for your work. Here are three examples of different sources that could be used:

1. `VITE_CONFIG_FILE='/config.js'`: Use file in the `public` folder of this repo.
2. `VITE_CONFIG_FILE=http://localhost:8000/nomad-oasis/gui/v2/config.js`: Use file served by a local backend
3. `VITE_CONFIG_FILE=https://nomad-lab.eu/prod/v1/develop/gui/v2/config.js`: Use file served by a remote backend (must have the GUI plugin installed).

The default setting is to use `config.js` from the `public` folder, and `metainfo.js` served by
the local backend. To run the local GUI against a remote backend, you would put the
following into `.env.local`:

```
VITE_METAINFO_FILE_URL='https://nomad-lab.eu/prod/v1/develop/gui/v2/metainfo.js'
VITE_CONFIG_FILE_URL='https://nomad-lab.eu/prod/v1/develop/gui/v2/config.js'
```

### Development tools

We use the following tools for development:

- [StoryBook](https://storybook.js.org/):
  Used to document GUI guidelines and to document and showcase individual React components. Can be started with:

  ```
  npm run storybook
  ```

- [Vitest](https://vitest.dev/)

  Unit tests for components are written using vitest. You can launch the test suite with:

  ```
  npm run test
  ```

  See StoryBook for more details on how to write and run unit tests.

- [Playwright](https://playwright.dev/)
  End-to-end (E2E) tests are written using Playwright. See StoryBook for more details on how to write and run E2E tests.
